import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "apikey, authorization, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
// Prefer the tested Europe endpoint, which is documented for free use without
// a key. Keep other documented application endpoints as failover options.
const OVERPASS_ENDPOINTS = [
  "https://ovp.dresel.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.vk.com/osm/tools/overpass/api/interpreter",
];
const CACHE_MS = 60 * 60 * 1000;
const MAX_PLACES = 300;
const UPSTREAM_TIMEOUT_MS = 15_000;
let cache: { expires: number; payload: unknown } | null = null;
const requests = new Map<string, number>();

type OverpassData = { elements: any[] };

function clean(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
function place(item: any) {
  const tags = item?.tags ?? {};
  const latitude = Number(item?.lat ?? item?.center?.lat);
  const longitude = Number(item?.lon ?? item?.center?.lon);
  const address = [tags["addr:street"], tags["addr:housenumber"], tags["addr:postcode"], tags["addr:city"]].map(clean).filter(Boolean).join(", ") || null;
  return {
    source: "OpenStreetMap",
    osmId: `${item?.type}/${item?.id}`,
    name: clean(tags.name),
    category: tags.amenity === "cafe" || tags.amenity === "restaurant" ? tags.amenity : null,
    address,
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
    website: clean(tags.website ?? tags["contact:website"]),
    phone: clean(tags.phone ?? tags["contact:phone"]),
    opening_hours: clean(tags.opening_hours),
    opening_hours_checked: clean(tags["check_date:opening_hours"]),
    cuisine: clean(tags.cuisine),
    fetchedAt: new Date().toISOString(),
  };
}

async function queryOverpass(endpoint: string, query: string, requestSignal: AbortSignal): Promise<OverpassData> {
  const url = new URL(endpoint);
  url.searchParams.set("data", query);
  const response = await fetch(url, {
    method: "GET",
    signal: AbortSignal.any([requestSignal, AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)]),
    headers: {
      Accept: "application/json",
      "User-Agent": "HSV-Spieler-Guide/1.0 (+https://hsv-guide.github.io/) OSM data access",
    },
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status}`);
  }
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("json")) {
    await response.body?.cancel();
    throw new Error("Nicht-JSON-Antwort");
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("Ungültige JSON-Antwort");
  }
  if (!data || typeof data !== "object" || !Array.isArray((data as OverpassData).elements)) {
    throw new Error("Overpass-Antwort ohne Elementliste");
  }
  return data as OverpassData;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "GET") return Response.json({ source: "OpenStreetMap", places: [], error: "Nur GET ist erlaubt." }, { status: 405, headers: CORS });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  const now = Date.now();
  if ((requests.get(ip) ?? 0) > now - 30_000) return Response.json({ source: "OpenStreetMap", places: [], error: "Bitte später erneut versuchen." }, { status: 429, headers: { ...CORS, "Retry-After": "30" } });
  requests.set(ip, now);
  if (cache && cache.expires > now) return Response.json(cache.payload, { headers: { ...CORS, "Cache-Control": "public, max-age=3600", "X-Data-Source": "OpenStreetMap/Overpass-cache" } });

  const query = `[out:json][timeout:15]; area["name"="Hamburg"]["admin_level"="4"]->.hamburg; nwr["amenity"~"^(restaurant|cafe)$"]["name"](area.hamburg); out center tags qt 350;`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS * OVERPASS_ENDPOINTS.length + 1_000);
  try {
    let data: OverpassData | null = null;
    let lastFailure = "Upstream nicht erreichbar";
    for (const endpoint of OVERPASS_ENDPOINTS) {
      try {
        data = await queryOverpass(endpoint, query, AbortSignal.any([req.signal, controller.signal]));
        break;
      } catch (error) {
        lastFailure = error instanceof Error ? error.message : "Unbekannter Upstream-Fehler";
      }
    }
    if (!data) {
      return Response.json({ source: "OpenStreetMap", places: [], error: `OpenStreetMap ist vorübergehend nicht erreichbar (${lastFailure}); vorhandene lokale Guide-Daten bleiben verfügbar.`, fetchedAt: new Date().toISOString() }, { status: 502, headers: { ...CORS, "Cache-Control": "no-store" } });
    }
    const seen = new Set<string>();
    const places = data.elements.map(place).filter((p: any) => {
      if (!p.osmId || seen.has(p.osmId)) return false;
      seen.add(p.osmId);
      return p.name && p.category;
    }).slice(0, MAX_PLACES);
    const truncated = data.elements.length > MAX_PLACES;
    const payload = { source: "OpenStreetMap", attribution: "© OpenStreetMap contributors", license: "ODbL", count: places.length, truncated, limit: MAX_PLACES, places, fetchedAt: new Date().toISOString() };
    cache = { expires: now + CACHE_MS, payload };
    return Response.json(payload, { headers: { ...CORS, "Cache-Control": "public, max-age=3600" } });
  } catch {
    return Response.json({ source: "OpenStreetMap", places: [], error: "Overpass-Abfrage fehlgeschlagen; vorhandene lokale Guide-Daten bleiben verfügbar.", fetchedAt: new Date().toISOString() }, { status: 502, headers: { ...CORS, "Cache-Control": "no-store" } });
  } finally { clearTimeout(timer); }
});
