# HSV Spieler-Guide

Interner, nicht gelisteter Guide fuer HSV-Profispieler.

Die Website liegt weiterhin auf GitHub Pages unter https://fiboe299df.github.io/. Der bisherige Player-Care-Zugang bleibt als Einstieg erhalten. Repository und ausgelieferte Dateien sind jedoch öffentlich abrufbar; der Zugangscode ist keine echte Zugriffssperre. Im Guide stehen ausschließlich öffentliche Orts- und Veranstaltungsdaten.

Der Hamburg-Atlas verwendet MapLibre, die OpenFreeMap-Basiskarte und 104 amtliche Hamburger Stadtteile. Favoriten und Spot-Vorschläge bleiben auf dem jeweiligen Gerät; Vorschläge sind lokal exportierbar und werden nicht automatisch an Player Care gesendet. Tourlinien verbinden kuratierte Stopps, sind aber keine berechneten Fußwege. Veranstaltungspositionen sind ausdrücklich ungefähr.

Der Eventkalender bietet heute, morgen, Wochenende und die nächsten sieben Tage. Er liest eine begrenzte Auswahl aus der offiziellen Quelle, nicht sämtliche Hamburger Veranstaltungen. Der echte Abrufstand, gespeicherte Altstände und fehlende Tage bei Teilabrufen sind sichtbar. Wunschreservierungen für Restaurants und Cafés führen zu offiziellen Anbieterformularen bzw. Betriebswebsites, ohne Verfügbarkeits- oder Buchungsbestätigung im Guide.

Die Menübücher zeigen höchstens vier belegte Artikel pro gestalteter Seite, ohne erfundene Restseitenfüllung. 31 Quellen haben bepreiste belegte Artikel, acht sind eingeschränkt verfügbar, eine veröffentlicht keine feste bepreiste Onlinekarte. Originalquellen und Einschränkungen bleiben maßgeblich. Einzelheiten stehen in [Menüquellen](docs/menu-sources.md) und [Kartenquellen und Lizenz](docs/map-sources.md).

## Permanente technische Prüfungen

Der Workflow [Guide health and official sources](https://github.com/fiboe299df/fiboe299df.github.io/actions/workflows/pages-health.yml) prüft täglich um 05:17 UTC die Website, Kartenruntime und die offizielle Eventquelle für sieben Tage. Montags um 06:43 UTC werden 102 öffentliche Website-, Menü-, Neueröffnungs- und Buchungsquellen geprüft. Beide Modi können über den Actions-Tab manuell gestartet werden. Es werden keine Ortsdaten oder Buchungen automatisch verändert. Die bestehende redaktionelle Manus-Aufgabe bleibt unverändert.

GitHub-Zeitpläne können sich verspäten oder ausfallen und bei längerer Repository-Inaktivität deaktiviert werden. Benachrichtigungen hängen von den GitHub-Einstellungen des Nutzers ab. Technische Erreichbarkeit ersetzt keine Inhaltsprüfung von Öffnungszeiten, Bewertungen oder Menügültigkeit. Details und Offline-Grenzen stehen in [Monitoring](docs/monitoring.md).

Die Abnahme auf echten Geräten und mit tatsächlichem Screenreader sowie die muttersprachliche Endredaktion, insbesondere Kroatisch und Italienisch, bleiben offen. Automatisierte Chromium-Viewport-, Fokus- und Regressionstests sind davon getrennt.
