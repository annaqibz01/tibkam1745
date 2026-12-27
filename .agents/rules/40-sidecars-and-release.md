# 40 - Sidecars & Release

## Sidecar Inventory

| Sidecar | Source | Binary Output | Interface / Notes |
| --- | --- | --- | --- |
| PocketBase | Bundled binary (`v0.39.5`) | `src-tauri/bin/pocketbase.exe` | HTTP `127.0.0.1:8090`; copies template `koleksi_awal.db` on first run |
| Printer Service | `sidecars/printer-service/` | `src-tauri/bin/printer_service.exe` | Win32 `gdi32.dll` / `winspool.drv`; stdin JSON (`printerName`, `imageBase64`) |
| Photo Processor | `sidecars/photo-processor/` | `src-tauri/bin/photo_processor.exe` | Worker pool (`--file`, `--jobs`); stdout JSON |

## Rebuild Workflow

- Run `make sidecars` on Windows to rebuild both Go sidecars into `src-tauri/bin/`.
- `printer-service` depends on Win32 system DLLs and is Windows-only `[ENFORCED]`.
- NSIS installer uses `installMode: currentUser` (Windows-only primary release target) `[ENFORCED]`.
- Add explicit version flags or build metadata to Go sidecars for runtime diagnostics `[TARGET]`.

## Version Parity & Tagging

- Keep versions synchronized across all three manifests (currently `1.8.0`, tag `v1.8.0`) `[ENFORCED]`:
  - `package.json`
  - `src-tauri/Cargo.toml`
  - `src-tauri/tauri.conf.json`
- Annotated release tags (`vX.Y.Z`) on `main` trigger `.github/workflows/release.yml` (requires repository secret `KOLEKSI_AWAL_DB_BASE64`) `[ENFORCED]`.

## Release Bundle Mapping

- `src-tauri/tauri.conf.json` `bundle.resources` maps from the unified root:
  - `bin/pocketbase.exe` -> `bin/pocketbase.exe`
  - `bin/koleksi_awal.db` -> `bin/koleksi_awal.db`
  - `bin/printer_service.exe` -> `bin/printer_service.exe`
  - `bin/photo_processor.exe` -> `bin/photo_processor.exe`
  - `../pb_migrations/*` -> `pb_migrations/`
  - `../pb_hooks/*` -> `pb_hooks/`
- Never commit compiled binaries under `src-tauri/bin/` into Git `[ENFORCED]`.
