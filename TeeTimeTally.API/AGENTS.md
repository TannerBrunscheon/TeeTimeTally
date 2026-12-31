# TeeTimeTally.API Rules

Full solution context lives in [../AGENTS.md](../AGENTS.md), [../.agents/GUIDE.md](../.agents/GUIDE.md), and [../docs/README.md](../docs/README.md). Style enforced at build time by `.editorconfig` is not repeated here.

* **Target & Packages:** `net10.0`, `<Nullable>enable</Nullable>`, `<TreatWarningsAsErrors>True</TreatWarningsAsErrors>`. All NuGet package versions live in `Directory.Packages.props` — never put `Version="..."` in a `.csproj`. Fix warnings at the cause; suppress only locally with a justification comment.
* **Endpoints & Auth:** FastEndpoints + FluentValidation. Every endpoint uses `[Authorize]` (or `[Authorize(Policy = AuthPolicies.AdminOnly)]`) and checks group access via `ICurrentGolferService` (`CanViewGroup`, `CanScoreGroup`, `IsSystemAdmin`). Never reintroduce Auth0 RBAC permission scopes.
* **Dapper & Npgsql 10:**
  * Use strongly typed records/DTOs — do not use `dynamic` Dapper queries.
  * Cast PostgreSQL `date` columns to `::timestamp` when mapping to .NET `DateTime` (e.g., `r.round_date::timestamp AS RoundDate`).
  * Scale unbounded JSONB `numeric` sums with `ROUND(..., 2)::numeric(12, 2)` in SQL so 3-player repeating decimals do not overflow `.NET decimal`.
* **Testable Business Logic:** Keep pure calculation/aggregation logic (`YearEndReportBuilder`, `FinancialValidationService`) free of database/HTTP I/O so it can be unit-tested in `TeeTimeTally.Tests` (xUnit).
* **Database Migrations:** Schema changes go in numbered Flyway migrations (`TeeTimeTally.Database/migrations/V<N>__<slug>.sql`) and must be backward-compatible with existing production rows. Never put `DELETE` / seed statements in `migrations/`; local dev seed lives in `TeeTimeTally.Database/seeds/R__local_seed.sql`.
