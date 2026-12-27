# 20 - Security & Supply Chain

## Locked / High-Risk Paths (Require Explicit User Approval)

- `src-tauri/bin/*` (precompiled binaries and template database)
- `pb_data/*` (live local runtime SQLite database)
- Already-applied files in `pb_migrations/*`
- `src-tauri/tauri.conf.json` (`identifier: com.tibkam1745`, bundle/signing settings)
- `.env` (local credentials; never read, print, or commit values)
- Live backup directory: `Documents/Tibkam1745_Backups`

## OWASP Desktop & Sidecar Controls

- Localhost-only PocketBase binding: `--http=127.0.0.1:8090` in `src-tauri/src/services/pocketbase.rs` `[ENFORCED]`.
- Tauri capabilities least privilege in `src-tauri/capabilities/default.json` `[ENFORCED]` (partial: currently grants `core:*` + `dialog:allow-open` with `windows: ["*"]`; narrowing pending).
- Strict Tauri Content Security Policy (currently `"csp": null` in `src-tauri/tauri.conf.json`) `[TARGET]`.
- PocketBase API access-control rules versioned in Git via `pb_migrations/` `[ENFORCED]`.
- Command-injection and path-traversal validation before spawning sidecars or copying backup paths `[TARGET]`.
- `.env` ignored by `.gitignore` while keeping `.env.example` trackable `[ENFORCED]`.
- Automated secret scanning (`gitleaks` in `.github/workflows/ci.yml`) `[ENFORCED]`.

## OpenSSF & Supply Chain

- Committed dependency lockfiles: `package-lock.json` and `src-tauri/Cargo.lock` `[ENFORCED]`.
- Go sidecars are stdlib-only (no external modules or `go.sum` required) `[N/A]`.
- Pinned toolchain file `rust-toolchain.toml` `[TARGET]`.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) with top-level `permissions: {}` and SHA-pinned actions `[ENFORCED]`.
- Vulnerability audits (`npm audit`, `cargo audit`, `cargo deny`, `govulncheck`) `[TARGET]`.

## Host Process Safety

- Never globally terminate `node.exe` or `python.exe` on Windows dev hosts (MCP servers and IDE helpers depend on them) `[ENFORCED]`.
- Terminate only explicitly verified project-specific processes when required.
