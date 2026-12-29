# 30 - Testing & Delivery

## Verified Quiet CLI Gates (Windows PowerShell, Unified Root)

Run from `D:\project\tibkam1745`:

```powershell
# TypeScript typecheck
npx tsc --noEmit

# Rust check
Push-Location -LiteralPath "src-tauri"; cargo check --quiet; Pop-Location

# Go sidecars vet + format check
Push-Location -LiteralPath "sidecars\printer-service"; go vet ./...; gofmt -l .; Pop-Location
Push-Location -LiteralPath "sidecars\photo-processor"; go vet ./...; gofmt -l .; Pop-Location
```

- `package.json` currently lacks `lint`, `test`, `format`, and `typecheck` npm scripts `[TARGET]`.
- Avoid running `npm run build` blindly if `automationPlugin()` in `vite.config.ts` rewrites tracked `contexts/*.txt` files.

## Test Coverage Baseline

- Frontend unit/integration tests: `0` `[TARGET]`.
- Rust unit/integration tests: `0` (verify PocketBase first-boot setup hook via isolated `$env:TEMP` smoke test on port `18099`) `[TARGET]`.
- Go sidecar unit tests: `0` `[TARGET]`.

## Delivery & Git Workflow

- Commit messages: English Conventional Commits (`<type>(<scope>): <summary>`) `[ENFORCED]`.
- Line endings managed by `.gitattributes` (LF default; CRLF for `*.bat`, `*.cmd`, `*.ps1`; binary assets explicit) `[ENFORCED]`.
- Never run `git add --renormalize .` without explicit approval `[ENFORCED]`.
- Verify `git diff --cached --check` is clean before committing `[ENFORCED]`.
- Protect `main` by working on feature branches; no direct push or tagging without review `[ENFORCED]`.
- Retry cap: max 3 surgical fix attempts per failing gate before stopping and reporting.

## Top 3 P1 Guardrails Backlog

1. Quiet pre-push/CI workflow running `tsc --noEmit`, `cargo check`/`clippy`, and `go vet ./...` via `.github/workflows/ci.yml` `[ENFORCED]`.
2. Strict Tauri CSP, scoped `capabilities/default.json` `windows`, and spawn timeout in `services/printer.rs` `[TARGET]`.
3. Baseline unit tests for Go sidecars and pure TypeScript utilities (plus evaluating retirement of `automationPlugin()` / `contexts/*.txt`) `[TARGET]`.
