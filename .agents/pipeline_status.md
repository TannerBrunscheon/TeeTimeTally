# LFE Mission Control (Entrance Card)

> Bounded by the **entrance-card retention rule** (`GOVERNANCE.md` § Retention Policy): current state only · <= 12,000 chars · <= 3 pointers under Recent Missions · full history lives in `docs/quality/CHANGELOG.md`.

| Category | Status / Value |
| :--- | :--- |
| **Integrity Score** | 🟢 [Integrity: 100%] |
| **Mission State** | [ACTIVE] |
| **Active Persona** | Architect |
| **Active Mission** | `#119` — Migrate Frontend from Bootstrap 5 to Tailwind CSS v4 (+ `@lucide/vue`, native `<dialog>` / Popover) |
| **Pipeline Phase** | 1 — Architect (Step 3: Slicing) |
| **Coordination Files** | `branch_prep ✅` · `01_grill ✅` · `02_prd ✅` · `03_slices ⏳` · `plan ⬜` · `plan_critique ⬜` |
| **Session Count** | 3 |
| **Last Architecture Sweep** | 0 |
| **Authorized Scope** | `docs/**`, `docs/glossary.md`, `.agents/plans/**` (Architect read-only on code) |

---

## Current Mission
> *"**#119 — Migrate Frontend from Bootstrap 5 to Tailwind CSS v4.** Grill and PRD complete (4 stacked slices, `@lucide/vue`, native `<dialog>` & Popover). Awaiting slice approval."*

### Active Constraints
1. **Docs-First:** `docs/` and `docs/glossary.md` are the Single Source of Truth.
2. **AuthN vs. AuthZ Split:** Auth0 SPA PKCE is authentication only; PostgreSQL (`golfers.is_system_admin`, `group_members.is_scorer`) enforces all authorization.
3. **No Cowboy Coding:** Major changes run Architect -> Builder -> Inspector -> Archivist; minor fixes (max 3 files) route via `/lfe-scout`.
4. **GitHub Issue Board Sync:** Reference `#<issue>` (`Refs #<issue>` on `develop`; `Closes #<issue>` on `main`) and sync statuses via `.agents/scripts/gh_project.py`.
5. **Skill Authority:** Brain types `/lfe-boot`, `/lfe-whats-next`, `/lfe-scout`, `/lfe-extract-domain`, or `LFE-FORCE`.

## Recent Missions (max 3 — full history: [docs/quality/CHANGELOG.md](../docs/quality/CHANGELOG.md) → [docs/archive/changelog-history.md](../docs/archive/changelog-history.md))
- `#115` — Architecture Improvements: Pure Validators, Auth PreProcessor, Global `ProblemDetails`, `V6`/`V7`, `UNNEST`, OpenAPI Typegen, `Testcontainers`+Flyway & `vitest` (stacked PRs `#132`–`#135`, `#137`, 2027-01-01)
- `#113` — Infrastructure Hardening: Docker, PG 18, Caddy CSP/Rate-Limiting, Railway IaC, CI/CD & Docs (stacked PRs `#121`, `#122`, `#124`; prod release `#131`, 2027-01-01)
- `LFE` — Adopted Library-First Engineering (LFE) framework, Kilo config, GitHub Issue Board CLI & lifecycle workflow, and full `docs/` library; retired `docs/kanban/` (2026-12-31)

---

## Navigation
- **Floor Map:** [docs/README.md](../docs/README.md)
- **Domain Glossary:** [docs/glossary.md](../docs/glossary.md)
- **User Manual:** [docs/user-manual.md](../docs/user-manual.md)
- **Roadmap & Issues:** [docs/strategy/roadmap.md](../docs/strategy/roadmap.md) · [GitHub Issue Board](https://github.com/TannerBrunscheon/TeeTimeTally/issues)
- **What's Next:** Run `/lfe-whats-next`