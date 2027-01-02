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
| **Session Count** | 5 |
| **Last Architecture Sweep** | 5 |
| **Authorized Scope** | `(none)` |

---

## Current Mission
> *"**TeeTimeTally LFE Framework Active.** Issue `#117` completed on branch `feat/117-modern-web-guidance`. Hygiene sweep due (Session 5). Start your next session with `/lfe-boot`."*

### Active Constraints
1. **Docs-First:** `docs/` and `docs/glossary.md` are the Single Source of Truth.
2. **AuthN vs. AuthZ Split:** Auth0 SPA PKCE is authentication only; PostgreSQL (`golfers.is_system_admin`, `group_members.is_scorer`) enforces all authorization.
3. **No Cowboy Coding:** Major changes run Architect -> Builder -> Inspector -> Archivist; minor fixes (max 3 files) route via `/lfe-scout`.
4. **GitHub Issue Board Sync:** Reference `#<issue>` (`Refs #<issue>` on `develop`; `Closes #<issue>` on `main`) and sync statuses via `.agents/scripts/gh_project.py`.
5. **Skill Authority:** Brain types `/lfe-boot`, `/lfe-whats-next`, `/lfe-scout`, `/lfe-extract-domain`, or `LFE-FORCE`.

## Recent Missions (max 3 — full history: [docs/quality/CHANGELOG.md](../docs/quality/CHANGELOG.md) → [docs/archive/changelog-history.md](../docs/archive/changelog-history.md))
- `#117` — Modern Web Guidance Improvements: `ConfirmDialog`, native `<dialog>` `closedby`, CSS Anchor Positioning, Skip Link, `aria-sort`, Scorecard A11y, `Intl.Collator` & `toSorted()` (branch `feat/117-modern-web-guidance`, 2027-01-01)
- `#119` — Migrate Frontend from Bootstrap 5 to Tailwind CSS v4 + `@lucide/vue` + native `<dialog>` / Popover (stacked PRs `#138`, `#139`, `#141`, `#142`, 2027-01-01)
- `#115` — Architecture Improvements: Pure Validators, Auth PreProcessor, Global `ProblemDetails`, `V6`/`V7`, `UNNEST`, OpenAPI Typegen, `Testcontainers`+Flyway & `vitest` (stacked PRs `#132`–`#135`, `#137`, 2027-01-01)

---

## Navigation
- **Floor Map:** [docs/README.md](../docs/README.md)
- **Domain Glossary:** [docs/glossary.md](../docs/glossary.md)
- **User Manual:** [docs/user-manual.md](../docs/user-manual.md)
- **Roadmap & Issues:** [docs/strategy/roadmap.md](../docs/strategy/roadmap.md) · [GitHub Issue Board](https://github.com/TannerBrunscheon/TeeTimeTally/issues)
- **What's Next:** Run `/lfe-whats-next`