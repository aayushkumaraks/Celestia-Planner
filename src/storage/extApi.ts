declare const browser: typeof chrome | undefined;

/**
 * Returns `browser` on Firefox (Promise-based in MV2/MV3) and `chrome` on Chromium (Promise-based in MV3).
 */
export function getExtApi(): typeof chrome | undefined {
  if (typeof browser !== 'undefined') return browser;
  if (typeof chrome !== 'undefined') return chrome;
  return undefined;
}
