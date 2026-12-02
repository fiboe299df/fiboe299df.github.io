import { HSVSelect, HSVDateInput, HSVTimeInput } from "./guide-form-controls-20261202-r79-guide-r87.js";
import { r, j } from './core-DAZLcMxk-20261202-r83-guide-r87.js';
import {
  I as InteractiveMap,
  l as loadDistricts,
  d as districtAtPoint,
} from './InteractiveMap-Prb33iW8-20261202-r86-guide-r87.js';
import { todayISO, addDays } from './guide-events-data-20261201-r65-guide-r87.js';

/*
 * Event-only views for the existing static export; no new React instance/build.
 * Both callbacks receive the original normalized event object. When forwarding
 * the old guide callback, adapt with: event => onToggleFavorite('event', event.id).
 * favorites accepts the existing { events: [id] } store, an ID array, or a Set.
 * Load guide-events-views-20261201-r65.css inside the parent's .hsev-page.
 */
const EMPTY_EVENTS = [];
const VENUE_CACHE_KEY = 'hsv-event-venues-v1';
const VENUE_CACHE_MAX_AGE = 720 * 60 * 60 * 1000;
const GEOCODER_CONCURRENCY = 3;

/* Copied exclusively from MapPage's Ue table. These are orientation points,
 * not independently verified event addresses: always approximate. No city-area
 * centroid fallback is used, so an unknown venue never becomes a precise pin. */
const EXISTING_VENUES = {
  'altonaer museum': { lat: 53.549136, lng: 9.934315, label: 'Altonaer Museum' },
  'betty': { lat: 53.551898, lng: 9.961383, label: 'Betty-Heine-Stieg' },
  'birdland hamburg': { lat: 53.578447, lng: 9.96226, label: 'Birdland' },
  'botanischer sondergarten wandsbek': { lat: 53.582524, lng: 10.098598, label: 'Botanischer Sondergarten' },
  'centralkomitee': { lat: 53.554836, lng: 10.014612, label: 'Centralkomitee' },
  'comedy club hamburg': { lat: 53.561501, lng: 9.987783, label: 'Comedy flash Club Hamburg' },
  'cotton club': { lat: 53.550457, lng: 9.982074, label: 'Cotton Club' },
  'courtyard hamburg airport': { lat: 53.64028, lng: 10.012174, label: 'Courtyard by Marriott Hamburg Airport' },
  'elbphilharmonie': { lat: 53.541292, lng: 9.984206, label: 'Elbphilharmonie' },
  'fabrik': { lat: 53.556741, lng: 9.929188, label: 'Fabrik' },
  'hafenbahnhof': { lat: 53.544803, lng: 9.928484, label: 'Hafenbahnhof' },
  'hafenklang': { lat: 53.544558, lng: 9.947947, label: 'Hafenklang' },
  'haspa filiale blankenese': { lat: 53.563098, lng: 9.812936, label: 'Hamburger Sparkasse' },
  'hebebühne': { lat: 53.557072, lng: 9.929894, label: 'Hebebühne' },
  'imperial theater hamburg': { lat: 53.550357, lng: 9.967372, label: 'Imperial Theater' },
  'info-pavillon denk.mal hannoverscher bahnhof': { lat: 53.542148, lng: 10.006921, label: 'denk.mal Hannoverscher Bahnhof' },
  'jungfernstieg': { lat: 53.552095, lng: 9.993397, label: 'Jungfernstieg' },
  'kramer-witwen-wohnungen': { lat: 53.548143, lng: 9.980054, label: 'Kramer-Witwen-Wohnung' },
  'kultur kontor hamburg': { lat: 53.549009, lng: 10.005611, label: 'Kultur Kontor Hamburg' },
  'mojo club': { lat: 53.549676, lng: 9.967612, label: 'Mojo Club' },
  'molotow': { lat: 53.549691, lng: 9.959542, label: 'Molotow' },
  'museum der arbeit': { lat: 53.584776, lng: 10.043603, label: 'Museum der Arbeit' },
  'museumsschiff rickmer rickmers': { lat: 53.544554, lng: 9.973057, label: 'Rickmer Rickmers' },
  'nachtasyl': { lat: 53.552095, lng: 9.998307, label: 'Nachtasyl' },
  'nestkino': { lat: 53.562273, lng: 9.960899, label: 'Nestkino' },
  'nica jazz club': { lat: 53.550743, lng: 9.990576, label: 'Nica Jazz Club' },
  'pony bar': { lat: 53.567474, lng: 9.982269, label: 'Pony Bar' },
  'quarree wandsbek': { lat: 53.573102, lng: 10.064778, label: 'Quarree' },
  'u-/s-bahnhof landungsbrücken (ausgang)': { lat: 53.5461, lng: 9.9666, label: 'U-/S-Bahnhof Landungsbrücken' },
  'u-bahnhof hudtwalckerstraße': { lat: 53.594119, lng: 9.996056, label: 'U Hudtwalckerstraße' },
  'u-bahnhof st. pauli (ausgang millerntorplatz/reeperbahn)': { lat: 53.5495, lng: 9.9688, label: 'U-Bahnhof St. Pauli' },
  'universitätsbibliothek helmut-schmidt-universität': { lat: 53.569364, lng: 10.109597, label: 'Universitätsbibliothek, Helmut-Schmidt-Universität, Universität der Bundeswehr Hamburg' },
};

function eventKey(event) {
  return String(event.instanceId ?? `${event.id}-${event.dateISO ?? ''}`);
}

function venueKey(value) {
  return String(value ?? '').trim().toLocaleLowerCase('de-DE').replace(/\s+/g, ' ');
}

function cleanVenue(value) {
  return value.replace(/^Treffpunkt:\s*/i, '').replace(/,?\s*Hamburg$/i, '').replace(/\s+/g, ' ').trim();
}

function validPosition(position) {
  return !!position && Number.isFinite(position.lat) && Number.isFinite(position.lng)
    && Math.abs(position.lat) <= 90 && Math.abs(position.lng) <= 180;
}

function readVenueCache() {
  const result = Object.create(null);
  try {
    const stored = JSON.parse(localStorage.getItem(VENUE_CACHE_KEY) || '{}');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return result;
    for (const [key, position] of Object.entries(stored)) {
      if (validPosition(position) && Number.isFinite(position.savedAt)
        && Date.now() - position.savedAt >= 0
        && Date.now() - position.savedAt < VENUE_CACHE_MAX_AGE) {
        result[key] = { ...position, approximate: true };
      }
    }
  } catch {
    // Storage may be blocked; the view remains usable without persistence.
  }
  return result;
}

function saveVenue(key, position) {
  try {
    const cache = readVenueCache();
    cache[key] = { ...position, approximate: true, savedAt: Date.now() };
    localStorage.setItem(VENUE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Do not claim persistence when storage is unavailable.
  }
}

/* Same public-venue query, service, Hamburg bias and bounds as MapPage's Xa.
 * No user location, authentication, or event title is sent to the geocoder. */
async function geocodeVenue(venue, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) return null;
  signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(abort, 12000);
  try {
    const query = `${cleanVenue(venue)}, Hamburg`;
    const response = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1&lang=de&lat=53.5511&lon=9.9937`,
      { signal: controller.signal, headers: { Accept: 'application/json' }, credentials: 'omit', referrerPolicy: 'no-referrer' },
    );
    if (!response.ok) throw new Error(`Ortsabfrage fehlgeschlagen (${response.status}).`);
    const feature = (await response.json()).features?.[0];
    const coordinates = feature?.geometry?.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) return null;
    const [lng, lat] = coordinates;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)
      || lat < 53.35 || lat > 53.75 || lng < 9.7 || lng > 10.25) return null;
    return { lat, lng, approximate: true, label: feature?.properties?.name || cleanVenue(venue) };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}

function useVenueLocations(events) {
  const [cached, setCached] = r.useState(readVenueCache);
  const cacheRef = r.useRef(cached);
  const [retry, setRetry] = r.useState(0);
  const [status, setStatus] = r.useState({ pending: 0, failed: 0, unmatched: 0 });
  const signature = JSON.stringify(Array.from(new Set(events
    .filter(event => !validPosition(event.coordinates))
    .map(event => venueKey(event.venue))
    .filter(key => key && key.length <= 240 && !['hamburg', 'unbekannt', 'ort unbekannt', 'veranstaltungsort unbekannt'].includes(key))))
    .sort());

  r.useEffect(() => {
    const queue = JSON.parse(signature).filter(key => !Object.hasOwn(EXISTING_VENUES, key) && !cacheRef.current[key]);
    const controller = new AbortController();
    let stopped = false;
    let cursor = 0;
    let pending = queue.length;
    let failed = 0;
    let unmatched = 0;
    const update = () => {
      if (!stopped) setStatus({ pending, failed, unmatched });
    };
    update();
    const worker = async () => {
      while (!stopped) {
        const key = queue[cursor++];
        if (!key) return;
        try {
          const position = await geocodeVenue(key, controller.signal);
          if (stopped) return;
          if (position) {
            cacheRef.current = { ...cacheRef.current, [key]: position };
            setCached(cacheRef.current);
            saveVenue(key, position);
          } else {
            unmatched += 1;
          }
        } catch {
          if (stopped) return;
          failed += 1;
        }
        pending -= 1;
        update();
        // Keep the original small pause between requests; cleanup aborts fetches.
        await new Promise(resolve => setTimeout(resolve, 80));
      }
    };
    void Promise.all(Array.from({ length: Math.min(GEOCODER_CONCURRENCY, queue.length) }, worker));
    return () => { stopped = true; controller.abort(); };
  }, [signature, retry]);

  return {
    locations: cached,
    ...status,
    retry: () => setRetry(value => value + 1),
  };
}

function positionForEvent(event, cached) {
  if (validPosition(event.coordinates)) {
    return { ...event.coordinates, approximate: event.coordinates.approximate !== false };
  }
  const key = venueKey(event.venue);
  const position = cached[key] ?? (Object.hasOwn(EXISTING_VENUES, key) ? EXISTING_VENUES[key] : null);
  return validPosition(position) ? { ...position, approximate: true } : null;
}

function isFavorite(favorites, event) {
  const values = favorites?.events ?? favorites;
  if (values instanceof Set) return values.has(event.id) || values.has(eventKey(event));
  if (Array.isArray(values)) return values.includes(event.id) || values.includes(eventKey(event));
  return false;
}

function eventTime(event) {
  return event.time && String(event.time).trim() ? String(event.time) : 'Uhrzeit unbekannt';
}

function eventPrice(event) {
  const info = event.priceInfo;
  if (info?.status === 'free' || info?.status === 'free_confirmed') return 'Kostenlos';
  if (Number.isFinite(info?.amount) && info.amount >= 0) {
    if (typeof event.price === 'string' && event.price.trim()) return event.price.trim();
    const amount = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(info.amount);
    return `${info.status === 'from' ? 'ab ' : ''}${amount}`;
  }
  return 'Preis unbekannt';
}

function FavoriteButton({ event, favorites, onToggleFavorite }) {
  const saved = isFavorite(favorites, event);
  return j.jsx('button', {
    type: 'button', className: 'hsev-view-favorite',
    'aria-pressed': saved,
    'aria-label': `${event.title}: ${saved ? 'Favorit entfernen' : 'als Favorit speichern'}`,
    onClick: () => onToggleFavorite?.(event),
    disabled: typeof onToggleFavorite !== 'function',
    children: j.jsx('svg', {
      width: 19, height: 19, viewBox: '0 0 24 24', 'aria-hidden': true,
      fill: saved ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: 1.8,
      children: j.jsx('path', { d: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z' }),
    }),
  });
}

function ViewEventRow({ event, onOpenEvent, onToggleFavorite, favorites, onSelect, selected, position }) {
  return j.jsxs('div', {
    className: `hsev-view-event${selected ? ' hsev-view-event-selected' : ''}`,
    children: [
      j.jsxs('button', {
        type: 'button', className: 'hsev-view-event-main',
        onClick: () => (onSelect ? onSelect(eventKey(event)) : onOpenEvent?.(event)),
        'aria-pressed': onSelect ? !!selected : undefined,
        'aria-label': `${event.title}, ${event.dateLabel || event.dateISO || 'Datum unbekannt'}, ${eventTime(event)}${onSelect ? ', auf Karte auswählen' : ', Details öffnen'}`,
        children: [
          j.jsx('span', { className: 'hsev-view-event-time', children: eventTime(event) }),
          j.jsxs('span', {
            className: 'hsev-view-event-copy', children: [
              j.jsx('strong', { children: event.title }),
              onSelect && j.jsx('span', { children: event.dateLabel || event.dateISO || 'Datum unbekannt' }),
              j.jsx('span', { children: [event.venue || 'Ort unbekannt', event.district || event.area].filter(Boolean).join(' · ') }),
              position?.approximate && j.jsx('small', { children: 'Position ungefähr' }),
              position === null && j.jsx('small', { children: 'Keine Kartenposition' }),
            ],
          }),
        ],
      }),
      j.jsx(FavoriteButton, { event, favorites, onToggleFavorite }),
    ],
  });
}

function CoverageNote({ coverage }) {
  const missing = coverage?.missingDates?.length ?? 0;
  return j.jsxs('p', {
    className: 'hsev-view-note',
    children: [
      'Gezeigt wird die geladene, gefilterte Event-Auswahl – kein vollständiger Veranstaltungskalender.',
      missing > 0 ? ` ${missing} angefragte ${missing === 1 ? 'Tag ist' : 'Tage sind'} nicht geladen.` : '',
    ],
  });
}

export function EventMapView({ events = EMPTY_EVENTS, onOpenEvent, onToggleFavorite, favorites, coverage, district, onDistrictChange }) {
  const venues = useVenueLocations(events);
  const [districts, setDistricts] = r.useState();
  const [districtError, setDistrictError] = r.useState(false);
  const [districtRetry, setDistrictRetry] = r.useState(0);
  const [localDistrict, setLocalDistrict] = r.useState('');
  const [selectedId, setSelectedId] = r.useState('');
  const rootRef = r.useRef(null);
  const previewRef = r.useRef(null);
  const focusPreview = r.useRef(false);
  const id = r.useId();
  const selectedDistrict = district === undefined ? localDistrict : (district || '');

  r.useEffect(() => {
    let cancelled = false;
    setDistrictError(false);
    loadDistricts().then(value => { if (!cancelled) setDistricts(value); })
      .catch(() => { if (!cancelled) setDistrictError(true); });
    return () => { cancelled = true; };
  }, [districtRetry]);

  const entries = r.useMemo(() => events.map(event => {
    const position = positionForEvent(event, venues.locations);
    // Only actual polygon lookup may label a marker's official Stadtteil.
    const mappedDistrict = position && districts ? districtAtPoint(districts, position.lat, position.lng) : undefined;
    return { event, position, district: mappedDistrict, id: eventKey(event) };
  }), [events, venues.locations, districts]);
  const districtNames = r.useMemo(() => Array.from(new Set(districts?.features.map(feature => feature.properties.name) ?? []))
    .sort((a, b) => a.localeCompare(b, 'de')), [districts]);
  const districtCounts = r.useMemo(() => {
    const counts = Object.fromEntries(districtNames.map(name => [name, 0]));
    for (const entry of entries) if (entry.district) counts[entry.district] = (counts[entry.district] || 0) + 1;
    return counts;
  }, [entries, districtNames]);
  const visible = entries.filter(entry => !selectedDistrict || entry.district === selectedDistrict);
  const mapped = visible.filter(entry => entry.position);
  const notMapped = entries.filter(entry => !entry.position);
  const approximate = mapped.filter(entry => entry.position.approximate).length;
  const selected = visible.find(entry => entry.id === selectedId);
  const points = r.useMemo(() => mapped.map(entry => ({
    id: entry.id, name: entry.event.title,
    area: entry.district || entry.event.area || 'Hamburg',
    lat: entry.position.lat, lng: entry.position.lng, kind: 'event',
    label: [entry.event.venue || 'Ort unbekannt', entry.position.approximate ? 'Position ungefähr' : null].filter(Boolean).join(' · '),
    meta: `${entry.event.dateLabel || entry.event.dateISO || 'Datum unbekannt'} · ${eventTime(entry.event)}`,
  })), [entries, selectedDistrict]);

  const changeDistrict = value => {
    if (value && !districtNames.includes(value)) return;
    setLocalDistrict(value);
    onDistrictChange?.(value);
    setSelectedId('');
  };
  const select = value => {
    if (value === selectedId) {
      const entry = visible.find(item => item.id === value);
      if (entry) onOpenEvent?.(entry.event);
      return;
    }
    focusPreview.current = true;
    setSelectedId(value);
  };
  r.useEffect(() => {
    if (selected && focusPreview.current) {
      focusPreview.current = false;
      previewRef.current?.focus({ preventScroll: true });
    }
  }, [selectedId, !!selected]);
  const closePreview = () => {
    setSelectedId('');
    rootRef.current?.querySelector('select')?.focus({ preventScroll: true });
  };

  return j.jsxs('section', {
    ref: rootRef, className: 'hsev-map-view', 'aria-label': 'Events auf der Hamburg-Karte',
    children: [
      j.jsxs('div', {
        className: 'hsev-view-toolbar', children: [
          j.jsxs('label', {
            className: 'hsev-map-district', htmlFor: `${id}-district`, children: [
              j.jsx('span', { children: 'Stadtteil' }),
              j.jsxs(HSVSelect, {
                id: `${id}-district`, value: selectedDistrict,
                disabled: !districts, onChange: event => changeDistrict(event.target.value),
                children: [
                  j.jsx('option', { value: '', children: districts ? 'Alle Stadtteile' : districtError ? 'Stadtteile nicht verfügbar' : 'Stadtteile laden …' }),
                  selectedDistrict && !districtNames.includes(selectedDistrict) && j.jsx('option', { value: selectedDistrict, children: `${selectedDistrict} (noch nicht zugeordnet)` }),
                  districtNames.map(name => j.jsx('option', { value: name, children: `${name} (${districtCounts[name] || 0})` }, name)),
                ],
              }),
            ],
          }),
          selectedDistrict && j.jsx('button', { type: 'button', className: 'hsev-view-button', onClick: () => changeDistrict(''), children: 'Stadtteil zurücksetzen' }),
          j.jsx('p', { className: 'hsev-view-count', role: 'status', 'aria-live': 'polite', children: `${mapped.length} auf der Karte · ${approximate} ungefähr · ${notMapped.length} insgesamt nicht verortet` }),
        ],
      }),
      districtError && j.jsxs('div', {
        className: 'hsev-view-warning', role: 'status', children: [
          j.jsx('span', { children: 'Die Stadtteilgrenzen konnten nicht geladen werden. Marker und Eventliste bleiben nutzbar.' }),
          j.jsx('button', { type: 'button', className: 'hsev-view-button', onClick: () => setDistrictRetry(value => value + 1), children: 'Grenzen erneut laden' }),
        ],
      }),
      j.jsxs('div', {
        className: 'hsev-map-layout', children: [
          j.jsx('div', {
            className: 'hsev-map-stage', children: j.jsx(InteractiveMap, {
              points, selectedId: selected?.position ? selectedId : '', onSelect: select,
              kind: 'Event', legend: `Hamburg · ${mapped.length} Events${approximate ? ' · Positionen teils ungefähr' : ''}`,
              showChips: false, view3d: false, districts,
              selectedDistrict: selectedDistrict || undefined,
              onDistrictSelect: changeDistrict, districtCounts,
            }),
          }),
          j.jsxs('aside', {
            className: 'hsev-map-side', 'aria-label': 'Event-Vorschau und zugängliche Kartenliste', children: [
              selected ? j.jsxs('article', {
                className: 'hsev-map-preview', ref: previewRef, tabIndex: -1,
                'aria-labelledby': `${id}-preview-title`,
                onKeyDown: event => { if (event.key === 'Escape') { event.preventDefault(); closePreview(); } },
                children: [
                  j.jsxs('div', { className: 'hsev-map-preview-top', children: [
                    j.jsx('span', { className: 'hsev-view-overline', children: selected.event.categoryLabel || 'Event' }),
                    j.jsx('button', { type: 'button', className: 'hsev-view-icon', onClick: closePreview, 'aria-label': 'Event-Vorschau schließen', children: '×' }),
                  ] }),
                  selected.event.images?.[0]?.src && j.jsx('button', {
                    type: 'button', className: 'hsev-map-preview-image', onClick: () => onOpenEvent?.(selected.event),
                    'aria-label': `${selected.event.title}: Details öffnen`,
                    children: j.jsx('img', { src: selected.event.images[0].src, alt: selected.event.images[0].alt || selected.event.title, loading: 'lazy', decoding: 'async' }),
                  }),
                  selected.event.images?.[0]?.src && selected.event.images[0].credit && j.jsx('small', { className: 'hsev-view-credit', children: selected.event.images[0].credit }),
                  j.jsx('h3', { id: `${id}-preview-title`, children: j.jsx('button', { type: 'button', className: 'hsev-view-title-button', onClick: () => onOpenEvent?.(selected.event), children: selected.event.title }) }),
                  j.jsx('p', { children: `${selected.event.dateLabel || selected.event.dateISO || 'Datum unbekannt'} · ${eventTime(selected.event)}` }),
                  j.jsx('p', { children: [selected.event.venue || 'Ort unbekannt', selected.district || selected.event.area].filter(Boolean).join(' · ') }),
                  j.jsx('p', { children: eventPrice(selected.event) }),
                  selected.position?.approximate && j.jsx('p', { className: 'hsev-view-note', children: 'Position ungefähr – Adresse bei der Veranstaltungsquelle prüfen. Der zugeordnete Stadtteil ist daher ebenfalls nur eine Orientierung.' }),
                  !selected.position && j.jsx('p', { className: 'hsev-view-note', children: 'Keine verlässliche Kartenposition vorhanden. Die Eventdetails bleiben verfügbar.' }),
                  j.jsxs('div', { className: 'hsev-view-actions', children: [
                    j.jsx('button', { type: 'button', className: 'hsev-view-button hsev-view-button-primary', onClick: () => onOpenEvent?.(selected.event), children: 'Details öffnen' }),
                    j.jsx(FavoriteButton, { event: selected.event, favorites, onToggleFavorite }),
                  ] }),
                ],
              }) : j.jsx('p', { className: 'hsev-map-instruction', children: 'Marker oder Event auswählen. Hier öffnet sich die Vorschau mit Details und Favorit.' }),
              j.jsx('h3', { className: 'hsev-map-list-title', children: `Event-Auswahl (${visible.length})` }),
              visible.length ? j.jsx('div', {
                className: 'hsev-map-results', children: visible.map(entry => j.jsx(ViewEventRow, {
                  event: entry.event, position: entry.position, selected: selectedId === entry.id,
                  onSelect: select, onOpenEvent, onToggleFavorite, favorites,
                }, entry.id)),
              }) : j.jsx('p', { className: 'hsev-view-empty', children: selectedDistrict
                ? 'Keine verorteten Treffer in dieser gefilterten Auswahl. Nicht verortete Events lassen sich keinem Stadtteil zuordnen.'
                : !coverage?.completeDates?.length
                  ? 'Noch keine Event-Auswahl geladen. Bitte den Ladehinweis der Eventseite beachten.'
                  : 'In der geladenen, gefilterten Auswahl gibt es keine passenden Events.' }),
            ],
          }),
        ],
      }),
      j.jsxs('div', {
        className: 'hsev-map-location-status', role: 'status', 'aria-live': 'polite', children: [
          venues.pending > 0 && j.jsx('p', { children: `${venues.pending} öffentliche Veranstaltungsorte werden noch zugeordnet …` }),
          (venues.failed > 0 || venues.unmatched > 0) && j.jsxs('div', { className: 'hsev-view-warning', children: [
            j.jsx('span', { children: `${venues.failed} Ortsabfragen fehlgeschlagen · ${venues.unmatched} Orte ohne eindeutigen Treffer. Events ohne Position bleiben in der Auswahl erreichbar.` }),
            j.jsx('button', { type: 'button', className: 'hsev-view-button', disabled: venues.pending > 0, onClick: venues.retry, children: 'Orte erneut zuordnen' }),
          ] }),
        ],
      }),
      selectedDistrict && notMapped.length > 0 && j.jsxs('details', {
        className: 'hsev-map-unmapped', children: [
          j.jsx('summary', { children: `${notMapped.length} Events ohne Kartenposition / Stadtteilzuordnung` }),
          notMapped.map(entry => j.jsx(ViewEventRow, { event: entry.event, onOpenEvent, onToggleFavorite, favorites }, entry.id)),
        ],
      }),
      j.jsx('p', { className: 'hsev-view-note', children: 'Kartenpositionen aus vorhandenen Guide-Orten, lokalem Venue-Cache oder Photon/Komoot. Für fehlende Orte wird nur der öffentliche Ortsname mit „Hamburg“ abgefragt; kein persönlicher Standort. Die Kartensteuerung fragt deinen Standort nur nach Klick und Browserfreigabe ab.' }),
      j.jsx(CoverageNote, { coverage }),
    ],
  });
}

function validISO(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function formatDate(iso, options = {}) {
  return new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', ...options })
    .format(new Date(`${iso}T12:00:00Z`));
}

function mondayOf(iso) {
  const weekday = new Date(`${iso}T12:00:00Z`).getUTCDay();
  return addDays(iso, -((weekday + 6) % 7));
}

function monthStart(iso) {
  return `${iso.slice(0, 7)}-01`;
}

function shiftMonth(iso, delta) {
  const date = new Date(`${monthStart(iso)}T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + delta);
  return date.toISOString().slice(0, 10);
}

function orderedEvents(events) {
  const timeRank = event => {
    // Never infer an unknown start from a synthetic timestamp or default 19:00.
    if (Number.isInteger(event.startMinutes) && event.startMinutes >= 0 && event.startMinutes < 1440) return event.startMinutes;
    const match = String(event.startTime || event.time || '').trim()
      .match(/^(?:ab\s+)?([01]?\d|2[0-3])(?::([0-5]\d)|\.([0-5]\d)|\s*Uhr\b)/i);
    return match ? Number(match[1]) * 60 + Number(match[2] || match[3] || 0) : Infinity;
  };
  return [...events].sort((a, b) => {
    const date = String(a.dateISO || '').localeCompare(String(b.dateISO || ''));
    if (date) return date;
    const rankA = timeRank(a);
    const rankB = timeRank(b);
    if (rankA !== rankB) return rankA < rankB ? -1 : 1;
    return String(a.title).localeCompare(String(b.title), 'de');
  });
}

function dayCoverage(iso, coverage, count) {
  const complete = coverage?.completeDates?.includes(iso);
  const missing = coverage?.missingDates?.includes(iso);
  if (missing && count) return { key: 'partial', label: 'Teilweise geladen' };
  if (missing) return { key: 'unloaded', label: 'Nicht geladen' };
  if (complete) return { key: 'loaded', label: 'Geladene Auswahl' };
  if (count) return { key: 'partial', label: 'Teilweise geladen' };
  if (coverage?.requestedDates?.includes(iso)) return { key: 'unloaded', label: 'Nicht geladen' };
  return { key: 'unloaded', label: 'Nicht geladen' };
}

function useLiveBerlinToday() {
  const [today, setToday] = r.useState(() => todayISO());
  r.useEffect(() => {
    const update = () => setToday(todayISO());
    // This also catches a tab being suspended across Berlin midnight / DST.
    const timer = setInterval(update, 30000);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('focus', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('focus', update);
    };
  }, []);
  return today;
}

export function EventCalendarView({ events = EMPTY_EVENTS, onOpenEvent, onToggleFavorite, favorites, coverage }) {
  const today = useLiveBerlinToday();
  const [mode, setMode] = r.useState('month');
  const [anchor, setAnchor] = r.useState(() => todayISO());
  const headingRef = r.useRef(null);
  const focusHeading = r.useRef(false);
  const id = r.useId();
  const grouped = r.useMemo(() => {
    const byDay = new Map();
    for (const event of orderedEvents(events)) {
      if (!validISO(event.dateISO)) continue;
      if (!byDay.has(event.dateISO)) byDay.set(event.dateISO, []);
      byDay.get(event.dateISO).push(event);
    }
    return byDay;
  }, [events]);
  const undated = events.filter(event => !validISO(event.dateISO));
  const start = mode === 'day' ? anchor : mode === 'week' ? mondayOf(anchor) : monthStart(anchor);
  const end = mode === 'day' ? anchor : mode === 'week' ? addDays(start, 6) : addDays(shiftMonth(anchor, 1), -1);
  const title = mode === 'month'
    ? formatDate(anchor, { month: 'long', year: 'numeric' })
    : mode === 'day'
      ? formatDate(anchor, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      : `${formatDate(start, { day: 'numeric', month: 'short' })} – ${formatDate(end, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const days = [];
  for (let date = start; date <= end; date = addDays(date, 1)) days.push(date);
  const monthGridDays = [];
  if (mode === 'month') {
    const gridEnd = addDays(mondayOf(end), 6);
    for (let date = mondayOf(start); date <= gridEnd; date = addDays(date, 1)) monthGridDays.push(date);
  }

  const openDay = iso => {
    focusHeading.current = true;
    setAnchor(iso);
    setMode('day');
  };
  r.useEffect(() => {
    if (focusHeading.current) {
      focusHeading.current = false;
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [anchor, mode]);
  const navigate = direction => setAnchor(value => mode === 'month'
    ? shiftMonth(value, direction) : addDays(value, direction * (mode === 'week' ? 7 : 1)));
  const shared = { onOpenEvent, onToggleFavorite, favorites };

  const agendaDay = iso => {
    const dayEvents = grouped.get(iso) || [];
    const state = dayCoverage(iso, coverage, dayEvents.length);
    return j.jsxs('section', {
      className: `hsev-calendar-day${iso === today ? ' hsev-calendar-today' : ''}`,
      'aria-label': formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      children: [
        j.jsxs('div', { className: 'hsev-calendar-day-head', children: [
          j.jsx('h3', { children: j.jsx('button', {
            type: 'button', className: 'hsev-calendar-day-link', onClick: () => openDay(iso),
            'aria-current': iso === today ? 'date' : undefined,
            children: `${iso === today ? 'Heute · ' : ''}${formatDate(iso, { weekday: 'short', day: 'numeric', month: 'short' })}`,
          }) }),
          j.jsx('span', { className: `hsev-calendar-coverage hsev-calendar-coverage-${state.key}`, children: state.key === 'loaded' && !dayEvents.length ? 'Keine Treffer in geladener Auswahl' : state.label }),
        ] }),
        dayEvents.length ? j.jsx('div', { className: 'hsev-calendar-event-list', children: dayEvents.map(event => j.jsx(ViewEventRow, { event, ...shared }, eventKey(event))) })
          : j.jsx('p', { className: 'hsev-view-empty', children: state.key === 'unloaded' ? 'Nicht geladen – für diesen Tag liegt keine geladene Auswahl vor.' : 'Keine passenden Events in der geladenen Auswahl.' }),
      ],
    }, iso);
  };

  return j.jsxs('section', {
    className: `hsev-calendar-view hsev-calendar-mode-${mode}`, 'aria-labelledby': `${id}-title`,
    children: [
      j.jsxs('div', { className: 'hsev-calendar-toolbar', children: [
        j.jsx('div', {
          className: 'hsev-calendar-segments', role: 'group', 'aria-label': 'Kalenderansicht',
          children: [['day', 'Tag'], ['week', 'Woche'], ['month', 'Monat']].map(([value, label]) => j.jsx('button', {
            type: 'button', 'aria-pressed': mode === value, onClick: () => setMode(value), children: label,
          }, value)),
        }),
        j.jsxs('div', { className: 'hsev-calendar-nav', role: 'group', 'aria-label': 'Kalenderzeitraum wechseln', children: [
          j.jsx('button', { type: 'button', className: 'hsev-view-icon', 'aria-label': `Vorherige${mode === 'month' ? 'r Monat' : mode === 'week' ? ' Woche' : 'r Tag'}`, onClick: () => navigate(-1), children: '‹' }),
          j.jsx('button', { type: 'button', className: 'hsev-view-button', onClick: () => setAnchor(todayISO()), children: 'Heute' }),
          j.jsx('button', { type: 'button', className: 'hsev-view-icon', 'aria-label': `Nächste${mode === 'month' ? 'r Monat' : mode === 'week' ? ' Woche' : 'r Tag'}`, onClick: () => navigate(1), children: '›' }),
        ] }),
      ] }),
      j.jsx('h2', { className: 'hsev-calendar-title', id: `${id}-title`, ref: headingRef, tabIndex: -1, 'aria-live': 'polite', children: title }),
      j.jsx(CoverageNote, { coverage }),
      mode === 'month' && j.jsxs('div', {
        className: 'hsev-calendar-month-grid', 'aria-label': 'Monatsübersicht, Montag bis Sonntag',
        children: [
          ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(label => j.jsx('span', { className: 'hsev-calendar-weekday', 'aria-hidden': true, children: label }, label)),
          monthGridDays.map(iso => {
            const dayEvents = grouped.get(iso) || [];
            const state = dayCoverage(iso, coverage, dayEvents.length);
            const outsideMonth = iso.slice(0, 7) !== anchor.slice(0, 7);
            return j.jsxs('section', {
              className: `hsev-calendar-cell${outsideMonth ? ' hsev-calendar-cell-outside' : ''}${iso === today ? ' hsev-calendar-today' : ''}`,
              'aria-label': formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' }),
              children: [
                j.jsx('button', {
                  type: 'button', className: 'hsev-calendar-date', onClick: () => openDay(iso),
                  'aria-current': iso === today ? 'date' : undefined,
                  'aria-label': `${formatDate(iso, { day: 'numeric', month: 'long' })}${iso === today ? ', heute' : ''}: Tag öffnen`,
                  children: j.jsx('time', { dateTime: iso, children: Number(iso.slice(-2)) }),
                }),
                j.jsx('small', { className: `hsev-calendar-cell-state hsev-calendar-coverage-${state.key}`, children: state.label }),
                dayEvents.slice(0, 2).map(event => j.jsxs('button', {
                  type: 'button', className: 'hsev-calendar-mini-event', onClick: () => onOpenEvent?.(event),
                  'aria-label': `${event.title}, ${eventTime(event)}, Details öffnen`,
                  children: [j.jsx('small', { children: eventTime(event) }), j.jsx('span', { children: event.title })],
                }, eventKey(event))),
                dayEvents.length > 2 && j.jsx('button', {
                  type: 'button', className: 'hsev-calendar-more', onClick: () => openDay(iso),
                  'aria-label': `${dayEvents.length - 2} weitere Events am ${formatDate(iso, { day: 'numeric', month: 'long' })}: Tag öffnen`,
                  children: `+${dayEvents.length - 2} weitere`,
                }),
                !dayEvents.length && state.key === 'loaded' && j.jsx('span', { className: 'hsev-calendar-cell-empty', children: 'Keine Treffer in Auswahl' }),
              ],
            }, iso);
          }),
        ],
      }),
      j.jsx('p', { className: 'hsev-calendar-mobile-note', children: 'Auf kleinen Bildschirmen zeigt die Monatsansicht eine gut lesbare Tagesagenda statt sieben enger Spalten.' }),
      j.jsx('div', {
        className: mode === 'month' ? 'hsev-calendar-agenda hsev-calendar-month-agenda' : 'hsev-calendar-agenda',
        'aria-label': mode === 'week' ? 'Wochenagenda von Montag bis Sonntag' : mode === 'month' ? 'Monatsagenda' : 'Tagesagenda',
        children: days.map(agendaDay),
      }),
      undated.length > 0 && j.jsxs('details', {
        className: 'hsev-calendar-undated', children: [
          j.jsx('summary', { children: `${undated.length} Events ohne verlässliches Kalenderdatum` }),
          undated.map(event => j.jsx(ViewEventRow, { event, ...shared }, eventKey(event))),
        ],
      }),
    ],
  });
}
