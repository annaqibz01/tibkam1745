use serde_json::{json, Value};
use std::collections::hash_map::RandomState;
use std::fs;
use std::hash::{BuildHasher, Hash, Hasher};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::path::Path;
use std::process::Command;
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;
#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

pub const SEED_MARKER_FILE: &str = ".seed_pending";
const PB_HOST: &str = "127.0.0.1:8090";
const HEALTH_TIMEOUT: Duration = Duration::from_secs(15);
const HEALTH_POLL_INTERVAL: Duration = Duration::from_millis(250);
const HTTP_TIMEOUT: Duration = Duration::from_secs(10);

const DEFAULT_ADMIN_USERNAME: &str = "admin";
const DEFAULT_ADMIN_EMAIL: &str = "admin@tibkam1745.local";
const DEFAULT_ADMIN_NAME: &str = "Administrator";
const DEFAULT_ADMIN_ROLE: &str = "admin";
const DEFAULT_ADMIN_PASSWORD: &str = "admin123";

pub fn should_seed(db_existed_before_spawn: bool, marker_exists: bool) -> bool {
    !db_existed_before_spawn || marker_exists
}

pub fn build_admin_payload() -> Value {
    json!({
        "username": DEFAULT_ADMIN_USERNAME,
        "email": DEFAULT_ADMIN_EMAIL,
        "emailVisibility": true,
        "verified": true,
        "name": DEFAULT_ADMIN_NAME,
        "role": DEFAULT_ADMIN_ROLE,
        "status": true,
        "password": DEFAULT_ADMIN_PASSWORD,
        "passwordConfirm": DEFAULT_ADMIN_PASSWORD
    })
}

fn generate_ephemeral_hex(chunks: usize) -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let pid = std::process::id();
    let mut out = String::with_capacity(chunks * 16);
    for i in 0..chunks {
        let mut hasher = RandomState::new().build_hasher();
        i.hash(&mut hasher);
        nanos.hash(&mut hasher);
        pid.hash(&mut hasher);
        out.push_str(&format!("{:016x}", hasher.finish()));
    }
    out
}

fn generate_ephemeral_credentials() -> (String, String) {
    let email = format!("bootstrap-{}@tibkam1745.local", generate_ephemeral_hex(1));
    let password = format!("{}Aa1!", generate_ephemeral_hex(2));
    (email, password)
}

fn run_superuser_cli(pb_exe: &Path, pb_data_dir: &Path, args: &[&str]) -> Result<(), String> {
    let mut cmd = Command::new(pb_exe);
    cmd.arg("superuser")
        .args(args)
        .arg("--dir")
        .arg(pb_data_dir.to_string_lossy().as_ref());

    #[cfg(target_os = "windows")]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let output = cmd
        .output()
        .map_err(|e| format!("Gagal menjalankan CLI PocketBase: {}", e))?;

    if output.status.success() {
        Ok(())
    } else {
        Err(format!(
            "Perintah CLI PocketBase gagal (kode {:?}).",
            output.status.code()
        ))
    }
}

fn decode_chunked_body(mut raw: &[u8]) -> Result<Vec<u8>, String> {
    let mut decoded = Vec::new();
    loop {
        let line_end = raw
            .windows(2)
            .position(|w| w == b"\r\n")
            .ok_or_else(|| "Respons chunked HTTP tidak lengkap.".to_string())?;
        let size_str = std::str::from_utf8(&raw[..line_end])
            .map_err(|_| "Header chunk HTTP tidak valid.".to_string())?;
        let size_hex = size_str.split(';').next().unwrap_or("").trim();
        let size = usize::from_str_radix(size_hex, 16)
            .map_err(|_| "Ukuran chunk HTTP tidak valid.".to_string())?;
        raw = &raw[line_end + 2..];
        if size == 0 {
            break;
        }
        if raw.len() < size + 2 {
            return Err("Isi chunk HTTP terpotong.".to_string());
        }
        decoded.extend_from_slice(&raw[..size]);
        raw = &raw[size + 2..];
    }
    Ok(decoded)
}

fn parse_http_response(raw: &[u8]) -> Result<(u16, String), String> {
    let split = raw
        .windows(4)
        .position(|w| w == b"\r\n\r\n")
        .ok_or_else(|| "Respons HTTP tidak lengkap.".to_string())?;
    let header_str = std::str::from_utf8(&raw[..split])
        .map_err(|_| "Header HTTP bukan UTF-8 valid.".to_string())?;
    let status = header_str
        .lines()
        .next()
        .and_then(|line| line.split_whitespace().nth(1))
        .and_then(|code| code.parse::<u16>().ok())
        .ok_or_else(|| "Status HTTP tidak dapat dibaca.".to_string())?;
    let is_chunked = header_str.lines().any(|l| {
        let lower = l.to_ascii_lowercase();
        lower.starts_with("transfer-encoding:") && lower.contains("chunked")
    });
    let body_bytes = &raw[split + 4..];
    let decoded = if is_chunked { decode_chunked_body(body_bytes)? } else { body_bytes.to_vec() };
    let body = String::from_utf8(decoded).map_err(|_| "Isi respons HTTP bukan UTF-8 valid.".to_string())?;
    Ok((status, body))
}

fn http_request(
    method: &str,
    path: &str,
    auth_token: Option<&str>,
    body: Option<&str>,
) -> Result<(u16, String), String> {
    let addr: SocketAddr = PB_HOST
        .parse()
        .map_err(|e| format!("Alamat PocketBase tidak valid: {}", e))?;
    let mut stream = TcpStream::connect_timeout(&addr, HTTP_TIMEOUT)
        .map_err(|e| format!("Gagal terhubung ke PocketBase lokal: {}", e))?;
    let _ = stream.set_read_timeout(Some(HTTP_TIMEOUT));
    let _ = stream.set_write_timeout(Some(HTTP_TIMEOUT));

    let payload = body.unwrap_or("");
    let mut req = format!(
        "{method} {path} HTTP/1.1\r\nHost: {PB_HOST}\r\nConnection: close\r\nAccept: application/json\r\n"
    );
    if let Some(token) = auth_token {
        req.push_str(&format!("Authorization: Bearer {token}\r\n"));
    }
    if !payload.is_empty() {
        req.push_str(&format!(
            "Content-Type: application/json\r\nContent-Length: {}\r\n",
            payload.len()
        ));
    }
    req.push_str("\r\n");
    req.push_str(payload);

    stream
        .write_all(req.as_bytes())
        .map_err(|e| format!("Gagal mengirim permintaan ke PocketBase: {}", e))?;

    let mut response = Vec::new();
    stream
        .read_to_end(&mut response)
        .map_err(|e| format!("Gagal membaca respons PocketBase: {}", e))?;

    parse_http_response(&response)
}

fn wait_for_health() -> Result<(), String> {
    let start = Instant::now();
    while start.elapsed() < HEALTH_TIMEOUT {
        if let Ok((200, _)) = http_request("GET", "/api/health", None, None) {
            return Ok(());
        }
        thread::sleep(HEALTH_POLL_INTERVAL);
    }
    Err("Waktu tunggu layanan PocketBase lokal habis.".to_string())
}

fn seed_with_superuser(token: &str) -> Result<(), String> {
    let (list_status, list_body) = http_request(
        "GET",
        "/api/collections/users/records?perPage=1&skipTotal=0",
        Some(token),
        None,
    )?;
    if list_status != 200 {
        return Err(format!("Gagal memeriksa daftar pengguna awal (HTTP {}).", list_status));
    }
    let list_json: Value = serde_json::from_str(&list_body)
        .map_err(|_| "Respons daftar pengguna awal tidak valid.".to_string())?;
    let total_items = list_json
        .get("totalItems")
        .and_then(Value::as_u64)
        .ok_or_else(|| "Kolom totalItems tidak ditemukan pada respons pengguna.".to_string())?;
    if total_items > 0 {
        return Ok(());
    }
    let payload = build_admin_payload().to_string();
    let (create_status, _) = http_request("POST", "/api/collections/users/records", Some(token), Some(&payload))?;
    if create_status != 200 && create_status != 201 {
        return Err(format!("Gagal membuat akun administrator awal (HTTP {}).", create_status));
    }
    Ok(())
}

pub fn seed_first_boot_admin(pb_exe: &Path, pb_data_dir: &Path) -> Result<(), String> {
    wait_for_health()?;

    let (email, password) = generate_ephemeral_credentials();
    run_superuser_cli(pb_exe, pb_data_dir, &["upsert", &email, &password])?;

    let mut superuser_token: Option<String> = None;
    let mut superuser_id: Option<String> = None;

    let result = (|| -> Result<(), String> {
        let auth_payload = json!({
            "identity": email,
            "password": password
        })
        .to_string();
        let (auth_status, auth_body) = http_request(
            "POST",
            "/api/collections/_superusers/auth-with-password",
            None,
            Some(&auth_payload),
        )?;
        if auth_status != 200 {
            return Err(format!(
                "Otentikasi bootstrap PocketBase gagal (HTTP {}).",
                auth_status
            ));
        }
        let auth_json: Value = serde_json::from_str(&auth_body)
            .map_err(|_| "Respons otentikasi bootstrap tidak valid.".to_string())?;
        let token = auth_json
            .get("token")
            .and_then(Value::as_str)
            .ok_or_else(|| "Token bootstrap tidak ditemukan.".to_string())?
            .to_string();
        superuser_id = auth_json
            .get("record")
            .and_then(|r| r.get("id"))
            .and_then(Value::as_str)
            .map(ToOwned::to_owned);
        superuser_token = Some(token);

        if let Some(ref tok) = superuser_token {
            seed_with_superuser(tok)?;
        }
        Ok(())
    })();

    // Always remove ephemeral superuser before returning.
    if let (Some(ref tok), Some(ref id)) = (&superuser_token, &superuser_id) {
        let _ = http_request(
            "DELETE",
            &format!("/api/collections/_superusers/records/{id}"),
            Some(tok),
            None,
        );
    }
    let _ = run_superuser_cli(pb_exe, pb_data_dir, &["delete", &email]);

    if result.is_ok() {
        let marker_path = pb_data_dir.join(SEED_MARKER_FILE);
        if marker_path.exists() {
            let _ = fs::remove_file(&marker_path);
        }
    }

    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn should_seed_truth_table() {
        assert!(should_seed(false, false));
        assert!(should_seed(false, true));
        assert!(should_seed(true, true));
        assert!(!should_seed(true, false));
    }

    #[test]
    fn admin_payload_contains_required_fields() {
        let p = build_admin_payload();
        assert_eq!(p.get("username").and_then(Value::as_str), Some("admin"));
        assert_eq!(p.get("email").and_then(Value::as_str), Some("admin@tibkam1745.local"));
        assert_eq!(p.get("name").and_then(Value::as_str), Some("Administrator"));
        assert_eq!(p.get("role").and_then(Value::as_str), Some("admin"));
        assert_eq!(p.get("status").and_then(Value::as_bool), Some(true));
        assert_eq!(p.get("emailVisibility").and_then(Value::as_bool), Some(true));
        assert_eq!(p.get("verified").and_then(Value::as_bool), Some(true));
        assert!(p.get("password").and_then(Value::as_str).is_some_and(|s| !s.is_empty()));
        assert_eq!(p.get("password"), p.get("passwordConfirm"));
    }

    #[test]
    fn parses_plain_and_chunked_http_responses() {
        let plain = b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{\"code\":200}";
        assert_eq!(
            parse_http_response(plain).ok(),
            Some((200, "{\"code\":200}".to_string()))
        );

        let chunked = b"HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\nc\r\n{\"code\":200}\r\n0\r\n\r\n";
        assert_eq!(
            parse_http_response(chunked).ok(),
            Some((200, "{\"code\":200}".to_string()))
        );
    }
}
