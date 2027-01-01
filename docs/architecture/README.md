# Shelf Index: architecture

## Directory Mission
Engineering standards, runtime topology, authentication/authorization boundaries, and Architecture Decision Records (ADRs) for TeeTimeTally.

## File Registry

| File | Purpose | Status |
| :--- | :--- | :--- |
| `engineering-standards.md` | Logic sovereignty, core vs. boundary rules, backend/frontend conventions. | Active |
| `runtime-topology.md` | 2-service architecture (Caddy + Vue 3 SPA -> private .NET 10 API -> PostgreSQL). | Active |
| `security-and-auth.md` | Auth0 SPA PKCE (AuthN) + PostgreSQL 3-role AuthZ + proxy/CORS boundaries. | Active |
| `architecture-decisions.md` | Numbered ADRs capturing key TeeTimeTally technical choices. | Active |

> **Note to AI**: For a file not listed here, consult the Master Floor Map at `docs/README.md`.
