# HSV Spieler-Guide

Interner, nicht gelisteter Guide fuer HSV-Profispieler.

Die Website liegt weiterhin auf GitHub Pages unter https://fiboe299df.github.io/. Der bisherige Player-Care-Zugang bleibt als Einstieg erhalten. Repository und ausgelieferte Dateien sind jedoch öffentlich abrufbar; der Zugangscode ist keine echte Zugriffssperre. Im Guide stehen ausschließlich öffentliche Orts- und Veranstaltungsdaten.

Der Hamburg-Atlas verwendet MapLibre, die OpenFreeMap-Basiskarte und 104 amtliche Hamburger Stadtteile. Favoriten und Spot-Vorschläge bleiben auf dem jeweiligen Gerät; Vorschläge sind lokal exportierbar und werden nicht automatisch an Player Care gesendet. Tourlinien verbinden kuratierte Stopps, sind aber keine berechneten Fußwege. Veranstaltungspositionen sind ausdrücklich ungefähr.

Der Eventkalender bietet heute, morgen, Wochenende und die nächsten sieben Tage. Er liest eine begrenzte Auswahl aus der offiziellen Quelle, nicht sämtliche Hamburger Veranstaltungen. Der echte Abrufstand, gespeicherte Altstände und fehlende Tage bei Teilabrufen sind sichtbar. Wunschreservierungen für Restaurants und Cafés führen zu offiziellen Anbieterformularen bzw. Betriebswebsites, ohne Verfügbarkeits- oder Buchungsbestätigung im Guide.

Die Menübücher zeigen am Desktop standardmäßig 3–4 und im Vollbild 4–6 belegte Artikel pro Seite, am Handy standardmäßig 2 und im Vollbild 3–4, am Tablet standardmäßig 2–3 und im Vollbild 3–5. Breite und Höhe bestimmen die konkrete Zahl; Vollbild kommt ohne inneres Scrollen aus. Restseiten werden nicht künstlich aufgefüllt. 25 Original-PDFs wurden mit 191 vollständigen, unbeschnittenen Seiten eingebunden. 31 Quellen haben bepreiste belegte Artikel, acht sind eingeschränkt verfügbar, eine veröffentlicht keine feste bepreiste Onlinekarte. Originalquellen und Einschränkungen bleiben maßgeblich. Einzelheiten stehen in [Menüquellen](docs/menu-sources.md) und [Kartenquellen und Lizenz](docs/map-sources.md).

## Permanente technische Prüfungen

Der Workflow [Guide health and official sources](https://github.com/fiboe299df/fiboe299df.github.io/actions/workflows/pages-health.yml) prüft täglich um 05:17 UTC die Website, Kartenruntime und die offizielle Eventquelle für sieben Tage. Montags um 06:43 UTC werden die im Quellenmanifest hinterlegten öffentlichen Website-, Menü-, Neueröffnungs- und Buchungsquellen geprüft. Beide Modi können über den Actions-Tab manuell gestartet werden. Es werden keine Ortsdaten oder Buchungen automatisch verändert. Die bestehende redaktionelle Manus-Aufgabe bleibt unverändert.

GitHub-Zeitpläne können sich verspäten oder ausfallen und bei längerer Repository-Inaktivität deaktiviert werden. Benachrichtigungen hängen von den GitHub-Einstellungen des Nutzers ab. Technische Erreichbarkeit ersetzt keine Inhaltsprüfung von Öffnungszeiten, Bewertungen oder Menügültigkeit. Details und Offline-Grenzen stehen in [Monitoring](docs/monitoring.md).

Die Abnahme auf echten Geräten und mit tatsächlichem Screenreader sowie die muttersprachliche Endredaktion, insbesondere Kroatisch und Italienisch, bleiben offen. Automatisierte Chromium-Viewport-, Fokus- und Regressionstests sind davon getrennt.

## Korrekturen vom 01.12.2026

Direkte offizielle Buchungswege ersetzen den lokalen Reservierungsassistenten. Eventkarten zeigen Preise oder deren Fehlen sowie offizielle Detail-/Ticket-Einstiege. Die drei ergänzten Google-Werte sind als Nutzerangaben mit Stichtag gekennzeichnet, Michelin bleibt separat. Die neue Glocke verwendet echte Guide-Eventdaten und nur bestätigte Neueröffnungen; sie verspricht keine Push-Erinnerungen bei geschlossener Website. Alle aktiven Module erhalten neue Release-Adressen; Service Worker v20 invalidiert alte Laufzeit-Caches. Der konkrete [Prüfbericht](docs/pruefbericht-2026-12-01.md) dokumentiert fehlende und reparierte Karten.

Die gewünschte neue GitHub-Organisation `hsv-guide` ist gewählt; das Konto `fiboe299df` bleibt bestehen. Organisationseinrichtung und Domainumzug sind bis zur Browser-Anmeldung offen.
