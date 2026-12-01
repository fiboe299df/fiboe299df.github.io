import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  const enabled = Deno.env.get("OPENTABLE_ENABLED") === "true";
  const partnerToken = Deno.env.get("OPENTABLE_PARTNER_TOKEN");
  if (!enabled || !partnerToken) return Response.json({ source: "OpenTable", enabled: false, status: "waiting_for_partner_approval", message: "Offizieller OpenTable-Partnerzugang fehlt; keine Verfügbarkeitsabfrage wird ausgeführt.", reservations: [] }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
  return Response.json({ source: "OpenTable", enabled: false, status: "adapter_ready_but_not_activated", message: "Partnerzugang vorhanden, aber kein dokumentierter Endpunkt und keine freigegebenen Restaurant-IDs konfiguriert.", reservations: [] }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
});
