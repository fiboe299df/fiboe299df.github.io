/**
 * LOCAL PREPARATION ONLY; no deploy/auth/database operations are performed here.
 * Parent integration: apply the matching migration in the confirmed existing
 * project, then deploy hsv-event-feed with verify_jwt=false ONLY while retaining
 * the project-specific API-key check below. GET with the project's publishable
 * key in the apikey header; no request parameters or bodies. No cron/schedules.
 * SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are backend-only platform env vars.
 * No frontend service key, SDK, LLM, invented facts, or end-time filtering.
 *
 * Reader trace: r48 main pw -> discoverWidget, dw/rw -> readDayIds,
 * a0 -> fetchSourceHTML, fw -> parseEvents; same source/filter/48-ID sample.
 * Prices are copied verbatim in logic from event-price-source-20261201-r48.js.
 * The additional service-only publish RPC atomically replaces the entire snapshot.
 */
import { parseHTML } from "npm:linkedom@0.18.12";

type HtmlNode = {
  textContent: string | null;
  nextElementSibling: HtmlNode | null;
  getAttribute(name: string): string | null;
  querySelector(selector: string): HtmlNode | null;
  querySelectorAll(selector: string): ArrayLike<HtmlNode>;
};
type RawEvent = {
  id: string; title: string; category: string; sourceCategory: string;
  venue: string; area: string; time: string; price: string; isFree: boolean;
  description: string; dateISO: string; dateLabel: string; dayLabel: string;
  isToday: boolean; highlight: boolean; photo: string; photoAlt: string;
  photoTag: string; gallery: string[];
  images: { src: string; alt: string; credit: string }[];
  tags: string[]; sourceUrl: string; sourceLabel: string;
  environment: "unknown"; familyStatus: "unknown";
};
type Coverage = {
  requestedDates: string[]; completeDates: string[]; missingDates: string[];
  sampled: true; fromCache: boolean; savedAt: string | null;
};
type Feed = {
  id: string; fetched_at: string | null; coverage: Record<string, unknown>;
  refresh_started_at: string | null; error: string | null;
};
type Snapshot = { feed: Feed | null; events: RawEvent[] };
type SourceState = { lastFetchedAt: string | null };
type SourceResult = {
  events: RawEvent[]; fetchedAt: string;
  requestedDates: string[]; completeDates: string[]; error: string | null;
};
type Widget = { baseUrl: string; widgetToken: string };

const SOURCE_ORIGIN = "https://hamburgwhl.infomaxnet.de";
const SOURCE_ENTRY = `${SOURCE_ORIGIN}/veranstaltungsausgabe.html`;
const SOURCE_LABEL = "Veranstaltungsdatenbank Hamburg & Metropolregion";
const FRESH_MS = 20 * 60 * 1000;
const PARTIAL_BACKOFF_MS = 10 * 60 * 1000;
const TOTAL_MS = 37_000;
const SOURCE_MS = 29_000;
const SOURCE_PARALLEL = 3;
const MAX_HTML_BYTES = 4 * 1024 * 1024;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "apikey, authorization, x-client-info, content-type",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store",
};
class SafeError extends Error {
  constructor(message: string, readonly status = 503) { super(message); }
}
const clean = (value: string | null | undefined): string => (value ?? "").replace(/\s+/g, " ").trim();
const doc = (html: string): HtmlNode => parseHTML(html).document as unknown as HtmlNode;
const nodes = (node: HtmlNode, selector: string): HtmlNode[] => Array.from(node.querySelectorAll(selector));
function checkAbort(signal: AbortSignal): void { signal.throwIfAborted(); }
function validISO(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(`${value}T12:00:00Z`)) &&
    new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
}
function berlinDay(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"].map(key => parts.find(part => part.type === key)?.value).join("-");
}
function addDays(day: string, count: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
function requestedDays(day = berlinDay()): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(day, index));
}
function sourceDate(value: string): string | null {
  const match = value.match(/(\d{2})\.(\d{2})\.(\d{4})/);
  const iso = match ? `${match[3]}-${match[2]}-${match[1]}` : "";
  return validISO(iso) ? iso : null;
}
function dayLabel(day: string, today: string): string {
  if (day === today) return "Heute";
  if (day === addDays(today, 1)) return "Morgen";
  if (day === addDays(today, 2)) return "Übermorgen";
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "short",
  }).format(new Date(`${day}T12:00:00Z`)).replace(/[.,]/g, "");
}
function safeDisplayUrl(value: string | null): string {
  if (!value) return "";
  try {
    const url = new URL(value, SOURCE_ORIGIN);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}
function legacyCategory(text: string): string {
  return /musik|konzert|jazz|klassik|pop|rock|oper|musical|chor|hip.?hop|electronic|schlager|sinfonie|kammermusik/i.test(text) ? "Musik" :
    /familie|kinder|sport|freizeit|natur|tier|spiel|bewegung|yoga|lauf/i.test(text) ? "Familie" :
    /essen|trinken|wein|bier|food|kulinar|markt|brunch|genuss|streetfood/i.test(text) ? "Food" : "Kultur";
}

// Exact conservative admission rules from the existing r48 price-source helper.
const UNKNOWN = { price: "Preis beim Veranstalter", isFree: false };
const MONEY = /\d+(?:[.,]\d{1,2})?\s*(?:€|EUR\b|Euro\b)/i;
function parseAdmissionText(value: unknown): { price: string; isFree: boolean } {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return { ...UNKNOWN };
  const free = text.match(/(?:der\s+)?Eintritt\s*(?:ist\s+)?(?:[:–-]\s*)?(?:frei|kostenlos|kostenfrei)\b|freier\s+Eintritt\b|(?:general\s+)?admission\s*(?:is\s+)?free\b|free\s+entry\b/i);
  if (free) {
    const before = text.slice(Math.max(0, free.index! - 100), free.index);
    const after = text.slice(free.index! + free[0].length);
    const restrictedBefore = /\b(?:kein\w*|nicht|nie|nur|ausschließlich|ermäßigt|Kinder|Jugendliche|Mitglieder|Begleitperson|unter\s+\d+)\b[^.!?;]{0,80}$/i.test(before);
    const restrictedAfter = /^[\s,;:()[\]–-]*(?:für(?!\s+alle\b)|nur|bis|ab|unter|ausschließlich|bei|wenn|mit|nach|vor|solange|ausgenommen)\b/i.test(after);
    if (!restrictedBefore && !restrictedAfter && !MONEY.test(text)) return { price: "Eintritt frei", isFree: true };
  }
  const labelled = text.match(/(?:Eintritt(?:spreis)?|Ticket(?:preis|s)?|Kartenpreis)\s*[:–-]?\s*((?:ab\s*)?\d+(?:[.,]\d{1,2})?(?:\s*(?:€|EUR|Euro))?(?:\s*(?:–|-|bis)\s*\d+(?:[.,]\d{1,2})?)?\s*(?:€|EUR\b|Euro\b)(?:\s*(?:zzgl\.?|inkl\.?|zuzüglich)\s*[^.!?]{0,70})?)/i);
  if (!labelled) return { ...UNKNOWN };
  const price = labelled[1].trim();
  return { price, isFree: /^0(?:[.,]00)?\s*(?:€|EUR|Euro)$/i.test(price) };
}
function officialEventPrice(article: HtmlNode): { price: string; isFree: boolean } {
  const price = article.querySelector('[itemprop="price"], [data-admission-price], .-IMXEVNT-price, .-IMXEVNT-listElement__price');
  if (price) {
    const value = (price.getAttribute("content") || price.getAttribute("data-admission-price") || price.textContent || "").replace(/\s+/g, " ").trim();
    if (MONEY.test(value)) return { price: value, isFree: /^0(?:[.,]00)?\s*(?:€|EUR|Euro)$/i.test(value) };
    if (/^\d+(?:[.,]\d{1,2})?$/.test(value) && article.querySelector('[itemprop="priceCurrency"][content="EUR"]')) {
      return { price: `${value} €`, isFree: Number(value.replace(",", ".")) === 0 };
    }
  }
  return parseAdmissionText(article.textContent);
}
function sourceImages(article: HtmlNode, title: string): { src: string; alt: string; credit: string }[] {
  const images: { src: string; alt: string; credit: string }[] = [];
  for (const image of nodes(article, "img")) {
    const value = image.getAttribute("data-src") || image.getAttribute("data-lazy-src") ||
      image.getAttribute("data-original") || image.getAttribute("src") || "";
    if (!value || value.startsWith("data:") || /(?:^|[/_.-])(logo|icon|favicon|pixel|spacer|placeholder|avatar|badge)(?:[/_.-]|$)/i.test(value)) continue;
    const width = Number(image.getAttribute("width") ?? 0), height = Number(image.getAttribute("height") ?? 0);
    if (width > 0 && height > 0 && (width < 280 || height < 160)) continue;
    const src = safeDisplayUrl(value);
    if (!src || images.some(item => item.src === src)) continue;
    const credit = clean(image.getAttribute("data-copyright") || image.getAttribute("data-credit")) || `Bildquelle: ${SOURCE_LABEL}`;
    images.push({ src, alt: clean(image.getAttribute("alt")) || title, credit });
    if (images.length === 6) break;
  }
  return images;
}
function readDayIds(html: string, day: string): { dateISO: string; ids: string[] } {
  const document = doc(html);
  const heading = nodes(document, "h2").find(node => sourceDate(clean(node.textContent)) === day);
  const next = heading?.nextElementSibling;
  const raw = next?.getAttribute("data-idents") ?? next?.querySelector("[data-idents]")?.getAttribute("data-idents");
  if (!heading || raw == null) throw new SafeError(`Die Veranstaltungsauswahl für ${day} konnte nicht gelesen werden.`);
  const all = [...new Set(raw.split(",").map(value => value.trim()).filter(value => value.startsWith("eventdate_")))];
  if (all.some(value => value.length > 500)) throw new SafeError("Die Quellkennungen sind nicht lesbar.");
  return { dateISO: day, ids: all.length <= 48 ? all : [...new Set([...all.slice(0, 24), ...all.slice(-24)])] };
}
function parseEvents(document: HtmlNode, today: string, wanted: Set<string>): RawEvent[] {
  const articles = nodes(document, "article.-IMXEVNT-listElement[data-ident]");
  if (!articles.length) throw new SafeError("Die Veranstaltungsdetails konnten nicht gelesen werden.");
  const events: RawEvent[] = [];
  const days = new Set(requestedDays(today));
  for (const article of articles) {
    const id = article.getAttribute("data-ident") ?? "";
    if (!wanted.has(id)) continue;
    const title = clean(article.querySelector(".-IMXEVNT-seoTitle")?.textContent);
    const subline = clean(article.querySelector(".-IMXEVNT-listElement__text__subline")?.textContent);
    // Same exclusions and Hamburg-only check as the existing source reader.
    if (/kurs|seminar|fortbildung|ausbildung|schulabschluss|beratung|sprechstunde|vortrag|tagung|konferenz|messe|gottesdienst|andacht|bewerbung|grundkurs/i.test(`${subline} ${title}`)) continue;
    const info = clean(article.querySelector(".-IMXEVNT-listElement__text__info")?.textContent).split(" / ");
    const dateISO = sourceDate(info[0] ?? "");
    if (!id || !title || !dateISO || !days.has(dateISO)) continue;
    const time = clean(info[1]) || "Zeit laut Veranstalter";
    const venue = clean(info.slice(2).join(" / ")) || "Ort laut Veranstalter";
    const area = venue.split(",").pop()?.trim() ?? "";
    if (!/hamburg/i.test(area)) continue;
    const extended = article.querySelector(".-IMXEVNT-listElement__text__extended");
    const paragraphs = extended ? nodes(extended, "p, li").map(node => clean(node.textContent)).filter(Boolean) : [];
    const description = paragraphs.length ? paragraphs.join("\n\n") : clean(extended?.textContent);
    const category = legacyCategory(`${subline} ${title}`);
    const images = sourceImages(article, title);
    const { price, isFree } = officialEventPrice(article);
    events.push({
      id, title, category, sourceCategory: subline, venue, area, time, price, isFree,
      description: description || "Beschreibung in der Quelle nicht angegeben.",
      dateISO, dateLabel: new Intl.DateTimeFormat("de-DE", {
        timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "short",
      }).format(new Date(`${dateISO}T12:00:00Z`)).replace(/[.,]/g, ""),
      dayLabel: dayLabel(dateISO, today), isToday: dateISO === today, highlight: false,
      photo: images[0]?.src ?? "", photoAlt: images[0]?.alt ?? title,
      photoTag: images[0]?.credit ?? "", gallery: images.map(image => image.src), images,
      tags: [category, ...(isFree ? ["Kostenlos"] : [])],
      sourceUrl: safeDisplayUrl(article.querySelector("h2 a[href]")?.getAttribute("href") ?? null),
      sourceLabel: SOURCE_LABEL,
      // Venue names, old category heuristics and missing information are NOT facts.
      environment: "unknown", familyStatus: "unknown",
    });
  }
  return events;
}

function assertSourceUrl(value: string): URL {
  const url = new URL(value);
  if (url.origin !== SOURCE_ORIGIN || url.username || url.password) {
    throw new SafeError("Die offizielle Veranstaltungsquelle ist nicht erreichbar.");
  }
  return url;
}
async function fetchSourceResponse(value: string, signal: AbortSignal): Promise<Response> {
  let url = assertSourceUrl(value);
  for (let redirects = 0; redirects <= 5; redirects++) {
    checkAbort(signal);
    const response = await fetch(url, { signal, redirect: "manual", headers: { Accept: "text/html" } });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location) break;
      url = assertSourceUrl(new URL(location, url).href);
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new SafeError(`Die Veranstaltungsquelle antwortet mit Status ${response.status}.`);
    }
    assertSourceUrl(response.url || url.href);
    return response;
  }
  throw new SafeError("Die offizielle Veranstaltungsquelle leitet zu oft weiter.");
}
async function fetchSourceHTML(value: string, signal: AbortSignal, state: SourceState): Promise<string> {
  const response = await fetchSourceResponse(value, signal);
  const reader = response.body?.getReader();
  if (!reader) throw new SafeError("Die Veranstaltungsquelle liefert keine lesbaren Daten.");
  const decoder = new TextDecoder();
  let text = "", size = 0;
  try {
    for (;;) {
      checkAbort(signal);
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > MAX_HTML_BYTES) throw new SafeError("Die Veranstaltungsantwort überschreitet die sichere Abrufgrenze.");
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
    state.lastFetchedAt = new Date().toISOString();
    return text;
  } finally { await reader.cancel().catch(() => undefined); }
}
async function discoverWidget(signal: AbortSignal): Promise<Widget> {
  const response = await fetchSourceResponse(SOURCE_ENTRY, signal);
  const final = assertSourceUrl(response.url || SOURCE_ENTRY);
  await response.body?.cancel();
  const widgetToken = final.searchParams.get("widgetToken");
  if (!widgetToken) throw new SafeError("Die offizielle Veranstaltungsquelle liefert keinen Widget-Zugang.");
  const path = final.pathname.endsWith("/") ? final.pathname : `${final.pathname}/`;
  return { baseUrl: new URL(path, final.origin).href, widgetToken };
}
async function pool<T, R>(items: T[], run: (item: T) => Promise<R>, signal: AbortSignal): Promise<PromiseSettledResult<R>[]> {
  const results = new Array<PromiseSettledResult<R>>(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(SOURCE_PARALLEL, items.length) }, async () => {
    while (cursor < items.length && !signal.aborted) {
      const index = cursor++;
      try { results[index] = { status: "fulfilled", value: await run(items[index]) }; }
      catch (reason) { results[index] = { status: "rejected", reason }; }
    }
  }));
  checkAbort(signal);
  return results;
}
async function readSource(signal: AbortSignal): Promise<SourceResult> {
  const days = requestedDays(), today = days[0];
  const state: SourceState = { lastFetchedAt: null };
  const widget = await discoverWidget(signal);
  const selections = await pool(days, async day => {
    const url = new URL(widget.baseUrl);
    for (const [key, value] of Object.entries({
      widgetToken: widget.widgetToken, form: "search", searchType: "search",
      date: JSON.stringify({ start: day, end: day }), dateFrom: day, dateTo: day, timeFrom: "0",
    })) url.searchParams.set(key, value);
    return readDayIds(await fetchSourceHTML(url.href, signal, state), day);
  }, signal);
  const readable = selections.flatMap(result => result.status === "fulfilled" ? [result.value] : []);
  if (!readable.length) throw new SafeError("Die Veranstaltungsdaten sind derzeit nicht lesbar.");
  const batches = readable.flatMap(({ dateISO, ids }) => {
    const result: { dateISO: string; ids: string[] }[] = [];
    for (let i = 0; i < ids.length; i += 18) result.push({ dateISO, ids: ids.slice(i, i + 18) });
    return result;
  });
  const results = await pool(batches, async ({ dateISO, ids }) => {
    const query = new URLSearchParams({ widgetToken: widget.widgetToken, outputType: "itemsPage", layout: "listitem", showDate: "1" });
    ids.forEach(id => query.append("object[]", id));
    const html = await fetchSourceHTML(`${widget.baseUrl}de/action/items?${query}`, signal, state);
    const document = doc(html);
    const parsed = parseEvents(document, today, new Set(ids));
    const returnedIds = new Set(nodes(document, "article.-IMXEVNT-listElement[data-ident]")
      .map(node => node.getAttribute("data-ident")));
    return { dateISO, complete: ids.every(id => returnedIds.has(id)), events: parsed };
  }, signal);
  const incompleteBatches = new Set(results.flatMap((result, index) =>
    result.status === "rejected" || !result.value.complete ? [batches[index].dateISO] : []));
  const completeDates = readable.map(day => day.dateISO).filter(day => !incompleteBatches.has(day));
  const unique = new Map<string, RawEvent>();
  for (const result of results) if (result.status === "fulfilled") {
    for (const event of result.value.events) unique.set(JSON.stringify([event.id, event.dateISO, event.time]), event);
  }
  const events = [...unique.values()].sort((a, b) => `${a.dateISO} ${a.time}`.localeCompare(`${b.dateISO} ${b.time}`, "de"));
  checkAbort(signal);
  if ((!events.length && !completeDates.length) || !state.lastFetchedAt) {
    throw new SafeError("Aus der begrenzten Quellauswahl konnten keine passenden Hamburg-Veranstaltungen gelesen werden; das ist kein Nachweis, dass keine stattfinden.");
  }
  if (berlinDay() !== today) throw new SafeError("Während des Abrufs hat der Berliner Kalendertag gewechselt. Bitte erneut laden.");
  const missingCount = days.length - completeDates.length;
  const error = missingCount
    ? `Für ${missingCount} von ${days.length} Tagen ist die begrenzte Quellauswahl nicht vollständig geladen; gespeicherte Daten dieser Tage bleiben erhalten.`
    : null;
  return { events, fetchedAt: state.lastFetchedAt, requestedDates: days, completeDates, error };
}

class Database {
  constructor(readonly origin: string, readonly serviceKey: string, readonly signal: AbortSignal) {}
  async call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
    const response = await fetch(`${this.origin}/rest/v1/${path}`, {
      method, redirect: "error", signal: AbortSignal.any([this.signal, AbortSignal.timeout(4_000)]),
      headers: { apikey: this.serviceKey, Authorization: `Bearer ${this.serviceKey}`, Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new SafeError("Der zentrale HSV-Veranstaltungsspeicher ist vorübergehend nicht erreichbar.");
    }
    if (response.status === 204) return undefined as T;
    return await response.json() as T;
  }
  async feed(): Promise<Feed | null> {
    const rows = await this.call<Feed[]>("hsv_event_feed?select=id,fetched_at,coverage,refresh_started_at,error&id=eq.hamburg&limit=1");
    return rows[0] ?? null;
  }
  async snapshot(): Promise<Snapshot> {
    // A publish between the two SELECT statements can replace the generation.
    // Retry once against the new feed; never return a mixed or partial snapshot.
    for (let attempt = 0; attempt < 2; attempt++) {
      const feed = await this.feed();
      if (!feed?.fetched_at) return { feed, events: [] };
      const days = requestedDays();
      const query = new URLSearchParams({ select: "payload", fetched_at: `eq.${feed.fetched_at}`,
        event_date: `gte.${days[0]}`, and: `(event_date.lte.${days[6]})`, order: "event_date.asc,id.asc", limit: "1000" });
      const rows = await this.call<{ payload: RawEvent }[]>(`hsv_events?${query}`);
      if (rows.length) return { feed, events: rows.map(row => row.payload) };
      const current = await this.feed();
      if (current?.fetched_at === feed.fetched_at) return { feed, events: [] };
    }
    throw new SafeError("Der Veranstaltungsstand wird gerade ausgetauscht. Bitte erneut laden.");
  }
}
async function validateApiKey(origin: string, key: string, signal: AbortSignal): Promise<void> {
  // Does not require/grant any database permissions and never returns auth settings.
  // In particular, do NOT substitute the service key here or forward user Authorization.
  let response: Response;
  try {
    response = await fetch(`${origin}/auth/v1/settings`, { method: "GET", redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(4_000)]), headers: { apikey: key } });
  } catch { throw new SafeError("Die projektbezogene API-Key-Prüfung ist derzeit nicht erreichbar.", 503); }
  await response.body?.cancel();
  if (response.status === 401 || response.status === 403) throw new SafeError("Ungültiger Projekt-API-Key.", 401);
  if (response.status !== 200) throw new SafeError("Die projektbezogene API-Key-Prüfung ist derzeit nicht verfügbar.", 503);
}
function isoOrNull(value: unknown): string | null {
  const stamp = typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(stamp) ? new Date(stamp).toISOString() : null;
}
function coverageFor(snapshot: Snapshot, fromCache: boolean): Coverage {
  const requestedDates = requestedDays();
  const stored = snapshot.feed?.coverage ?? {};
  const storedComplete = stored.completeDates;
  const completeDates = Array.isArray(storedComplete)
    ? requestedDates.filter(day => storedComplete.includes(day)) : [];
  return { requestedDates, completeDates, missingDates: requestedDates.filter(day => !completeDates.includes(day)),
    sampled: true, fromCache, savedAt: isoOrNull(stored.savedAt) };
}
function needsRefresh(snapshot: Snapshot): boolean {
  const stamp = snapshot.feed?.fetched_at ? Date.parse(snapshot.feed.fetched_at) : NaN;
  const coverage = snapshot.feed?.coverage;
  const expected = requestedDays();
  const requested = coverage?.requestedDates;
  const complete = coverage?.completeDates;
  const hasCurrentCoverage = Array.isArray(requested) && requested.length === expected.length &&
    expected.every((day, index) => requested[index] === day) && Array.isArray(complete) &&
    expected.every(day => complete.includes(day));
  if (!Number.isFinite(stamp)) return true;
  // Partial snapshots are intentionally served during a short backoff. This
  // avoids repeating the same expensive source requests on every client poll.
  if (!hasCurrentCoverage) return Date.now() - stamp >= PARTIAL_BACKOFF_MS;
  return !snapshot.events.length || Date.now() - stamp >= FRESH_MS || !!snapshot.feed?.error;
}
function reply(snapshot: Snapshot, options: { fromCache: boolean; stale?: boolean; error?: string; status?: number }): Response {
  const coverage = coverageFor(snapshot, options.fromCache);
  const error = options.error ?? snapshot.feed?.error ?? undefined;
  const stale = options.stale ?? (needsRefresh(snapshot) || coverage.missingDates.length > 0 || !!error);
  return new Response(JSON.stringify({ events: snapshot.events,
    updatedAt: isoOrNull(snapshot.feed?.fetched_at), coverage, stale, ...(error ? { error } : {}) }), {
    status: options.status ?? 200, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });
}
async function storageRows(events: RawEvent[]): Promise<{ id: string; event_date: string; payload: RawEvent }[]> {
  const encoder = new TextEncoder();
  return await Promise.all(events.map(async event => {
    // Favorite IDs remain untouched inside payload; occurrence PK also preserves
    // repeated days and two performances of the same source ID on the same day.
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(event.time)));
    const timeHash = Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
    return { id: `${event.id}@${event.dateISO}@${timeHash}`, event_date: event.dateISO, payload: event };
  }));
}
async function recordFailure(db: Database, lease: string, message: string): Promise<void> {
  const query = new URLSearchParams({ id: "eq.hamburg", refresh_started_at: `eq.${lease}` });
  // Leave this lease in place until its 90-second TTL, preventing an outage from
  // causing every caller to hammer the source. A different owner's lease is safe.
  await db.call<void>(`hsv_event_feed?${query}`, "PATCH", { error: message.slice(0, 500) });
}

export async function handleRequest(request: Request): Promise<Response> {
  const empty: Snapshot = { feed: null, events: [] };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "GET") {
    const response = reply(empty, { fromCache: true, stale: true, status: 405, error: "Nur GET und OPTIONS sind erlaubt." });
    response.headers.set("Allow", "GET, OPTIONS");
    return response;
  }
  if (new URL(request.url).search) return reply(empty, {
    fromCache: true, stale: true, status: 400, error: "Dieser Endpunkt akzeptiert keine Parameter oder Quell-URLs.",
  });
  const incomingKey = request.headers.get("apikey")?.trim();
  if (!incomingKey || incomingKey.length > 8192) return reply(empty, {
    fromCache: true, stale: true, status: 401, error: "Ein gültiger Projekt-API-Key im apikey-Header ist erforderlich.",
  });
  const startedAt = Date.now(), controller = new AbortController();
  const totalTimer = setTimeout(() => controller.abort(new DOMException("HSV request timeout", "TimeoutError")), TOTAL_MS);
  let snapshot = empty;
  let database: Database | null = null;
  let lease: string | null = null;
  try {
    const configured = Deno.env.get("SUPABASE_URL");
    if (!configured) throw new SafeError("Der HSV-Veranstaltungsdienst ist noch nicht konfiguriert.");
    const url = new URL(configured);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || (url.pathname !== "/" && url.pathname !== "")) {
      throw new SafeError("Der HSV-Veranstaltungsdienst ist nicht korrekt konfiguriert.");
    }
    await validateApiKey(url.origin, incomingKey, controller.signal);
    // Service credentials and database access are used ONLY after positive auth.
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!serviceKey) throw new SafeError("Der zentrale HSV-Veranstaltungsspeicher ist noch nicht konfiguriert.");
    database = new Database(url.origin, serviceKey, controller.signal);
    snapshot = await database.snapshot();
    if (!needsRefresh(snapshot)) return reply(snapshot, { fromCache: true });
    const claimed = await database.call<boolean>("rpc/hsv_claim_event_refresh", "POST", {});
    if (!claimed) {
      // Another invocation may just have published a newer snapshot.
      try { snapshot = await database.snapshot(); } catch { /* Keep the last consistent read. */ }
      return reply(snapshot, { fromCache: true, stale: needsRefresh(snapshot) || undefined,
        ...(snapshot.events.length ? {} : { status: 503, error: "Noch kein gespeicherter Veranstaltungsstand verfügbar; ein Abruf läuft oder ist kurzzeitig gesperrt." }) });
    }
    lease = (await database.feed())?.refresh_started_at ?? null;
    if (!lease) throw new SafeError("Die Aktualisierungssperre konnte nicht bestätigt werden.");
    const sourceBudget = Math.min(SOURCE_MS, TOTAL_MS - (Date.now() - startedAt) - 5_000);
    if (sourceBudget < 1_000) throw new SafeError("Für einen sicheren Quellabruf ist die Antwortzeit überschritten. Bitte erneut laden.");
    const source = await readSource(AbortSignal.any([controller.signal, AbortSignal.timeout(sourceBudget)]));
    const missingDates = source.requestedDates.filter(day => !source.completeDates.includes(day));
    const retained = snapshot.events.filter(event => missingDates.includes(event.dateISO));
    const merged = new Map<string, RawEvent>();
    for (const event of [...retained, ...source.events]) {
      merged.set(JSON.stringify([event.id, event.dateISO, event.time]), event);
    }
    const mergedEvents = [...merged.values()].sort((a, b) => `${a.dateISO} ${a.time}`.localeCompare(`${b.dateISO} ${b.time}`, "de"));
    const rows = await storageRows(mergedEvents);
    const published = await database.call<Feed>("rpc/hsv_publish_event_refresh", "POST", {
      p_refresh_started_at: lease, p_fetched_at: source.fetchedAt,
      p_coverage: { requestedDates: source.requestedDates, completeDates: source.completeDates,
        missingDates, sampled: true },
      p_events: rows, p_error: source.error,
    });
    lease = null; // Atomically released by the publish RPC.
    snapshot = { feed: published, events: mergedEvents };
    return reply(snapshot, { fromCache: false });
  } catch (error) {
    const message = error instanceof SafeError ? error.message :
      error instanceof DOMException && ["AbortError", "TimeoutError"].includes(error.name)
        ? "Die Veranstaltungsdaten antworten nicht rechtzeitig. Der letzte gespeicherte Stand bleibt erhalten."
        : "Die Veranstaltungsdaten konnten derzeit nicht aktualisiert werden. Der letzte gespeicherte Stand bleibt erhalten.";
    if (database && lease && !controller.signal.aborted) {
      try { await recordFailure(database, lease, message); } catch { /* The 90-second lease still expires safely. */ }
    }
    return reply(snapshot, { fromCache: true, stale: true, error: message,
      status: snapshot.events.length ? 200 : error instanceof SafeError ? error.status : 503 });
  } finally { clearTimeout(totalTimer); }
}

Deno.serve(handleRequest);
