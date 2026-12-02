# 014 — Port TeeTimeTally to Railway Infrastructure as Code

## Goal
Migrate **TeeTimeTally** from Railway's deprecated file-based Config-as-Code (`/build/Railway/*.railway.json`) to **Railway Infrastructure as Code (`.railway/railway.ts`)** with a dual-environment **GitHub Actions (`railwayapp/config@v1`)** `plan` / `apply` pipeline (`develop` -> `test`, `main` -> `prod`).

## What Changed
* [`.railway/railway.ts`](../../../../.railway/railway.ts) — Environment-aware Railway IaC definition (`ctx.environment === "prod"`):
  * Preserves **`Database`** (`ghcr.io/railwayapp-templates/postgres-ssl:16`, region `us-east4-eqdc4a`, `privateNetworkEndpoint: "postgres"`) and **`slave-volume`** (`500 MB`, `/var/lib/postgresql/data`).
  * Defines **`Flyway`**, **`API`**, **`Vue`**, and canvas groups (`Frontend`, `API`, `Database`) tracking `develop` in `test` (app sleeping enabled) and `main` in `prod` (`sleepApplication: false`, custom domain `teetimetally.com:8080`).
  * Leaves all existing Railway environment variables unmanaged (`variables: { managed: false }`) so Auth0, DB, and Flyway credentials remain in Railway without touching Git.
* [`.github/workflows/railway-config.yml`](../../../../.github/workflows/railway-config.yml) — Runs `railwayapp/config@v1` `plan` on PRs touching `.railway/**` and `apply` on merge (`develop` -> `test` via `RAILWAY_TEST_TOKEN`; `main` -> `prod` via `RAILWAY_PROD_TOKEN` with `confirm-destructive: false`).
* [`package.json`](../../../../package.json) & [`tsconfig.railway.json`](../../../../tsconfig.railway.json) — Root `railway` SDK dependency and isolated TypeScript config for `.railway/**`.
* Legacy [`build/Railway/api.railway.json`](../../../../build/Railway/api.railway.json) and [`build/Railway/web.railway.json`](../../../../build/Railway/web.railway.json) are intentionally kept until both `test` and `prod` complete cutover.

## Pre-Merge Verification Snapshot (Read-Only)
* `tsc -p tsconfig.railway.json --noEmit` passed (`0` errors).
* Read-only `railway config plan --environment test` (`25` Railway variables preserved unmanaged) and `railway config plan --environment prod` (`21` Railway variables preserved unmanaged) confirmed Railway recognizes `.railway/railway.ts` and currently only blocks on `resources.service.API.configFile` and `resources.service.Vue.configFile` still pointing to `/build/Railway/*.railway.json` until `cutover` is run.

---

## Cutover Checklist (User Action Required)

### 1. Add GitHub Actions Secrets
In **Railway (`TeeTimeTally`) -> Project Settings -> Tokens**, create two Project Tokens:
1. Token scoped to **`test`** -> add in GitHub (**Settings -> Secrets and variables -> Actions**) as **`RAILWAY_TEST_TOKEN`**.
2. Token scoped to **`prod`** -> add in GitHub (**Settings -> Secrets and variables -> Actions**) as **`RAILWAY_PROD_TOKEN`**.

### 2. Cut Over `test` (Reversible)
```bash
cd ~/Code/TeeTimeTally
railway link   # select TeeTimeTally -> test
railway config migrate cutover
railway unlink
```
Then on the PR targeting **`develop`**:
1. Re-run **`Railway Config IaC / plan-test`**.
2. Inspect the posted `plan` comment and verify **zero** destructive changes to `Database` or `slave-volume`.
3. Merge the PR into `develop` to execute `apply-test`.

### 3. Cut Over `prod` (Before Promoting `develop` -> `main`)
```bash
cd ~/Code/TeeTimeTally
railway link   # select TeeTimeTally -> prod
railway config migrate cutover
railway unlink
```
*(Reversible via `railway config migrate undo` if needed.)*
Then open the release PR **`develop` -> `main`**, inspect the posted **`plan-prod`** comment carefully (`confirm-destructive: false` prevents destructive `apply` runs automatically), and merge to apply on `prod`.

### 4. Post-Cutover Cleanup
Once both `test` and `prod` are managed by `.railway/railway.ts`, delete `/build/Railway/api.railway.json` and `/build/Railway/web.railway.json` (and update `watchPatterns` in `.railway/railway.ts`) in a follow-up PR.
