/** In-page news only. No network polling, push API, or permission request. */
const STATE_KEY = 'hsv-guide-news-v1';
const EVENT_CACHE_PATTERN = /^hsv-guide-events-v(\d+)$/;
const CATEGORIES = { events: 'Events', restaurants: 'Restaurants', cafes: 'Cafés' };
const data = { events: [], restaurants: [], cafes: [] };
const supplied = new Set();
let mounted;

function loadState() {
  try {
    const value = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
    return {
      read: new Set(Array.isArray(value.read) ? value.read.filter(id => typeof id === 'string') : []),
      filters: Object.fromEntries(Object.keys(CATEGORIES).map(key => [key, value.filters?.[key] !== false])),
    };
  } catch {
    return { read: new Set(), filters: { events: true, restaurants: true, cafes: true } };
  }
}

function safeURL(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : '';
}

function berlinToday() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}

function displayDate(date) {
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' })
    .format(new Date(`${date}T12:00:00Z`));
}

function entries() {
  const today = berlinToday();
  const day = Date.parse(`${today}T12:00:00Z`);
  const result = [];
  for (const [category, rows] of Object.entries(data)) {
    for (const row of rows) {
      if (!row || typeof row !== 'object') continue;
      const isEvent = category === 'events';
      const title = isEvent ? row.title : row.name;
      const date = validDate(isEvent ? row.dateISO : row.openingDateISO || row.openingDate);
      const source = safeURL(row.openingSourceUrl || row.sourceUrl || row.website);
      if (typeof title !== 'string' || !title.trim() || !source) continue;
      if (isEvent) {
        if (!date || date < today) continue;
        const distance = (Date.parse(`${date}T12:00:00Z`) - day) / 86400000;
        if (distance > 6) continue;
      } else {
        // Ordinary guide places and rotating daily tips are NOT new openings.
        if (!date && row.isNewOpening !== true) continue;
        if (date && Math.abs(Date.parse(`${date}T12:00:00Z`) - day) > 90 * 86400000) continue;
      }
      const identity = String(row.id || source);
      const label = isEvent ? 'Event' : category === 'restaurants' ? 'Restaurant · Neueröffnung' : 'Café · Neueröffnung';
      const when = date ? `${isEvent ? '' : 'Eröffnung: '}${displayDate(date)}` : 'Bestätigte Neueröffnung';
      const details = [when, isEvent ? row.time : '', isEvent ? row.venue : '', row.area].filter(value => typeof value === 'string' && value.trim()).join(' · ');
      result.push({ id: `${category}:${identity}:${date}`, category, title: title.trim(), date, source, label, details });
    }
  }
  return Array.from(new Map(result.map(item => [item.id, item])).values())
    .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.title.localeCompare(b.title, 'de'));
}

/** Replace only supplied categories. Use existing guide data and verified opening metadata. */
export function updateGuideNotifications(next = {}) {
  for (const category of Object.keys(CATEGORIES)) {
    if (Array.isArray(next[category])) {
      supplied.add(category);
      data[category] = next[category].slice();
    }
  }
  mounted?.render();
}

function readCachedEvents() {
  const caches = [];
  const today = berlinToday();
  const day = Date.parse(`${today}T12:00:00Z`);
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      const storage = window[name];
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        const match = key?.match(EVENT_CACHE_PATTERN);
        // Older versions contain obsolete event/price mappings; v10 is the baseline.
        if (!match || Number(match[1]) < 10) continue;
        try {
          const cache = JSON.parse(storage.getItem(key) || 'null');
          const age = Date.now() - cache?.savedAt;
          if (!Array.isArray(cache?.events) || !Number.isFinite(cache.savedAt) || age < 0 || age > 7 * 86400000) continue;
          const usable = cache.events.some(row => {
            const date = validDate(row?.dateISO);
            const distance = (Date.parse(`${date}T12:00:00Z`) - day) / 86400000;
            return date && distance >= 0 && distance <= 6 && typeof row.title === 'string' && row.title.trim() && safeURL(row.sourceUrl);
          });
          if (usable) caches.push({ ...cache, version: Number(match[1]) });
        } catch { /* A malformed entry must not hide another valid cache. */ }
      }
    } catch { /* Storage can be unavailable; keep the feature usable in memory. */ }
  }
  return caches.sort((a, b) => b.version - a.version || b.savedAt - a.savedAt)[0]?.events || [];
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Idempotent. Waits for React's header and survives SPA header remounts. */
export function mountGuideNotifications() {
  if (mounted) return mounted;
  let state = loadState();
  let persistent = true;
  let destroyed = false;
  let observer;
  let frame = 0;
  let signature = '';
  let lastFocus;
  const bell = element('button', 'icon-button guide-news-bell');
  bell.type = 'button';
  bell.dataset.guideNews = 'bell';
  bell.setAttribute('aria-haspopup', 'dialog');
  bell.setAttribute('aria-expanded', 'false');
  bell.setAttribute('aria-controls', 'guide-news-dialog');
  // Static SVG is intentionally decorative; all visible data below uses textContent.
  bell.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>';
  const badge = element('span', 'guide-news-badge');
  badge.setAttribute('aria-hidden', 'true');
  bell.append(badge);
  const dialog = element('dialog', 'guide-news-dialog');
  dialog.id = 'guide-news-dialog';
  dialog.dataset.guideNews = 'dialog';
  dialog.setAttribute('aria-labelledby', 'guide-news-title');
  dialog.setAttribute('aria-describedby', 'guide-news-notice');
  const content = element('div', 'guide-news-content');
  const header = element('div', 'guide-news-head');
  const title = element('h2', '', 'Neuigkeiten');
  title.id = 'guide-news-title';
  const close = element('button', 'guide-news-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Neuigkeiten schließen');
  close.autofocus = true;
  header.append(title, close);
  const notice = element('p', 'guide-news-notice', 'Neuigkeiten beim Öffnen des Guides. Keine Push-Erinnerung bei geschlossener Website.');
  notice.id = 'guide-news-notice';
  const fieldset = element('fieldset', 'guide-news-filters');
  fieldset.append(element('legend', '', 'Kategorien anzeigen'));
  const checks = {};
  for (const [key, name] of Object.entries(CATEGORIES)) {
    const label = element('label');
    const input = element('input');
    input.type = 'checkbox';
    input.name = `guide-news-${key}`;
    input.checked = state.filters[key];
    checks[key] = input;
    label.append(input, document.createTextNode(name));
    fieldset.append(label);
    input.addEventListener('change', () => { state.filters[key] = input.checked; save(); render(); });
  }
  const toolbar = element('div', 'guide-news-toolbar');
  const status = element('p', 'guide-news-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const readAll = element('button', 'guide-news-read-all', 'Angezeigte als gelesen markieren');
  readAll.type = 'button';
  toolbar.append(status, readAll);
  const list = element('ul', 'guide-news-list');
  list.setAttribute('aria-label', 'Neuigkeiten im Guide');
  const empty = element('p', 'guide-news-empty');
  const sourceNote = element('p', 'guide-news-source-note', 'Events: vorhandener Guide-Cache für die nächsten 7 Tage. Neueröffnungen erscheinen nur mit bestätigten Angaben; normale Guide-Tipps zählen nicht dazu. Termine vor dem Besuch bei der Quelle prüfen.');
  const calendar = element('a', 'guide-news-calendar', 'Zum Eventkalender');
  calendar.href = '/events';
  const storageNote = element('p', 'guide-news-storage', 'Auswahl und Lesestatus werden nur in diesem Browser auf diesem Gerät gespeichert.');
  content.append(header, notice, fieldset, toolbar, list, empty, calendar, sourceNote, storageNote);
  dialog.append(content);

  function save() {
    try {
      // Bound growth without changing identifiers for future sessions.
      localStorage.setItem(STATE_KEY, JSON.stringify({ read: [...state.read].slice(-2000), filters: state.filters }));
      persistent = true;
    } catch { persistent = false; }
    storageNote.textContent = persistent
      ? 'Auswahl und Lesestatus werden nur in diesem Browser auf diesem Gerät gespeichert.'
      : 'Speichern ist in diesem Browser nicht möglich. Auswahl und Lesestatus gelten nur bis zum Schließen dieser Seite.';
  }

  function visibleEntries() { return entries().filter(item => state.filters[item.category]); }

  function render() {
    if (destroyed) return;
    const items = visibleEntries();
    const unread = items.filter(item => !state.read.has(item.id)).length;
    const nextSignature = JSON.stringify([items, [...state.read], state.filters]);
    if (signature === nextSignature) return;
    signature = nextSignature;
    const activeID = document.activeElement?.dataset?.newsRead;
    badge.textContent = unread > 99 ? '99+' : String(unread);
    badge.hidden = unread === 0;
    bell.setAttribute('aria-label', `Neuigkeiten${unread ? `, ${unread} ungelesen` : ', keine ungelesenen Einträge'}`);
    bell.title = `Neuigkeiten · ${unread} ungelesen`;
    status.textContent = `${unread} ungelesen · ${items.length} Einträge`;
    readAll.disabled = unread === 0;
    const fragment = document.createDocumentFragment();
    for (const item of items) {
      const isRead = state.read.has(item.id);
      const li = element('li', `guide-news-item${isRead ? '' : ' is-unread'}`);
      const meta = element('p', 'guide-news-meta', `${item.label}${isRead ? ' · Gelesen' : ' · Ungelesen'}`);
      const heading = element('h3', '', item.title);
      const detail = element('p', 'guide-news-details', item.details);
      const actions = element('div', 'guide-news-item-actions');
      const source = element('a', 'guide-news-source', 'Quelle öffnen ↗');
      source.href = item.source;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      source.setAttribute('aria-label', `Quelle zu ${item.title} öffnen (neuer Tab)`);
      source.addEventListener('click', () => { state.read.add(item.id); save(); render(); });
      const read = element('button', 'guide-news-read', isRead ? 'Gelesen' : 'Als gelesen markieren');
      read.type = 'button';
      read.dataset.newsRead = item.id;
      read.setAttribute('aria-pressed', String(isRead));
      read.setAttribute('aria-label', `${item.title}: ${isRead ? 'wieder als ungelesen markieren' : 'als gelesen markieren'}`);
      read.addEventListener('click', () => {
        if (state.read.has(item.id)) state.read.delete(item.id); else state.read.add(item.id);
        save(); render();
      });
      actions.append(source, read);
      li.append(meta, heading, detail, actions);
      fragment.append(li);
    }
    list.replaceChildren(fragment);
    empty.hidden = items.length > 0;
    empty.textContent = !Object.values(state.filters).some(Boolean)
      ? 'Keine Kategorie ausgewählt. Aktiviere Events, Restaurants oder Cafés.'
      : 'Keine neuen Einträge in dieser Auswahl. Bestätigte Neueröffnungen werden hier angezeigt, sobald sie im Guide hinterlegt sind. Eventdaten findest du im Eventkalender.';
    for (const [key, input] of Object.entries(checks)) input.checked = state.filters[key];
    if (activeID) [...list.querySelectorAll('[data-news-read]')].find(node => node.dataset.newsRead === activeID)?.focus();
  }

  function refresh() {
    if (!supplied.has('events')) data.events = readCachedEvents();
    render();
  }

  function placeBell() {
    const actions = document.querySelector('.app-topbar .topbar-actions');
    if (!actions) {
      if (dialog.open) dialog.close();
      bell.remove();
      return;
    }
    if (bell.parentElement !== actions) actions.insertBefore(bell, actions.querySelector('.settings-menu'));
    actions.classList.add('guide-news-actions');
    if (!dialog.isConnected) document.body.append(dialog);
  }

  function closeDialog() { if (dialog.open) dialog.close(); }
  function onStorage(event) {
    if (event.key === STATE_KEY || event.key === null) { state = loadState(); signature = ''; }
    if (event.key === STATE_KEY || event.key === null || EVENT_CACHE_PATTERN.test(event.key)) refresh();
  }
  function onFocus() { refresh(); }
  bell.addEventListener('click', () => {
    refresh();
    lastFocus = document.activeElement;
    if (!dialog.open) dialog.showModal();
    bell.setAttribute('aria-expanded', 'true');
    close.focus();
  });
  close.addEventListener('click', closeDialog);
  dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const targets = [...dialog.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]')]
      .filter(node => node.getClientRects().length > 0);
    const first = targets[0];
    const last = targets[targets.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first?.focus();
    }
  });
  dialog.addEventListener('close', () => {
    bell.setAttribute('aria-expanded', 'false');
    if (lastFocus?.isConnected) lastFocus.focus();
  });
  readAll.addEventListener('click', () => {
    visibleEntries().forEach(item => state.read.add(item.id));
    save(); render();
    // The batch action becomes disabled; retain a useful keyboard position.
    checks.events.focus();
  });

  const api = {
    refresh,
    render,
    destroy() {
      destroyed = true;
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('DOMContentLoaded', start);
      closeDialog();
      bell.remove(); dialog.remove();
      document.querySelectorAll('.guide-news-actions').forEach(node => node.classList.remove('guide-news-actions'));
      mounted = undefined;
    },
  };
  mounted = api;

  function start() {
    if (destroyed) return;
    placeBell(); refresh();
    observer = new MutationObserver(records => {
      // Ignore our own rendering to avoid observer/render feedback loops.
      if (!records.some(record => !dialog.contains(record.target) && !bell.contains(record.target))) return;
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; placeBell(); refresh(); });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    // Dynamic import after startup avoids a static import cycle with the entry bundle.
    // Only read place arrays; do NOT use the old rotating-tip or push functions.
    queueMicrotask(() => import('./core-DAZLcMxk-20261202-r83-guide-r87.js').then(guide => {
      if (destroyed) return;
      if (!supplied.has('restaurants') && Array.isArray(guide.R)) data.restaurants = guide.R;
      if (!supplied.has('cafes') && Array.isArray(guide.C)) data.cafes = guide.C;
      refresh();
    }).catch(() => { /* Explicit updateGuideNotifications remains available. */ }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else queueMicrotask(start);
  return api;
}

/** Open the same honest in-page panel from existing navigation actions. */
export function openGuideNotifications() {
  mountGuideNotifications();
  document.querySelector('[data-guide-news="bell"]')?.click();
}
