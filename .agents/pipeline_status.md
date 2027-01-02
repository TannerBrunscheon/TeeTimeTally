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
> *"**TeeTimeTally LFE Framework Active.** Issue `#120` completed on branch `feat/120-clubhouse-visual-polish` (stacked on `#118`). Start your next session with `/lfe-boot`."*

### Active Constraints
1. **Docs-First:** `docs/` and `docs/glossary.md` are the Single Source of Truth.
2. **AuthN vs. AuthZ Split:** Auth0 SPA PKCE is authentication only; PostgreSQL (`golfers.is_system_admin`, `group_members.is_scorer`) enforces all authorization.
3. **No Cowboy Coding:** Major changes run Architect -> Builder -> Inspector -> Archivist; minor fixes (max 3 files) route via `/lfe-scout`.
4. **GitHub Issue Board Sync:** Reference `#<issue>` (`Refs #<issue>` on `develop`; `Closes #<issue>` on `main`) and sync statuses via `.agents/scripts/gh_project.py`.
5. **Skill Authority:** Brain types `/lfe-boot`, `/lfe-whats-next`, `/lfe-scout`, `/lfe-extract-domain`, or `LFE-FORCE`.

## Recent Missions (max 3 — full history: [docs/quality/CHANGELOG.md](../docs/quality/CHANGELOG.md) → [docs/archive/changelog-history.md](../docs/archive/changelog-history.md))
- `#120` — Clubhouse Visual Polish: matte headers, flat colors (no gradients), `4px`/`8px` printed-scorecard geometry, compact logged-in Home, trimmed decorative icons (branch `feat/120-clubhouse-visual-polish`, 2027-01-01)
- `#118` — Augusta Dark Mode & SPA View Transitions: `color-scheme` + `light-dark()`, FOUC guard, `useThemePreference()`, Profile & popover toggles, `document.startViewTransition()` (branch `feat/118-dark-mode-view-transitions`, 2027-01-01)
- `#117` — Modern Web Guidance Improvements: `ConfirmDialog`, native `<dialog>` `closedby`, CSS Anchor Positioning, Skip Link, `aria-sort`, Scorecard A11y, `Intl.Collator` & `toSorted()` (PR `#144`, 2027-01-01)

---

## Navigation
- **Floor Map:** [docs/README.md](../docs/README.md)
- **Domain Glossary:** [docs/glossary.md](../docs/glossary.md)
- **User Manual:** [docs/user-manual.md](../docs/user-manual.md)
- **Roadmap & Issues:** [docs/strategy/roadmap.md](../docs/strategy/roadmap.md) · [GitHub Issue Board](https://github.com/TannerBrunscheon/TeeTimeTally/issues)
- **What's Next:** Run `/lfe-whats-next`