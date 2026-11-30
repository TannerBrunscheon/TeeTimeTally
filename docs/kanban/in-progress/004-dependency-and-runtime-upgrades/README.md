# 004 — Dependency & Runtime Upgrades

> **Status:** In Progress (`develop` / Dev — PRs #21–#44)

## Summary
Upgraded core backend, frontend, database migration, and CI dependencies on `develop`:
- **Backend / Tests:** `FastEndpoints` `6.2.0` $\rightarrow$ `9.0.0` (updated 31 endpoints to `Send.*Async`), `Scalar.AspNetCore` `3.4.0`, `Microsoft.NET.Test.Sdk` `18.12.0`, `xunit.runner.visualstudio` `4.0.1`, `coverlet.collector` `10.1.1`.
- **Frontend / Node 26:** `pinia` `4.1.0`, `vue-tsc` `3.3.14`, `oxlint` `1.95.0`, `eslint-plugin-vue` `10.12.1`, `prettier` `3.10.1`, `bootstrap-icons` `1.13.2`, Node `26` (`Web.Dockerfile`, `build.yml`, `@types/node` `26.6.11`).
- **Database / CI:** `flyway/flyway` `11-alpine` $\rightarrow$ `13-alpine`, GitHub Actions `checkout@v7`, `setup-dotnet@v6`, `setup-node@v7`, `cache@v6`.
