# TeeTimeTally.Web Rules

Full solution context lives in [../AGENTS.md](../AGENTS.md), [../.agents/GUIDE.md](../.agents/GUIDE.md), and [../docs/README.md](../docs/README.md).

* **Stack:** Vue 3 (`<script setup lang="ts">`), TypeScript, Vite, Pinia, Bootstrap 5 + Bootstrap Icons, `@auth0/auth0-vue` (PKCE with `useRefreshTokens: true`, `cacheLocation: 'localstorage'`).
* **Strict Quality Gate:** Every frontend change must pass both `npm run lint:oxlint` (0 warnings, 0 errors) and `npm run build` (`vue-tsc --build` + `vite build`).
* **No `any` or Duplicate Helpers:**
  * Use `apiFetch<T>` in `src/lib/api.ts` and thin endpoint modules in `src/api/*.ts`.
  * Use shared formatters in `src/lib/format.ts` (`formatDate`, `formatCurrency`, `formatNumber`) — never duplicate `toLocaleDateString` or `Intl.NumberFormat` in views.
  * Use `usePagination` + `PaginationFooter.vue` for paginated lists/tables.
  * Avoid `window.alert`; render inline Bootstrap alerts or modal feedback.
* **Augusta National Design System (`src/assets/theme.css`):**
  * Preserve `--augusta-green`, `--augusta-pine`, `--augusta-sage`, `--masters-gold`, and `--clubhouse-cream` variables, `Playfair Display` headings, and `tabular-nums` on scores/currency.
  * Keep `.btn-outline-primary` and `.btn-primary` in Augusta green (never Bootstrap default blue).
  * Reserve status badges strictly for round statuses (`useStatusBadges.ts`).
