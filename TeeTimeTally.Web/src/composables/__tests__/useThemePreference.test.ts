import { describe, it, expect } from 'vitest';
import { normalizeStoredTheme, resolveEffectiveTheme } from '../useThemePreference';

describe('useThemePreference pure helpers', () => {
  it('resolves explicit light and dark overrides regardless of system preference', () => {
    expect(resolveEffectiveTheme('light', true)).toBe('light');
    expect(resolveEffectiveTheme('dark', false)).toBe('dark');
  });

  it('follows system preference when set to system', () => {
    expect(resolveEffectiveTheme('system', true)).toBe('dark');
    expect(resolveEffectiveTheme('system', false)).toBe('light');
  });

  it('normalizes unknown or null storage values to system', () => {
    expect(normalizeStoredTheme(null)).toBe('system');
    expect(normalizeStoredTheme('sepia')).toBe('system');
    expect(normalizeStoredTheme('light')).toBe('light');
    expect(normalizeStoredTheme('dark')).toBe('dark');
  });
});
