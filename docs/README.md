# TeeTimeTally Documentation Hub

Durable architecture, deployment, and design-decision documentation lives here in `docs/`. Active tasks, feature proposals, bugs, backlog priority, and status tracking live in **[GitHub Issues](https://github.com/TannerBrunscheon/TeeTimeTally/issues)** and the **[TeeTimeTally Project Board](https://github.com/users/TannerBrunscheon/projects/2)** (`Todo` / `In Progress` / `In Test` / `Done`).

## Durable Documentation

1. **[Architecture & Modernization Plan](architecture.md)** — System topology (`Caddy + Vue 3 SPA` -> private `.NET 10 LTS API` -> `PostgreSQL`), Auth0 PKCE + 3-role Postgres authorization, payout math invariants, and modernization history.
2. **[Railway Deployment Runbook](deployment/railway-setup.md)** — Provisioning and operating Railway `test` and `prod`, PostgreSQL, Flyway, private networking, and `.railway/railway.ts` IaC.
3. **[Architecture Decision Records (`docs/decisions/`)](decisions/README.md)** — Optional, lightweight ADRs reserved for major architectural shifts (not routine features or bugfixes).
4. **[Database Migrations & Seeds](../TeeTimeTally.Database/README.md)** — Flyway migration numbering, safety rules, and repeatable local seeds.

## Active Backlog & Tracking

- **[GitHub Issues](https://github.com/TannerBrunscheon/TeeTimeTally/issues)** — Feature proposals (`status:todo`), active PRs targeting `develop` (`status:in-progress`), and changes live on Railway `test` awaiting promotion to `main` (`status:in-test`).
- **[TeeTimeTally Project Board](https://github.com/users/TannerBrunscheon/projects/2)** — Kanban view (`Todo` / `In Progress` / `In Test` / `Done`) and backlog ordering.
