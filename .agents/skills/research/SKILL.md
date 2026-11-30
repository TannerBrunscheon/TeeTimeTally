---
name: research
description: >-
  Investigate a focused technical question for TeeTimeTally (.NET 10, FastEndpoints,
  Npgsql/Dapper, PostgreSQL 17, Auth0 SPA PKCE, Vue 3, Flyway, Railway, Caddy) from
  primary documentation and source code.
---

# Research

Find out what is actually documented or implemented, with verified citations, and explain what it means for TeeTimeTally.

## Workflow

1. **Frame the question:** Restate the technical question clearly and identify the relevant local files (`Program.cs`, `CurrentGolferService.cs`, `Caddyfile`, `V1__init.sql`, etc.).
2. **Gather primary sources:** Use the `research` subagent (or `define_subagent` with [researcher.md](../../agents/researcher.md)) and `search_web` targeting official docs (`learn.microsoft.com`, `npgsql.org`, `auth0.com/docs`, `vuejs.org`, `caddyserver.com`, `docs.railway.com`, `documentation.red-gate.com/fd`).
3. **Separate facts from inference:** Never invent URLs or APIs. Mark anything not directly opened as *unverified*.
4. **Report:** Short answer, verified findings with links/reading depth, risks or disconfirming evidence, and concrete recommendation for TeeTimeTally.
