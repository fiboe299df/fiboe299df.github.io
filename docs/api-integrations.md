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

## Bestandsaufnahme und kostenlose Optionen

Diese Übersicht beschreibt den Repository-Code, nicht einen neuen Live-Test der
Anbieter oder ihrer Zugangsdaten. Tarifdetails und Nutzungsrechte müssen vor einer
Aktivierung aktuell beim Anbieter geprüft werden. Durch diese UI-Änderung werden
keine neuen APIs, kostenpflichtigen Tarife oder Backend-Dienste aktiviert.

| Bereich | Bereits vorhanden | Empfehlung bei möglichst 0 € Zusatzkosten |
| --- | --- | --- |
| Karte | MapLibre, OpenFreeMap, Hamburger Stadtteil-Geometrien; OSM-Orte über `osm-places` | Bestehende Kombination behalten. MapLibre ist die Darstellungsbibliothek, nicht der Datenanbieter. OSM/Overpass mit Quellenangabe, Cache und begrenzten Abrufen nutzen; keine garantierte Verfügbarkeit öffentlicher Server. |
| Hamburg-Events | `hsv-event-feed` über das vorhandene Supabase-Projekt; serverseitiger Abruf von Hamburg/Infomax-HTML, keine zugesicherte offene Veranstalter-API | Vorhandenen Feed behalten, Abdeckungs- und Aktualitätshinweise erhalten. Quellen- und Bildrechte beachten. |
| Zusätzliche Events | Come-Alone-JSON-Feed im Client mit Cache und Lizenzhinweisen | Bestehenden Feed nutzen; Lizenz und Ursprungslinks erhalten. Nicht jedes Event enthält Preise. |
| Ticketmaster | Serverfunktion vorbereitet, ohne Key deaktiviert; kein belegter aktiver Ticketmaster-Clientabruf | Discovery API als optionale Ergänzung nach Registrierung und Prüfung des kostenlosen Kontingents; Key nur serverseitig. Liefert begrenzte Event-/Preisdaten, keine allgemeine Restaurantbuchung. |
| Tische und Buchungen | Drei bestätigte OpenTable-Links, offizielle Betriebsformulare, ein bestätigtes Zenchef-Gruppenwidget | Offizielle Links/erlaubte Widgets behalten. Das bloße Verlinken erfordert keine eigene Buchungs-API, sagt aber nichts über Gebühren des Betriebs/Anbieters aus. Für echte Live-Tische gibt es keine allgemein offene, garantiert kostenlose Universal-API. |
| Buchungs-APIs | OpenTable-Funktion ist nur ein gesperrter Platzhalter, selbst mit Token noch nicht implementiert | OpenTable, TheFork, Zenchef oder resmio nur nach Partner-/Restaurantfreigabe und Vertragsprüfung integrieren. Keine unbelegten kostenlosen Live-Buchungen versprechen. |
| Bewertungen | Gespeicherte Guide-Werte und gesondert gekennzeichnete Nutzerangaben; keine Live-Bewertungs-API | Bestehende Werte mit Herkunft und Datum behalten. Keine allgemeine freie API für vollständige aktuelle Google-/Tripadvisor-Bewertungen. Google Places ist bewusst deaktiviert; mögliche Freikontingente sind kein garantiert kostenfreier Betrieb. |
| Restaurantpreise | Verifizierte Originalkarten/PDFs, strukturierte Menüauszüge und Preisniveau | Originalquellen mit Stand weiterverwenden. Keine allgemeine offene Gratis-API für aktuelle vollständige Speisekartenpreise. €€ ist kein konkreter Gerichtpreis. |
| Eventpreise | Quellenpreise, beim Ticketmaster-Adapter optional `priceRanges` | Nur tatsächlich gelieferte Preise zeigen; Gebühren, Verfügbarkeit und Endpreis beim Anbieter prüfen. Fehlende Werte bleiben unbekannt. |
| Adresssuche/Routing (optional) | Keine neue Integration durch diese Änderung | Für seltene bewusste Adresssuchen Nominatim nur gemäß Policy; öffentlicher Dienst ist nicht für Client-Autocomplete gedacht. Für Routing etwa openrouteservice mit geprüftem Gratis-Kontingent oder eigene Infrastruktur, nicht als unbegrenzt kostenlos zusichern. |

### Offizielle Prüfquellen

- [OpenFreeMap](https://openfreemap.org/)
- [MapLibre](https://maplibre.org/)
- [OSM-Lizenz](https://www.openstreetmap.org/copyright)
- [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API)
- [Nominatim-Nutzungsregeln](https://operations.osmfoundation.org/policies/nominatim/)
- [Ticketmaster Discovery API](https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/)
- [OpenTable-Entwicklerzugang](https://docs.opentable.com/)
- [Google Places: Nutzung und Abrechnung](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing)
- [openrouteservice-Pläne](https://openrouteservice.org/plans/)

Die sechs sichtbaren Reservierungs-Ortskarten werden aus der aktuellen Suche und
den Filtern anhand gespeicherter Guide-Sterne absteigend sortiert; bei Gleichstand
entscheidet die gespeicherte Bewertungsanzahl, danach der Name. Das ist keine
anbieterübergreifend verifizierte Live-Rangliste. Alle weiteren Treffer bleiben
im aufklappbaren Bereich erreichbar.

## Anbieter-Erkennung für Tischbuchungen

Die Erkennung ist eine lokale, kostenfreie Auswertung bereits hinterlegter URLs
und redaktionell belegter Widget-Einbindungen, **keine neue API-Anbindung**.
Unterstützte Hostnamen: OpenTable, Zenchef/Formitable, resmio, Quandoo, TheFork,
ResDiary, DISH, aleno und Shore. Geprüft werden HTTPS-Hostnamen mit exakter
Domain-/Subdomain-Grenze; ein Anbietername in Suchparametern oder auf einer
fremden Domain zählt nicht als Treffer. Es gibt keine automatische
Website-Durchsuchung im Besucherbrowser und keine Abfragen privater Endpunkte.

Öffentliche Betriebsseiten wurden am 03.12.2026 abgerufen:

- Anleger 1870: OpenTable-Widgetloader, rid 96129.
- HENNY'S: OpenTable-Widgetloader, rid 12732.
- Haerlin: OpenTable-Widgetloader, rid 320520.
- The Table: OpenTable-Canvas-Widget, rid 287577.
- 100/200: Zenchef-SDK; die bisher belegte Gruppenwidget-Konfiguration bleibt
  unverändert. Kein exklusiver Tischbestand für 100/200 wird behauptet.
- Echtasien, Fischereihafenrestaurant und Landhaus Scherrer: bei der Prüfung
  keine zusätzliche der unterstützten Anbieter-Einbindungen belegt.

Die Quellen sind in `officialBookings.providerEvidence` dokumentiert. Für neu
erkannte Widgets werden keine neuen Buchungs-URLs, eingebetteten Formulare oder
Wunschparameter konstruiert; der Weg führt weiterhin zur offiziellen
Betriebsseite. Nur die bereits exakt geprüften drei OpenTable-Links unterstützen
weiterhin die bisherige Parameterübergabe.

Der Buchungswegfilter bietet erkannte Anbieter mit tatsächlichen Treffern an.
Die Statusübersicht zeigt auch nicht belegte Anbieter ausdrücklich als solche.
`apiConnected` bleibt `false`, Tischverfügbarkeit `unknown`.
Für eine echte Bestands-/Reservierungs-API ist weiterhin eine dokumentierte
Anbieterfreigabe mit passenden Restaurant-IDs und geklärten Kosten erforderlich.
