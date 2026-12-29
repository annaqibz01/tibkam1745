# 10 - Architecture & API Boundaries

## Unified Repository Root Layout

```text
tibkam1745/
  src/                     # React 19 + TypeScript + Tailwind CSS frontend
  src-tauri/               # Tauri v2 Rust host (com.tibkam1745)
    bin/                   # Gitignored local binaries (pocketbase.exe, sidecars)
  sidecars/
    printer-service/       # Stdlib-only Go 1.26 Win32 GDI/winspool print sidecar
    photo-processor/       # Stdlib-only Go 1.26 image worker pool sidecar
  pb_migrations/           # Tracked append-only PocketBase JS migrations (48 files)
  pb_hooks/                # Tracked PocketBase JS hooks (custom_backup.pb.js, first_boot_setup.pb.js)
  pb_data/                 # Gitignored local runtime SQLite database
  pb_public/               # Gitignored non-Tauri Vite build output
  run.bat                  # Local Windows launcher for PocketBase dev server
  Makefile                 # Sidecar build, check, and Tauri helper targets
  UI_RULES.md              # UI design system & Indonesian copy guidelines
```

- `src-tauri/bin/` holds `pocketbase.exe` and Go sidecars bundled via `bundle.resources` (not `externalBin`; no target-triple suffixes); `data.db` is initialized by PocketBase migrations with `--hooksDir` active and first-boot admin creation via `pb_hooks/first_boot_setup.pb.js` + `/setup` UI wizard (zero hardcoded passwords) `[ENFORCED]`.

## Layer Boundaries (Acyclic)

- Dependency direction: React UI (`src/`) -> Tauri commands (`src-tauri/src/commands/`) -> services (`src-tauri/src/services/`) -> sidecars / PocketBase `[ENFORCED]`.
- Frontend must not shell out directly or bypass Tauri command wrappers for OS/printer/file operations `[ENFORCED]`.
- Backend services must not import UI or command layer modules `[ENFORCED]`.

## Database & Migrations (PocketBase)

- `pb_migrations/` is strictly append-only `[ENFORCED]`.
- Never edit or delete already-applied migration files; create a new timestamped migration for schema or API rule changes.
- Review PocketBase collection API access rules on every new migration before committing.

## Configuration & 12-Factor Adaptation

- Runtime `pb_data` is stored under `app_local_data_dir()` inside the Tauri app, not in the install directory `[ENFORCED]`.
- Structured stdout/stderr logging across Rust and Go sidecars `[TARGET]`.
- Environment variables:
  - `.env.example` defines `PB_URL`, `PB_EMAIL`, and `PB_PASSWORD` for `scripts/generate.js` (`npm run gen:types`).
  - Frontend runtime uses `import.meta.env.VITE_PB_URL` in `src/lib/pocketbase.ts` with fallback `http://127.0.0.1:8090`.
- Keep `.env` untracked and never print secret values in logs or tooling output `[ENFORCED]`.
