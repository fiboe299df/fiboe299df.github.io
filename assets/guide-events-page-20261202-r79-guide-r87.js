import {MinimalEventCard} from "./guide-event-card-built-r87.js";
import { HSVSelect, HSVDateInput, HSVTimeInput } from "./guide-form-controls-20261202-r79-guide-r87.js";
import { r, j, Z as getFeedCoverage } from './core-DAZLcMxk-20261202-r83-guide-r87.js';
import { EventMapView, EventCalendarView } from './guide-events-views-20261202-r79-guide-r87.js';
import { TopicDashboard, createEventTopics } from './guide-topic-dashboard-20261202-r79-guide-r87.js';
import {
  EVENT_CATEGORIES,
  normalizeEvents,
  todayISO,
  addDays,
  safeEventUrl,
  formatUpdatedAt
} from './guide-events-data-20261201-r65-guide-r87.js';

// This module deliberately has no side effects on the site's global theme or data.
const hsevJsx = j.jsx;
const hsevJsxs = j.jsxs;
const HSEV_THEME_KEY = 'hsv-guide-event-theme-v1';
const HSEV_EMPTY_FILTERS = {
  query: '', quick: 'all', category: '', district: '', from: '', to: '',
  price: '', budget: '', family: '', environment: '', radius: '', mine: false
};
const hsevMoney = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const hsevDay = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin', weekday: 'long', day: 'numeric', month: 'long'
});
const hsevShortDate = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function hsevDisplayDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return 'Datum unbekannt';
  const date = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? 'Datum unbekannt' : hsevShortDate.format(date);
}

function hsevReadCoverage() {
  try {
    return getFeedCoverage() || {};
  } catch {
    return {};
  }
}

function hsevInitialTheme() {
  try {
    const value = window.localStorage.getItem(HSEV_THEME_KEY);
    return ['system', 'light', 'dark'].includes(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

function hsevMediaMatches(query) {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : false;
}

function hsevUseMedia(query) {
  const [matches, setMatches] = r.useState(() => hsevMediaMatches(query));
  r.useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    if (media.addEventListener) media.addEventListener('change', update);
    else media.addListener(update);
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', update);
      else media.removeListener(update);
    };
  }, [query]);
  return matches;
}

function HsevIcon({ name, size = 18, className = '' }) {
  const paths = {
    search: 'm21 21-4.4-4.4M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
    close: 'm6 6 12 12M6 18 18 6',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    filter: 'M4 7h16M4 17h16M8 4v6M16 14v6',
    category: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    list: 'M8 5h12M8 12h12M8 19h12M3 5h.01M3 12h.01M3 19h.01',
    map: 'm9 3-7 3v15l7-3 6 3 7-3V3l-7 3-6-3ZM9 3v15M15 6v15',
    calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
    refresh: 'M20 7v5h-5M4 17v-5h5M6.1 6.1A8 8 0 0 1 20 12M4 12a8 8 0 0 0 13.9 5.9',
    pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    location: 'M12 2v3M12 19v3M2 12h3M19 12h3M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
    arrow: 'm9 5 7 7-7 7',
    screen: 'M4 3h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM8 21h8M12 17v4',
    external: 'M14 3h7v7M21 3l-9 9M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5'
  };
  return hsevJsx('svg', {
    className: `hsev-icon ${className}`.trim(), width: size, height: size,
    viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
    strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    focusable: 'false', children: hsevJsx('path', { d: paths[name] || paths.calendar })
  });
}

// Only exact, explicitly non-approximate event coordinates qualify for distance filters.
function hsevExactCoordinates(event) {
  const coordinates = event.coordinates;
  return coordinates && coordinates.approximate === false
    && Number.isFinite(coordinates.lat) && Math.abs(coordinates.lat) <= 90
    && Number.isFinite(coordinates.lng) && Math.abs(coordinates.lng) <= 180
    ? coordinates : null;
}

function hsevDistanceKm(position, coordinates) {
  const radians = value => value * Math.PI / 180;
  const latitude = radians(coordinates.lat - position.lat);
  const longitude = radians(coordinates.lng - position.lng);
  const a = Math.sin(latitude / 2) ** 2
    + Math.cos(radians(position.lat)) * Math.cos(radians(coordinates.lat))
    * Math.sin(longitude / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

function hsevWeekend(today) {
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  const start = weekday === 0 ? today : addDays(today, (6 - weekday + 7) % 7);
  return { from: start, to: weekday === 0 ? today : addDays(start, 1) };
}

function hsevSearchText(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de-DE').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function hsevIsSaved(event, savedIds) {
  return (event.aliasIds || [String(event.id)]).some(id => savedIds.has(String(id)));
}

function hsevFilterEvents(events, filters, savedIds, today, position) {
  const query = hsevSearchText(filters.query).split(' ').filter(Boolean);
  const quickRange = filters.quick === 'today' ? { from: today, to: today }
    : filters.quick === 'tomorrow' ? { from: addDays(today, 1), to: addDays(today, 1) }
      : filters.quick === 'weekend' ? hsevWeekend(today) : null;
  const from = filters.from || quickRange?.from, to = filters.to || quickRange?.to;
  const budget = filters.budget !== '' && Number.isFinite(Number(filters.budget))
    ? Math.max(0, Number(filters.budget)) : null;
  if (from && to && from > to) return [];
  return events.filter(event => {
    if (filters.mine && !hsevIsSaved(event, savedIds)) return false;
    const text = hsevSearchText([event.title, event.venue, event.area, event.district, event.categoryLabel].filter(Boolean).join(' '));
    if (query.some(word => !text.includes(word))) return false;
    if (filters.category && event.categoryKey !== filters.category) return false;
    if (filters.district && event.district !== filters.district) return false;
    if (from && (!event.dateISO || event.dateISO < from)) return false;
    if (to && (!event.dateISO || event.dateISO > to)) return false;
    if (filters.price && event.priceInfo?.status !== filters.price) return false;
    if (budget !== null && (!Number.isFinite(event.priceInfo?.amount) || event.priceInfo.amount > budget)) return false;
    if (filters.family && event.familyStatus !== filters.family) return false;
    if (filters.environment && event.environment !== filters.environment) return false;
    if (filters.radius) {
      const coordinates = hsevExactCoordinates(event);
      if (!coordinates || !position || hsevDistanceKm(position, coordinates) > Number(filters.radius)) return false;
    }
    return true;
  });
}

function hsevRecoveryActions(events, filters, savedIds, today, position) {
  const candidates = [
    { label: 'Zeitraum aufheben', patch: { quick: 'all', from: '', to: '' }, enabled: filters.quick !== 'all' || filters.from || filters.to },
    { label: 'Ohne Suchbegriff', patch: { query: '' }, enabled: filters.query.trim() },
    { label: 'Alle Kategorien', patch: { category: '' }, enabled: filters.category },
    { label: 'Auch ungemerkte Events', patch: { mine: false }, enabled: filters.mine },
    { label: 'Weitere Filter aufheben', patch: { district: '', price: '', budget: '', family: '', environment: '', radius: '' },
      enabled: ['district', 'price', 'budget', 'family', 'environment', 'radius'].some(key => filters[key] !== '') }
  ];
  return candidates.filter(item => item.enabled).map(item => ({
    ...item, count: hsevFilterEvents(events, { ...filters, ...item.patch }, savedIds, today, position).length
  })).filter(item => item.count > 0).slice(0, 3);
}

function hsevPriceText(event) {
  if (event.priceInfo?.status === 'free') return 'Kostenlos';
  const amount = event.priceInfo?.amount;
  if (!Number.isFinite(amount) || amount < 0) return 'Preis unbekannt';
  // Preserve a source-backed minimum-price qualifier instead of promising a fixed price.
  return `${/\bab\s*\d/i.test(event.price || '') ? 'ab ' : ''}${hsevMoney.format(amount)}`;
}

function HsevEventCard({ event, saved, today, onOpenEvent, onToggleFavorite }) {
  const [failedImage, setFailedImage] = r.useState(null);
  // Only normalized, source-backed images are used. No stock image or inferred photo.
  const image = Array.isArray(event.images)
    ? event.images.find(item => item?.src && safeEventUrl(item.src)) : null;
  const showImage = image && image.src !== failedImage;
  const sourceUrl = safeEventUrl(event.sourceUrl);
  const dateText = event.dateLabel || hsevDisplayDate(event.dateISO);
  const place = [event.venue, event.district].filter(Boolean).join(' · ') || 'Ort unbekannt';
  return hsevJsxs('article', {
    className: `hsev-card${showImage ? ' hsev-card-with-image' : ''}`,
    children: [
      showImage && hsevJsx('div', {
        className: 'hsev-card-image', title: image.credit ? `Bild: ${image.credit}` : undefined,
        children: hsevJsx('img', {
          src: image.src, alt: image.alt || '', loading: 'lazy', decoding: 'async',
          referrerPolicy: 'no-referrer', width: 76, height: 92,
          onError: () => setFailedImage(image.src)
        })
      }),
      hsevJsxs('div', {
        className: 'hsev-card-body', children: [
          hsevJsxs('div', {
            className: 'hsev-card-eyebrow', children: [
              hsevJsx('span', { className: 'hsev-card-category', children: event.categoryLabel || 'Sonstige Events' }),
              event.dateISO === today && hsevJsx('span', { className: 'hsev-today', children: 'Heute' })
            ]
          }),
          hsevJsx('h3', {
            className: 'hsev-card-title', children: hsevJsx('button', {
              type: 'button', className: 'hsev-card-open',
              disabled: typeof onOpenEvent !== 'function',
              onClick: () => onOpenEvent(event), children: event.title || 'Veranstaltung ohne Titel'
            })
          }),
          hsevJsxs('p', {
            className: 'hsev-card-when', children: [
              hsevJsx('time', { dateTime: event.dateISO || undefined, children: dateText }),
              hsevJsx('span', { 'aria-hidden': true, children: ' · ' }),
              event.time || 'Zeit unbekannt'
            ]
          }),
          hsevJsx('p', { className: 'hsev-card-place', children: place }),
          hsevJsxs('div', {
            className: 'hsev-card-footer', children: [
              hsevJsx('span', {
                className: `hsev-price${event.priceInfo?.status === 'free' ? ' hsev-price-free' : ''}`,
                children: hsevPriceText(event)
              }),
              sourceUrl ? hsevJsxs('a', {
                className: 'hsev-source', href: sourceUrl, target: '_blank', rel: 'noopener noreferrer',
                'aria-label': `Originalquelle: ${event.sourceLabel || event.title || 'Veranstaltung'} (neuer Tab)`,
                children: [event.sourceLabel || 'Originalquelle', hsevJsx(HsevIcon, { name: 'external', size: 11 })]
              }) : hsevJsx('span', { className: 'hsev-source-missing', children: 'Quelle unbekannt' })
            ]
          })
        ]
      }),
      hsevJsx('button', {
        type: 'button', className: `hsev-favorite${saved ? ' hsev-is-saved' : ''}`,
        'aria-label': `${event.title || 'Event'} ${saved ? 'aus Meine Events entfernen' : 'in Meine Events speichern'}`,
        'aria-pressed': saved, disabled: typeof onToggleFavorite !== 'function',
        onClick: () => onToggleFavorite('event', event.id),
        children: hsevJsx(HsevIcon, { name: 'heart', size: 19 })
      })
    ]
  });
}

function HsevField({ label, id, children, hint }) {
  return hsevJsxs('div', {
    className: 'hsev-field', children: [
      hsevJsx('label', { htmlFor: id, children: label }), children,
      hint && hsevJsx('small', { className: 'hsev-field-hint', id: `${id}-hint`, children: hint })
    ]
  });
}

export default function HsevEventsPage({
  events, eventsLoading, eventsError, updatedAt, favorites,
  onRefresh, onOpenEvent, onToggleFavorite, theme = 'light'
}) {
  const [now, setNow] = r.useState(() => new Date());
  const [filters, setFilters] = r.useState(() => ({ ...HSEV_EMPTY_FILTERS }));
  const [view, setView] = r.useState('list');
  const [expanded, setExpanded] = r.useState(false);
  const [location, setLocation] = r.useState({ status: 'idle', position: null, message: '' });
  const filterDetails = r.useRef(null);
  const filterSummary = r.useRef(null);
  const toolbar = r.useRef(null);
  const locationRequest = r.useRef(0);
  const listHeading = r.useRef(null);
  const componentId = `hsev-${r.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const smartphone = hsevUseMedia('(max-width: 640px)');
  const today = todayISO(now);
  const initialLimit = 6;

  r.useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 60000);
    const updateClock = () => {
      if (document.visibilityState === 'visible') setNow(new Date());
    };
    document.addEventListener('visibilitychange', updateClock);
    return () => {
      window.clearInterval(clock);
      document.removeEventListener('visibilitychange', updateClock);
      locationRequest.current += 1;
    };
  }, []);

  r.useEffect(() => {
    setExpanded(false);
  }, [filters, view]);

  r.useEffect(() => {
    const closePanels = event => {
      if (toolbar.current?.contains(event.target) || event.target.closest?.('.hsv-form-portal')) return;
      toolbar.current?.querySelectorAll('details[open]').forEach(details => { details.open = false; });
    };
    document.addEventListener('pointerdown', closePanels);
    return () => document.removeEventListener('pointerdown', closePanels);
  }, []);

  const normalizedEvents = r.useMemo(
    () => normalizeEvents(Array.isArray(events) ? events : [], updatedAt, now),
    [events, updatedAt, now]
  );
  const coverage = r.useMemo(hsevReadCoverage, [events, updatedAt, eventsLoading, eventsError, now]);
  const savedIds = r.useMemo(
    () => new Set((Array.isArray(favorites?.events) ? favorites.events : []).map(String)),
    [favorites, favorites?.events]
  );
  const districts = r.useMemo(
    () => [...new Set(normalizedEvents.map(event => event.district).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'de')),
    [normalizedEvents]
  );
  const exactLocationCount = normalizedEvents.filter(event => hsevExactCoordinates(event)).length;
  const geolocationAvailable = typeof navigator !== 'undefined' && !!navigator.geolocation
    && typeof window !== 'undefined' && window.isSecureContext;
  const weekend = hsevWeekend(today);
  const quickRange = filters.quick === 'today' ? { from: today, to: today }
    : filters.quick === 'tomorrow' ? { from: addDays(today, 1), to: addDays(today, 1) }
      : filters.quick === 'weekend' ? weekend : null;
  const budget = filters.budget !== '' && Number.isFinite(Number(filters.budget))
    ? Math.max(0, Number(filters.budget)) : null;
  const hasInvalidDates = !!(filters.from && filters.to && filters.from > filters.to);
  // One existing normalized pipeline: all non-category filters form the tile-count context.
  const categoryContextEvents = r.useMemo(
    () => hsevFilterEvents(normalizedEvents, { ...filters, category: '' }, savedIds, today, location.position),
    [normalizedEvents, filters, savedIds, today, location.position]
  );

  const filteredEvents = r.useMemo(() => filters.category
    ? categoryContextEvents.filter(event => event.categoryKey === filters.category)
    : categoryContextEvents, [categoryContextEvents, filters.category]);
  const eventTopics = r.useMemo(
    () => createEventTopics(normalizedEvents, categoryContextEvents),
    [normalizedEvents, categoryContextEvents]
  );
  const recoveryActions = filteredEvents.length ? [] :
    hsevRecoveryActions(normalizedEvents, filters, savedIds, today, location.position);

  function recoverFilters(patch) {
    listHeading.current?.focus({ preventScroll: true });
    setFilters(previous => ({ ...previous, ...patch }));
  }

  function updateFilter(key, value) {
    setFilters(previous => ({ ...previous, [key]: value }));
  }

  function updateDate(key, value) {
    setFilters(previous => ({ ...previous, [key]: value, quick: 'all' }));
  }

  function selectQuick(value) {
    setFilters(previous => ({ ...previous, quick: value, from: '', to: '' }));
  }

  function requestLocation() {
    if (!geolocationAvailable || !exactLocationCount) return;
    const request = ++locationRequest.current;
    setLocation(previous => ({ ...previous, status: 'loading', message: 'Standort wird ermittelt …' }));
    navigator.geolocation.getCurrentPosition(result => {
      if (request !== locationRequest.current) return;
      const { latitude, longitude, accuracy } = result.coords;
      if (!Number.isFinite(latitude) || Math.abs(latitude) > 90
        || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
        setLocation({ status: 'error', position: null, message: 'Kein verlässlicher Standort verfügbar.' });
        updateFilter('radius', '');
        return;
      }
      setLocation({
        status: 'ready', position: { lat: latitude, lng: longitude },
        message: `Standort nur für diese Ansicht gespeichert.${Number.isFinite(accuracy)
          ? ` Genauigkeit ca. ${Math.ceil(accuracy)} m.` : ' Standortgenauigkeit unbekannt.'}`
      });
    }, error => {
      if (request !== locationRequest.current) return;
      updateFilter('radius', '');
      setLocation({
        status: 'error', position: null,
        message: error.code === 1 ? 'Standortfreigabe abgelehnt. Andere Filter bleiben verfügbar.'
          : error.code === 3 ? 'Standortabfrage hat zu lange gedauert. Bitte erneut versuchen.'
            : 'Standort ist gerade nicht verfügbar. Andere Filter bleiben verfügbar.'
      });
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
  }

  function discardLocation() {
    locationRequest.current += 1;
    setLocation({ status: 'idle', position: null, message: '' });
    updateFilter('radius', '');
  }

  // Views emit an event; the existing guide's favorite store expects ('event', id).
  const toggleEventFavorite = typeof onToggleFavorite === 'function' ? (_kind, id) => {
    const event = normalizedEvents.find(item => String(item.id) === String(id));
    const savedAliases = (event?.aliasIds || [String(id)]).filter(alias => savedIds.has(String(alias)));
    if (savedAliases.length) savedAliases.forEach(alias => onToggleFavorite('event', alias));
    else onToggleFavorite('event', id);
  } : undefined;
  const toggleViewFavorite = toggleEventFavorite ? event => toggleEventFavorite('event', event.id) : undefined;
  const viewFavorites = { ...favorites, events: normalizedEvents.filter(event => hsevIsSaved(event, savedIds)).map(event => event.id) };

  const categoryLabel = key => EVENT_CATEGORIES.find(category => category.key === key)?.label || key;
  const activeFilters = [];
  function addActive(key, label, resetValue = '') {
    activeFilters.push({ key, label, clear: () => updateFilter(key, resetValue) });
  }
  if (filters.query.trim()) addActive('query', `Suche: ${filters.query.trim()}`);
  if (filters.quick !== 'all') addActive('quick', { today: 'Heute', tomorrow: 'Morgen', weekend: 'Wochenende' }[filters.quick], 'all');
  if (filters.category) addActive('category', categoryLabel(filters.category));
  if (filters.mine) addActive('mine', 'Meine Events', false);
  if (filters.from) addActive('from', `Ab ${hsevDisplayDate(filters.from)}`);
  if (filters.to) addActive('to', `Bis ${hsevDisplayDate(filters.to)}`);
  if (filters.district) addActive('district', filters.district);
  if (filters.price) addActive('price', { free: 'Kostenlos', paid: 'Kostenpflichtig', unknown: 'Preis unbekannt' }[filters.price]);
  if (budget !== null) addActive('budget', `Bis ${hsevMoney.format(budget)}`);
  if (filters.family) addActive('family', { yes: 'Familienfreundlich', no: 'Nicht für Familien', unknown: 'Familienangabe unbekannt' }[filters.family]);
  if (filters.environment) addActive('environment', { indoor: 'Innen', outdoor: 'Außen', unknown: 'Innen/Außen unbekannt' }[filters.environment]);
  if (filters.radius) addActive('radius', `${filters.radius} km Luftlinie`);

  const visibleEvents = expanded ? filteredEvents : filteredEvents.slice(0, initialLimit);
  const requestedDates = Array.isArray(coverage.requestedDates) ? coverage.requestedDates : [];
  const completeDates = Array.isArray(coverage.completeDates) ? coverage.completeDates : [];
  const missingDates = Array.isArray(coverage.missingDates) ? coverage.missingDates : [];
  const fetchedAt = formatUpdatedAt(updatedAt || coverage.savedAt);
  const hasKnownFetch = !!(updatedAt || coverage.savedAt);
  const coverageParts = [];
  if (coverage.fromCache) coverageParts.push(missingDates.length ? 'Teilcache' : 'Aus Cache');
  if (missingDates.length) coverageParts.push(`${missingDates.length} Abruf-Tag${missingDates.length === 1 ? '' : 'e'} fehlen`);
  if (requestedDates.length) coverageParts.push(`${completeDates.length}/${requestedDates.length} Tage abgerufen`);
  if (coverage.sampled) coverageParts.push('Stichprobe');
  const coverageText = coverageParts.join(' · ');
  const fetchText = `${hasKnownFetch ? `Abrufstand: ${fetchedAt || 'unbekannt'}` : 'Abrufstand unbekannt'}${coverageText ? ` · ${coverageText}` : ''}${!requestedDates.length ? ' · Abruffenster nicht bestätigt' : ''}`;
  const dateOutsideCoverage = requestedDates.length > 0 && (
    (filters.from && !requestedDates.includes(filters.from))
    || (filters.to && !requestedDates.includes(filters.to))
    || (quickRange && (!requestedDates.includes(quickRange.from) || !requestedDates.includes(quickRange.to)))
  );
  const hiddenSavedCount = [...savedIds].filter(id => !normalizedEvents.some(event => (event.aliasIds || [String(event.id)]).includes(id))).length;
  const loadingMessage = eventsLoading ? 'Eventauswahl wird aktualisiert …'
    : eventsError ? 'Eventauswahl konnte nicht aktualisiert werden.'
      : `${filteredEvents.length} ${filteredEvents.length === 1 ? 'Termin' : 'Termine'} in dieser Auswahl.`;
  const selectOptions = options => options.map(([value, label]) => hsevJsx('option', { value, children: label }, value));
  const selectField = (key, label, options, hint) => {
    const id = `${componentId}-${key}`;
    return hsevJsx(HsevField, {
      id, label, hint, children: hsevJsx(HSVSelect, {
        id, className: 'hsev-input', value: filters[key],
        'aria-describedby': hint ? `${id}-hint` : undefined,
        onChange: event => updateFilter(key, event.target.value), children: selectOptions(options)
      })
    }, key);
  };

  return hsevJsxs('section', {
    className: 'hsev-page', 'data-event-theme': theme, 'aria-labelledby': `${componentId}-title`,
    children: [
      hsevJsxs('header', {
        className: 'hsev-header', children: [
          hsevJsxs('div', {
            className: 'hsev-heading', children: [
              hsevJsx('p', { className: 'hsev-dayline', children: `${hsevDay.format(now)} · Hamburg` }),
              hsevJsx('h1', { className: 'hsev-title', id: `${componentId}-title`, children: 'Events' })
            ]
          }),
        ]
      }),
      hsevJsx(TopicDashboard, {
        topics: eventTopics, activeKey: filters.category,
        activeLabel: categoryLabel(filters.category), title: 'Events nach Thema', noun: 'Termine',
        onSelect: key => setFilters(previous => ({ ...previous, category: previous.category === key ? '' : key })),
        onReset: () => updateFilter('category', ''),
        help: 'Zahlen zählen Termine der geladenen Auswahl, keinen vollständigen Kalender. Bei weiteren Filtern: passende von vorhandenen Terminen. Suche und weitere Filter bleiben kombiniert. Sport und Sonstige findest du im Kategorien-Dropdown; Symbolbilder sind keine Fotos konkreter Termine.'
      }),
      hsevJsxs('div', {
        className: 'hsev-search', children: [
          hsevJsx('label', { className: 'hsev-sr-only', htmlFor: `${componentId}-search`, children: 'Events nach Titel, Ort oder Kategorie suchen' }),
          hsevJsx(HsevIcon, { name: 'search', size: 20 }),
          hsevJsx('input', {
            id: `${componentId}-search`, type: 'search', className: 'hsev-search-input',
            placeholder: 'Event, Ort oder Kategorie suchen', value: filters.query,
            onChange: event => updateFilter('query', event.target.value), autoComplete: 'off'
          })
        ]
      }),
      hsevJsxs('div', {
        className: 'hsev-quick-row', children: [
          hsevJsx('div', {
            className: 'hsev-quick-filters', role: 'group', 'aria-label': 'Zeitraum-Schnellfilter',
            children: [['today', 'Heute'], ['tomorrow', 'Morgen'], ['weekend', 'Wochenende'], ['all', 'Alle']]
              .map(([key, label]) => hsevJsx('button', {
                type: 'button', className: 'hsev-quick-button', 'aria-pressed': filters.quick === key,
                onClick: () => selectQuick(key), children: label
              }, key))
          })
        ]
      }),
      hsevJsxs('div', {
        className: 'hsev-toolbar', ref: toolbar, children: [
        hsevJsxs('div', {
          className: 'hsev-action-row', role: 'group', 'aria-label': 'Eventfilter',
          children: [
          hsevJsx('button', {
            type: 'button', className: 'hsev-mine-button hsev-action-icon', 'aria-pressed': filters.mine,
            'aria-label': `Meine Events (${savedIds.size} gespeichert)`, title: 'Meine Events',
            onClick: () => updateFilter('mine', !filters.mine),
            children: hsevJsx(HsevIcon, { name: 'heart', size: 26 })
          }),
      hsevJsx('div', {
        className: 'hsev-categories',
        children: hsevJsxs('details', {
          className: 'hsev-category-details', name: `${componentId}-filter-disclosure`,
          onKeyDown: event => {
            if (event.key === 'Escape') {
              event.currentTarget.open = false;
              event.currentTarget.querySelector('summary')?.focus();
            }
          },
          children: [
            hsevJsx('summary', {
              className: 'hsev-action-icon', 'data-active': !!filters.category,
              'aria-label': filters.category ? `Kategorie: ${categoryLabel(filters.category)}` : 'Kategorie auswählen',
              title: filters.category ? `Kategorie: ${categoryLabel(filters.category)}` : 'Kategorie',
              children: hsevJsx(HsevIcon, { name: 'category', size: 26 })
            }),
            hsevJsx('div', {
              className: 'hsev-category-panel', role: 'group', 'aria-label': 'Eventkategorie',
              children: EVENT_CATEGORIES.map(category => hsevJsx('button', {
                type: 'button', className: 'hsev-category-chip',
                'aria-pressed': filters.category === category.key,
                onClick: event => {
                  updateFilter('category', filters.category === category.key ? '' : category.key);
                  const details = event.currentTarget.closest('details');
                  if (details) {
                    details.open = false;
                    details.querySelector('summary')?.focus({ preventScroll: true });
                  }
                },
                children: category.label
              }, category.key))
            })
          ]
        })
      }),
          hsevJsxs('details', {
            className: 'hsev-filter-details', ref: filterDetails, name: `${componentId}-filter-disclosure`,
            onKeyDown: event => {
              if (event.key === 'Escape' && filterDetails.current?.open) {
                event.preventDefault(); event.stopPropagation();
                filterDetails.current.open = false;
                filterSummary.current?.focus();
              }
            },
            children: [
              hsevJsxs('summary', {
                className: 'hsev-filter-summary hsev-action-icon', ref: filterSummary,
                'aria-label': `Weitere Filter (${activeFilters.length} aktiv)`, title: 'Weitere Filter',
                'data-active': activeFilters.length > 0,
                children: [hsevJsx(HsevIcon, { name: 'filter', size: 26 })]
              }),
              hsevJsxs('div', {
                className: 'hsev-filter-panel', children: [
                  hsevJsxs('div', {
                    className: 'hsev-filter-panel-heading', children: [
                      hsevJsx('h2', { className: 'hsev-filter-title', children: 'Auswahl verfeinern' }),
                      hsevJsx('button', {
                        type: 'button', className: 'hsev-icon-button', 'aria-label': 'Filter schließen',
                        onClick: () => { filterDetails.current.open = false; filterSummary.current?.focus(); },
                        children: hsevJsx(HsevIcon, { name: 'close', size: 18 })
                      })
                    ]
                  }),
                  hsevJsxs('div', {
                    className: 'hsev-filter-grid', children: [
                      ...[['from', 'Datum von'], ['to', 'Datum bis']].map(([key, label]) => hsevJsx(HsevField, {
                        id: `${componentId}-${key}`, label,
                        children: hsevJsx(HSVDateInput, {
                          className: 'hsev-input', id: `${componentId}-${key}`, value: filters[key],
                          'aria-invalid': hasInvalidDates, 'aria-describedby': hasInvalidDates ? `${componentId}-date-error` : undefined,
                          onChange: event => updateDate(key, event.target.value)
                        })
                      }, key)),
                      selectField('category', 'Kategorie', [['', 'Alle Kategorien'], ...EVENT_CATEGORIES.map(category => [category.key, category.label])]),
                      selectField('district', 'Stadtteil', [['', 'Alle belegten Stadtteile'], ...districts.map(district => [district, district])],
                        !districts.length ? 'Für diese Auswahl liegen keine belegten Stadtteile vor.' : undefined),
                      selectField('price', 'Preisstatus', [['', 'Alle Preisangaben'], ['free', 'Kostenlos'], ['paid', 'Kostenpflichtig'], ['unknown', 'Unbekannt']]),
                      hsevJsx(HsevField, {
                        id: `${componentId}-budget`, label: 'Maximalbudget (€)',
                        children: hsevJsx('input', {
                          id: `${componentId}-budget`, className: 'hsev-input', type: 'number', min: 0, step: '0.5',
                          inputMode: 'decimal', placeholder: 'Ohne Limit', value: filters.budget,
                          onChange: event => updateFilter('budget', event.target.value),
                          'aria-describedby': `${componentId}-filter-help`
                        })
                      }),
                      selectField('family', 'Familienfreundlichkeit', [['', 'Alle Angaben'], ['yes', 'Belegt familienfreundlich'], ['no', 'Belegt nicht für Familien'], ['unknown', 'Unbekannt']]),
                      selectField('environment', 'Innen / Außen', [['', 'Alle Veranstaltungsorte'], ['indoor', 'Belegt innen'], ['outdoor', 'Belegt außen'], ['unknown', 'Unbekannt']])
                    ]
                  }),
                  hasInvalidDates && hsevJsx('p', {
                    id: `${componentId}-date-error`, className: 'hsev-validation', role: 'status',
                    children: '„Datum bis“ muss am oder nach „Datum von“ liegen.'
                  }),
                  hsevJsxs('div', {
                    className: 'hsev-distance', children: [
                      hsevJsxs('div', {
                        className: 'hsev-distance-controls', children: [
                          hsevJsxs('button', {
                            type: 'button', className: 'hsev-secondary-button',
                            disabled: !exactLocationCount || !geolocationAvailable || location.status === 'loading',
                            onClick: requestLocation, 'aria-describedby': `${componentId}-distance-help`,
                            children: [hsevJsx(HsevIcon, { name: 'location', size: 16 }),
                              location.status === 'loading' ? 'Standort wird ermittelt …' : location.position ? 'Standort neu ermitteln' : 'Meinen Standort freigeben']
                          }),
                          hsevJsx('label', {
                            className: 'hsev-radius-label', children: [
                              hsevJsx('span', { className: 'hsev-sr-only', children: 'Maximale Entfernung als Luftlinie' }, 'label'),
                              hsevJsx(HSVSelect, {
                                className: 'hsev-input', value: filters.radius,
                                disabled: !location.position || !exactLocationCount,
                                onChange: event => updateFilter('radius', event.target.value),
                                children: selectOptions([['', 'Ohne Umkreislimit'], ...[1, 3, 5, 10, 25, 50].map(value => [String(value), `Bis ${value} km Luftlinie`])])
                              }, 'select')
                            ]
                          }),
                          location.position && hsevJsx('button', {
                            type: 'button', className: 'hsev-text-button', onClick: discardLocation,
                            children: 'Standort verwerfen'
                          })
                        ]
                      }),
                      hsevJsx('p', {
                        className: 'hsev-filter-help', id: `${componentId}-distance-help`,
                        children: !exactLocationCount
                          ? 'Entfernung deaktiviert: Keine verlässlichen, exakten Event-Koordinaten in der aktuellen Auswahl. Ungefähre Stadtteilpositionen genügen dafür nicht.'
                          : !geolocationAvailable
                            ? 'Entfernung deaktiviert: Dieser Browser stellt hier keine sichere Standortfreigabe bereit.'
                            : `Standort nur nach deiner Freigabe. Der Umkreis berücksichtigt ausschließlich ${exactLocationCount} exakt verortete Termine; ohne Koordinaten oder mit ungefährer Position werden Termine bei aktivem Umkreis ausgeblendet. Entfernungen sind Luftlinien, keine Wegstrecken.`
                      }),
                      location.message && hsevJsx('p', { className: 'hsev-filter-help', role: 'status', children: location.message })
                    ]
                  }),
                  hsevJsx('p', {
                    className: 'hsev-filter-help', id: `${componentId}-filter-help`,
                    children: 'Kategorien dienen der Orientierung. Preis-, Budget-, Familien- und Innen/Außen-Filter nutzen nur belegte Angaben. Unbekannte Werte passen nicht zu einem konkreten Budget oder einer bestätigten Eigenschaft.'
                  }),
                  hsevJsx('button', {
                    type: 'button', className: 'hsev-text-button', disabled: !activeFilters.length,
                    onClick: () => setFilters({ ...HSEV_EMPTY_FILTERS }), children: 'Alle Filter zurücksetzen'
                  })
                ]
              })
            ]
          })
          ]
        }),
          hsevJsx('div', {
            className: 'hsev-view-switch', role: 'group', 'aria-label': 'Eventansicht',
            children: [['list', 'Liste', 'list'], ['map', 'Karte', 'map'], ['calendar', 'Kalender', 'calendar']].map(([key, label, icon]) => hsevJsxs('button', {
              type: 'button', className: 'hsev-mode-button', 'aria-pressed': view === key,
              'aria-label': `${label} anzeigen`, title: label,
              onClick: () => setView(key), children: [hsevJsx(HsevIcon, { name: icon, size: 16 }), hsevJsx('span', { children: label })]
            }, key))
          })
        ]
      }),
      hsevJsxs('div', {
        className: 'hsev-feed-note', children: [
          hsevJsxs('div', {
            className: 'hsev-feed-copy', children: [
              hsevJsx('p', { className: 'hsev-feed-scope hsev-feed-desktop', children: 'Auswahl · heute + 6 Tage, kein vollständiger Kalender.' }),
              hsevJsx('p', {
                className: 'hsev-feed-meta hsev-feed-desktop', children: fetchText
              }),
              hsevJsxs('details', {className: 'hsev-feed-mobile', children: [
                hsevJsx('summary', {children: `Stand: ${hasKnownFetch ? fetchedAt || 'unbekannt' : 'unbekannt'}${coverage.fromCache ? ' · Cache' : ''}`}),
                hsevJsx('p', {children: fetchText}),
                hsevJsx('p', {children: 'Heute + 6 Tage · geladene Auswahl, kein vollständiger Kalender. Themenzahlen beziehen sich auf geladene Termine. Symbolbilder sind keine Fotos konkreter Veranstaltungen.'})
              ]})
            ]
          }),
          hsevJsxs('button', {
            type: 'button', className: 'hsev-refresh', disabled: !!eventsLoading || typeof onRefresh !== 'function',
            onClick: () => onRefresh(), 'aria-label': 'Eventauswahl jetzt aktualisieren',
            title: 'Eventauswahl aktualisieren', 'aria-busy': !!eventsLoading,
            children: [hsevJsx(HsevIcon, { name: 'refresh', size: 28, className: eventsLoading ? 'hsev-spinning' : '' }),
              hsevJsx('span', {className: 'hsev-refresh-label', children: 'Aktualisieren'})]
          })
        ]
      }),
      eventsError && hsevJsx('p', {
        className: 'hsev-notice hsev-notice-error',
        children: normalizedEvents.length
          ? 'Aktualisierung fehlgeschlagen. Die vorhandene Auswahl bleibt sichtbar; ihr Abrufstand steht oben. Bitte erneut aktualisieren.'
          : 'Die Eventquelle konnte nicht geladen werden. Bitte erneut aktualisieren. Daraus lässt sich nicht ableiten, dass keine Veranstaltungen stattfinden.'
      }),
      dateOutsideCoverage && hsevJsx('p', {
        className: 'hsev-notice', children: 'Dein Zeitraum liegt teilweise außerhalb des belegten Abruffensters. Fehlende Treffer bedeuten dort nicht, dass keine Veranstaltungen stattfinden.'
      }),
      filters.mine && hsevJsx('p', {
        className: 'hsev-personal-note',
        children: `Hier siehst du gespeicherte Termine aus der aktuellen Auswahl.${hiddenSavedCount > 0 ? ` ${hiddenSavedCount} gespeicherte ID${hiddenSavedCount === 1 ? ' ist' : 's sind'} derzeit nicht in der aktuellen Auswahl enthalten; Grund und Terminstatus sind unbekannt.` : ''} Kalenderexport, optionale Kalendererinnerung und belegte Ticketlinks findest du in den Eventdetails. Keine Push-Erinnerung bei geschlossener Website.`
      }),
      hsevJsxs('div', {
        className: 'hsev-results-heading', children: [
          hsevJsx('h2', {
            className: 'hsev-results-title', id: `${componentId}-results`, ref: listHeading, tabIndex: -1,
            children: filters.mine ? 'Meine Events' : 'Deine Eventauswahl'
          }),
          hsevJsx('p', {
            className: 'hsev-results-count', role: 'status', 'aria-live': 'polite', 'aria-atomic': true,
            children: loadingMessage
          })
        ]
      }),
      activeFilters.length > 0 && hsevJsxs('div', {
        className: 'hsev-active-filters', role: 'group', 'aria-label': 'Aktive Filter einzeln entfernen',
        children: [
          hsevJsx('span', { className: 'hsev-filter-total', children: `${activeFilters.length} aktive Filter` }),
          ...activeFilters.map(filter => hsevJsxs('button', {
            type: 'button', className: 'hsev-active-chip',
            onClick: () => { listHeading.current?.focus({ preventScroll: true }); filter.clear(); },
            'aria-label': `Filter entfernen: ${filter.label}`,
            children: [hsevJsx('span', { children: filter.label }), hsevJsx(HsevIcon, { name: 'close', size: 13 })]
          }, filter.key)),
          hsevJsx('button', { type: 'button', className: 'hsev-text-button',
            onClick: () => recoverFilters(HSEV_EMPTY_FILTERS), children: 'Alle zurücksetzen' })
        ]
      }),
      hsevJsxs('div', {
        className: 'hsev-results', 'aria-busy': !!eventsLoading, 'aria-labelledby': `${componentId}-results`,
        children: [
          view === 'list' && visibleEvents.length > 0 && hsevJsx('div', {
            className: 'hsev-event-list', children: visibleEvents.map(event => hsevJsx(MinimalEventCard, {
              event, saved: hsevIsSaved(event, savedIds), today, onOpenEvent, onToggleFavorite: toggleEventFavorite,
              Icon: HsevIcon, priceText: hsevPriceText, displayDate: hsevDisplayDate
            }, event.instanceId || String(event.id)))
          }),
          !filteredEvents.length && hsevJsxs('div', {
            className: 'hsev-empty', children: [
              hsevJsx(HsevIcon, { name: eventsLoading ? 'refresh' : 'calendar', size: 26, className: eventsLoading ? 'hsev-spinning' : '' }),
              hsevJsx('h3', { className: 'hsev-empty-title', children: eventsLoading ? 'Auswahl wird geladen' : 'Kein passender Termin in dieser Auswahl' }),
              hsevJsx('p', {
                children: eventsLoading ? 'Wir rufen die vorhandene Eventquelle ab.'
                  : hasInvalidDates ? 'Das Enddatum liegt vor dem Startdatum. Korrigiere die Daten oder hebe den Zeitraum auf.'
                    : filters.mine && !savedIds.size ? 'Du hast noch keine Events gemerkt. Mit dem Herz auf einer Eventkarte kannst du einen Termin speichern. Wähle „Auch ungemerkte Events“, um die Auswahl zu sehen.'
                  : activeFilters.length ? 'Die folgenden Vorschläge zeigen, welche einzelne Änderung wieder Treffer liefert. Alle übrigen Filter bleiben erhalten. Die Auswahl ist kein vollständiger Veranstaltungskalender.'
                    : 'Versuche es nach einer Aktualisierung erneut. Die Auswahl ist kein vollständiger Veranstaltungskalender.'
              }),
              !eventsLoading && hsevJsxs('div', {
                className: 'hsev-recovery-actions', children: [
                  ...recoveryActions.map(action => hsevJsx('button', {
                    type: 'button', className: 'hsev-secondary-button',
                    onClick: () => recoverFilters(action.patch),
                    children: `${action.label} · ${action.count} Treffer`
                  }, action.label)),
                  activeFilters.length > 0 && hsevJsx('button', {
                    type: 'button', className: 'hsev-secondary-button',
                    onClick: () => recoverFilters(HSEV_EMPTY_FILTERS), children: 'Filter zurücksetzen'
                  }),
                  typeof onRefresh === 'function' && hsevJsx('button', {
                    type: 'button', className: 'hsev-secondary-button',
                    onClick: () => onRefresh(), children: 'Auswahl aktualisieren'
                  })
                ]
              })
            ]
          }),
          filteredEvents.length > 0 && view === 'map' && hsevJsx(EventMapView, {
            events: filteredEvents, onOpenEvent, onToggleFavorite: toggleViewFavorite, favorites: viewFavorites, coverage
          }),
          filteredEvents.length > 0 && view === 'calendar' && hsevJsx(EventCalendarView, {
            events: filteredEvents, onOpenEvent, onToggleFavorite: toggleViewFavorite, favorites: viewFavorites, coverage
          }),
          view === 'list' && filteredEvents.length > initialLimit && hsevJsxs('div', {
            className: 'hsev-expand-row', children: [
              hsevJsxs('button', {
                type: 'button', className: 'hsev-expand-button',
                'aria-expanded': expanded,
                onClick: () => {
                  if (expanded) listHeading.current?.focus();
                  setExpanded(value => !value);
                },
                children: [expanded ? 'Weniger anzeigen' : `Alle anzeigen (${filteredEvents.length})`, hsevJsx(HsevIcon, { name: 'arrow', size: 15 })]
              }),
              hsevJsx('span', { className: 'hsev-visible-count', children: `${visibleEvents.length} von ${filteredEvents.length} Terminen` })
            ]
          })
        ]
      }),
      hsevJsx('p', {
        className: 'hsev-quality-note',
        children: 'Unbekannte Preise sind gekennzeichnet. Familienfreundlichkeit, Innen/Außen und Ticketverfügbarkeit werden nicht aus Kategorien abgeleitet. Verbindliche Angaben und aktuelle Preise stehen bei der Originalquelle.'
      })
    ]
  });
}
