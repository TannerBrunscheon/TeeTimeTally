# LFE Mission Control (Entrance Card)

> Bounded by the **entrance-card retention rule** (`GOVERNANCE.md` § Retention Policy): current state only · <= 12,000 chars · <= 3 pointers under Recent Missions · full history lives in `docs/quality/CHANGELOG.md`.

| Category | Status / Value |
| :--- | :--- |
| **Integrity Score** | 🟢 [Integrity: 100%] |
| **Mission State** | [MISSION COMPLETE] |
| **Active Persona** | None |
| **Active Mission** | (none) |
| **Pipeline Phase** | Idle |
| **Coordination Files** | (none) |
| **Session Count** | 4 |
| **Last Architecture Sweep** | 0 |
| **Authorized Scope** | `(none)` |

---

## Current Mission
> *"**TeeTimeTally LFE Framework Active.** Issue `#119` completed across 4 stacked PRs (`#138`, `#139`, `#141` + Slice 4 PR). Start your next session with `/lfe-boot`."*

### Active Constraints
1. **Docs-First:** `docs/` and `docs/glossary.md` are the Single Source of Truth.
2. **AuthN vs. AuthZ Split:** Auth0 SPA PKCE is authentication only; PostgreSQL (`golfers.is_system_admin`, `group_members.is_scorer`) enforces all authorization.
3. **No Cowboy Coding:** Major changes run Architect -> Builder -> Inspector -> Archivist; minor fixes (max 3 files) route via `/lfe-scout`.
4. **GitHub Issue Board Sync:** Reference `#<issue>` (`Refs #<issue>` on `develop`; `Closes #<issue>` on `main`) and sync statuses via `.agents/scripts/gh_project.py`.
5. **Skill Authority:** Brain types `/lfe-boot`, `/lfe-whats-next`, `/lfe-scout`, `/lfe-extract-domain`, or `LFE-FORCE`.

## Recent Missions (max 3 — full history: [docs/quality/CHANGELOG.md](../docs/quality/CHANGELOG.md) → [docs/archive/changelog-history.md](../docs/archive/changelog-history.md))
- `#119` — Migrate Frontend from Bootstrap 5 to Tailwind CSS v4 + `@lucide/vue` + native `<dialog>` / Popover (stacked PRs `#138`, `#139`, `#141` + Slice 4 PR, 2027-01-01)
- `#115` — Architecture Improvements: Pure Validators, Auth PreProcessor, Global `ProblemDetails`, `V6`/`V7`, `UNNEST`, OpenAPI Typegen, `Testcontainers`+Flyway & `vitest` (stacked PRs `#132`–`#135`, `#137`, 2027-01-01)
- `#113` — Infrastructure Hardening: Docker, PG 18, Caddy CSP/Rate-Limiting, Railway IaC, CI/CD & Docs (stacked PRs `#121`, `#122`, `#124`; prod release `#131`, 2027-01-01)

---

## Navigation
- **Floor Map:** [docs/README.md](../docs/README.md)
- **Domain Glossary:** [docs/glossary.md](../docs/glossary.md)
- **User Manual:** [docs/user-manual.md](../docs/user-manual.md)
- **Roadmap & Issues:** [docs/strategy/roadmap.md](../docs/strategy/roadmap.md) · [GitHub Issue Board](https://github.com/TannerBrunscheon/TeeTimeTally/issues)
- **What's Next:** Run `/lfe-whats-next`