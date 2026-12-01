import { EVENTSIMPLE_ENDPOINT, EVENTSIMPLE_ORIGIN, OVERPASS_ENDPOINT, OVERPASS_ORIGIN, eventUrl, overpassQuery, boundedJsonFetch, parseEventsimple, parseOverpass, contentHash, sourceCoverage, MAX_RECORDS } from "../_shared/external.mjs";
const CORS = { "Access-Control-Allow-Origin": "null", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, content-type, x-hsv-import-secret", "Cache-Control": "no-store" };
const MAX_TOTAL_MS = 30_000;
let lastUpstreamAt = 0;
function response(body: unknown, status = 200) { return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } }); }
function configuredUrl() { const raw = Deno.env.get("SUPABASE_URL"); if (!raw) throw new Error("SUPABASE_URL fehlt"); const u = new URL(raw); if (u.protocol !== "https:" || u.username || u.password || u.pathname !== "/" || u.search || u.hash) throw new Error("SUPABASE_URL ist ungültig"); return u.origin; }
function requireSecret(request: Request) { const expected = Deno.env.get("HSV_IMPORT_SECRET"); const actual = request.headers.get("x-hsv-import-secret"); if (!expected || !actual || expected.length < 24 || actual !== expected) throw new Response(JSON.stringify({ error: "Import ist nicht freigeschaltet." }), { status: 401, headers: { ...CORS, "Content-Type": "application/json" } }); }
async function fetchOnce(url: string, origin: string, body?: string) { const now = Date.now(); const wait = Math.max(0, 1100 - (now - lastUpstreamAt)); if (wait) await new Promise(r => setTimeout(r, wait)); lastUpstreamAt = Date.now(); return boundedJsonFetch(url, { origin, method: body ? "POST" : "GET", body, headers: body ? { "Content-Type": "application/x-www-form-urlencoded" } : {} }); }
async function collect() {
  const started = Date.now();
  const [events, osm] = await Promise.all([
    fetchOnce(eventUrl(), EVENTSIMPLE_ORIGIN).then(x => ({ parsed: parseEventsimple(x.body), bytes: x.bytes })),
    fetchOnce(OVERPASS_ENDPOINT, OVERPASS_ORIGIN, overpassQuery()).then(x => ({ parsed: parseOverpass(x.body), bytes: x.bytes })),
  ]);
  const fetchedAt = new Date().toISOString();
  const rows = [];
  for (const group of [{ source: "eventsimple", parsed: events.parsed }, { source: "osm", parsed: osm.parsed }]) for (const item of group.parsed.records.slice(0, MAX_RECORDS)) rows.push({ ...item, content_hash: await contentHash(item.record), fetched_at: fetchedAt, status: group.parsed.partial ? "partial" : "active", coverage: sourceCoverage(group.parsed, fetchedAt) });
  return { rows, fetched_at: fetchedAt, elapsed_ms: Date.now() - started, sources: { eventsimple: { ...sourceCoverage(events.parsed, fetchedAt), bytes: events.bytes }, osm: { ...sourceCoverage(osm.parsed, fetchedAt), bytes: osm.bytes } } };
}
async function publish(origin: string, rows: unknown[], key: string) { const r = await fetch(`${origin}/rest/v1/rpc/hsv_external_publish`, { method: "POST", redirect: "error", signal: AbortSignal.timeout(5_000), headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_records: rows }) }); if (!r.ok) throw new Error("Externer Datensatz konnte nicht atomar veröffentlicht werden."); return await r.json(); }
export async function handleRequest(request: Request): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "POST") return response({ error: "Nur POST und OPTIONS sind erlaubt." }, 405);
  try {
    requireSecret(request);
    const body = await request.json().catch(() => ({})); const action = body?.action;
    if (action !== "dry_run" && action !== "publish") return response({ error: "action muss dry_run oder publish sein." }, 400);
    const result = await Promise.race([collect(), new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Upstream-Timeout")), MAX_TOTAL_MS))]);
    if (action === "publish") { const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"); if (!key) throw new Error("Service-Schlüssel fehlt"); const published = await publish(configuredUrl(), result.rows, key); return response({ action, count: published, fetched_at: result.fetched_at, sources: result.sources }); }
    return response({ action, count: result.rows.length, fetched_at: result.fetched_at, sources: result.sources, preview: result.rows.slice(0, 3).map(x => ({ kind: x.kind, source: x.source, source_id: x.source_id, coverage: x.coverage })) });
  } catch (error) { if (error instanceof Response) return error; return response({ error: error instanceof Error ? error.message : "Import fehlgeschlagen; letzter guter Stand bleibt erhalten." }, 503); }
}
Deno.serve(handleRequest);
