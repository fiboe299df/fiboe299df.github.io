/* Guide digital theme. No HSV font or brand licensing is implied. */
const KEY = 'hsv-player-hub-theme';
const EVENT = 'hsv-guide-theme-change';
let transientPreference;

export function readThemePreference() {
  if (transientPreference) return transientPreference;
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

export function readGuideTheme() {
  const value = readThemePreference();
  return value === 'system'
    ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : value;
}

export function setGuideThemePreference(value) {
  transientPreference = ['system', 'light', 'dark'].includes(value) ? value : 'system';
  try {
    if (transientPreference === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, transientPreference);
  } catch { /* Manual choice still works for this tab. */ }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeGuideTheme(update) {
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');
  const sync = () => update(readGuideTheme());
  const storage = event => {
    if (event.key === KEY || event.key === null) {
      transientPreference = undefined;
      sync();
    }
  };
  window.addEventListener(EVENT, sync);
  window.addEventListener('storage', storage);
  if (media?.addEventListener) media.addEventListener('change', sync);
  else media?.addListener(sync);
  sync();
  return () => {
    window.removeEventListener(EVENT, sync);
    window.removeEventListener('storage', storage);
    if (media?.removeEventListener) media.removeEventListener('change', sync);
    else media?.removeListener(sync);
  };
}

const initial = readGuideTheme();
document.documentElement.dataset.theme = initial;
document.documentElement.style.colorScheme = initial;
document.documentElement.classList.toggle('dark', initial === 'dark');
