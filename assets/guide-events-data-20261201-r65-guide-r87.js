/* Shared event model. The existing Hamburg feed remains the source of truth. */
export const EVENT_CATEGORIES = Object.freeze([
  { key: 'music', label: 'Musik & Konzerte' },
  { key: 'culture', label: 'Kultur & Theater' },
  { key: 'comedy', label: 'Comedy & Shows' },
  { key: 'markets', label: 'Märkte & Festivals' },
  { key: 'food', label: 'Food-Events' },
  { key: 'sport', label: 'Sport' },
  { key: 'family', label: 'Familie' },
  { key: 'other', label: 'Sonstige Events' },
]);

const clean = value => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
const comparable = value => clean(value).toLocaleLowerCase('de-DE').normalize('NFKD').replace(/\p{M}/gu, '');
const validDate = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') &&
  Number.isFinite(Date.parse(`${iso}T12:00:00Z`)) && new Date(`${iso}T12:00:00Z`).toISOString().slice(0, 10) === iso;

export function todayISO(value = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(value));
  return ['year', 'month', 'day'].map(key => parts.find(part => part.type === key)?.value).join('-');
}

export function addDays(iso, count) {
  if (!validDate(iso)) return '';
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + Number(count));
  return date.toISOString().slice(0, 10);
}

export function safeEventUrl(value) {
  if (!clean(value)) return '';
  try {
    const url = new URL(value, 'https://hamburgwhl.infomaxnet.de');
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

export function formatUpdatedAt(value) {
  const date = value ? new Date(value) : null;
  if (!date || !Number.isFinite(date.getTime())) return 'Abrufstand unbekannt';
  return new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short',
  }).format(date) + ' Uhr';
}

export function getPriceInfo(event) {
  const price = clean(event.price);
  if (/^(?:eintritt\s+frei|freier\s+eintritt|kostenlos|gratis|free entry)[.!]?$/i.test(price)) {
    return { status: 'free', amount: 0 };
  }
  const match = price.match(/(?:^|\s|ab\s)(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:€|EUR\b|Euro\b)/i);
  if (match) {
    const amount = Number(match[1].replace(',', '.'));
    if (Number.isFinite(amount)) return { status: amount === 0 ? 'free' : 'paid', amount };
  }
  // The legacy flag is only a positive assertion when the price text agrees.
  return { status: 'unknown', amount: null };
}

function categoryFor(event) {
  const text = comparable(`${event.sourceCategory || ''} ${event.title || ''}`);
  if (/comedy|stand.?up|kabarett|schnack|satire/.test(text)) return 'comedy';
  if (/wochenmarkt|weihnachtsmarkt|flohmarkt|kunstmarkt|markt|festival|straßenfest|strassenfest/.test(text)) return 'markets';
  if (/fußball|fussball|handball|basketball|eishockey|sport|marathon|lauf|yoga/.test(text)) return 'sport';
  if (/kinder|familie|puppentheater|mitmach/.test(text)) return 'family';
  if (/food|kulinar|brunch|verkostung|weinprobe|tasting|genuss|dinner/.test(text)) return 'food';
  if (/musik|konzert|jazz|klassik|pop|rock|oper\b|musical|chor|sinfonie|kammermusik/.test(text)) return 'music';
  if (/theater|kultur|ausstellung|museum|lesung|ballett|tanz|kino|kunst|literatur/.test(text)) return 'culture';
  return ({ Musik: 'music', Kultur: 'culture', Familie: 'family', Food: 'food' })[event.category] || 'other';
}

function minutes(value, allow24 = false) {
  const match = clean(value).match(/^(\d{1,2})(?::(\d{2})|\.(\d{2})|\s*Uhr\b)/i);
  if (!match) return null;
  const hour = Number(match[1]), minute = Number(match[2] || match[3] || 0);
  if (minute > 59 || hour > (allow24 ? 24 : 23) || (hour === 24 && minute !== 0)) return null;
  return hour * 60 + minute;
}

export function berlinEpoch(iso, minute) {
  if (!validDate(iso) || !Number.isInteger(minute) || minute < 0 || minute > 1440) return null;
  if (minute === 1440) return berlinEpoch(addDays(iso, 1), 0);
  const [year, month, day] = iso.split('-').map(Number);
  const wall = Date.UTC(year, month - 1, day, Math.floor(minute / 60), minute % 60);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  let stamp = wall;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = formatter.formatToParts(new Date(stamp));
    const number = key => Number(parts.find(part => part.type === key)?.value);
    const represented = Date.UTC(number('year'), number('month') - 1, number('day'), number('hour'), number('minute'), number('second'));
    if (represented === wall) return stamp;
    stamp += wall - represented;
  }
  // A non-existent clock time on the daylight-saving transition is not invented.
  return null;
}

export function eventTiming(event) {
  const dateISO = clean(event.dateISO);
  if (!validDate(dateISO)) return { startMs: null, endMs: null, startMinutes: null, endMinutes: null };
  const time = clean(event.time).replace(/\u00a0/g, ' ');
  const startText = clean(event.startTime) || time.replace(/^ab\s+/i, '');
  const startMinutes = minutes(startText);
  const range = time.match(/(?:\d{1,2}(?::\d{2}|\.\d{2}|\s*Uhr))\s*(?:Uhr\s*)?(?:[-–—]|bis)\s*(\d{1,2}(?::\d{2}|\.\d{2}|\s*Uhr))/i);
  const explicitEnd = clean(event.endTime) || range?.[1] || '';
  const endMinutes = minutes(explicitEnd, true);
  const endDate = validDate(event.endDateISO) ? event.endDateISO :
    startMinutes !== null && endMinutes !== null && endMinutes < startMinutes ? addDays(dateISO, 1) : dateISO;
  const startMs = startMinutes === null ? null : berlinEpoch(dateISO, startMinutes);
  let endMs = endMinutes === null ? null : berlinEpoch(endDate, endMinutes);
  if (startMs !== null && endMs !== null && endMs <= startMs) endMs = null;
  return { startMs, endMs, startMinutes, endMinutes };
}

export function eventEnded(event, now = new Date()) {
  const timing = eventTiming(event);
  const stamp = new Date(now).getTime();
  if (timing.endMs !== null) return timing.endMs <= stamp;
  return validDate(event.dateISO) && event.dateISO < todayISO(now);
}

function eventImages(event) {
  const result = [];
  const add = (value, defaultCredit = '') => {
    const raw = typeof value === 'string' ? { src: value } : value || {};
    const src = safeEventUrl(raw.src || raw.url);
    if (!src || result.some(image => image.src === src)) return;
    result.push({ src, alt: clean(raw.alt) || clean(event.photoAlt) || clean(event.title),
      credit: clean(raw.credit) || defaultCredit || clean(event.photoTag) || 'Bildquelle: Veranstalter' });
  };
  if (Array.isArray(event.images)) event.images.forEach(image => add(image));
  if (Array.isArray(event.gallery)) event.gallery.forEach(image => add(image));
  if (!result.length && event.photo && event.photoTag && !/symbol|beispiel|illustration/i.test(event.photoTag)) add(event.photo);
  return result.slice(0, 6);
}

export function normalizeEvent(event, updatedAt = null) {
  const raw = event || {};
  const categoryKey = categoryFor(raw);
  const categoryLabel = EVENT_CATEGORIES.find(category => category.key === categoryKey)?.label || 'Sonstige Events';
  const sourceCategory = clean(raw.sourceCategory);
  const environment = ['indoor', 'outdoor'].includes(raw.environment) ? raw.environment :
    /open.?air|freiluft|outdoor|außenveranstaltung/i.test(`${sourceCategory} ${raw.title || ''}`) ? 'outdoor' : 'unknown';
  const familyStatus = ['yes', 'no'].includes(raw.familyStatus) ? raw.familyStatus : 'unknown';
  const candidate = raw.coordinates || (Number.isFinite(raw.lat) && Number.isFinite(raw.lng) ? raw : null);
  const coordinates = candidate && Number.isFinite(candidate.lat) && Number.isFinite(candidate.lng) &&
    Math.abs(candidate.lat) <= 90 && Math.abs(candidate.lng) <= 180 ? {
      lat: candidate.lat, lng: candidate.lng,
      approximate: candidate.approximate !== false || !raw.coordinateSource,
    } : null;
  const fetched = raw.sourceFetchedAt || updatedAt;
  const fetchedDate = fetched ? new Date(fetched) : null;
  const sourceFetchedAt = fetchedDate && Number.isFinite(fetchedDate.getTime()) ? fetchedDate.toISOString() : null;
  const district = clean(raw.district) || clean(raw.address?.district) || null;
  const addressParts = raw.address && typeof raw.address === 'object' ? [
    clean([raw.address.street, raw.address.houseNumber || raw.address.house_number].filter(Boolean).join(' ')),
    clean([raw.address.postcode || raw.address.postalCode || raw.address.zip, raw.address.city].filter(Boolean).join(' ')),
  ].filter(Boolean).join(', ') : '';
  const address = typeof raw.address === 'string' ? clean(raw.address) : clean(raw.fullAddress) || addressParts || null;
  const statusValue = comparable(raw.eventStatus || raw.status).replace(/^https?:\/\/schema.org\//, '');
  const eventStatus = raw.cancelled === true || raw.canceled === true ||
    ['cancelled', 'canceled', 'eventcancelled', 'abgesagt'].includes(statusValue) ? 'cancelled'
    : ['postponed', 'eventpostponed', 'verschoben'].includes(statusValue) ? 'postponed'
      : ['rescheduled', 'eventrescheduled', 'neu terminiert'].includes(statusValue) ? 'rescheduled' : 'unknown';
  return {
    ...raw, title: clean(raw.title), venue: clean(raw.venue), time: clean(raw.time) || clean(raw.startTime),
    categoryKey, categoryLabel, district, address, coordinates, environment, familyStatus, eventStatus,
    sourceFetchedAt, sourceUrl: safeEventUrl(raw.sourceUrl),
    organizerUrl: safeEventUrl(raw.organizerUrl), ticketUrl: safeEventUrl(raw.ticketUrl),
    sourceLabel: clean(raw.sourceLabel) || 'Originalquelle',
    priceInfo: getPriceInfo(raw), images: eventImages(raw), ...eventTiming(raw),
    instanceId: `${raw.id || comparable(raw.title)}@${raw.dateISO || ''}@${clean(raw.time)}`,
  };
}

function eventIdentityText(value) {
  return comparable(value).replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function eventSourceKey(value) {
  const safe = safeEventUrl(value);
  if (!safe) return '';
  const url = new URL(safe);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_|^(fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href;
}

function duplicateKey(event) {
  const venue = eventIdentityText(event.venue);
  // Never guess a location or equate an unknown time with a known performance.
  const place = venue ? `venue:${venue}` : `source:${eventSourceKey(event.sourceUrl)}`;
  if (!venue && !eventSourceKey(event.sourceUrl)) return '';
  const time = event.startMinutes === null ? `text:${eventIdentityText(event.time)}` : event.startMinutes;
  return `${eventIdentityText(event.title)}|${event.dateISO}|${time}|${place}`;
}

function eventCompleteness(event) {
  return [event.address, event.district, event.ticketUrl, event.organizerUrl,
    event.images.length, event.priceInfo.status !== 'unknown', event.sourceFetchedAt].filter(Boolean).length;
}

function mergeDuplicate(first, next) {
  // Retain one coherent source record; do not invent a composite price/location.
  const preferred = eventCompleteness(next) > eventCompleteness(first) ? next : first;
  const sources = [...first.sources, ...next.sources].filter((source, index, all) =>
    index === all.findIndex(item => item.url === source.url && item.label === source.label));
  const statuses = [first.eventStatus, next.eventStatus];
  return {
    ...preferred,
    aliasIds: [...new Set([...first.aliasIds, ...next.aliasIds])],
    sources,
    eventStatus: ['cancelled', 'postponed', 'rescheduled'].find(status => statuses.includes(status)) || 'unknown',
  };
}

export function normalizeEvents(events = [], updatedAt = null, now = new Date(), options = {}) {
  const groups = [], instances = new Map(), content = new Map();
  for (const raw of (Array.isArray(events) ? events : [])) {
    const event = normalizeEvent(raw, updatedAt);
    if (event.id === null || event.id === undefined || !String(event.id).trim() ||
      !event.title || !validDate(event.dateISO)) continue;
    if (!options.includeEnded && eventEnded(event, now)) continue;
    event.aliasIds = [String(event.id)];
    event.sources = [{ label: event.sourceLabel, url: event.sourceUrl, fetchedAt: event.sourceFetchedAt }];
    const key = duplicateKey(event);
    const index = instances.get(event.instanceId) ?? (key ? content.get(key) : undefined);
    if (index !== undefined) groups[index] = mergeDuplicate(groups[index], event);
    else groups.push(event);
    const target = index ?? groups.length - 1;
    instances.set(event.instanceId, target);
    if (key) content.set(key, target);
  }
  return groups.sort((a, b) => a.dateISO.localeCompare(b.dateISO) ||
    (a.startMs ?? Infinity) - (b.startMs ?? Infinity) || a.title.localeCompare(b.title, 'de'));
}
