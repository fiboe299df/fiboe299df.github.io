import { cacheHeaders, sourceAttribution } from "../_shared/external.mjs";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "content-type", ...cacheHeaders() };
function reply(body: unknown, status = 200) { return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } }); }
function origin() { const raw = Deno.env.get("SUPABASE_URL"); if (!raw) throw new Error("SUPABASE_URL fehlt"); const u = new URL(raw); if (u.protocol !== "https:" || u.username || u.password || u.pathname !== "/" || u.search || u.hash) throw new Error("SUPABASE_URL ungültig"); return u.origin; }
export async function handleRequest(request: Request) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "GET") return reply({ error: "Nur GET und OPTIONS sind erlaubt." }, 405);
  try {
    const url = origin(), key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"); if (!key) throw new Error("Feed ist nicht konfiguriert");
    const requested = Math.min(500, Math.max(1, Number(new URL(request.url).searchParams.get("limit") ?? 500) || 500));
    const kind = new URL(request.url).searchParams.get("kind");
    if (kind && !["restaurant", "cafe", "event"].includes(kind)) return reply({ error: "Ungültige kind-Auswahl." }, 400);
    const qs = new URLSearchParams({ select: "kind,source,source_id,record,fetched_at,source_updated_at,status,coverage", status: "eq.active", order: "kind.asc,source.asc,source_id.asc", limit: String(requested) }); if (kind) qs.set("kind", `eq.${kind}`);
    const r = await fetch(`${url}/rest/v1/hsv_external_records?${qs}`, { redirect: "error", signal: AbortSignal.timeout(5_000), headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" } });
    if (!r.ok) throw new Error("Feed-Speicher nicht erreichbar");
    const rows = await r.json();
    return reply({ records: rows.map((x: any) => ({ ...x, source_attribution: sourceAttribution(x.source) })), count: rows.length, limit: requested });
  } catch { return reply({ records: [], count: 0, limit: 500, error: "Externer Feed derzeit nicht verfügbar." }, 503); }
}
Deno.serve(handleRequest);
