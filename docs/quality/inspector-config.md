# Inspector Sub-Skill Configuration — TeeTimeTally

> **Owner**: Architect configures at project start; Brain may override per-mission via `## Inspector Overrides` in `.agents/plans/active_plan.md`.
> **Read by**: `/lfe-inspector` during Sub-Skill Dispatch (before writing `critique.md`).

## Sub-Skill Registry

| Sub-skill | Enabled | TeeTimeTally Focus |
|---|---|---|
| `lfe-security-check` | true | 3-role AuthZ boundaries (`AdminOnly`, `CanScoreGroup`, `CanViewGroup`, outsider `403`), Auth0 PKCE/no-RBAC-scopes, CORS origins, no logged JWTs, SQL injection, no committed secrets |
| `lfe-perf-check` | true | Strongly typed Dapper queries, no N+1 validation queries, Postgres `date::timestamp`, `ROUND(..., 2)::numeric(12,2)` precision, bounded SSE channels (when added) |
| `lfe-complexity-check` | false | Enable via `## Inspector Overrides` for major payout, handicap, or multi-step UI state changes |
| `lfe-dep-audit` | true | `Directory.Packages.props` central NuGet versions (never `.csproj` `Version=`), `TeeTimeTally.Web/package.json` audit |
| `lfe-mutation-verify` | false | Enable via `## Inspector Overrides` for payout math, financial validation, skins carryover, or migration logic |
| `lfe-visual-check` | false | **Auto-armed by the Visual Floor** whenever touching `.vue`, `.css`, `TeeTimeTally.Web/src/views/`, or `TeeTimeTally.Web/src/components/` |

## Dispatch Order
1. `lfe-security-check` -> 2. `lfe-perf-check` -> 3. `lfe-complexity-check` -> 4. `lfe-dep-audit` -> 5. `lfe-mutation-verify` -> 6. `lfe-visual-check`.
Outputs go to `.agents/plans/checks/<sub-skill-name>_findings.md` and aggregate into `.agents/plans/critique.md`.

## Floor Rules (Cannot Be Disabled Below Floor)
- **Security Floor:** Always triggers on changes to `.agents/pipeline_status.md`, `.agents/GUIDE.md`, `docs/user-manual.md`, `README.md`, adapters (`AGENTS.md`, `kilo.jsonc`, etc.), `.github/workflows/**`, `TeeTimeTally.API/Auth/**`, `TeeTimeTally.API/Program.cs`, `TeeTimeTally.API/Endpoints/Admin/**`, `build/Dockerfiles/Caddyfile`, or `.agents/scripts/**`.
- **Visual Floor:** Always arms `lfe-visual-check` (and requires `visual_confirmed` + `visual_signoff` in `inspection_report.md`) on touches to `.css`, `.scss`, `.html`, `.vue`, `.jsx`, `.tsx`, image assets, or `components/` / `views/`.
