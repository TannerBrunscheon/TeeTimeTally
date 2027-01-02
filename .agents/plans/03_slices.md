---
phase: architect
step: 3_slices
status: complete
timestamp: 2027-01-01T17:10:30-06:00
source: .agents/plans/02_prd.md
issue: 119
total_slices: 4
approved_by_human: true
---

## Slice 1: Tailwind v4, @lucide/vue & Augusta @theme Primitives
- **Type**: AFK
- **Blocked by**: None
- **Acceptance criteria**:
  - [x] `tailwindcss`, `@tailwindcss/vite`, and `@lucide/vue` are installed in `TeeTimeTally.Web/package.json`.
  - [x] `@tailwindcss/vite` is registered in `TeeTimeTally.Web/vite.config.ts`.
  - [x] `TeeTimeTally.Web/src/assets/theme.css` imports Tailwind `theme.css` + `utilities.css` without Preflight (Bootstrap coexistence) and defines Augusta National `@theme` tokens plus semantic primitives (`.card-augusta`, `.btn-augusta`, `.btn-augusta-outline`, `.btn-gold`, `.btn-augusta-danger`, `.input-augusta`, `.select-augusta`, `.table-augusta`, `.alert-augusta-*`, `.status-badge` variants, `.rollover-callout`, `.trophy-card`).
  - [x] `npm --prefix TeeTimeTally.Web run test`, `check:types`, `lint:oxlint`, and `build` pass cleanly.

## Slice 2: App Shell (Popover + Mobile Nav), Shared Components, Home, Profile, Admin & Courses
- **Type**: AFK
- **Blocked by**: Slice 1
- **Acceptance criteria**:
  - [x] `App.vue` uses a native HTML Popover user menu and Vue-state responsive mobile nav with zero `data-bs-*` attributes and `@lucide/vue` icons.
  - [x] `PaginationFooter.vue`, `ReportTableHeader.vue`, `HomeView.vue`, `ProfileView.vue`, `AdminDashboardView.vue`, `CoursesIndexView.vue`, `CreateCourseView.vue`, and `CourseOverviewView.vue` are migrated to Tailwind v4 + `@lucide/vue`.
  - [x] Zero `bi-` icon classes or `data-bs-` attributes remain in the migrated files.
  - [x] `test`, `check:types`, `lint:oxlint`, and `build` pass cleanly.

## Slice 3: Groups, GroupDetail & Native <dialog> Modals
- **Type**: AFK
- **Blocked by**: Slice 2
- **Acceptance criteria**:
  - [x] `AddMembersModal.vue` and `CreateGolferModal.vue` use native HTML `<dialog>` (`showModal()`, `::backdrop`, Escape dismissal) with `@lucide/vue` icons and Tailwind v4 styling.
  - [x] `GroupsIndexView.vue`, `CreateGroupView.vue`, `GroupDetailView.vue`, `GroupYearEndReport.vue`, `GroupInfoCard.vue`, `GroupMembersCard.vue`, `GroupRoundHistoryCard.vue`, `GroupYearReportsSection.vue`, and `FinancialEditorCard.vue` are migrated to Tailwind v4 + `@lucide/vue`.
  - [x] Zero `bi-` icon classes or `data-bs-` attributes remain in `src/views/Groups/**`.
  - [x] `test`, `check:types`, `lint:oxlint`, and `build` pass cleanly.

## Slice 4: Rounds Views, Remove Bootstrap, Enable Preflight & Docs Sync
- **Type**: AFK
- **Blocked by**: Slice 3
- **Acceptance criteria**:
  - [ ] `CreateRoundView.vue`, `RoundOverviewView.vue`, `Scorecard.vue` (preserving sticky team column, `tabular-nums`, mobile touch ergonomics), `FinalizationControls.vue`, and `PayoutSummary.vue` are migrated to Tailwind v4 + `@lucide/vue`.
  - [ ] `theme.css` switches to full `@import "tailwindcss";` (enabling Preflight) and removes all `--bs-*` overrides.
  - [ ] `bootstrap` and `bootstrap-icons` imports and dependencies are removed from `src/main.ts` and `package.json` / `package-lock.json`.
  - [ ] Zero `bootstrap`, `bootstrap-icons`, `bi-`, or `data-bs-` references remain in `TeeTimeTally.Web/src/` or `package.json`.
  - [ ] `TeeTimeTally.Web/AGENTS.md` and `docs/quality/CHANGELOG.md` are updated to document Tailwind CSS v4, `@lucide/vue`, and native `<dialog>` / Popover conventions.
  - [ ] `test`, `check:types`, `lint:oxlint`, and `build` pass cleanly; visual smoke checklist provided for human sign-off.
