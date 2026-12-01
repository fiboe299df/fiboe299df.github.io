import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "apikey, authorization, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "GET") return Response.json({ source: "Ticketmaster", enabled: false, events: [], error: "Nur GET ist erlaubt." }, { status: 405, headers: CORS });
  const apiKey = Deno.env.get("TICKETMASTER_API_KEY");
  if (!apiKey) return Response.json({ source: "Ticketmaster", enabled: false, events: [], error: "API-Key fehlt." }, { status: 503, headers: CORS });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    const url = new URL("https://app.ticketmaster.com/discovery/v2/events.json");
    for (const [key, value] of Object.entries({ apikey: apiKey, city: "Hamburg", countryCode: "DE", locale: "de-de", size: "50", sort: "date,asc" })) url.searchParams.set(key, value);
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return Response.json({ source: "Ticketmaster", enabled: true, events: [], error: `API-Fehler: ${response.status}` }, { status: 502, headers: CORS });
    const seen = new Set<string>();
    const events = (data?._embedded?.events ?? []).map((event: any) => {
      const venue = event._embedded?.venues?.[0] ?? {};
      const key = String(event.id ?? `${event.name}|${event.dates?.start?.localDate}|${venue.name}`);
      if (seen.has(key)) return null;
      seen.add(key);
      return { source: "Ticketmaster", sourceId: event.id ?? null, title: event.name ?? null, url: event.url ?? null, image: event.images?.[0]?.url ?? null, date: event.dates?.start?.localDate ?? null, time: event.dates?.start?.localTime ?? null, venue: venue.name ?? null, city: venue.city?.name ?? null, address: venue.address?.line1 ?? null, priceRanges: event.priceRanges ?? [], fetchedAt: new Date().toISOString() };
    }).filter(Boolean);
    return Response.json({ source: "Ticketmaster", enabled: true, count: events.length, events }, { headers: { ...CORS, "Cache-Control": "public, max-age=900" } });
  } catch { return Response.json({ source: "Ticketmaster", enabled: true, events: [], error: "Event-Abfrage fehlgeschlagen." }, { status: 502, headers: CORS }); }
  finally { clearTimeout(timer); }
});
