# 00 - Code Quality & Engineering Standards

- **Profile**: Polyglot (`Web/SaaS` + `Rust/Systems` + `Go` + `PocketBase`).
- **Primary Platform**: Windows desktop (Tauri v2 + NSIS `currentUser`).
- **UI Copy Language**: Indonesian (follow `UI_RULES.md`, Workstation Zinc dark theme, keyboard-first).
- **Formatting Rule**: Zero emojis in source code, comments, logs, commits, or rules.

## Maintainability Targets (SIG)

- File size ceiling on new or decomposed source files: `<= 250` lines target, `<= 350` hard cap `[TARGET]`.
- Exempt generated schema types: `src/types/pocketbase-types.ts` `[N/A]`.
- Known baseline debt: 26 existing files exceed 250 lines; 4 exceed 350 lines `[TARGET]`.
- Function length `<= 40-60` lines `[TARGET]`.
- Cyclomatic complexity `<= 10` per function `[TARGET]`.
- Parameter count `<= 4-5` per function (prefer typed option objects for more) `[TARGET]`.
- Code duplication `< 3-5%` across modules `[TARGET]`.

## Reliability & Static Safety (NASA/JPL)

- TypeScript strict mode (`strict: true`, unused locals/params checks) via `tsconfig.json` `[ENFORCED]`.
- Zero `any` in TypeScript (baseline debt: 35 existing hits) `[TARGET]`.
- Rust `clippy -D warnings` and `rustfmt --check` `[TARGET]`.
- Zero bare `unwrap()` or `expect()` in production Rust paths (baseline: 2 `.expect()` in `src-tauri/src/lib.rs`) `[TARGET]`.
- Go `gofmt -l .` clean and `go vet ./...` passing with explicit error checks `[TARGET]`.
- Explicit timeouts on all sidecar, printer, and HTTP I/O calls `[TARGET]`.
  - Known gap: `src-tauri/src/services/printer.rs` calls `wait_with_output()` with no timeout.

## Accessibility & UX Baseline

- WCAG 2.2 AA contrast, focus indicators, and keyboard operability `[TARGET]`.
- Preserve `UI_RULES.md` layout and Workstation Zinc token conventions for all Indonesian UI screens `[ENFORCED]`.
