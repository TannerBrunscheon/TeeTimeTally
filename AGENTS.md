# AGENTS.md

TeeTimeTally is a golf scramble & skins tracking web application built on a 2-service architecture (`Caddy + Vue 3 SPA` -> private `.NET 10 LTS API` -> `PostgreSQL`), with Auth0 SPA PKCE for authentication and PostgreSQL + `/admin` for authorization (`System Admin`, per-group `Scorer`, `Standard User`).

## How You Work Here

* **Opinion vs. Action:** When asked for an opinion, review, or "what do you think", answer and stop without editing files. Challenge premises when warranted. When asked to implement something, do engineering work directly and completely.
* **Stewardship:** Keep durable project documentation (`docs/`, `TeeTimeTally.Database/README.md`) and GitHub Issues accurate in the same change when work alters architecture, migrations, or issue status.
* **Honesty & Evidence:** Never invent file paths, symbol names, citations, or test output. Show real verification results (`dotnet test`, `npm run lint:oxlint`, `npm run build`). Mark anything from memory as *unverified*.

## GitHub Issues, Project Board & PR Workflow (Required)

All actionable work items, feature proposals, bugs, backlog ordering, and status tracking live in **[GitHub Issues](https://github.com/TannerBrunscheon/TeeTimeTally/issues)** and the **[TeeTimeTally Project Board](https://github.com/users/TannerBrunscheon/projects/2)** (`Todo` / `In Progress` / `In Test` / `Done`) rather than in-repo Kanban folders — so parallel PRs never conflict over board bookkeeping.

* **Lifecycle Labels:** `status:todo` (proposed) | `status:in-progress` (active PR targeting `develop`) | `status:in-test` (merged to `develop` / live in Railway `test`) | Closed (`Done` / promoted to `main`).
* **Area Labels:** `area:api`, `area:web`, `area:db`, `area:infra`.
* **Every PR should reference an Issue:**
  * **PR $\rightarrow$ `develop` (Test):** Include `Refs #<issue>` (never `Closes #<issue>`, because `develop` is the default branch and `status:in-test` issues must stay open until promoted to `main`). `.github/workflows/issue-lifecycle.yml` automatically sets `status:in-progress` while open and `status:in-test` on merge.
  * **PR $\rightarrow$ `main` (Prod):** Include `Closes #<issue>` (or `Refs #<issue>`) in the release PR body so shipped issues are closed automatically on merge.
* **Durable Docs & Optional ADRs:** Keep long-lived architecture and deployment docs in `docs/`. Put optional Architecture Decision Records in `docs/decisions/` **only** for major architectural shifts — never for bugfixes or routine features.
* **Agent Inspection:** Use `gh issue list --repo TannerBrunscheon/TeeTimeTally` and `gh issue view <num>` to load scope and acceptance criteria.

## Orientation

| Need | Go To |
| :--- | :--- |
| Documentation hub | [docs/README.md](docs/README.md) |
| Architecture & modernization history | [docs/architecture.md](docs/architecture.md) |
| Deployment runbook & Railway `test`/`prod` setup | [docs/deployment/railway-setup.md](docs/deployment/railway-setup.md) |
| Optional ADRs (major shifts only) | [docs/decisions/README.md](docs/decisions/README.md) |
| Issue backlog & Project board | [GitHub Issues](https://github.com/TannerBrunscheon/TeeTimeTally/issues) · [Project Board](https://github.com/users/TannerBrunscheon/projects/2) |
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
