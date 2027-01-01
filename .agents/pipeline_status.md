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
| **Session Count** | 2 |
| **Last Architecture Sweep** | 0 |
| **Authorized Scope** | `(none)` |

---

## Current Mission
> *"**TeeTimeTally LFE Framework Active.** Product specs, HTTP/Auth contracts, ADRs, roadmap proposals, and Railway/local runbooks live in `docs/`, and GitHub Issue Board tracking is wired via `.agents/scripts/gh_project.py`. Start your next session with `/lfe-boot`."*

### Active Constraints
1. **Docs-First:** `docs/` and `docs/glossary.md` are the Single Source of Truth.
2. **AuthN vs. AuthZ Split:** Auth0 SPA PKCE is authentication only; PostgreSQL (`golfers.is_system_admin`, `group_members.is_scorer`) enforces all authorization.
3. **No Cowboy Coding:** Major changes run Architect -> Builder -> Inspector -> Archivist; minor fixes (max 3 files) route via `/lfe-scout`.
4. **GitHub Issue Board Sync:** Reference `#<issue>` (`Refs #<issue>` on `develop`; `Closes #<issue>` on `main`) and sync statuses via `.agents/scripts/gh_project.py`.
5. **Skill Authority:** Brain types `/lfe-boot`, `/lfe-whats-next`, `/lfe-scout`, `/lfe-extract-domain`, or `LFE-FORCE`.

## Recent Missions (max 3 — full history: [docs/quality/CHANGELOG.md](../docs/quality/CHANGELOG.md) → [docs/archive/changelog-history.md](../docs/archive/changelog-history.md))
- `#113` — Infrastructure Hardening: Docker, PG 18, Caddy CSP/Rate-Limiting, Railway IaC, CI/CD & Docs (stacked PRs `#121`, `#122`, Slice 3 PR, 2026-12-31)
- `LFE` — Adopted Library-First Engineering (LFE) framework, Kilo config, GitHub Issue Board CLI & lifecycle workflow, and full `docs/` library; retired `docs/kanban/` (2026-12-31)
- `016` — Rename `Vue` to `UI` & Manage `API_INTERNAL_URL` in `.railway/railway.ts` (PR #54, 2026-12-01)

---

## Navigation
- **Floor Map:** [docs/README.md](../docs/README.md)
- **Domain Glossary:** [docs/glossary.md](../docs/glossary.md)
- **User Manual:** [docs/user-manual.md](../docs/user-manual.md)
- **Roadmap & Issues:** [docs/strategy/roadmap.md](../docs/strategy/roadmap.md) · [GitHub Issue Board](https://github.com/TannerBrunscheon/TeeTimeTally/issues)
- **What's Next:** Run `/lfe-whats-next`
