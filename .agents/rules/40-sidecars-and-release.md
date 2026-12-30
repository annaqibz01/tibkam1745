# 40 - Sidecars & Release

## Sidecar Inventory

| Sidecar | Source | Binary Output | Interface / Notes |
| --- | --- | --- | --- |
| PocketBase | Bundled binary (`v0.39.5`) | `src-tauri/bin/pocketbase.exe` | HTTP `127.0.0.1:8090`; `--migrationsDir` + `--hooksDir`; first-boot admin via `pb_hooks/first_boot_setup.pb.js` |
| Printer Service | `sidecars/printer-service/` | `src-tauri/bin/printer_service.exe` | Win32 `gdi32.dll` / `winspool.drv`; stdin JSON (`printerName`, `imageBase64`) |
| Photo Processor | `sidecars/photo-processor/` | `src-tauri/bin/photo_processor.exe` | Worker pool (`--file`, `--jobs`); stdout JSON |

## Rebuild Workflow

- Run `make sidecars` on Windows to rebuild both Go sidecars into `src-tauri/bin/`.
- `printer-service` depends on Win32 system DLLs and is Windows-only `[ENFORCED]`.
- NSIS installer uses `installMode: currentUser` and `webviewInstallMode: { type: "skip" }` (removes embedded WebView2 bootstrapper trigger on Windows 11 / `v1.7.x` machines; note binaries remain unsigned and may still trigger Smart App Control if downloaded with Mark of the Web) `[ENFORCED]`.
- `src-tauri/.cargo/config.toml` enables static MSVC CRT (`+crt-static`) for `x86_64-pc-windows-msvc` release builds `[ENFORCED]`.
- Release logging writes to `%LOCALAPPDATA%\com.tibkam1745\logs\` (`tibkam1745.log` via `tauri-plugin-log` and `pocketbase.log` via piped stdout/stderr reader threads) `[ENFORCED]`.
- Add explicit version flags or build metadata to Go sidecars for runtime diagnostics `[TARGET]`.

## Version Parity & Tagging

- Keep versions synchronized across all three manifests (currently `1.8.5`, tag `v1.8.5`) `[ENFORCED]`:
  - `package.json`
  - `src-tauri/Cargo.toml`
  - `src-tauri/tauri.conf.json`
- Annotated release tags (`vX.Y.Z`) on `main` trigger `.github/workflows/release.yml` (no database secret required) `[ENFORCED]`.

## Release Bundle Mapping

- `src-tauri/tauri.conf.json` `bundle.resources` maps from the unified root:
  - `bin/pocketbase.exe` -> `bin/pocketbase.exe`
  - `bin/printer_service.exe` -> `bin/printer_service.exe`
  - `bin/photo_processor.exe` -> `bin/photo_processor.exe`
  - `../pb_migrations/*` -> `pb_migrations/`
  - `../pb_hooks/*` -> `pb_hooks/`
- Never commit compiled binaries under `src-tauri/bin/` into Git `[ENFORCED]`.
