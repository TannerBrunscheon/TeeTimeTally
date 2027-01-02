---
phase: architect
step: 2_prd
status: complete
timestamp: 2027-01-01T17:10:00-06:00
source: .agents/plans/01_grill_summary.md
issue: 119
---

## Problem Statement
`TeeTimeTally.Web` currently relies on Bootstrap 5 (CSS + JS bundle) and `bootstrap-icons` CSS, layering Augusta National styling on top via `--bs-*` variable overrides. This adds unnecessary runtime CSS/JS weight, blocks `#118` (Augusta Dark Mode & SPA View Transitions) from using clean native design tokens, and requires JS modal/dropdown scaffolding instead of modern native `<dialog>` and Popover primitives.

## Solution
Migrate `TeeTimeTally.Web` incrementally across 4 stacked slices from Bootstrap 5 + `bootstrap-icons` to **Tailwind CSS v4** (`@tailwindcss/vite`) + **`@lucide/vue`** + **native `<dialog>` / Popover**:
- Define first-class Augusta National `@theme` tokens and lean semantic component primitives in `theme.css`.
- Coexist cleanly during Slices 1–3 (importing Tailwind theme + utilities without Preflight so unmigrated Bootstrap views stay visually intact).
- Pull native `<dialog>` modals and Popover user dropdown directly from `#117` so no throwaway Tailwind overlay code is written.
- Switch to full `@import "tailwindcss";` (with Preflight), remove `bootstrap` and `bootstrap-icons` packages/imports, and update frontend docs in Slice 4.

## User Stories
1. As a **Golfer**, I want TeeTimeTally to load fast with crisp Augusta National colors, `Playfair Display` headings, `tabular-nums` on scores/currency, and tree-shaken inline SVG icons, so that mobile scorecard use feels snappy and polished.
2. As a **Group Scorer**, I want Add Members and Create Golfer modals to use native accessible `<dialog>` behavior (backdrop, Escape to close, focus containment) and the header user menu to dismiss smoothly, so that modals and menus feel native on desktop and mobile.
3. As a **Maintainer**, I want first-class Tailwind v4 `@theme` tokens instead of `--bs-*` overrides and zero Bootstrap runtime dependency, so that `#118` (dark mode & view transitions) builds cleanly on semantic tokens.

## Implementation Decisions
- **Tailwind v4 & Icon Setup:** Add `tailwindcss`, `@tailwindcss/vite`, and `@lucide/vue` to the web workspace; register the Vite plugin; define Augusta National `@theme` tokens and semantic primitives in the theme stylesheet.
- **Coexistence & Preflight Toggle:** Import Tailwind theme + utilities without Preflight during Slices 1–3 while Bootstrap remains installed; switch to full Tailwind import (with Preflight) in Slice 4 once Bootstrap CSS/JS and `bootstrap-icons` are removed.
- **Native Overlays (`#117` pull-in):** Use HTML `<dialog>` (`showModal()` / `close()` / `::backdrop` / Escape) for both group modals, HTML Popover (or accessible disclosure) for the header user menu, and Vue state for the responsive mobile navbar menu.
- **Template Migration Order:**
  - Slice 1: Build/token/icon setup (`theme.css`, `vite.config.ts`, `package.json`)
  - Slice 2: App shell (`App.vue`), shared components (`PaginationFooter`, `ReportTableHeader`), Home, Profile, Admin, Courses
  - Slice 3: Groups, GroupDetail (including native `<dialog>` modals), GroupYearEndReport
  - Slice 4: Rounds (preserving sticky `Scorecard` column, `tabular-nums`, mobile touch ergonomics), remove `bootstrap` + `bootstrap-icons`, enable Preflight, update `TeeTimeTally.Web/AGENTS.md` and architecture docs

## Testing Decisions
- Every slice must pass `npm --prefix TeeTimeTally.Web run test`, `check:types`, `lint:oxlint` (0 warnings, 0 errors), and `build` (`vue-tsc --build` + `vite build`).
- Slice 4 verifies zero remaining `bootstrap` / `bootstrap-icons` / `bi-` / `data-bs-` references across `TeeTimeTally.Web/src/` and `package.json`.
- Note: Visual sign-off checklist provided for desktop & mobile verification across Home, Groups, Group Detail, Round Scorecard, Payout Summary, Year-End Report, Courses, Profile, and Admin.

## Out of Scope
- Augusta Dark Mode & SPA View Transitions (`#118`).
- Backend API or PostgreSQL schema changes.
- Non-overlay accessibility/form polish remaining in `#117`.
