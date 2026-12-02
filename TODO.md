# Website-Korrekturen · 01.12.2026

- [x] Menü-Karten aller 30 vorhandenen Orte technisch auf fehlende Quellen, nicht erreichbare Originale und abgeschnittene mobile Inhalte prüfen; belegte Probleme korrigieren und Einschränkungen sichtbar machen.
- [x] Für 100/200 die aktuelle offizielle Weinkarte und Getränkeseite ergänzen; kein festes Speisemenü erfinden. Für NEWPORT Waitzstraße und Café Johanna Venusberg fehlende offizielle Karten klar benennen und Kontaktwege anbieten.
- [x] Offizielle Buchungslinks direkt zugänglich machen statt Nutzer unnötig durch einen lokalen Reservierungsassistenten zu führen; keine Buchung oder Live-Verfügbarkeit vortäuschen.
- [x] Preisangaben und die drei vom Nutzer gelieferten Gästebewertungen mit eindeutigem Quellen-/Stichtagshinweis ergänzen; Michelin-Auszeichnungen gesondert behandeln.
- [x] Eventkalender mit sichtbaren offiziellen Ticket-/Detail-Einstiegen und eindeutigen Preisangaben verbessern; keine unbelegten Event-Sterne oder Ticket-Verfügbarkeiten erfinden.
- [x] Glocken-Icon für neue Events, Restaurants und Cafés mit ungelesenem Zähler und lokalem Lesestatus ergänzen. Grenze sichtbar machen: keine Push-Erinnerung bei geschlossener Website.
- [x] Desktop: Standardansicht 3–4 Gerichte pro Seite, Vollbild 4–6. Handy: Standardansicht 2 Gerichte pro Seite, Vollbild 3–4. Tablet: Standardansicht 2–3 Gerichte pro Seite, Vollbild 3–5. Auswahl abhängig vom verfügbaren Platz; keine abgeschnittenen Gerichte und kein inneres Scrollen im Vollbild. Artikelposition zwischen den Ansichten erhalten.
- [x] Alle gestalteten Menükarten: Gericht und zugehörigen Preis durch eine Punktlinie verbinden. Lange Titel und mehrteilige Preise dürfen nicht überlappen; unbelegte/fehlende Preise nicht ergänzen. Desktop, Tablet und Handy sowie Standard- und Vollbildansicht berücksichtigen. Offizielle PDF-Originale unverändert lassen.
- [x] Wunschadresse hsv-guide.github.io über eine neue Organisation hsv-guide einrichten; Konto fiboe299df behalten. Bestehende Adresse nicht durch eine unzulässige CNAME-Datei oder eine kontoweite Umbenennung beschädigen.
- [x] Relevante Syntax-, HTTP- und Layoutprüfungen für Release 20261201-r48 ausführen, Änderungen in das bestehende Repository übernehmen und GitHub-Pages-Veröffentlichung prüfen.

Die anfängliche Pause der Organisationseinrichtung wurde durch den erneuten Domainauftrag und die ausdrückliche Transfer-/Veröffentlichungsbestätigung am 01.12.2026 um 21:20 aufgehoben. Kostenlose Organisation hsv-guide angelegt, vorhandenes Repository samt Historie nach hsv-guide/hsv-guide.github.io übertragen und umbenannt, Konto fiboe299df unverändert. Pages main:/, HTTPS, sechs Hauptseiten/r51/SWv23 unter https://hsv-guide.github.io/ bestätigt. Nutzer vorab auf fehlende automatische Pages-Weiterleitung und domaingebundene lokale Browserdaten hingewiesen; lokale Git-Sicherung erstellt. Keine CNAME-Datei, keine DB-/API-Änderung. Der Free-API-Masterauftrag ist weiterhin nur Vorbereitung. Der Event-Umbau wurde zuvor am 01.12.2026 um 20:16 ausdrücklich zur Umsetzung freigegeben.

Website-Release 20261201-r48 wurde mit Commit df925250 veröffentlicht. GitHub Pages, sechs Live-Routen, vier zentrale Release-Assets und Service Worker v20 sind bestätigt. Sieben Geräteformate wurden gezielt geprüft. Die Menü-Punktlinien wurden anschließend separat beauftragt; danach wurden Event-Umsetzung und die drei Themen-Dashboards freigegeben.

## Freigabe Event-Umsetzung · 01.12.2026 20:16

Der Nutzer hat mit „events projekt umsetzten“ die Umsetzung der zuvor gelieferten Analyse ausdrücklich freigegeben. Der oben dokumentierte Freigabevorbehalt ist damit aufgehoben. Domain und Hosting bleiben bis zur gesonderten Entscheidung unverändert; Restaurants/Cafés bleiben bis auf die separat beauftragte Menü-Punktlinie unverändert.

- [x] Kompakte HSV-Premium-Eventübersicht: Überschrift/Tagesinformation, Suche, horizontale Schnellfilter Heute/Morgen/Wochenende/Alle, acht Kategoriechips (Musik & Konzerte, Kultur & Theater, Comedy & Shows, Märkte & Festivals, Food-Events, Sport, Familie, Sonstige Events), standardmäßig Liste und zunächst sechs Veranstaltungen am Desktop bzw. vier am Smartphone; weitere über „Alle anzeigen“. Keine großen Banner oder Beschreibungstexte in der Übersicht.
- [x] Einheitliche kleine Eventkarten mit belegtem Vorschaubild, Titel, Datum/Uhrzeit, Veranstaltungsort und belegtem Stadtteil, Kategorie, bekanntem Preis und Favorit. Öffnen der vollständigen Eventdetails per Kartenklick. Status Heute/Demnächst/Kostenlos nur nach Datenlage, Ausverkauft nur verlässlich bestätigt. Keine erfundenen Eventbewertungen oder Ticketverfügbarkeiten.
- [x] Zentrale Suche und kompakter Filterbereich für Datum, Kategorie, belegten Stadtteil, Preis/kostenlos, Entfernung bei verlässlichen Koordinaten, Familienfreundlichkeit sowie Innen/Außen. Unbekannte Angaben kenntlich machen. Aktive Filter sichtbar und einzeln zurücksetzbar. Fehlende Voraussetzungen für Filter offen erklären, statt Daten zu erfinden.
- [x] Kleine Umschaltung Liste/Karte/Kalender. Interaktive 2D-Hamburg-Karte mit Eventmarkern, Stadtteilauswahl und Vorschau; ungefähre oder fehlende Verortung kennzeichnen. Kalender mit Tag/Woche/Monat und direktem Detailzugriff. Außerhalb des belegten Abruffensters nicht fälschlich „keine Events“ behaupten.
- [x] Kompakte Eventdetails auf Basis vorhandener Daten: Titel, belegte kleine Bildergalerie, Datum/Uhrzeit, Veranstaltungsort, vollständige Adresse falls vorhanden (sonst unbekannt), Kategorie, Preis/Ticketinformationen, Beschreibung, Originalquelle, tatsächlicher Abrufstand, Favorit, Kalenderexport und belegte Veranstalter-/Ticketlinks. Keine doppelten oder unnötigen Faktenboxen, keine geratenen Adressen/Zeiten/Preise.
- [x] Meine Events als kompakter Filter mit vorhandenen lokalen Favoriten/gespeicherten Veranstaltungen, Kalenderexport, optionaler Kalendererinnerung und belegten Ticketlinks. Kalenderexport ohne erfundene 19-Uhr-Startzeit oder pauschales Zwei-Stunden-Ende; Zeitzone Europe/Berlin bzw. korrekte UTC-Werte. Erinnerung nur als Kalenderalarm, keine falsche Push-Zusage für geschlossene Website.
- [x] Datenqualität: vorhandene Hamburg-Eventquelle weiterverwenden, Dubletten entfernen, nachweislich beendete Veranstaltungen automatisch aus der aktuellen Übersicht entfernen, Abrufzeitpunkt und Originalquelle zeigen, Unbekanntes ausdrücklich benennen. Unbestätigte Kategorie-/Outdoor-/Familienzuordnungen nicht als verifizierte Fakten verkaufen.
- [x] Responsive für Desktop/Laptop/Tablet/Smartphone; Smartphone einspaltig, kompakte Karten, horizontale Filter, keine abgeschnittenen Inhalte. HSV-Blau/Navy/Weiß/Grau, dezente Glass-Effekte, klare Kontraste; automatisch System-Theme und manuelle Light-/Dark-Wahl. Theme-Änderungen auf Eventbereich begrenzen.
- [x] Bestehende Architektur, Authentifizierung und Berechtigungen unverändert erhalten. Keine unnötigen Abhängigkeiten oder parallele Datenbank. Supabase nur nach eindeutiger Zuordnung des vorhandenen Projekts anbinden; kein fremdes Projekt aufgrund eines ähnlichen Namens verwenden. Originalquellcode ist nicht vorhanden, daher lesbare Event-Module in den bestehenden statischen Export integrieren und cachefest veröffentlichen.

## Zusätzlicher Dashboard-Auftrag · 01.12.2026 20:34

Die neueste Vorgabe erlaubt ausdrücklich zusätzliche UI-Änderungen in Restaurants und Cafés. Jede der drei Rubriken Restaurants, Cafés und Events erhält oben ein eigenes Dashboard mit 4–6 Unterthemen-Kacheln im Stil der gelieferten Bildreferenz: farbige Blau-/Teal-/Navy-Verläufe, kleines vorhandenes thematisches Foto, passendes großes weißes Icon in dezenter Glasfläche und gut lesbarer Themenname. Es werden sechs Kacheln je Rubrik vorgesehen, keine zusätzlichen Hauptbereiche und keine erfundenen Daten.

- [x] Restaurants/Cafés/Events: je sechs eigene Themenkacheln oben, mit passenden Icons und vorhandenen Fotos; Auswahl führt direkt zur jeweiligen gefilterten Liste, aktives Thema erkennbar und rücksetzbar. Themen und Mengen aus den tatsächlichen vorhandenen Datensätzen ableiten. Bestehende Suche, Sortierung, Favoriten, Detailansichten und Menüs erhalten.
- [x] Dashboard-Darstellung für Desktop/Tablet/Handy ohne abgeschnittene Texte, klickbare Schaltflächen mit Tastaturfokus und sinnvollen Beschriftungen; auf kleinen Displays kompakte zweispaltige Kacheln, damit die Auswahl nicht unnötig Platz verbraucht. Eventkarten selbst bleiben einspaltig auf dem Smartphone. Hauptnavigation, Domain und Hosting nicht verändern.

Supabase-Inbetriebnahme bestätigt: isolierte HSV-Tabellen mit RLS und ausschließlich serverseitigen Schreib-/RPC-Rechten, eigener Eventlesedienst, erster echter Snapshot mit 209 Quelldatensätzen und sieben geladenen Tagen. Kein neuer Zeitplan und keine Änderungen am Smart-Home-Schema. Alle 60 aktiven Release-Assets sind syntaktisch geprüft; sechs lokale Routen und 60 Assets antworten HTTP 200. Release r49 ist mit Commit 71ae968a auf GitHub Pages bestätigt: sechs Live-Routen, Service Worker v21 sowie 14 zusätzliche Event-/Dashboard-/Menüdateien byteidentisch geprüft. Eine visuelle Geräteabnahme des neuen Event-/Dashboard-Designs ist damit nicht behauptet.

## Reservierungs-Nachtrag · 01.12.2026 20:43

Der Nutzer bevorzugt echte Live-Tische/Live-Buchung über offizielle Buchungslinks oder Widgets und regt zusätzlich eine kostenlose OpenTable-API an. Die offizielle API-Dokumentation verlangt Registrierung und Freigabe als Integrationspartner sowie eine Vereinbarung für Produktionsdaten; Kosten sind vom Zugang/Tier abhängig und nicht als allgemein kostenlos zugesichert. Kein API-Zugang und kein vom Betrieb bereitgestellter Widget-Code liegen vor. Daher werden die vorhandenen offiziellen Buchungswege gezielt verbessert, ohne eine Verfügbarkeits-API oder Widget-Berechtigung vorzutäuschen.

- [x] Verifizierte OpenTable-Ziele mit klarer Aktion zum Prüfen freier Tische beim Anbieter anbieten und nach Buchungsweg filterbar machen. Betriebsformulare sowie Website-/Telefonkontakt getrennt benennen. Keine erfundenen freien Tische, keine als verfügbar dargestellten Wunschzeiten und keine Buchungsbestätigung im Guide.
- [x] Den veralteten OpenTable-Link von La Maison d’Avignon durch die belegte Restaurantseite ersetzen. Bereits veröffentlichte Assets unverändert erhalten und den Nachtrag separat cachefest veröffentlichen.
- [ ] Eine direkte OpenTable-API bzw. eingebettetes Widget nur mit tatsächlich vorliegender Partnerfreigabe beziehungsweise vom Betrieb bereitgestelltem Einbettungscode ergänzen. Bis dahin bleiben offizielle externe Links die funktionierende Lösung.

Release r50 ist mit Commit 9de3aa920bc710cfa04e3427183d4057e2dd0c9e auf GitHub Pages bestätigt: sechs Live-Routen, Service Worker v22 sowie acht gezielte Reservierungs-/Dashboard-/Event-/Menüdateien byteidentisch geprüft. Der Buchungswegfilter wurde mit echten 30 Ortsdaten und 84 kombinierten Filterfällen geprüft. Drei OpenTable-Ziele, neun Betriebsformulare und 18 Website-/Kontaktwege bleiben korrekt getrennt. API/Widgets sind mangels Zugang bzw. freigegebenem Betriebscode ausdrücklich nicht aktiviert; keine Reservierung wurde durchgeführt.

## Gemeinsames Reservierungsformular · Freigabe 01.12.2026 21:01

Der Nutzer beauftragt eine Kombination aus OpenTable, Widgets und offiziellen Links in einem Formular. Die bisherige reine Linkliste wird um einen kompakten gemeinsamen Einstieg ergänzt; die vorhandenen Anbieter-/Kontaktwege bleiben zugänglich.

- [x] Ein gemeinsames Formular mit Restaurant/Café, Datum, ausdrücklich als Wunschzeit beschrifteter Uhrzeit und Personenzahl. Alle 30 vorhandenen Orte nutzbar, Links mit place/cafe/restaurant wählen den Ort vor. Ungültige oder vergangene Daten, fehlende Zeit und ungültige Personenzahl sichtbar abfangen. Keine als verfügbar dargestellten Wunschzeiten, keine erfundene Buchungsbestätigung und keine automatisch abgeschickte Reservierung.
- [x] Buchungswege automatisch passend zum Ort sowie explizit OpenTable, Widget und offizieller Link anbieten. Nicht verfügbare Wege mit echtem Grund kenntlich machen; keine geratenen Widget-IDs, Anbieter-URLs oder API-Zugänge. Datum/Zeit/Personen nur bei belegter Unterstützung übertragen, andernfalls klar auf nötige externe Eingabe hinweisen und die Auswahl zum Kopieren bereitstellen.
- [x] Ein Originalwidget nur mit tatsächlich veröffentlichter, technisch geeigneter oder vom Betrieb bereitgestellter Konfiguration einbetten. Externe Inhalte erst nach bewusster Aktivierung laden, Quelle und Ersatzlink sichtbar lassen, Fehler-/Blockadefälle nicht als Buchungserfolg darstellen. Nicht vorhandene Widgetkonfigurationen ehrlich benennen. Keine fremden Skripte unkontrolliert in den Guide übernehmen.
- [x] Bestehende Suche, Ortsart-/Buchungswegfilter, Karten-/Preisinformationen, Bewertungsprovenienz, Themen-Dashboards, Events und Menüfunktionen erhalten. Kompakt und tastaturbedienbar, mobile einspaltig ohne abgeschnittene Formularfelder oder Widgets. Keine neue Datenbank, keine Änderungen an Supabase/Auth/Domain/Hosting; separate cachefeste Veröffentlichung.

Formular r51 veröffentlicht mit Produktcommit 05b1e216562647a3f4deb7257538f9d9e59c0d4c: GitHub-Pages-Build, sechs Live-Routen, vier Kernassets und Service Worker v23 bestätigt. Zusätzlich neun Formular-/Dashboard-/Event-/Menüdateien byteidentisch live geprüft. 63 Adapterassertions und 22 UI-/State-Prüfungen mit allen 30 Orten bestanden; ergänzende Event-/Feed-Verträge unverändert bestätigt. Alle 62 aktiven Assets syntaktisch geprüft, Imports vorhanden und 68 lokale HTTP-Prüfungen erfolgreich. Unabhängige rein lesende Integrationsprüfung ohne wesentlichen Befund. Keine Datenbank-/Buchungsaktionen oder visuelle Geräte-/Zahlungsabschlussabnahme. Der ältere offene API-/Widget-Punkt betrifft weiterhin fehlenden OpenTable-Zugang/-Betriebscode; das nun belegte Zenchef-Gruppenwidget ist davon getrennt.

## Anmeldefeld · Nutzerauftrag 01.12.2026 21:29

- [x] Den vorhandenen sechsstelligen Guide-Zugangscode auf Wunsch des Projektinhabers benennen, nicht mit einem GitHub-Einmalcode verwechseln. Nur die Darstellung des Code-Eingabefeldes ändern: schwarze Schrift und schwarze verdeckte Zeichen, auf hellem Hintergrund auch im Dark Mode. Platzhalter und Cursor lesbar, Fokus erhalten. Codeprüfung, Zugangswert und alle übrigen Funktionen unverändert; kein API-/Widgetumbau.

Die Veröffentlichung dieser begrenzten UI-Korrektur und die Anpassung der Monitoring-Adresse wurden am 01.12.2026 um 21:31 durch die ausdrückliche Freigabe der hierfür nötigen Manus-Connector-Installation für ausschließlich hsv-guide/hsv-guide.github.io bestätigt. Die separate Free-API-Integrationsmappe bleibt rein lokal.

CSS-Nachtrag r52/SWv24: acht browserfreie CSS-/Kaskadenprüfungen bestanden; Light/Dark, deaktiviertes Feld, Platzhalter/Autofill, unveränderte Passwortgestaltung und alle bisherigen 62 Release-Assets geprüft. Sieben lokale HTML-Routen und die neue CSS-Datei HTTP 200 und korrekt eingebunden. Veröffentlichung nach Commit/Push separat per Pages-/HTTP-/Bytevergleich bestätigen; keine visuelle Geräteabnahme behaupten.

## Menüpreis-Ausrichtung · neueste Vorgabe 01.12.2026 21:40

- [x] Bisherige dekorative Punktlinien entfernt. In allen gestalteten Menükarten steht das Gericht links und der zugehörige Preis rechts auf einer gemeinsamen Ausgangszeile. Normale Preisangaben und einzelne Beträge einschließlich Währung bleiben ungetrennt; lange Original-Variantenlisten dürfen vollständig umbrechen und werden nicht abgeschnitten oder in erfundene Grundpreise umgedeutet. Gerichtsnamen dürfen umbrechen. Original-PDFs, belegte Preise, Beschreibungen, Seitenzahlen und geräteabhängige Artikelzahlen blieben unverändert; Desktop/Tablet/Handy und Vollbildregeln wurden nicht ersetzt. Browserfreie r53-Graph-, Syntax- und Datenunverändertheitsprüfungen bestanden.

Diese neuere Anweisung ersetzt die frühere Punktliniengestaltung; die früheren erledigten Punkte dokumentieren den damaligen Stand, nicht die neue Gestaltungsvorgabe. Die serverseitige Absicherung des gemeinsamen Zugangscodes wird separat vorbereitet; noch keine neue Zugangskontrolle oder Datenbankmigration veröffentlicht.

## Einheitliche Formulare · Nutzerauftrag 01.12.2026 21:45

- [x] Alle guide-eigenen Formulare und Dropdowns im vorhandenen Premium-HSV-Blau/Weiß-Design gestaltet statt sichtbarer System-Auswahlmenüs. Orts-, Personen-, Kategorien-, Stadtteil- und Routenwahl sowie Datum und Wunschzeit erhalten eigene bedienbare Auswahloberflächen. Beschriftungen, Tastaturbedienung, Touchflächen, Fehler, deaktivierte Zustände und bisherige Formularwerte bleiben erhalten; keine Buchung oder Verfügbarkeit wird simuliert. Automatisches Theme mit manueller Überschreibung und schwarzes Zugangscodefeld blieben erhalten. 22 fokussierte Offline-Formularprüfungen und r53-Syntax-/Importprüfungen bestanden. Drittanbieterformulare bleiben beim Anbieter.

## Themenkacheln · Nutzerauftrag 01.12.2026 21:49

- [x] Beim Anklicken einer Restaurant-, Café- oder Event-Themenkachel bleibt der zugehörige Filter erhalten und die Ansicht springt direkt zur ersten passenden Ergebniskarte. Keine andere Rubrik wird geöffnet und kein beliebiges Detail erzwungen. Bei keinem Treffer bleibt der leere Ergebniszustand erreichbar; Tastaturfokus, feste Kopfzeile und reduzierte Bewegung werden berücksichtigt. Browserfreie Syntax-/Selektorprüfung bestanden.

## Eventdarstellung · Nutzerauftrag 01.12.2026 21:54

- [x] Eventkarten minimalistischer und übersichtlicher dargestellt: weniger Schatten und Dichte, klarere Hierarchie für Kategorie, Datum, Titel und Ort, kompaktere Bild-/Kartenflächen, responsive mobile Abstände. Eventdaten, Filter, Quellen- und Statuslogik unverändert; die Änderung ist scoped auf das Eventstylesheet.

## Erneute UI-Korrektur · Nutzerauftrag 01.12.2026 22:43–22:44

- [x] Wunschzeit mit eigener HSV-Blau/Navy-Auswahl statt System-Zeitpicker und System-Dropdowns; Stunde und Minute unabhängig auswählbar, anfangs leer, gültiger Wunschwert bleibt bei Schrittwechsel erhalten.
- [x] Gelbe Fokusrahmen durch dezente blaue Tastatur-Fokusmarkierungen ersetzen, ohne die Tastaturbedienung zu entfernen.
- [x] Funktionierenden Darkmode-Schalter oben in der Info-/Iconleiste auf Desktop, Tablet und Handy anbieten; gesamten Guide-Zustand synchronisieren und Wahl bei Seitenwechsel/Neuladen erhalten.
- [x] Gezeigten Event-Such-/Filterbereich kompakter und minimalistischer gestalten; Schnellfilter, acht Kategorien, Meine Events, erweiterte Filter, Liste/Karte/Kalender, Abruf-/Quellstand und Aktualisieren erhalten.
- [x] Veraltete Importketten beseitigen, neue Version cachefest für die bestehende GitHub-Pages-Adresse vorbereiten und gemeldete Fehler in Desktop-/Tablet-/Handy-Viewports prüfen. Live-Veröffentlichung wird nach dem Push separat bestätigt. Keine Buchung, Datenbank- oder Anbieteränderung.

- [x] Zusätzliche Vorgabe 22:53: Linke Karten-Info-/Ergebnisspalte kompakter und minimalistischer gestalten, sodass mehr Orte gleichzeitig sichtbar sind. Überschrift, Suche, Kategorien, Einstellungen und Hinweise verdichten, kleinere Ortskarten und mehr nutzbare Listenhöhe; Ortsdaten, Bewertungen, Öffnungszeiten, Filter und Kartenfunktion erhalten. Die kompakte Liste wurde bei 1440, 820 und 390 Pixeln ohne Überlauf geprüft; zehn Karten bleiben jeweils im sichtbaren Ergebnisbereich.

- [x] Zusätzliche Vorgabe 22:55: Reservierungsformular noch einfacher und kompakter; die Übersicht aller 30 Orte ebenfalls minimalistischer. Vier Wunschfelder direkt sichtbar statt unnötiger Schrittwechsel, kurze Beschriftungen, automatische passende Buchungswegwahl mit optionaler Änderung. Ortskarten verdichten; ausführliche Hinweise und Kontaktwege weiterhin aufklappbar verfügbar, keine falsche Verfügbarkeit oder Buchungsbestätigung. Desktop, Tablet, Handy und 320-Pixel-Ansicht bestanden die Browserprüfung; alle 30 Karten, externe Wege und Disclosure-Details blieben bedienbar.

## Reservierungs- und Menü-Nachtrag · r66 · 01.12.2026 23:25
- [x] Reservierungsformular in drei sichtbare Schritte gegliedert: Ort; Datum, HSV-Wunschzeit und Personen; Buchungsweg prüfen/ändern. Keine Live-Verfügbarkeit und keine Buchungsbestätigung im Guide.
- [x] Sichtbare strukturierte Menüpreise ohne Währungsangabe erhalten ein Euro-Zeichen; Originalkarten, Rohdaten und Quellen bleiben unverändert.
- [x] Getränkekarten nutzen 4 reguläre bzw. 8 Vollbildartikel auf Desktop/Tablet sowie 3 reguläre bzw. 6 Vollbildartikel auf Handy.
- [x] Browser-Regression auf 1440, 820, 390 und 320 Pixeln bestanden; keine horizontalen Überläufe oder Browserfehler. Service Worker auf v38 angehoben.
- [ ] Event-Preis-/Bewertungs-APIs und echte Tischverfügbarkeit bleiben bis zu vorhandenen Provider-/Partnerzugängen offen. Der bestehende Supabase-Eventfeed liefert weiterhin Events, aktuell aber keine Ratingfelder; OpenTable-Live-APIs erfordern Partnerfreigabe.


## Free-API-Adapter · 01.12.2026

- [x] `ticketmaster-events` serverseitig vorbereitet: Hamburg-Abfrage, Sortierung, Preisbereiche, Quellenkennzeichnung, Timeout, HTTP-Fehler, Dublettenvermeidung und Cache; ohne Secret bleibt die Funktion deaktiviert.
- [x] `google-places-disabled` veröffentlicht als echte Sperre ohne externe Anfrage; Billing und `GOOGLE_PLACES_ENABLED` bleiben aus.
- [x] `opentable-adapter` vorbereitet und ohne Partnerfreigabe/Token deaktiviert; keine nicht dokumentierten Endpunkte, kein Scraping und keine erfundene Tischverfügbarkeit.
- [x] `osm-places` vorbereitet: Overpass mit einem kontrollierten Fallback-Spiegel, Timeout, Rate-Limit, Cache, max. 300 Ergebnisse, OSM-ID-Deduplizierung, nur belegte Felder und ODbL-/Attributionshinweis.
- [ ] Ticketmaster erst nach vorhandenem Key, geprüften Kontingenten/Nutzungsbedingungen und echtem Funktionstest produktiv aktivieren.
- [ ] Google Places erst nach ausdrücklicher Freigabe eines nachweislich kostenfreien Zugangs prüfen; bis dahin keine Anfrage.
- [ ] OpenTable erst nach offizieller Partnerfreigabe, dokumentierten Endpunkten und schriftlich bestätigter kostenloser Nutzung prüfen.

## Weihnachts-UI-Nachtrag · r67 · 02.12.2026
- [x] Rote plastisch wirkende Weihnachtsmütze mit weißer Krempe, Bommel, Glanzverlauf und Schatten links oben am sichtbaren HSV-Logo ergänzen; bestehendes Logo und übrige Gestaltung erhalten.
- [x] Ausschließlich das automatisch gemountete Erinnerungs-/Bell-Icon aus der Infoleiste entfernen; Hinweise bleiben über das Einstellungsmenü erreichbar.
- [x] Karten-Icon in der oberen Leiste auf Handyansichten sichtbar machen; Desktop-/Tablet-Anordnung und bestehende Kartenfunktion erhalten.
- [x] Sichtbarkeit, Position und responsive Regression auf 1440, 820, 390 und 320 Pixeln prüfen; Service Worker auf v39 anheben.

## Einstellungs-UI-Nachtrag · r68 · 02.12.2026
- [x] Das Länderflaggen-/Spracherkennungs-Icon aus der separaten oberen Leiste entfernen und in den Einstellungsbereich verschieben.
- [x] Das aktuelle Flaggen-Icon oberhalb des Sprach-Dropdowns anzeigen; alle Sprachoptionen und die übrigen Einstellungen erhalten.
- [x] Desktop-, Tablet- und Handyansichten ohne JavaScript-Fehler oder Layoutüberlauf geprüft; Service Worker auf v40 angehoben.

## Karten-Darkmode-Nachtrag · r69 · 02.12.2026
- [x] Kartenmenü, Kartenfläche, Ladezustand, Karten-Attribution und Kartensteuerungen an den vorhandenen Darkmode anpassen.
- [x] Lightmode, Kartenfunktion, Daten und bestehende Menübedienung unverändert erhalten.
- [x] Dark-/Lightmode sowie Desktop-Regressionslauf geprüft; Service Worker auf v41 angehoben.

## Kartenansicht-Nachtrag · r70 · 02.12.2026
- [x] Das kompakte Symbol unten rechts auf der Karte entfernen.
- [x] Im Darkmode den tatsächlichen MapLibre-Kartenstil mit dunklem Hintergrund, Wasser-, Land- und Beschriftungsfarben laden; Bedienflächen und Kartenmenü kontrastreich erhalten.
- [x] Lightmode, Kartenfunktion sowie Responsive-Regressionslauf auf 1440, 820, 390 und 320 Pixeln geprüft; Service Worker auf v42 angehoben.

## Restaurant-/Café-Euro-Darkmode-Nachtrag · r71 · 02.12.2026
- [x] Euro-Zeichen in den Restaurant- und Café-Übersichtskacheln im Darkmode mit dunkler Preisfläche, heller Schrift, sichtbarem Ton-Rahmen und Schatten kontrastreich darstellen.
- [x] Lightmode, vorhandene Preiswerte, Daten, Kachelbedienung und übrige Designs unverändert erhalten.
- [x] Dark-/Lightmode auf `/restaurants` und `/cafes` bei 390 Pixeln sowie die responsive Regression auf 1440, 820, 390 und 320 Pixeln ohne JavaScript-Fehler oder horizontale Überläufe geprüft; Service Worker auf v43 angehoben.

## Restaurant-/Café-Filter-Nachtrag · r72 · 02.12.2026
- [x] Restaurants und Cafés um getrennte Filter für Preisstufe, Mindest-Sternebewertung und Stadtteil erweitern; bestehende Küchen-/Schwerpunkt-, Suche-, Favoriten- und Themenfilter bleiben kombinierbar.
- [x] Preisoptionen, Sterne-Schwellenwerte und tatsächlich vorhandene Stadtteile aus den kuratierten Ortsdaten ableiten; fehlende Angaben nicht erfinden.
- [x] Beide Seiten bei 390 Pixeln interaktiv geprüft, einschließlich Filteroptionen, kombinierter Reduktion, Rücksetzlogik, JavaScript-Fehlern und Kachelbedienung; Service Worker auf v44 angehoben.

## Filtergruppen-UI-Nachtrag · r73 · 02.12.2026
- [x] Restaurant- und Café-Filter als eine kompakte, klar hervorgehobene Gesamtgruppe darstellen; Preis, Sterne, Stadtteil sowie Küche beziehungsweise Schwerpunkt bleiben sichtbar zusammengehörig.
- [x] Mehrfachauswahl für Preis, Sternebewertung und Stadtteil ermöglichen; Werte innerhalb einer Filtergruppe wirken als Oder-Auswahl, verschiedene Filtergruppen gemeinsam als Und-Auswahl.
- [x] Dropdown-Abstände, aktive Hervorhebung und responsive Breiten optimieren; beim Öffnen eines Filters schließen alle anderen Filtermenüs automatisch. Desktop, Handy und 320-Pixel-Ansicht ohne horizontale Überläufe geprüft; Service Worker auf v45 angehoben.

## Mobile-Dropdown-Nachtrag · r74 · 02.12.2026
- [x] Geöffnetes Preis-/Sterne-/Stadtteil-Dropdown auf kleinen Viewports als viewport-sicheres, fest positioniertes Filterfenster darstellen; es darf die Dokumentbreite nicht mehr vergrößern oder die Seite seitlich verschieben.
- [x] Zwei-spaltige Auswahloptionen, ausreichende Innenabstände, sichtbare Mehrfachauswahl und gut erreichbarer Fertig-Schalter erhalten. Desktop-/Tablet-Popover unverändert kompakt lassen.
- [x] Restaurants und Cafés bei 390 und 320 Pixeln sowie die Gesamtregression auf 1440, 820, 390 und 320 Pixeln geprüft; keine JavaScript-Fehler oder Überläufe; Service Worker auf v46 angehoben.

## Menüdialog-Übersicht · r75 · 02.12.2026
- [x] Beim Öffnen einer Menükarte 4–6 kompakte, belegte Fakten als Iconzeile anzeigen: Standort, Bewertung, Öffnungszeiten, Vorschauseiten, strukturierte Gerichte und offizielle Quelle nur bei vorhandenen Daten.
- [x] Bei tatsächlich vertikal scrollbarerer mobiler Originalvorschau oder weiteren strukturierten Menüseiten einen dezenten, zugänglichen Hinweis „Nach unten wischen für weitere Gerichte“ unter der Karte anzeigen; bei kurzen Karten keinen dauerhaften Hinweis zeigen.
- [x] Light-/Darkmode, Desktop, Tablet, Handy und 320-Pixel-Ansicht ohne abgeschnittene Fakten oder horizontale Überläufe prüfen; Menüwechsel, Originalkartenlink, Zurück/Schließen und Tastaturbedienung erhalten.
- [x] Release auf 20261202-r75 und Service Worker v47 angehoben.

## Startseite, Kartenmarker und Reservierungsfortschritt · r76 · 02.12.2026
- [x] Startseite mit klarerer Hierarchie, kompakteren Einstiegen und responsiver zweispaltiger Desktop-/einspaltiger Handystruktur übersichtlicher gestalten.
- [x] Kartenmarker farblich eindeutig nach Restaurant, Café und Event unterscheiden; Legende, Darkmode-Kontrast und vorhandene Markerlogik erhalten.
- [x] Den vorhandenen Reservierungswizard professioneller als sichtbaren Fortschritt in drei Schritten darstellen; Validierung, externe Buchungswege und keine Verfügbarkeitszusage unverändert erhalten.

## Reservierungssteuerung · r77 · 02.12.2026
- [x] Personenzahl mit sichtbaren Minus-/Plus-Schaltflächen von 1 bis 8 steuern; vorhandene Validierung und Übergänge erhalten.
- [x] Wunschzeit als einheitliches Dropdown mit festen 15-Minuten-Werten von 08:00 bis 22:30 darstellen; keine freien oder ungerasterten Zeiten zulassen.
- [x] Responsive, tastaturbedienbare und Darkmode-kontrastreiche Darstellung ohne horizontale Überläufe prüfen; Service Worker auf v49 angehoben.

## Release r78 – Reservierungsformular sichtbar vereinheitlicht
- [x] Sichtbare Reservierungsroute auf gemeinsames Zeit-Dropdown mit festen 15-Minuten-Schritten von 08:00 bis 22:30 umgestellt.
- [x] Personenanzahl als Plus-/Minus-Stepper mit Grenzen 1–8 umgesetzt.
- [x] Bestehenden Drei-Schritte-Ablauf, Validierung und externe Buchungswege erhalten.
- [ ] Nach Browserprüfung nach `origin/main` pushen.
