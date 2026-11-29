# TeeTimeTally.API

Backend REST API for TeeTimeTally.

- **Stack:** .NET 10 LTS, FastEndpoints, Dapper, Npgsql (PostgreSQL), OpenAPI + Scalar
- **Healthcheck:** `GET /health`
- **API Docs (Development/Staging):** `/scalar/v1` (OpenAPI spec at `/openapi/v1.json`)

## Running Locally

```bash
dotnet build
dotnet run --project TeeTimeTally.API
```

Configure `DBConnectionString`, `Auth0:Domain`, `Auth0:Audience`, and `Cors:AllowedOrigins` via User Secrets, environment variables, or `appsettings.Development.json`.
