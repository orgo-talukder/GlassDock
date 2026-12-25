/**
 * Resolves 'system' theme to concrete 'light' or 'dark'.
 * @param {'light' | 'dark' | 'system'} theme
 * @returns {'light' | 'dark'}
 */
export function resolveTheme(theme) {
  if (theme === 'light' || theme === 'dark') return theme;
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }
  return 'dark';
}

/**
 * Maps glass intensity (0..100) into safe opacity & blur CSS token values.
 * @param {number} intensity
 * @returns {{ alpha: number, blurPx: number }}
 */
export function mapGlassIntensityToTokens(intensity) {
  const clamped = Math.max(0, Math.min(100, Number(intensity) || 0));
  const alpha = Number((0.92 - (clamped / 100) * 0.56).toFixed(2));
  const blurPx = Math.round((clamped / 100) * 28);
  return { alpha, blurPx };
}

/**
 * Applies appearance settings directly onto documentElement CSS custom properties.
 * @param {{ theme: 'light' | 'dark' | 'system', accentColor: string, glassIntensity: number, fontScale: number, reducedMotion: boolean }} appearance
 */
export function applyAppearance(appearance) {
  const root = document.documentElement;
  root.setAttribute('data-theme', resolveTheme(appearance.theme));
  root.setAttribute('data-reduced-motion', String(Boolean(appearance.reducedMotion)));

  const { alpha, blurPx } = mapGlassIntensityToTokens(appearance.glassIntensity);
  root.style.setProperty('--gd-accent', appearance.accentColor);
  root.style.setProperty('--gd-font-scale', String(appearance.fontScale));
  root.style.setProperty('--gd-glass-alpha', String(alpha));
  root.style.setProperty('--gd-glass-blur', `${blurPx}px`);
}
