import { officialBookings } from './guide-official-data-20261201-r65-guide-r87.js';

// Public booking links, not an inventory API. No request is made by this module.
// On 01.12.2026 all three exact OpenTable targets rendered the requested
// 02.12.2026 / 18:30 / four guests when given dateTime and covers.
const OPEN_TABLE_TARGETS = Object.freeze({
  'cornelia-poletto': 'https://www.opentable.de/cornelia-poletto',
  matsumi: 'https://www.opentable.de/booking/restref/availability?lang=de-DE&restRef=264438',
  'la-maison-avignon': 'https://www.opentable.com/r/la-maison-d-avignon-hamburg'
});

// Exact multivenue identifier published by the restaurant's own SDK config.
// Source: https://www.100200.kitchen/reservieren (01.12.2026).
// The public SDK creates this cross-origin iframe; the restaurant page itself
// must NOT be framed. This is a GROUP widget, not a claimed exclusive venue.
const VERIFIED_WIDGETS = Object.freeze({
  '100200-kitchen': Object.freeze({
    src: 'https://bookings.zenchef.com/multivenue/opid_KVWA2E8H?sdk=2&withCloseButton=1',
    title: 'Original-Zenchef-Gruppenformular von der 100/200-Website',
    sourceUrl: 'https://www.100200.kitchen/reservieren'
  })
});

function verifiedWidget(place) {
  return place && Object.hasOwn(VERIFIED_WIDGETS, place.id) ? VERIFIED_WIDGETS[place.id] : null;
}

function berlinParts(now) {
  return Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(now).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
}

export function todayBerlin(now = new Date()) {
  const parts = berlinParts(now);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return Number.isFinite(date.getTime()) && date.getUTCFullYear() === year
    && date.getUTCMonth() + 1 === month && date.getUTCDate() === day;
}

export function validateBookingSelection(input = {}, places = [], now = new Date()) {
  if (!input || typeof input !== 'object') input = {};
  const selection = {
    placeId: typeof input.placeId === 'string' ? input.placeId : '',
    date: typeof input.date === 'string' ? input.date.trim() : '',
    time: typeof input.time === 'string' ? input.time.trim() : '',
    guests: typeof input.guests === 'number' || typeof input.guests === 'string'
      ? Number(input.guests) : NaN
  };
  const place = places.find(item => item.id === selection.placeId) || null;
  const errors = {};
  if (!place) errors.placeId = 'Bitte ein Restaurant oder Café aus dem Guide auswählen.';
  const dateIsValid = validDate(selection.date);
  const today = todayBerlin(now);
  if (!dateIsValid) errors.date = 'Bitte ein gültiges Datum auswählen.';
  else if (selection.date < today) errors.date = 'Das Datum darf nicht in der Vergangenheit liegen.';
  const timeIsValid = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(selection.time);
  if (!timeIsValid) errors.time = 'Bitte eine gültige Wunschzeit auswählen.';
  else if (dateIsValid && selection.date === today) {
    const current = berlinParts(now);
    if (selection.time <= `${current.hour}:${current.minute}`) {
      errors.time = 'Bitte eine zukünftige Wunschzeit wählen (Hamburger Ortszeit).';
    }
  }
  if (!Number.isInteger(selection.guests) || selection.guests < 1 || selection.guests > 20) {
    errors.guests = 'Bitte eine ganze Personenzahl von 1 bis 20 wählen. Größere Gruppen direkt anfragen.';
  }
  return { valid: Object.keys(errors).length === 0, errors, selection, place };
}

function externalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url.toString() : null;
  } catch { return null; }
}

function officialTarget(place) {
  if (!place) return null;
  const booking = officialBookings[place.id];
  const target = externalUrl(booking?.url) || externalUrl(place.website);
  if (target) return { href: target, provider: booking?.provider || 'Betriebswebsite', contact: false };
  const phone = String(place.phone || '').replace(/[^\d+]/g, '');
  if (/^\+?\d{5,20}$/.test(phone)) return { href: `tel:${phone}`, provider: 'Telefonischer Betriebskontakt', contact: true };
  const email = String(place.email || '').trim();
  if (/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) {
    return { href: `mailto:${encodeURIComponent(email)}`, provider: 'E-Mail an den Betrieb', contact: true };
  }
  return null;
}

function hasOpenTable(place) {
  if (!place) return false;
  const booking = officialBookings[place.id];
  return booking?.provider === 'OpenTable' && booking.url === OPEN_TABLE_TARGETS[place.id];
}

// Public-link recognition only. These hostnames do not grant inventory/API access.
export const BOOKING_PROVIDERS = Object.freeze([
  {key: 'opentable', label: 'OpenTable', domains: ['opentable.de', 'opentable.com']},
  {key: 'zenchef', label: 'Zenchef', domains: ['zenchef.com', 'formitable.com']},
  {key: 'resmio', label: 'resmio', domains: ['resmio.com']},
  {key: 'quandoo', label: 'Quandoo', domains: ['quandoo.de', 'quandoo.com']},
  {key: 'thefork', label: 'TheFork', domains: ['thefork.de', 'thefork.com']},
  {key: 'resdiary', label: 'ResDiary', domains: ['resdiary.com']},
  {key: 'dish', label: 'DISH', domains: ['dish.co']},
  {key: 'aleno', label: 'aleno', domains: ['aleno.me']},
  {key: 'shore', label: 'Shore', domains: ['shore.com']}
]);

export function detectBookingProviderUrl(value) {
  const safe = externalUrl(value);
  if (!safe) return null;
  const url = new URL(safe);
  if (url.protocol !== 'https:' || url.port) return null;
  return BOOKING_PROVIDERS.find(provider =>
    provider.domains.some(domain => url.hostname === domain || url.hostname.endsWith(`.${domain}`))) || null;
}

export function getBookingCapability(place) {
  const target = officialTarget(place);
  const booking = place ? officialBookings[place.id] : null;
  const widget = verifiedWidget(place);
  const linked = detectBookingProviderUrl(target?.href);
  // Evidence is curated from the exact official page, not a guess from the venue name.
  const evidence = booking?.providerEvidence?.sourceUrl === booking?.url ? booking?.providerEvidence : null;
  const published = BOOKING_PROVIDERS.find(provider => provider.key === evidence?.providerKey);
  const provider = linked || (widget ? BOOKING_PROVIDERS.find(item => item.key === 'zenchef') : published) || null;
  return {
    providerKey: provider?.key || null,
    providerLabel: provider?.label || (target?.contact ? 'Direkter Kontakt' : booking ? 'Betriebsformular' : 'Betriebswebsite'),
    href: target?.href || null,
    sourceUrl: widget?.sourceUrl || externalUrl(evidence?.sourceUrl) || (booking ? externalUrl(booking.url) : null),
    evidence: linked ? 'provider-link' : widget ? 'verified-group-widget' : published ? 'published-widget' : 'not-detected',
    checkedAt: evidence?.checkedAt || null,
    groupWidget: !!widget,
    prefillSupported: hasOpenTable(place),
    apiConnected: false,
    availability: 'unknown',
    notice: provider
      ? `${provider.label} erkannt. Freie Tische, Preise und Bestätigung ausschließlich beim Anbieter prüfen. Keine Live-API im Guide verbunden.`
      : 'Kein Buchungsanbieter sicher erkannt. Betriebswebsite oder Kontakt nutzen; freie Tische sind unbekannt.'
  };
}

export function getBookingMethods(place) {
  const target = officialTarget(place);
  const widget = verifiedWidget(place);
  return [
    { key: 'auto', label: 'Automatisch', enabled: !!target,
      reason: !place ? 'Zuerst einen Ort auswählen.' : target ? 'Passenden belegten Buchungsweg verwenden.' : 'Kein offizieller Buchungs- oder Kontaktweg hinterlegt.' },
    { key: 'opentable', label: 'OpenTable', enabled: hasOpenTable(place),
      reason: hasOpenTable(place) ? 'Bestätigter OpenTable-Link; Wunschdaten werden als Linkparameter übergeben.'
        : 'Für diesen Ort ist kein bestätigter OpenTable-Buchungslink hinterlegt.' },
    { key: 'widget', label: 'Widget', enabled: !!widget,
      reason: widget ? 'Original-Zenchef-Gruppenwidget von der 100/200-Website; Betrieb und Wunschdaten dort nochmals wählen.'
        : 'Für diesen Ort liegt keine geprüfte Originalwidget-Konfiguration vor. Der offizielle Link bleibt nutzbar.' },
    { key: 'official', label: 'Offizieller Link', enabled: !!target,
      reason: target ? 'Offizielles Anbieterformular, Betriebswebsite oder direkter Betriebskontakt.'
        : 'Kein offizieller Buchungs- oder Kontaktweg hinterlegt.' }
  ];
}

function summaryText(place, selection) {
  const [year, month, day] = selection.date.split('-');
  return [
    `Reservierungswunsch: ${place.name}`,
    place.address || '',
    `${day}.${month}.${year} · ${selection.time} Uhr (Europe/Berlin)`,
    `${selection.guests} ${selection.guests === 1 ? 'Person' : 'Personen'}`,
    'Wunschdaten, keine bestätigte Reservierung. Verfügbarkeit und Konditionen beim Anbieter prüfen.'
  ].filter(Boolean).join('\n');
}

export function prepareBooking(place, input, requestedMethod = 'auto') {
  const checked = validateBookingSelection(input, place ? [place] : []);
  if (!checked.valid) return { ok: false, error: Object.values(checked.errors)[0] };
  const method = getBookingMethods(place).find(item => item.key === requestedMethod);
  if (!method || !method.enabled) return { ok: false, error: method?.reason || 'Dieser Buchungsweg ist nicht verfügbar.' };
  const selection = checked.selection;
  const capability = getBookingCapability(place);
  const widget = verifiedWidget(place);
  const chosen = requestedMethod === 'auto'
    ? hasOpenTable(place) ? 'opentable' : widget ? 'widget' : 'official'
    : requestedMethod;
  const summary = summaryText(place, selection);
  if (chosen === 'opentable') {
    const url = new URL(OPEN_TABLE_TARGETS[place.id]);
    url.searchParams.set('dateTime', `${selection.date}T${selection.time}:00`);
    url.searchParams.set('covers', String(selection.guests));
    return {
      ok: true, method: chosen, provider: 'OpenTable', providerKey: 'opentable', apiConnected: false,
      href: url.toString(), prefilled: true, widget: null, summary,
      notice: 'Datum, Wunschzeit und Personenzahl werden als Linkparameter an OpenTable übergeben. Bitte die Auswahl dort prüfen; erst der Anbieter zeigt tatsächliche Verfügbarkeit und bestätigt eine Buchung.'
    };
  }
  if (chosen === 'widget') {
    return {
      ok: true, method: chosen, provider: 'Zenchef · Original-Gruppenwidget', providerKey: 'zenchef', apiConnected: false, href: widget.sourceUrl,
      prefilled: false, widget: { ...widget }, summary,
      notice: 'Dieses Gruppenwidget ist auf der offiziellen 100/200-Website veröffentlicht und kann mehrere Betriebe enthalten. Betrieb, Datum, Wunschzeit und Personenzahl müssen dort nochmals ausgewählt werden; die Guide-Auswahl wird nicht automatisch übertragen. Eine Reservierung erfolgt ausschließlich im Originalformular.'
    };
  }
  const target = officialTarget(place);
  return {
    ok: true, method: 'official', provider: capability.providerKey ? capability.providerLabel : target.provider,
    providerKey: capability.providerKey, apiConnected: false, href: target.href,
    prefilled: false, widget: null, summary,
    notice: target.contact
      ? 'Bitte den Betrieb direkt kontaktieren und die kopierte Wunschauswahl nennen. Der Guide versendet keine Anfrage; eine Bestätigung erhältst du ausschließlich vom Betrieb.'
      : 'Für diesen offiziellen Link ist keine automatische Übernahme der Wunschdaten belegt. Bitte Datum, Wunschzeit und Personenzahl beim Anbieter erneut eingeben oder die Zusammenfassung kopieren. Eine Bestätigung erfolgt ausschließlich beim Anbieter.'
  };
}
