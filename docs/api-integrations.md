# API-Integrationen

Stand: 01.12.2026 · Zusatzbudget: 0 € pro Monat

Die Adapter liegen unter `supabase/functions/`. Secrets werden ausschließlich serverseitig in Supabase Edge Functions erwartet und nicht in Frontend, HTML, öffentlichen Datenbanktabellen oder Git gespeichert.

## Ticketmaster Discovery API

`ticketmaster-events` ist für Hamburg vorbereitet. Ohne `TICKETMASTER_API_KEY` antwortet der Endpoint mit `503`, `enabled: false` und einer leeren Eventliste; es werden keine Beispieldaten erfunden. Mit einem gültigen Key werden Titel, Kategorie soweit geliefert, Datum/Uhrzeit, Venue/Adresse, Bild, Ticketlink und `priceRanges` übernommen. Die Funktion nutzt einen 8-Sekunden-Timeout, begrenzte Abfragegröße, Datumsreihenfolge, einfache Dublettenvermeidung und 15-Minuten-HTTP-Cache.

Eine produktive Aktivierung erfolgt erst nach Prüfung von Kontingent, Nutzungsbedingungen und Kosten. Der Key gehört als Secret `TICKETMASTER_API_KEY` in Supabase, niemals in den statischen React-Build.

## Google Places

`google-places-disabled` ist eine bewusste Sperre. Es wird unter keinen Umständen eine Google-Anfrage ausgeführt. `GOOGLE_PLACES_ENABLED` bleibt `false`; Billing, Kreditkarte und automatische Tarifumstellung werden nicht aktiviert. Die spätere technische Erweiterung ist nur nach ausdrücklicher Freigabe und nachweislich kostenfreiem Zugang zulässig.

## OpenTable

`opentable-adapter` liefert bis zu einer offiziellen Partnerfreigabe keine Live-Verfügbarkeit. Ohne `OPENTABLE_ENABLED=true` und `OPENTABLE_PARTNER_TOKEN` bleibt der Adapter deaktiviert. Es gibt kein Scraping, keine nicht dokumentierten Endpunkte, keine erfundenen Tische und keine Buchungsbestätigung. Die vorhandenen offiziellen Reservierungslinks im Guide bleiben der aktive Weg.

## OpenStreetMap / Overpass

`osm-places` fragt Restaurants und Cafés in Hamburg über den öffentlichen Overpass-Endpunkt ab. Der Adapter verwendet die OSM-ID als externen Schlüssel, entfernt Dubletten, begrenzt die Antwort auf 300 Datensätze, übernimmt nur belegte Felder und überschreibt keine redaktionellen Guide-Daten. Ein 12-Sekunden-Timeout, ein 30-Sekunden-Rate-Limit je erkannter Client-IP, ein einstündiger Edge-Cache, HTTP-Fehlerbehandlung und sichtbare Attribution (`© OpenStreetMap contributors`, `ODbL`) sind enthalten. Es werden höchstens zwei öffentliche Overpass-Spiegel kontrolliert angesprochen. Bei einem Abruffehler wird eine leere Fallback-Antwort mit Fehlerstatus geliefert; bestehende redaktionelle Daten bleiben unverändert.

Die Website darf OSM-Ergebnisse nur mit sichtbarer Attribution darstellen. Öffentliche Overpass-Server dürfen nicht ungebremst abgefragt werden.

## Öffentliche Statusantworten

- Ticketmaster: `/functions/v1/ticketmaster-events`
- Google-Sperre: `/functions/v1/google-places-disabled`
- OpenTable-Sperre: `/functions/v1/opentable-adapter`
- OSM/Overpass: `/functions/v1/osm-places`

Vor einem produktiven Ticketmaster-Einsatz sind ein gültiger Key, die Providerbedingungen und ein Test mit echten Providerdaten erforderlich. Google Places und OpenTable bleiben bis zu den genannten Freigaben deaktiviert.

## Quellen

- Ticketmaster Discovery API: https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/
- Google Places API: https://developers.google.com/maps/documentation/places/web-service/overview
- OpenTable API-Dokumentation: https://docs.opentable.com/
- OpenStreetMap Copyright und Lizenz: https://www.openstreetmap.org/copyright
- Overpass API: https://wiki.openstreetmap.org/wiki/Overpass_API


## Release r80 – OSM und Come Alone

Die Kartenansicht verwendet die vorhandene Supabase-Edge-Function `osm-places`; Overpass wird nicht aus dem Browser aufgerufen. Der Client cached Orte lokal 24 Stunden und behält den letzten gespeicherten Datensatz bei Abruffehlern. Die Edge Function begrenzt Ergebnisse auf 300 Orte, nutzt einen 1-Stunden-Funktionscache, 12-Sekunden-Timeout und 30-Sekunden-Limit pro IP. Kartenansicht weist `© OpenStreetMap-Mitwirkende` und ODbL aus; Detailquellen verlinken auf den Betrieb oder den OSM-Datensatz.

Der optionale Hamburg-Feed `https://comealone.app/feed/v1/city/hamburg.json` wird zusätzlich zum bestehenden zentralen Feed geladen. Ein lokaler Cache gilt 15 Minuten; bei Netzwerk-, HTTP- oder JSON-Fehlern bleibt letzter gespeicherter Feed erhalten. Eventfakten werden nur mit Original-Eventlink eingebunden, Cover nur über HTTPS. Zusammenfassungen und Coverbilder sind gemäß Feed-Dokumentation Come Alone / Meet & Mint unter CC BY 4.0 zu attribuieren. Event-Fakten oder Medien Dritter können abweichenden Bedingungen unterliegen; maßgeblich bleibt die jeweilige Quellenlizenz. Bei einem Feedfehler bleiben die bisherigen zentralen Events sichtbar und werden nicht ersetzt.
