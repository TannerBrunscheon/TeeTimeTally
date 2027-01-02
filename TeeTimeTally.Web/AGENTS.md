# TeeTimeTally.Web Rules

Full solution context lives in [../AGENTS.md](../AGENTS.md), [../.agents/GUIDE.md](../.agents/GUIDE.md), and [../docs/README.md](../docs/README.md).

* **Stack:** Vue 3 (`<script setup lang="ts">`), TypeScript, Vite, Pinia, Tailwind CSS v4 (`@tailwindcss/vite`), `@lucide/vue` icons, native HTML `<dialog>` & Popover overlays, `@auth0/auth0-vue` (PKCE with `useRefreshTokens: true`, `cacheLocation: 'localstorage'`).
* **Strict Quality Gate:** Every frontend change must pass both `npm run lint:oxlint` (0 warnings, 0 errors) and `npm run build` (`vue-tsc --build` + `vite build`).
* **No `any` or Duplicate Helpers:**
  * Use `apiFetch<T>` in `src/lib/api.ts` and thin endpoint modules in `src/api/*.ts`.
  * Use shared formatters in `src/lib/format.ts` (`formatDate`, `formatCurrency`, `formatNumber`) — never duplicate `toLocaleDateString` or `Intl.NumberFormat` in views.
  * Use `usePagination` + `PaginationFooter.vue` for paginated lists/tables.
  * Avoid `window.alert` / `window.confirm`; render inline Augusta alerts or `ConfirmDialog.vue`.
* **Browser Support Policy:** Target Baseline **Widely Available** features by default; **Newly Available** enhancements (e.g., CSS Anchor Positioning, `closedby="any"`) are permitted only with graceful fallback or `@supports` / `CSS.supports()` guards.
* **Augusta National Design System (`src/assets/theme.css`):**
  * First-class `@theme` tokens (`--color-augusta-green`, `--color-augusta-pine`, `--color-augusta-sage`, `--color-masters-gold`, `--color-clubhouse-cream`), `Playfair Display` headings, and `tabular-nums` on scores/currency.
  * Reuse `@layer components` primitives (`.card-augusta`, `.btn-augusta`, `.btn-augusta-outline`, `.btn-gold`, `.input-augusta`, `.select-augusta`, `.table-augusta`, `.dialog-augusta`, `.popover-menu-augusta`).
  * Keep `.btn-augusta` and `.btn-augusta-outline` in Augusta green.
  * Reserve `.status-badge` variants strictly for round statuses (`useStatusBadges.ts`).
