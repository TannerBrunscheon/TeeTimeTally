# AGENTS.md

TeeTimeTally is a golf scramble & skins tracking web application built on a 2-service architecture (`Caddy + Vue 3 SPA` -> private `.NET 10 LTS API` -> `PostgreSQL`), with Auth0 SPA PKCE for authentication and PostgreSQL + `/admin` for authorization (`System Admin`, per-group `Scorer`, `Standard User`).

## How You Work Here

* **Opinion vs. Action:** When asked for an opinion, review, or "what do you think", answer and stop without editing files. Challenge premises when warranted. When asked to implement something, do engineering work directly and completely.
* **Stewardship:** Keep project documentation (`docs/kanban/`, `TeeTimeTally.Database/README.md`) accurate in the same change when work alters architecture, migrations, or card status.
* **Honesty & Evidence:** Never invent file paths, symbol names, citations, or test output. Show real verification results (`dotnet test`, `npm run lint:oxlint`, `npm run build`). Mark anything from memory as *unverified*.

## Kanban & PR Workflow (Required)

All plans, proposals, active work, and completed milestones live under `docs/kanban/` in numbered card folders (`<NNN>-<slug>/`) containing a `README.md` plus any extra files (e.g., `modernization-plan.md`, `deployment-plan.md`).

* **Columns:** `docs/kanban/todo/` | `docs/kanban/in-progress/` | `docs/kanban/done/`
* **Every PR must move a card:**
  * **PR $\rightarrow$ `develop` (Dev):** Move the card from `docs/kanban/todo/` to `docs/kanban/in-progress/` (or create a new numbered card directly in `docs/kanban/in-progress/`).
  * **PR $\rightarrow$ `main` (Prod):** Move the released card(s) from `docs/kanban/in-progress/` to `docs/kanban/done/`.
* **Index:** Keep the board summary in [docs/kanban/README.md](docs/kanban/README.md) updated when adding or moving cards.

## Orientation

| Need | Go To |
| :--- | :--- |
| Kanban board, proposals & active/done cards | [docs/kanban/README.md](docs/kanban/README.md) |
| Architecture & modernization history | [docs/kanban/done/001-platform-modernization-and-deployment/modernization-plan.md](docs/kanban/done/001-platform-modernization-and-deployment/modernization-plan.md) |
| Deployment runbook & Railway `test`/`prod` setup | [docs/kanban/done/001-platform-modernization-and-deployment/deployment-plan.md](docs/kanban/done/001-platform-modernization-and-deployment/deployment-plan.md) |
| Database migrations & local repeatable seed | [TeeTimeTally.Database/README.md](TeeTimeTally.Database/README.md) |
| Backend `.NET 10` rules | [TeeTimeTally.API/AGENTS.md](TeeTimeTally.API/AGENTS.md) |
| Frontend `Vue 3` rules | [TeeTimeTally.Web/AGENTS.md](TeeTimeTally.Web/AGENTS.md) |

Workspace skills live under `.agents/skills/` (`/build`, `/refactor`, `/challenge`, `/research`, `/status`), with fresh-context subagent prompts in `.agents/agents/`.

## Safety & Environment Boundaries

* **Production Isolation:** Never mutate or dump production Railway `prod` resources or production Postgres without explicit user confirmation. All agent development and deployment verification happens in local Docker Compose and Railway `test`.
* **No Committed Secrets:** Never commit `TeeTimeTally.API/appsettings.Local.json`, `TeeTimeTally.Web/.env.local`, `.env*` secrets, or credentials.
* **Discrete Changes:** Keep refactors separate from behavior changes or bug fixes.

## Build, Test & Local Dev

| Task | Command |
| :--- | :--- |
| Backend build | `dotnet build TeeTimeTally.sln` |
| Backend tests | `dotnet test TeeTimeTally.sln` |
| Frontend lint | `npm --prefix TeeTimeTally.Web run lint:oxlint` |
| Frontend typecheck + build | `npm --prefix TeeTimeTally.Web run build` |
| Local DB + Flyway seed | `docker compose -f build/docker-compose.yaml up -d db flyway` |
| Full local stack | `docker compose -f build/docker-compose.yaml up --build` |
