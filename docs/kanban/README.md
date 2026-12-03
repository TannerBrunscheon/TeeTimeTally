# TeeTimeTally Kanban Board

All project plans, proposals, active work, and shipped milestones live under `docs/kanban/` as numbered card folders (`<NNN>-<slug>/`).

## Structure
- **`todo/`** — Proposed work not yet started on `develop`
- **`in-progress/`** — Work merged/targeted to `develop` (Dev) that has not yet been promoted to `main` (Prod)
- **`done/`** — Completed work promoted to `main` (Prod)

Each card is a numbered folder containing a `README.md` plus any supporting files (e.g., `modernization-plan.md`, `deployment-plan.md`, SQL notes, screenshots).

## Card Movement Rules (Required on Every PR)
Every Pull Request **must** include a card movement in `docs/kanban/`:
1. **PR $\rightarrow$ `develop` (Dev):** Move the card from `docs/kanban/todo/` to `docs/kanban/in-progress/` (or create a new numbered card directly in `docs/kanban/in-progress/` if no `todo/` card existed).
2. **PR $\rightarrow$ `main` (Prod):** Move the released card(s) from `docs/kanban/in-progress/` to `docs/kanban/done/`.

---

## Current Board

### Done (`main` / Prod)
| # | Card | Summary |
| :--- | :--- | :--- |
| `001` | [Platform Modernization & Deployment](done/001-platform-modernization-and-deployment/README.md) | .NET 10, Vue 3 SPA, Auth0 PKCE, Flyway/Postgres, and Railway `test`/`prod` cutover |
| `002` | [Rounds UX & Leaderboard Fixes](done/002-rounds-ux-and-leaderboard-fixes/README.md) | Pagination styling, alphabetical member sorting, skins & total-wins fixes (PRs #11–#18) |
| `003` | [Antigravity Customizations & CI](done/003-antigravity-customizations-and-ci/README.md) | `AGENTS.md`, `.agents/` skills/subagents/hooks, GitHub Actions CI & Dependabot (PR #20) |
| `004` | [Dependency & Runtime Upgrades](done/004-dependency-and-runtime-upgrades/README.md) | FastEndpoints 9, Pinia 4, Flyway 13, Node 26, `vue-tsc` 3.3, `oxlint` 1.95 (PRs #21–#44) |
| `005` | [Kanban Docs Reorganization](done/005-kanban-docs-reorganization/README.md) | Reorganized `docs/` into `docs/kanban/` and enforced PR card-movement rules (PR #45) |
| `009` | [Misc UX & DB Improvements](done/009-misc-ux-and-db-improvements/README.md) | `?groupId` shortcut, Select All/Clear, 1-tap randomize, pagination, and FK indexes (`V4`) |
| `012` | [Codebase Cleanup & Soundness Audit](done/012-codebase-cleanup/README.md) | 3-player rounding, `CompleteRound` lock, `GroupContracts` `Guid?`, `V5` email index, validators, UI fixes, payout tests |
| `014` | [Port TeeTimeTally to Railway IaC](done/014-railway-iac-migration/README.md) | Migrate to `.railway/railway.ts`, dual-environment `railwayapp/config@v1` GitOps, and cutover checklist |
| `015` | [Remove Legacy Railway JSONs](done/015-remove-legacy-railway-json/README.md) | Delete deprecated `build/Railway/*.railway.json`, update `watchPatterns`, ignore `.cac-migration.json` |
| `016` | [Rename `Vue` to `UI` & Manage `API_INTERNAL_URL`](done/016-ui-rename-and-private-api-url/README.md) | Rename `Vue` -> `UI`, switch IaC to `preserve()`, set `API_INTERNAL_URL`, drop `test` `VITE_API_URL` |

### In Progress (`develop` / Dev)
_None currently in progress._

### Todo (Proposed)
| # | Card | Summary |
| :--- | :--- | :--- |
| `006` | [Hole-by-Hole Scoring & Live SSE Scoreboard](todo/006-hole-by-hole-scoring/README.md) | Responsive mobile/tablet hole-by-hole entry, `My Team / All Teams` toggle & `.NET 10` SSE live sync |
| `007` | [Live Skins Preview on Open Rounds](todo/007-live-skins-preview/README.md) | Live skins winner & carryover tracker reacting in real time to Card `006` SSE score updates |
| `008` | [Course Par & To-Par Scoring](todo/008-course-par-and-to-par-scoring/README.md) | Store hole pars on courses and show `+3` / `E` / `-1` badges |
| `010` | [Profile Lifetime & Yearly Stats](todo/010-profile-lifetime-and-yearly-stats/README.md) | Personal rounds, wins, skins, and net earnings on the Profile page |
| `011` | [Admin Account Management & Merging](todo/011-admin-account-management-and-merging/README.md) | Edit golfer name/email (email unlinked-only) and merge duplicate accounts |
| `013` | [.NET 11 / C# 15 Union Types & `using`](todo/013-dotnet-11-unions-and-using/README.md) | Adopt C# 15 `union` outcomes and consolidate `using` connection/transaction boilerplate |
| `017` | [Scramble Handicaps & Push-Down Payouts](todo/017-scramble-handicaps-and-balanced-payouts/README.md) | Joint Round-FE handicap offsets, guest shrinkage, Net Leaderboard splits, and Net Skins *(builds on `020`)* |
| `018` | [Flighted Tournaments](todo/018-flighted-tournaments/README.md) | Tournament organizer metadata, NCalc flight/payout validator, USGA tiebreakers & public leaderboards *(builds on `019`–`021`)* |
| `019` | [Round Setup Settings Gear & Flexible Team Sizes](todo/019-round-setup-settings-gear-and-team-sizes/README.md) | Settings gear dropdown (`1..4` base team size + odd-team splits), keeping Prepare & Randomize clean |
| `020` | [Optional CTH, Optional Skins & Multi-Place Payouts](todo/020-optional-cth-skins-and-multi-place-payouts/README.md) | Toggle CTH & Skins on/off and support Top-2/Top-3 payout splits with tie-sharing |
| `021` | [Group & Format Taxonomy (`League` vs `Tournament`)](todo/021-group-and-format-taxonomy/README.md) | `League` (`Skins` \| `Scramble` \| `StrokePlay`) vs. `Tournament` (`Flighted`) with smart defaults |
