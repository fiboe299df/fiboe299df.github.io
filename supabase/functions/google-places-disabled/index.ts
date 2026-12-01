import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  return Response.json({ source: "Google Places", enabled: false, status: "disabled", reason: "Billing und Kostenrisiko; keine Anfrage wird ausgeführt.", results: [] }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
});
