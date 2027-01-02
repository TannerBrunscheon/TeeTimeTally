import { computed, ref } from 'vue';

export type ThemePreference = 'system' | 'light' | 'dark';
export type EffectiveTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'teetimetally-theme';

export function resolveEffectiveTheme(
  preference: ThemePreference,
  systemIsDark: boolean,
): EffectiveTheme {
  if (preference === 'light' || preference === 'dark') return preference;
  return systemIsDark ? 'dark' : 'light';
}

export function normalizeStoredTheme(value: string | null): ThemePreference {
  if (value === 'light' || value === 'dark') return value;
  return 'system';
}

function readStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    return normalizeStoredTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

export function applyColorSchemeMeta(preference: ThemePreference): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', preference === 'system' ? 'light dark' : preference);
  }
}

const preference = ref<ThemePreference>(readStoredPreference());
const systemIsDark = ref(
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false,
);

let listenersInitialized = false;

function initListeners() {
  if (listenersInitialized || typeof window === 'undefined') return;
  listenersInitialized = true;

  if (typeof window.matchMedia === 'function') {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    systemIsDark.value = media.matches;
    media.addEventListener?.('change', (event) => {
      systemIsDark.value = event.matches;
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    preference.value = normalizeStoredTheme(event.newValue);
    applyColorSchemeMeta(preference.value);
  });
}

export function useThemePreference() {
  initListeners();

  const effectiveTheme = computed<EffectiveTheme>(() =>
    resolveEffectiveTheme(preference.value, systemIsDark.value),
  );

  function setPreference(next: ThemePreference) {
    preference.value = next;
    applyColorSchemeMeta(next);
    if (typeof window === 'undefined') return;
    try {
      if (next === 'system') {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      }
    } catch {
      // Ignore storage quota/privacy mode failures.
    }
  }

  return {
    preference,
    systemIsDark,
    effectiveTheme,
    setPreference,
  };
}
