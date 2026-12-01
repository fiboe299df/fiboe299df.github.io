export const EVENTSIMPLE_ORIGIN = "https://eventsimple.de";
export const EVENTSIMPLE_ENDPOINT = "https://eventsimple.de/api/events";
export const OVERPASS_ORIGIN = "https://overpass-api.de";
export const OVERPASS_ENDPOINT = "https://overpass-api.de/api/interpreter";
export const CACHE_TTL_MS = 15 * 60 * 1000;
export const MAX_RECORDS = 500;
export const MAX_RESPONSE_BYTES = 8 * 1024 * 1024;
export const FETCH_TIMEOUT_MS = 12_000;
export const HAMBURG_BBOX = "53.395,9.75,53.75,10.35";
const SOURCE_ATTRIBUTION = {
  eventsimple: "Quelle: Eventsimple.de (Datenfelder unverändert bzw. als unbekannt ausgelassen).",
  osm: "© OpenStreetMap-Mitwirkende, ODbL 1.0; Quelle: Overpass API.",
};

export function berlinDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
function addDays(day, count) { const d = new Date(`${day}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + count); return d.toISOString().slice(0, 10); }
export function eventWindow(now = new Date()) { const from = berlinDate(now); return { from, to: addDays(from, 7), days: 7 }; }
export function isAllowedUrl(value, origin) { try { const u = new URL(value); return u.origin === origin && u.protocol === "https:" && !u.username && !u.password && !u.hash; } catch { return false; } }
export function sourceAttribution(source) { return SOURCE_ATTRIBUTION[source] ?? "Quelle nicht angegeben."; }
export function contentHash(value) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(value, Object.keys(value ?? {}).sort()))).then(bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("")); }
export function eventUrl() { const { from, to } = eventWindow(); const u = new URL(EVENTSIMPLE_ENDPOINT); u.searchParams.set("city", "Hamburg"); u.searchParams.set("from", from); u.searchParams.set("to", to); u.searchParams.set("limit", String(MAX_RECORDS)); return u.href; }
export function overpassQuery() { return `[out:json][timeout:10];(nwr[amenity~"^(restaurant|cafe)$"](${HAMBURG_BBOX}););out center tags;`; }
function own(obj, key) { return obj && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined; }
function first(obj, keys) { for (const key of keys) { const value = own(obj, key); if (value !== undefined) return value; } return undefined; }
function arrayFrom(value) { if (Array.isArray(value)) return value; if (Array.isArray(value?.events)) return value.events; if (Array.isArray(value?.data)) return value.data; if (Array.isArray(value?.results)) return value.results; return []; }
export function parseEventsimple(body) {
  const values = arrayFrom(body);
  const records = values.slice(0, MAX_RECORDS).map((item) => {
    if (!item || typeof item !== "object") return null;
    const id = first(item, ["id", "event_id", "uuid"]);
    if (id === undefined || id === null || String(id).trim() === "") return null;
    const record = { source: "eventsimple", source_id: String(id) };
    for (const key of ["title", "name", "description", "start", "end", "start_at", "end_at", "date", "url", "venue", "address", "city", "category", "all_day", "multi_day", "price", "image"]) {
      if (Object.prototype.hasOwnProperty.call(item, key)) record[key] = item[key];
    }
    return { kind: "event", source: "eventsimple", source_id: String(id), record, source_updated_at: first(item, ["updated_at", "updatedAt"]) ?? null };
  }).filter(Boolean);
  const declared = first(body, ["total", "count", "total_count"]);
  const truncated = values.length > MAX_RECORDS || (Number.isFinite(Number(declared)) && Number(declared) > records.length);
  return { records, partial: Boolean(truncated), total: Number.isFinite(Number(declared)) ? Number(declared) : records.length };
}
export function parseOverpass(body) {
  const elements = Array.isArray(body?.elements) ? body.elements : [];
  const records = elements.slice(0, MAX_RECORDS).filter(x => x && ["node", "way", "relation"].includes(x.type) && x.id !== undefined && (x.tags?.amenity === "restaurant" || x.tags?.amenity === "cafe")).map(x => {
    const record = { source: "osm", source_id: `${x.type}/${x.id}`, osm_type: x.type, osm_id: x.id, tags: x.tags ?? {} };
    if (x.lat !== undefined) record.lat = x.lat; if (x.lon !== undefined) record.lon = x.lon; if (x.center && typeof x.center === "object") record.center = { lat: x.center.lat, lon: x.center.lon };
    return { kind: x.tags.amenity, source: "osm", source_id: `${x.type}/${x.id}`, record, source_updated_at: null };
  });
  return { records, partial: elements.length > MAX_RECORDS, total: elements.length };
}
export async function boundedJsonFetch(url, options = {}, fetchImpl = fetch) {
  const origin = options.origin;
  if (!isAllowedUrl(url, origin)) throw new Error("URL nicht in der Allowlist");
  const signal = AbortSignal.timeout(options.timeoutMs ?? FETCH_TIMEOUT_MS);
  const response = await fetchImpl(url, { method: options.method ?? "GET", redirect: "error", signal, headers: { Accept: "application/json", ...(options.headers ?? {}) }, ...(options.body === undefined ? {} : { body: options.body }) });
  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok) throw new Error(`Quelle antwortet mit HTTP ${response.status}`);
  if (!contentType.toLowerCase().includes("json")) throw new Error("Quelle liefert keinen JSON-Content-Type");
  const reader = response.body?.getReader(); if (!reader) throw new Error("Quelle liefert keinen lesbaren Body");
  let bytes = 0; const chunks = [];
  try { while (true) { const part = await reader.read(); if (part.done) break; bytes += part.value.byteLength; if (bytes > (options.maxBytes ?? MAX_RESPONSE_BYTES)) throw new Error("Antwort überschreitet Größenlimit"); chunks.push(part.value); } }
  finally { await reader.cancel().catch(() => {}); }
  const text = new TextDecoder().decode(Uint8Array.from(chunks.flatMap(x => [...x])));
  return { response, body: JSON.parse(text), bytes };
}
export function cacheHeaders() { return { "Cache-Control": `public, max-age=0, s-maxage=${Math.floor(CACHE_TTL_MS / 1000)}, stale-while-revalidate=300` }; }
export function sourceCoverage(parsed, fetchedAt) { return { fetched_at: fetchedAt, partial: parsed.partial, total: parsed.total, count: parsed.records.length, window_days: 7 }; }
