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

/* Branded inline disclosure, never an operating-system select popup. */
export function GuideThemePicker({ react: React, jsx: J }) {
  const ref = React.useRef(null), value = readThemePreference();
  const choices = [
    ['light', 'Hell', 'Helle Flächen und blaue Akzente', 'M12 3v2m0 14v2M3 12h2m14 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0'],
    ['dark', 'Dunkel', 'Dunkle Flächen und klare Kontraste', 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10'],
    ['system', 'Automatisch', 'Dem Hell-/Dunkelmodus des Geräts folgen', 'M3 4h18v13H3zM8 21h8m-4-4v4']
  ];
  return J.jsxs('details', {
    className: 'guide-appearance', ref, onKeyDown: event => {
      if (event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation();
        ref.current.open = false; ref.current.querySelector('summary')?.focus();
      }
    }, children: [
      J.jsxs('summary', { id: 'guide-theme-choice', children: [
        J.jsx('span', { children: 'Darstellung' }),
        J.jsx('strong', { children: choices.find(([key]) => key === value)[1] }),
        J.jsx('span', { 'aria-hidden': true, children: '⌄' })
      ] }),
      J.jsxs('fieldset', { children: [
        J.jsx('legend', { className: 'guide-sr-only', children: 'Darstellung auswählen' }),
        ...choices.map(([key, label, description, path]) => J.jsxs('label', {
          className: 'guide-appearance__option', children: [
            J.jsx('svg', { width: 22, height: 22, viewBox: '0 0 24 24',
              fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
              'aria-hidden': true, children: J.jsx('path', { d: path }) }),
            J.jsxs('span', { children: [
              J.jsx('strong', { children: label }), J.jsx('small', { children: description })
            ] }),
            J.jsx('input', { type: 'radio', name: 'guide-appearance', value: key,
              checked: key === value, onChange: () => {
                setGuideThemePreference(key); ref.current.open = false;
                ref.current.querySelector('summary')?.focus();
              } })
          ]
        }, key))
      ] })
    ]
  });
}

const initial = readGuideTheme();
document.documentElement.dataset.theme = initial;
document.documentElement.style.colorScheme = initial;
document.documentElement.classList.toggle('dark', initial === 'dark');
