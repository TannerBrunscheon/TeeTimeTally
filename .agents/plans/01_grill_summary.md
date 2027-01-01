---
phase: architect
step: 1_grill
status: complete
timestamp: 2027-01-01T17:10:00-06:00
source: n/a
issue: 119
---

## Resolved Decisions
- **Scope & `#117` Sequencing (Option B):** Migrate `TeeTimeTally.Web` from Bootstrap 5 CSS+JS to **Tailwind CSS v4** (`tailwindcss` + `@tailwindcss/vite`), pull native **`<dialog>`** (`AddMembersModal.vue`, `CreateGolferModal.vue`) and **Popover / Vue-state nav** (`App.vue`) from `#117` directly into `#119`, and replace `bootstrap-icons` with **`@lucide/vue`**.
- **Slice Strategy (Option A):** 4 stacked slices with temporary Bootstrap coexistence until Slice 4 removes `bootstrap` and `bootstrap-icons` so every intermediate PR builds and renders cleanly.
- **Preflight Strategy (Option A):** Import Tailwind `theme.css` + `utilities.css` without Preflight during Slices 1–3 so Bootstrap base resets stay undisturbed on unmigrated pages; switch to full `@import "tailwindcss";` (with Preflight) in Slice 4 when `bootstrap` is uninstalled.
- **Design Tokens:** Define Augusta National tokens (`--augusta-green`, `--augusta-pine`, `--augusta-sage`, `--masters-gold`, `--masters-gold-deep`, `--clubhouse-cream`, `--clubhouse-border`, `--clubhouse-ink`, `Playfair Display`, `Inter`, `tabular-nums`) as first-class `@theme` tokens in `TeeTimeTally.Web/src/assets/theme.css`, plus lean semantic `@layer components` primitives (`.card-augusta`, `.btn-primary`, `.btn-outline-primary`, `.btn-gold`, `.btn-danger`, `.status-badge`, `.rollover-callout`, `.trophy-card`, `.input-augusta`, `.select-augusta`, `.table-augusta`).

## Affected Modules
- `TeeTimeTally.Web/package.json`, `package-lock.json`, `vite.config.ts`, `src/main.ts`, `src/assets/theme.css`
- All 25 `.vue` files under `TeeTimeTally.Web/src/`
- `TeeTimeTally.Web/src/composables/useStatusBadges.ts` (verify badge class names match `.status-badge` variants)
- `TeeTimeTally.Web/AGENTS.md` and docs referencing Bootstrap 5

## Risk Zones
- **Visual Regressions on Sticky Scorecard:** `Scorecard.vue` uses a sticky team column, `tabular-nums`, and mobile touch ergonomics — verify carefully after removing Bootstrap table styles.
- **Native `<dialog>` Accessibility & Backdrop:** Replace Bootstrap modal styling cleanly with `<dialog>`, `showModal()`, `::backdrop`, Escape close, and proper Vue open/close state sync.
- **Popover / Mobile Menu UX (`App.vue`):** Ensure keyboard/outside-click dismissal and active-route styling remain smooth on desktop and mobile.
- **Final Preflight Switch (Slice 4):** Turning on Tailwind Preflight when removing Bootstrap can shift default margins/button cursors/borders; inspect every page after uninstalling Bootstrap.

## Open Items
- Update `#117` notes after `#119` merges to reflect that native `<dialog>` and Popover are already delivered.
- No new glossary terms or ADRs required.
