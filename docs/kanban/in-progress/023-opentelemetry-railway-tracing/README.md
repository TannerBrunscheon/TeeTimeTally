# Card 023 — OpenTelemetry Tracing for Railway (`test` & `prod`)

> **Status:** In Progress (`develop` / Dev)
> **Scope:** `TeeTimeTally.API` (`Program.cs`, `TeeTimeTally.API.csproj`, `Directory.Packages.props`), `build/Dockerfiles/Caddyfile`, `.railway/railway.ts`
> **Goal:** Export OpenTelemetry traces from Railway services (`API` and `UI`) to Railway's built-in OTLP collector in both `test` and `prod` environments with end-to-end W3C trace context propagation from Railway Edge -> `UI` (Caddy) -> `API` (.NET 10) -> PostgreSQL / Auth0.

---

## Service Coverage

| Service | Runtime | Action | Details |
| :--- | :--- | :--- | :--- |
| **`API`** | `.NET 10` (ASP.NET Core + FastEndpoints + Dapper/Npgsql) | Instrumented | Added `OpenTelemetry.Extensions.Hosting`, `OpenTelemetry.Instrumentation.AspNetCore`, `OpenTelemetry.Instrumentation.Http`, `OpenTelemetry.Exporter.OpenTelemetryProtocol` (`1.21.0`), and `Npgsql.OpenTelemetry` (`10.0.4`) in `Program.cs`. |
| **`UI`** | `caddy:2-alpine` (v2.11+) serving Vite/Vue 3 static SPA & reverse-proxying `/api/*` | Instrumented | Enabled Caddy's built-in `tracing` directive in `build/Dockerfiles/Caddyfile`, which uses `autoexport` (reading `OTEL_EXPORTER_OTLP_*` env vars) and propagates W3C `traceparent`/`tracestate` headers over the private network to `API`. |
| **`Flyway`** | `flyway/flyway:13-alpine` | Skipped | Third-party CLI migration image with SQL files only and no application code or HTTP server. |

## Tracing Coverage (Outbound Calls & Drivers)

- **PostgreSQL (`Npgsql.DependencyInjection` / `Dapper`):** Covered by `Npgsql.OpenTelemetry` (`.AddNpgsql()`), emitting `CLIENT` spans for all SQL queries executed through `NpgsqlDataSource` and Dapper.
- **Outbound HTTP (`IHttpClientFactory` `"Auth0UserInfo"` + `JwtBearer` OIDC discovery/JWKS):** Covered by `OpenTelemetry.Instrumentation.Http` (`.AddHttpClientInstrumentation()`), emitting `CLIENT` spans with W3C trace context propagation.
- **Private-network `/api/*` proxy (`UI` -> `API`):** Covered by Caddy's built-in `tracing` middleware (`otelhttp` + `autoprop`), emitting `SERVER` spans on `UI` and injecting W3C `traceparent` headers into proxied requests to `API`.
- **Cache / Queue clients:** None present in the repository.

## Railway Configuration (`test` & `prod`)

- Enabled tracing via Railway MCP `set-service-tracing` on `API` and `UI` in both `test` and `prod`.
- Set `OTEL_METRICS_EXPORTER=none` and `OTEL_LOGS_EXPORTER=none` on `API` and `UI` in both `test` and `prod` (Railway's collector accepts traces only).
- Mirrored `tracing: { enabled: true }` and `OTEL_*_EXPORTER: "none"` in `.railway/railway.ts` so Railway IaC (`railwayapp/config@v1`) stays in sync without drift.
- No OTLP endpoint, protocol, header, or `OTEL_SERVICE_NAME` is hardcoded anywhere; Railway injects them automatically on deploy.
