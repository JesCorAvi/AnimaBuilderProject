/**
 * Gestión del tema (light por defecto estilo Nivel20 / dark estilo Pathbuilder / system)
 * usando <meta name="color-scheme"> y localStorage.
 */
export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'color-scheme';

export function getStoredThemePreference(): ThemePreference {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {
    // localStorage no disponible
  }
  return 'light';
}

export function applyThemePreference(pref: ThemePreference): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = pref === 'system' ? 'light dark' : pref;
  }
  try {
    localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // Ignorar errores de cuota/privacidad
  }
}

export function getSystemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function getEffectiveTheme(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref;
  return getSystemPrefersDark() ? 'dark' : 'light';
}
