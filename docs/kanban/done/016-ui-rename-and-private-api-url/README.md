# 016 — Rename `Vue` to `UI` & Manage Private `API_INTERNAL_URL` in Railway IaC

## Goal
Rename the frontend Railway service from `Vue` to **`UI`** and manage `API_INTERNAL_URL` programmatically in [`.railway/railway.ts`](../../../../.railway/railway.ts) so:
1. Caddy proxies `/api/*` explicitly over Railway's private network (`http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080`) with zero `API` public egress.
2. Railway's project canvas renders the **`API` -> `UI`** dependency arrow cleanly.
3. Legacy `VITE_API_URL` is removed from `test` so `TeeTimeTally.Web` strictly issues same-origin `/api/*` requests.

## Changes
* Renamed Railway service `Vue` -> `UI` via `rename-service` (preserving existing service ID, Auth0 vars, and custom domain `teetimetally.com`).
* Replaced `variables: { managed: false }` in [`.railway/railway.ts`](../../../../.railway/railway.ts) with explicit `preserve()` declarations for all existing `Flyway`, `API`, and `UI` variables (`Auth0:*`, `DBConnectionString`, `POSTGRES_*`, `FLYWAY_*`, `VITE_AUTH0_*`, `PORT`), declared `API_INTERNAL_URL: "http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080"` on `UI`, and dropped `VITE_API_URL` on `test`.

## Read-Only Plan Snapshot
* `railway config plan --environment test`: `+ Set UI.API_INTERNAL_URL`, `- Delete UI.VITE_API_URL` (`0` service drops).
* `railway config plan --environment prod`: `+ Set UI.API_INTERNAL_URL`, `~ Update UI/API build.watchPatterns` (`0` destroys).
