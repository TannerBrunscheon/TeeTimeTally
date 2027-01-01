---
phase: architect
step: 4_active_plan
status: complete
timestamp: 2027-01-01T17:11:00-06:00
source: .agents/plans/03_slices.md
issue: 119
slice: 1
---

## Problem Statement
`TeeTimeTally.Web` has no Tailwind CSS v4 toolchain, Augusta `@theme` tokens, semantic component primitives, or `@lucide/vue` icon library yet.

## Proposed Solution
1. Install `tailwindcss`, `@tailwindcss/vite`, and `@lucide/vue` in `TeeTimeTally.Web`.
2. Register `@tailwindcss/vite` in `TeeTimeTally.Web/vite.config.ts`.
3. Update `TeeTimeTally.Web/src/assets/theme.css`:
   - Import Tailwind `theme.css` + `utilities.css` **without Preflight** (`layer(theme)` / `layer(utilities)`) during Slices 1–3 coexistence with Bootstrap 5.
   - Define Augusta National `@theme` tokens (`--color-augusta-green`, `--color-augusta-pine`, `--color-augusta-sage`, `--color-masters-gold`, `--color-masters-gold-deep`, `--color-clubhouse-cream`, `--color-clubhouse-border`, `--color-clubhouse-ink`, `--font-serif`, `--font-sans`).
   - Add reusable semantic primitives inside `@layer components` (`.card-augusta`, `.card-augusta-header`, `.card-augusta-header-subtle`, `.card-augusta-body`, `.btn-augusta`, `.btn-augusta-outline`, `.btn-augusta-secondary`, `.btn-augusta-danger`, `.btn-augusta-ghost`, `.btn-gold`, `.btn-sm`, `.input-augusta`, `.select-augusta`, `.label-augusta`, `.table-augusta`, `.alert-augusta-danger`, `.alert-augusta-success`, `.alert-augusta-warning`, `.alert-augusta-info`, `.dialog-augusta`, `.status-badge` variants, `.rollover-callout`, `.trophy-card`, `.badge-gold`, `.badge-augusta`).
   - Keep all existing CSS rules & `--bs-*` overrides untouched during coexistence so unmigrated pages look identical until Slice 4.

## Affected Code Files
- `TeeTimeTally.Web/package.json` & `package-lock.json`
- `TeeTimeTally.Web/vite.config.ts`
- `TeeTimeTally.Web/src/assets/theme.css`

## Verification Strategy
- `npm --prefix TeeTimeTally.Web run test && check:types && lint:oxlint && build` passes cleanly with zero warnings/errors.
