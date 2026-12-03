# Event-UX: Prüfung der drei Verbesserungsbereiche

## Umsetzung

1. Responsive Bedienung: schmale Tablet-Ansichten zeigen reine Ansichtsicons;
   Schnellfilter können auf kleinen Displays umbrechen. Filterpanels verwenden
   eine dynamische maximale Viewporthöhe. Klicks außerhalb schließen Panels,
   die bestehenden Dropdown-/Kalender-Portale bleiben davon ausgenommen.
2. Datenqualität: eindeutig gleiche Titel, Tage, normalisierte Uhrzeiten und
   Orte werden zusammengefasst. Verschiedene Tage, Spielzeiten und Orte bleiben
   getrennt. Bei unbekanntem Ort ist dieselbe Original-URL erforderlich.
   Favoriten-IDs und Quellennachweise bleiben erhalten. Karten zeigen Abrufstände
   und explizit gelieferte Statusmeldungen; aus Titeln wird kein Status abgeleitet.
   Unbekannt bedeutet keine bestätigte Durchführung. Bedingt kostenloser Eintritt
   wird nicht pauschal als kostenlos bezeichnet.
3. Filterführung: aktive Filter stehen bei der Trefferzahl. Alle Ansichten
   verwenden dieselben gefilterten Daten und dieselbe Nulltrefferhilfe.
   Vorschläge zeigen tatsächlich berechnete Trefferzahlen und ändern nur die
   benannte Filtergruppe; weitere Filter bleiben erhalten.

## Prüfung und Grenzen

- `node scripts/test-events-ux.cjs`: tatsächlich ausgelieferte Normalisierung,
  Filterlogik, Favoriten-Aliasse und Seitenrendering mit Hook-/JSX-Testdoubles.
- `node scripts/test-booking-ux.cjs`: bestehende Buchungs- und Layoutverträge.
- `python3 scripts/test-release-r87.py`: Modulgraph, Syntax und Release-Verträge.
- `figma make verify-deploy`: statische Deployment-Konfiguration.
- Breiten 320, 390, 640, 700, 768, 1024 und 1280 px werden als rechnerische
  CSS-Verträge geprüft, nicht als gerenderter Browsertest.
- Die verfügbare Browser-Vorschau zeigte bei 928 px nur das Zugangscodeformular.
  Es wurde kein Zugangscode erraten und die Zugangshilfe nicht umgangen.
  Die Eventansicht konnte dort nicht visuell geprüft werden.
- Ein echter Handy-/Tablet-Test einschließlich Touch, Zoom, Bildschirmtastatur,
  Kalender und Karte steht weiterhin aus.

Die Änderungen verarbeiten bestehende Daten im Client. Es werden keine neuen
APIs, Zugangsdaten oder Backend-Speicher eingeführt.
