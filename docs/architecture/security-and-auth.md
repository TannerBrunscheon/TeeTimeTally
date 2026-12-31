# Security & Auth Model

## 1. AuthN vs. AuthZ Split
- **Auth0 = Authentication ONLY:**
  - Frontend uses `@auth0/auth0-vue` SPA PKCE (`useRefreshTokens: true`, `cacheLocation: 'localstorage'`) with standard `openid profile email offline_access` scopes (supports iOS Safari ITP without session drops).
  - Never reintroduce Auth0 RBAC permission scopes or the retired BFF/YARP proxy (`TeeTimeTally.UI`).
- **PostgreSQL = Authorization (3 Roles):**
  1. **System Admin** (`golfers.is_system_admin = TRUE`): enforced by `[Authorize(Policy = AuthPolicies.AdminOnly)]` (`AdminAuthorizationHandler`). Manages `/admin` golfers and courses; can view/score any group.
  2. **Per-Group Scorer** (`group_members.is_scorer = TRUE`): checked via `ICurrentGolferService.CanScoreGroup(groupId)`. Group creators are automatically added as Scorer.
  3. **Standard User** (`[Authorize]`): can create groups, read/search courses, and view groups/rounds where `CanViewGroup(groupId)` (or round participation) holds. Outsiders receive `403 Forbidden`.

## 2. Lazy First-Login Sync (`CurrentGolferService.cs`)
- Reads `sub` (`ClaimTypes.NameIdentifier`) from the validated Auth0 JWT.
- Queries `golfers` + `group_members` (`is_scorer = TRUE`) once per request (scoped cache).
- When no row exists for `sub`, calls `GET https://{Auth0:Domain}/userinfo` using the caller's Bearer token, links an existing unlinked row by case-insensitive email (`V5__case_insensitive_golfer_email_index.sql`), or creates a new golfer row.

## 3. Transport, CORS & Secrets Boundaries
- Single config-driven `Cors:AllowedOrigins` policy in `Program.cs` (defaults to `http://localhost:5173` and `http://localhost:8080` in Development only).
- OpenAPI + Scalar API reference are enabled only in `Development` and `Staging`.
- Never log raw JWTs/Bearer tokens, never disable TLS verification, and never commit `TeeTimeTally.API/appsettings.Local.json`, `TeeTimeTally.Web/.env.local`, or secret `.env*` files.
- **Production Isolation:** Never mutate or dump Railway `prod`/`production` resources or production Postgres without explicit user confirmation (enforced by `.agents/hooks.json` + `.agents/scripts/pre-tool-guard.py`).
