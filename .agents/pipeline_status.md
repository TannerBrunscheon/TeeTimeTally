# LFE Mission Control (Entrance Card)

> Bounded by the **entrance-card retention rule** (`GOVERNANCE.md` § Retention Policy): current state only · <= 12,000 chars · <= 3 pointers under Recent Missions · full history lives in `docs/quality/CHANGELOG.md`.

| Category | Status / Value |
| :--- | :--- |
| **Integrity Score** | 🟢 [Integrity: 100%] |
| **Mission State** | [ACTIVE] |
| **Active Persona** | Builder |
| **Active Mission** | `#115` — Architecture Improvements (Slice 2: Auth PreProcessor, Single-Query Context & Global ProblemDetails) |
| **Pipeline Phase** | 2 — Builder (Slice 2 Implementation) |
| **Coordination Files** | `branch_prep ✅` · `01_grill ✅` · `02_prd ✅` · `03_slices ✅` · `plan ✅` · `plan_critique ✅` · `builder ⏳` · `tdd ⬜` |
| **Session Count** | 2 |
| **Last Architecture Sweep** | 0 |
| **Authorized Scope** | `TeeTimeTally.API/**`, `TeeTimeTally.Tests/**`, `.agents/plans/**` |

---

## Current Mission
> *"**#115 — Slice 2: Auth PreProcessor, Single-Query Context & Global ProblemDetails.** `plan_critique.md` passed (Revision 1). Implementing global exception handler, single-query `CurrentGolferService`, and `CurrentGolferPreProcessor`."*

### Active Constraints
1. **Docs-First:** `docs/` and `docs/glossary.md` are the Single Source of Truth.
2. **AuthN vs. AuthZ Split:** Auth0 SPA PKCE is authentication only; PostgreSQL (`golfers.is_system_admin`, `group_members.is_scorer`) enforces all authorization.
3. **No Cowboy Coding:** Major changes run Architect -> Builder -> Inspector -> Archivist; minor fixes (max 3 files) route via `/lfe-scout`.
4. **GitHub Issue Board Sync:** Reference `#<issue>` (`Refs #<issue>` on `develop`; `Closes #<issue>` on `main`) and sync statuses via `.agents/scripts/gh_project.py`.
5. **Skill Authority:** Brain types `/lfe-boot`, `/lfe-whats-next`, `/lfe-scout`, `/lfe-extract-domain`, or `LFE-FORCE`.

## Recent Missions (max 3 — full history: [docs/quality/CHANGELOG.md](../docs/quality/CHANGELOG.md) → [docs/archive/changelog-history.md](../docs/archive/changelog-history.md))
- `#113` — Infrastructure Hardening: Docker, PG 18, Caddy CSP/Rate-Limiting, Railway IaC, CI/CD & Docs (stacked PRs `#121`, `#122`, `#124`; prod release `#131`, 2027-01-01)
- `LFE` — Adopted Library-First Engineering (LFE) framework, Kilo config, GitHub Issue Board CLI & lifecycle workflow, and full `docs/` library; retired `docs/kanban/` (2026-12-31)
- `016` — Rename `Vue` to `UI` & Manage `API_INTERNAL_URL` in `.railway/railway.ts` (PR #54, 2026-12-01)

---

## Navigation
- **Floor Map:** [docs/README.md](../docs/README.md)
- **Domain Glossary:** [docs/glossary.md](../docs/glossary.md)
- **User Manual:** [docs/user-manual.md](../docs/user-manual.md)
- **Roadmap & Issues:** [docs/strategy/roadmap.md](../docs/strategy/roadmap.md) · [GitHub Issue Board](https://github.com/TannerBrunscheon/TeeTimeTally/issues)
- **What's Next:** Run `/lfe-whats-next`