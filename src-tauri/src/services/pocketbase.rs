use std::fs::{self, OpenOptions};
use std::io::{BufRead, BufReader, Write};
use std::net::TcpListener;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{App, Manager};

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;
#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

const POCKETBASE_ADDR: &str = "127.0.0.1:8090";
const MAX_LOG_BYTES: u64 = 5 * 1024 * 1024;

fn clean_windows_path(path: &Path) -> PathBuf {
    let raw = path.to_string_lossy();
    if let Some(stripped) = raw.strip_prefix(r"\\?\") {
        PathBuf::from(stripped)
    } else {
        path.to_path_buf()
    }
}

fn resolve_resource_subdir(resource_dir: &Path, name: &str) -> PathBuf {
    if cfg!(debug_assertions) {
        return PathBuf::from(format!("../{}", name));
    }
    let up_path = resource_dir.join("_up_").join(name);
    if up_path.exists() {
        return clean_windows_path(&up_path);
    }
    clean_windows_path(&resource_dir.join(name))
}

fn validate_runtime_paths(
    pocketbase_exe: &Path,
    pb_migrations_dir: &Path,
    pb_hooks_dir: &Path,
) -> Result<(), String> {
    if !pocketbase_exe.is_file() {
        return Err(format!(
            "File database lokal (pocketbase.exe) tidak ditemukan di: {}",
            pocketbase_exe.display()
        ));
    }
    if !pb_migrations_dir.is_dir() {
        return Err(format!(
            "Folder migrasi database (pb_migrations) tidak ditemukan di: {}",
            pb_migrations_dir.display()
        ));
    }
    if !pb_hooks_dir.is_dir() {
        return Err(format!(
            "Folder hook server (pb_hooks) tidak ditemukan di: {}",
            pb_hooks_dir.display()
        ));
    }
    Ok(())
}

fn ensure_port_available() -> Result<(), String> {
    match TcpListener::bind(POCKETBASE_ADDR) {
        Ok(listener) => {
            drop(listener);
            Ok(())
        }
        Err(err) => Err(format!(
            "Port lokal 8090 sedang digunakan oleh aplikasi lain ({}). Tutup instance PocketBase atau aplikasi Tibkam1745 lain yang sedang berjalan, lalu coba lagi.",
            err
        )),
    }
}

fn unix_timestamp_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn open_pb_log_file(log_dir: &Path) -> Result<Arc<Mutex<fs::File>>, String> {
    if !log_dir.exists() {
        fs::create_dir_all(log_dir)
            .map_err(|e| format!("Gagal membuat folder log di {}: {}", log_dir.display(), e))?;
    }

    let log_path = log_dir.join("pocketbase.log");
    let should_truncate = fs::metadata(&log_path)
        .map(|m| m.len() > MAX_LOG_BYTES)
        .unwrap_or(false);

    let mut opts = OpenOptions::new();
    opts.create(true).write(true);
    if should_truncate {
        opts.truncate(true);
    } else {
        opts.append(true);
    }

    let mut file = opts
        .open(&log_path)
        .map_err(|e| format!("Gagal membuka file log PocketBase: {}", e))?;

    let _ = writeln!(
        file,
        "[ts={}] [lifecycle] Starting PocketBase service (log_truncated={})",
        unix_timestamp_secs(),
        should_truncate
    );

    Ok(Arc::new(Mutex::new(file)))
}

fn spawn_log_reader<R: std::io::Read + Send + 'static>(
    reader: R,
    stream_label: &'static str,
    log_file: Arc<Mutex<fs::File>>,
) {
    std::thread::spawn(move || {
        let buf_reader = BufReader::new(reader);
        for line in buf_reader.lines().map_while(Result::ok) {
            if let Ok(mut file) = log_file.lock() {
                let _ = writeln!(
                    file,
                    "[ts={}] [{}] {}",
                    unix_timestamp_secs(),
                    stream_label,
                    line
                );
            }
        }
    });
}

pub fn spawn_service(app: &App) -> Result<Child, String> {
    ensure_port_available()?;

    let app_local_data = app
        .path()
        .app_local_data_dir()
        .map_err(|e| format!("Gagal menentukan folder AppData lokal: {}", e))?;

    let pb_data_dir = clean_windows_path(&app_local_data.join("pb_data"));
    let log_dir = clean_windows_path(&app_local_data.join("logs"));

    if !pb_data_dir.exists() {
        fs::create_dir_all(&pb_data_dir)
            .map_err(|e| format!("Gagal membuat folder pb_data: {}", e))?;
    }

    let log_file = open_pb_log_file(&log_dir)?;

    let resource_dir = app
        .path()
        .resource_dir()
        .map_err(|e| format!("Gagal menentukan folder resource aplikasi: {}", e))?;

    let pocketbase_exe = clean_windows_path(&resource_dir.join("bin/pocketbase.exe"));
    let pb_migrations_dir = resolve_resource_subdir(&resource_dir, "pb_migrations");
    let pb_hooks_dir = resolve_resource_subdir(&resource_dir, "pb_hooks");

    validate_runtime_paths(&pocketbase_exe, &pb_migrations_dir, &pb_hooks_dir)?;

    log::info!(
        "Spawning PocketBase: exe={}, data={}, migrations={}, hooks={}",
        pocketbase_exe.display(),
        pb_data_dir.display(),
        pb_migrations_dir.display(),
        pb_hooks_dir.display()
    );

    let mut cmd = Command::new(&pocketbase_exe);
    cmd.arg("serve")
        .arg(format!("--http={}", POCKETBASE_ADDR))
        .arg("--dir")
        .arg(pb_data_dir.to_string_lossy().as_ref())
        .arg("--migrationsDir")
        .arg(pb_migrations_dir.to_string_lossy().as_ref())
        .arg("--hooksDir")
        .arg(pb_hooks_dir.to_string_lossy().as_ref())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());

    #[cfg(target_os = "windows")]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("Gagal menjalankan server database lokal (PocketBase): {}", e))?;

    if let Some(stdout) = child.stdout.take() {
        spawn_log_reader(stdout, "stdout", Arc::clone(&log_file));
    }
    if let Some(stderr) = child.stderr.take() {
        spawn_log_reader(stderr, "stderr", Arc::clone(&log_file));
    }

    Ok(child)
}
