import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "apikey, authorization, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const CACHE_MS = 60 * 60 * 1000;
const MAX_PLACES = 300;
let cache: { expires: number; payload: unknown } | null = null;
const requests = new Map<string, number>();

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "GET") return Response.json({ source: "OpenStreetMap", places: [], error: "Nur GET ist erlaubt." }, { status: 405, headers: CORS });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  const now = Date.now();
  if ((requests.get(ip) ?? 0) > now - 30_000) return Response.json({ source: "OpenStreetMap", places: [], error: "Bitte später erneut versuchen." }, { status: 429, headers: { ...CORS, "Retry-After": "30" } });
  requests.set(ip, now);
  if (cache && cache.expires > now) return Response.json(cache.payload, { headers: { ...CORS, "Cache-Control": "public, max-age=3600", "X-Data-Source": "OpenStreetMap/Overpass-cache" } });

  const query = `[out:json][timeout:25]; area["name"="Hamburg"]["admin_level"="4"]->.hamburg; ( node["amenity"~"restaurant|cafe"](area.hamburg); way["amenity"~"restaurant|cafe"](area.hamburg); relation["amenity"~"restaurant|cafe"](area.hamburg); ); out center tags;`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    let response: Response | null = null;
    let lastStatus = "unbekannt";
    for (const endpoint of OVERPASS_ENDPOINTS) {
      const attempt = AbortSignal.any([req.signal, AbortSignal.timeout(12_000)]);
      try {
        response = await fetch(endpoint, { method: "POST", signal: attempt, headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json", "User-Agent": "HSV-Spieler-Guide/1.0 (OpenStreetMap data access)" }, body: new URLSearchParams({ data: query }) });
        if (response.ok) break;
        lastStatus = String(response.status);
      } catch (error) {
        lastStatus = error instanceof DOMException && error.name === "AbortError" ? "Timeout" : "Netzwerkfehler";
      }
    }
    if (!response?.ok) return Response.json({ source: "OpenStreetMap", places: [], error: `Overpass-Fehler: ${lastStatus}`, fetchedAt: new Date().toISOString() }, { status: 502, headers: CORS });
    const data = await response.json();
    const seen = new Set<string>();
    const places = (Array.isArray(data?.elements) ? data.elements : []).map(place).filter((p: any) => {
      if (!p.osmId || seen.has(p.osmId)) return false;
      seen.add(p.osmId);
      return p.name && p.category;
    }).slice(0, MAX_PLACES);
    const truncated = (Array.isArray(data?.elements) ? data.elements.length : 0) > MAX_PLACES;
    const payload = { source: "OpenStreetMap", attribution: "© OpenStreetMap contributors", license: "ODbL", count: places.length, truncated, limit: MAX_PLACES, places, fetchedAt: new Date().toISOString() };
    cache = { expires: now + CACHE_MS, payload };
    return Response.json(payload, { headers: { ...CORS, "Cache-Control": "public, max-age=3600" } });
  } catch {
    return Response.json({ source: "OpenStreetMap", places: [], error: "Overpass-Abfrage fehlgeschlagen; vorhandene redaktionelle Daten bleiben unverändert.", fetchedAt: new Date().toISOString() }, { status: 502, headers: CORS });
  } finally { clearTimeout(timer); }
});
