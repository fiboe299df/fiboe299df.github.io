# HSV Spieler-Guide

Interner, nicht gelisteter Guide fuer HSV-Profispieler.

Die Website liegt auf GitHub Pages unter https://hsv-guide.github.io/. Das bestehende Repository wurde mit bestätigter Nutzerfreigabe nach `hsv-guide/hsv-guide.github.io` übertragen; das persönliche Konto `fiboe299df` blieb unverändert. Der bisherige Player-Care-Zugang bleibt als Einstieg erhalten. Repository und ausgelieferte Dateien sind jedoch öffentlich abrufbar; der Zugangscode ist keine echte Zugriffssperre. Im Guide stehen ausschließlich öffentliche Orts- und Veranstaltungsdaten.

Der Hamburg-Atlas verwendet MapLibre, die OpenFreeMap-Basiskarte und 104 amtliche Hamburger Stadtteile. Favoriten und Spot-Vorschläge bleiben auf dem jeweiligen Gerät; Vorschläge sind lokal exportierbar und werden nicht automatisch an Player Care gesendet. Tourlinien verbinden kuratierte Stopps, sind aber keine berechneten Fußwege. Veranstaltungspositionen sind ausdrücklich ungefähr.

Der Eventkalender bietet heute, morgen, Wochenende und die nächsten sieben Tage. Er liest eine begrenzte Auswahl aus der offiziellen Quelle, nicht sämtliche Hamburger Veranstaltungen. Der echte Abrufstand, gespeicherte Altstände und fehlende Tage bei Teilabrufen sind sichtbar. Wunschreservierungen für Restaurants und Cafés führen zu offiziellen Anbieterformularen bzw. Betriebswebsites, ohne Verfügbarkeits- oder Buchungsbestätigung im Guide.

Die Menübücher zeigen am Desktop standardmäßig 3–4 und im Vollbild 4–6 belegte Artikel pro Seite, am Handy standardmäßig 2 und im Vollbild 3–4, am Tablet standardmäßig 2–3 und im Vollbild 3–5. Breite und Höhe bestimmen die konkrete Zahl; Vollbild kommt ohne inneres Scrollen aus. Restseiten werden nicht künstlich aufgefüllt. 25 Original-PDFs wurden mit 191 vollständigen, unbeschnittenen Seiten eingebunden. 31 Quellen haben bepreiste belegte Artikel, acht sind eingeschränkt verfügbar, eine veröffentlicht keine feste bepreiste Onlinekarte. Originalquellen und Einschränkungen bleiben maßgeblich. Einzelheiten stehen in [Menüquellen](docs/menu-sources.md) und [Kartenquellen und Lizenz](docs/map-sources.md).

## Permanente technische Prüfungen

Der Workflow [Guide health and official sources](https://github.com/hsv-guide/hsv-guide.github.io/actions/workflows/pages-health.yml) prüft täglich um 05:17 UTC die Website, Kartenruntime und die offizielle Eventquelle für sieben Tage. Montags um 06:43 UTC werden die im Quellenmanifest hinterlegten öffentlichen Website-, Menü-, Neueröffnungs- und Buchungsquellen geprüft. Beide Modi können über den Actions-Tab manuell gestartet werden. Es werden keine Ortsdaten oder Buchungen automatisch verändert. Die bestehende redaktionelle Manus-Aufgabe bleibt unverändert.

GitHub-Zeitpläne können sich verspäten oder ausfallen und bei längerer Repository-Inaktivität deaktiviert werden. Benachrichtigungen hängen von den GitHub-Einstellungen des Nutzers ab. Technische Erreichbarkeit ersetzt keine Inhaltsprüfung von Öffnungszeiten, Bewertungen oder Menügültigkeit. Details und Offline-Grenzen stehen in [Monitoring](docs/monitoring.md).

Die Abnahme auf echten Geräten und mit tatsächlichem Screenreader sowie die muttersprachliche Endredaktion, insbesondere Kroatisch und Italienisch, bleiben offen. Automatisierte Chromium-Viewport-, Fokus- und Regressionstests sind davon getrennt.

## Korrekturen vom 01.12.2026

Direkte offizielle Buchungswege ersetzen den lokalen Reservierungsassistenten. Eventkarten zeigen Preise oder deren Fehlen sowie offizielle Detail-/Ticket-Einstiege. Die drei ergänzten Google-Werte sind als Nutzerangaben mit Stichtag gekennzeichnet, Michelin bleibt separat. Die neue Glocke verwendet echte Guide-Eventdaten und nur bestätigte Neueröffnungen; sie verspricht keine Push-Erinnerungen bei geschlossener Website. Alle aktiven Module erhalten neue Release-Adressen; Service Worker v23 invalidiert alte Laufzeit-Caches. Der konkrete [Prüfbericht](docs/pruefbericht-2026-12-01.md) dokumentiert fehlende und reparierte Karten.

Nach erneuter ausdrücklicher Freigabe wurde am 01.12.2026 die kostenlose Organisation `hsv-guide` angelegt und das bestehende Repository samt Historie nach `hsv-guide/hsv-guide.github.io` übertragen und umbenannt. GitHub Pages bleibt auf `main` und `/`; HTTPS ist aktiv, keine CNAME-Datei und kein Vercel-Umzug. Die sechs Hauptseiten sowie r51 und SWv23 sind unter der neuen Adresse per HTTP bestätigt. Die alte Pages-Adresse wird von GitHub nicht automatisch weitergeleitet; lokale Browserdaten bleiben an ihre jeweilige Domain gebunden. Der neue Free-API-Masterauftrag bleibt davon getrennt reine Vorbereitung ohne produktive API-/Datenbankänderung.

## Freigegebener Event-Neuentwurf

Die Eventoberfläche verwendet lesbare, eigene Module für Übersicht, Datenmodell, Karte/Kalender und Detail/Kalenderexport innerhalb des vorhandenen React-Exports. Die Release-Zuordnung steht in `data/release.json`. Ortsdaten, Restaurant-/Café-Details, Zugang und bestehende Favoritenspeicherung bleiben unverändert. Die separat freigegebenen Themen-Dashboards ergänzen die drei Listenseiten. Die dekorativen Punktlinien betreffen nur gestaltete Menüpreiszeilen, nicht die Original-PDFs oder die geräteabhängigen Artikelzahlen.

Standardmäßig erscheinen sechs Veranstaltungen am Desktop beziehungsweise vier am Smartphone, weitere über „Alle anzeigen“. Suche, acht Kategorien und einzeln entfernbare Filter bleiben kompakt. Liste, echte 2D-Karte und Kalender mit Tag/Woche/Monat verwenden dieselbe Quellauswahl. Belegte Endzeiten entfernen abgelaufene Termine; bei unbekanntem Ende wird keine pauschale Veranstaltungsdauer angenommen. Kalenderdaten außerhalb des Abruffensters werden als nicht geladen gekennzeichnet. Kartenpositionen aus der bisherigen Venue-Liste und Geocodierung sind weiterhin ungefähr; der Entfernungsfilter setzt ausdrücklich verlässliche Koordinaten voraus.

Fehlende Preise, Adressen, belastbare Stadtteile sowie Innen-/Außen- und Familienangaben bleiben als unbekannt erkennbar. Bilder werden nur aus der tatsächlichen Eventgalerie übernommen; Symbolbilder werden nicht als Veranstaltungsfotos ausgegeben. Kalenderexporte erfinden weder eine 19-Uhr-Startzeit noch ein Zwei-Stunden-Ende. Optionale Erinnerungen sind Kalenderalarme, deren Ausführung und Import vom Kalenderprogramm abhängen, keine Hintergrund-Pushfunktion dieser Website.

Der Nutzer hat das vorhandene Supabase-Projekt `gtfkvsbtmtboakvuwfpa` für die HSV-Spieler-Guide-App ausdrücklich bestätigt, nachdem auf das darin vorhandene Smart-Home-Schema hingewiesen wurde. Nur getrennte HSV-Eventtabellen und ein eigener Eventlesedienst werden ergänzt; vorhandene Daten, Tabellenrechte, RLS-Regeln und Anmeldung bleiben unverändert. Es wird keine parallele Datenbank angelegt. Die ursprüngliche Hamburg-Eventquelle und lokale Favoriten bleiben erhalten. Der Browser verwendet nur einen Publishable-Key, keinen privilegierten Schlüssel. Der Dienst validiert den projektbezogenen API-Key und verwendet privilegierte Schreibrechte ausschließlich serverseitig für den fest vorgegebenen öffentlichen Eventfeed.

Der separate Dienst `hsv-event-feed` wurde am 01.12.2026 in Betrieb genommen. Der erste echte Abruf um 20:39 Uhr MEZ speicherte 209 Quelldatensätze aus der begrenzten Sieben-Tage-Auswahl; die Abdeckung aller sieben abgefragten Tage wurde bestätigt. Ein Folgeabruf las denselben Datenbankstand mit unverändertem Quellabrufzeitpunkt. Fehlender bzw. ungültiger API-Key und schreibende POST-Anfragen werden abgewiesen. Die beiden neuen Tabellen `hsv_events` und `hsv_event_feed` sind durch RLS und fehlende Client-Grants geschützt; die Refresh-/Publish-RPCs sind nur serverseitig ausführbar. Die Quelle wird bei Bedarf nach 20 Minuten neu abgerufen, nicht durch einen neuen Zeitplan oder Cronjob. Der Client behält nur den vorhandenen lokalen Offline-Cache; Supabase ist der zentrale Speicher.

Die drei Rubriken erhalten außerdem jeweils ein eigenes Unterthemen-Dashboard mit sechs kompakten, bebilderten Icon-Kacheln entsprechend der vom Nutzer gelieferten Blau-/Teal-/Navy-Referenz. Die Kacheln filtern die vorhandenen Datensätze; sie ersetzen keine Ortsdaten und erzeugen keine zusätzlichen Hauptbereiche.

Die Abnahme dieses neuen Event-Neuentwurfs erfolgt bisher durch Syntax-, Modell- und browserfreie Komponentenprüfungen, nicht durch eine visuelle Geräteprüfung.

Release `20261201-r49` wurde mit Commit `71ae968a0ca2c70c56b3213a97dc81e04cc2d153` auf GitHub Pages veröffentlicht. Sechs Live-Routen und Service Worker v21 sind bestätigt; 14 neue Event-, Dashboard- und Menüpreisdateien wurden zusätzlich bytegenau mit der Live-Auslieferung verglichen.

## Reservierung über offizielle Anbieter

Die Reservierungsseite verweist auf die belegten Buchungswege der Betriebe. Bei den drei bestätigten OpenTable-Einträgen führt die Prüfung freier Tische direkt zu OpenTable; der Guide besitzt kein eigenes Live-Tischinventar und erteilt keine Buchungsbestätigung. Andere Betriebsformulare und reine Website-/Telefonkontakte bleiben davon unterscheidbar. Es werden keine Wunschzeiten als verfügbare Tische dargestellt und keine Buchungen automatisch abgeschickt.

Eine allgemein frei zugängliche, kostenlose OpenTable-API ist nicht zugesichert. Laut [offizieller API-Dokumentation](https://docs.opentable.com/) sind Partnerfreigabe und eine Vereinbarung für Produktionsdaten erforderlich; Kosten und verfügbare APIs hängen vom jeweiligen Zugang ab. Ein solcher Zugang liegt nicht vor. Für eine Einbettung beschreibt [OpenTable den vom Restaurantkonto generierten Widget-Code](https://support.opentable.com/s/article/How-do-I-install-the-reservation-widget-to-take-reservations-on-my-website-and-Facebook). Dieser wurde bisher nicht bereitgestellt; deshalb wird kein improvisiertes OpenTable-Widget geladen. Die offiziellen externen OpenTable-Links bleiben nutzbar.

Der Nachtrag `20261201-r50` wurde mit Commit `9de3aa920bc710cfa04e3427183d4057e2dd0c9e` veröffentlicht. Sechs Live-Routen und Service Worker v22 sowie acht gezielte Reservierungs-/Dashboard-/Event-/Menüdateien sind bestätigt. Suche, Ortsart und Buchungsweg sind kombinierbar; drei OpenTable-Ziele, neun Betriebsformulare und 18 Website-/Kontaktwege wurden mit echten Ortsdaten geprüft. Bereits veröffentlichte r49-Dateien und das Supabase-Backend wurden für den Nachtrag nicht geändert.

## Gemeinsames Reservierungsformular

Der Folgeauftrag kombiniert die Buchungswege in einem kompakten Wunschformular: alle 30 vorhandenen Orte, Wunschdatum, anfangs leere Wunschzeit in Hamburger Ortszeit und 1–20 Personen. Es erhebt keine Namen, E-Mail-Adressen oder Telefonnummern und speichert die Auswahl nicht in einer Datenbank. „Buchungsweg vorbereiten“ validiert nur lokal; erst der bewusste externe Link oder das separat aktivierte Originalwidget verbindet mit einem Anbieter. Die bestehende Linkliste mit Suche, Ortsart-/Buchungswegfilter, Menü-, Bewertungs- und Kontaktinformationen bleibt erhalten. Änderungen an der Auswahl entfernen sofort das vorbereitete Ergebnis und ein geladenes Widget.

Für Cornelia Poletto, Matsumi und La Maison d’Avignon wurde am 01.12.2026 die tatsächliche Vorbelegung über `dateTime` und `covers` auf den öffentlichen OpenTable-Formularseiten mit Datum 02.12.2026, 18:30 und vier Personen geprüft. Diese Parameter übertragen Wünsche, keine Verfügbarkeitsgarantie. Andere offizielle Links übernehmen keine unbelegt angenommenen Parameter; die Wunschauswahl ist sichtbar und kopierbar.

Die [offizielle 100/200-Reservierungsseite](https://www.100200.kitchen/reservieren) veröffentlicht eine Zenchef-Multivenue-Konfiguration. Deren öffentliches SDK erzeugt das Gruppenformular `https://bookings.zenchef.com/multivenue/opid_KVWA2E8H`; der Guide lädt den daraus belegten iframe erst nach bewusster Aktivierung, nicht das SDK global. Es ist kein als einzelrestaurantspezifisch behauptetes Widget: Betrieb und Wunschdaten müssen dort nochmals ausgewählt werden. Die Restaurantwebsite selbst wird wegen ihres SAMEORIGIN-Framing-Headers nicht eingebettet. Originalquelle, externer Ersatzlink, Entladen und Blockadehilfe bleiben verfügbar. Das Laden eines Rahmens ist keine Buchungsbestätigung. Darstellung, Drittanbieter-Cookies und Zahlungsabschluss sind nicht als visuell bzw. praktisch abgenommen behauptet; eine gesonderte vertragliche Einbettungsfreigabe ist damit nicht zugesichert.

Release `20261201-r51` ist mit Produktcommit `05b1e216562647a3f4deb7257538f9d9e59c0d4c` auf GitHub Pages bestätigt: sechs Live-Routen, vier Kernassets und Service Worker v23. Neun zusätzliche Formular-/Dashboard-/Event-/Menüdateien stimmen bytegenau mit dem lokalen Release überein. 63 Adapterassertions und 22 UI-/State-Prüfungen bestanden; die unabhängige Integrationsprüfung fand keinen wesentlichen Fehler. Vorher veröffentlichte Assets, Originalmenüs und das bestehende Supabase-/Auth-Backend blieben unverändert. Eine tatsächliche Reservierung wurde nicht durchgeführt.

## Anmeldefeld: schwarze Code-Schrift

Der ausdrücklich beauftragte CSS-Nachtrag `20261201-r52` begrenzt die Änderung auf das vorhandene Guide-Zugangsfeld: schwarze verdeckte Zeichen, schwarzer Cursor, lesbarer Platzhalter und weißer Hintergrund auch im Dark Mode. Das Passwortfeld und der bestehende feste Player-Care-Codeprüfer bleiben unverändert; es handelt sich nicht um einen GitHub-Einmalcode. Alle 62 bisherigen Release-Assets bleiben bytegleich. Nur eine neue scoped CSS-Datei wird in die sieben vorhandenen HTML-Einstiege eingebunden; das Manifest ergänzt sie und Service Worker v24 verhindert alte Laufzeit-Caches. Die bestehende Healthprüfung berücksichtigt v24.

Acht browserfreie CSS-/Kaskaden-/Unverändertheitsprüfungen und acht lokale HTTP-Prüfungen bestanden. Die CSS-Prüfung umfasst Light/Dark, deaktivierten Zustand, Platzhalter/Autofill, Schriftgestaltung, Begrenzung auf das Codefeld und unveränderte bisherige Assets. Das ist keine visuelle Geräte- oder neue Backend-Anmeldeabnahme. Der getrennte Free-API-/Widgetauftrag bleibt ausschließlich lokale Vorbereitung und wurde durch diesen UI-Nachtrag nicht produktiv umgesetzt.

## Erneute Wunschzeit-/Darkmode-Korrektur · r65

Die erneute Korrektur beseitigt den gemischten Importgraph mit mehrfacher App-Initialisierung. Wunschzeit verwendet echte eigene HSV-Listboxen für Stunde und Minute; gelbe Fokusrahmen sind durch blaue ersetzt. Ein zentral gesteuerter Sonnen-/Mondschalter sitzt dauerhaft oben in der Info-/Iconleiste und synchronisiert den gesamten Guide einschließlich Events. Der Event-Such-/Filterbereich ist kompakter. Das Reservierungsformular zeigt alle vier Wunschfelder direkt, die 30 Ortskarten sind auf Kerninformationen verdichtet und Kontakt-/Detailangaben bleiben aufklappbar. Vier Chromium-Gerätebreiten einschließlich 320 Pixel bestanden die gezielte Regression; Details und Grenzen stehen in [UI-Korrektur r65](docs/ui-korrektur-r65.md). Die neue Version verwendet einheitliche r65-Assetadressen und Service Worker v37, ohne Altassets, Zugangswert, Datenbank, Anbieterziele oder Originalmenüs zu verändern.

## Release r66 · Reservierung und Menükarten · 01.12.2026
Der stabile r65-Importgraph wurde beibehalten und die betroffenen Module gezielt aktualisiert. Das Reservierungsformular arbeitet in drei Schritten, sichtbare strukturierte Menüpreise erhalten fehlende Euro-Zeichen und Getränkekarten zeigen responsive 4/8 beziehungsweise 3/6 Artikel je Ansicht. Die Prüfung lief mit Chromium auf Desktop, Tablet, Handy und 320-Pixel-Ansicht ohne horizontale Überläufe oder JavaScript-Fehler; der Service Worker ist v38. Externe Event-Preis-/Bewertungs-APIs und echte Tischverfügbarkeit wurden mangels Provider-/Partnerzugängen nicht vorgetäuscht.


## Free-API-Adapter · 01.12.2026

Die technische Vorbereitung für die kostenlose API-Architektur steht in [API-Integrationen](docs/api-integrations.md). Ticketmaster ist serverseitig vorbereitet und bleibt ohne `TICKETMASTER_API_KEY` deaktiviert. Google Places führt keine Anfragen aus; OpenTable bleibt ohne offizielle Partnerfreigabe und dokumentierte kostenlose Berechtigung deaktiviert. OpenStreetMap/Overpass ist als begrenzter, gecachter Hamburg-Adapter mit OSM-ID-Deduplizierung und sichtbarer `© OpenStreetMap contributors`-Attribution vorbereitet. Keine Secrets wurden in den statischen Build übernommen, und die vorhandenen redaktionellen Ortsdaten werden nicht überschrieben.

## Weihnachts-UI-Nachtrag · Release r67 · 02.12.2026
Der sichtbare HSV-Header trägt nun eine rote, plastisch modellierte Weihnachtsmütze mit weißer Krempe, Bommel, Glanzverlauf und Schatten links oben am HSV-Logo. Das automatisch angezeigte Erinnerungs-/Bell-Icon wurde ausschließlich aus der Infoleiste entfernt; Hinweise bleiben über das Einstellungsmenü erreichbar. In der Handyansicht ist das vorhandene Karten-Icon in der oberen Leiste sichtbar. Der stabile r65-Importgraph bleibt erhalten; der Service Worker verwendet v39.

## Einstellungs-UI-Nachtrag · Release r68 · 02.12.2026
Das aktuelle Länderflaggen-/Spracherkennungs-Icon befindet sich nicht mehr separat in der oberen Leiste, sondern im Einstellungs-Popover oberhalb des Sprach-Dropdowns. Die vorhandene Sprachauswahl mit ihren acht Optionen und die übrigen Einstellungen bleiben unverändert. Der Service Worker wurde auf v40 angehoben.

## Karten-Darkmode-Nachtrag · Release r69 · 02.12.2026
Die Kartenansicht unterstützt nun den Darkmode auch bei Kartenfläche, Ladezustand, Karten-Attribution und Kartensteuerungen. Das Kartenmenü und die Sidebar bleiben kontrastreich dunkel; der Lightmode sowie Kartenfunktion und Kartendaten bleiben unverändert. Der Service Worker wurde auf v41 angehoben.

## Kartenansicht-Nachtrag · Release r70 · 02.12.2026
Das kompakte Symbol unten rechts auf der Karte wurde entfernt. Der Darkmode färbt nun auch den tatsächlichen MapLibre-Kartenstil dunkel ein – einschließlich Hintergrund, Wasser-, Land- und Beschriftungsflächen – statt nur das Kartenmenü zu verändern. Der Lightmode bleibt erhalten; der Service Worker verwendet v42.


## Restaurant-/Café-Euro-Darkmode-Nachtrag · Release r71 · 02.12.2026
Die Euro-Zeichen in den Restaurant- und Café-Übersichtskacheln erhalten im Darkmode eine dunkle, kontrastreiche Preisfläche mit heller Schrift, sichtbarem Ton-Rahmen und Schatten. Lightmode, Preiswerte, Kachelbedienung, Daten und der bestehende r65-Importgraph bleiben unverändert. Restaurants und Cafés wurden in Dark- und Lightmode bei 390 Pixeln geprüft; die responsive Regression auf 1440, 820, 390 und 320 Pixeln lief ohne Fehler oder horizontale Überläufe. Der Service Worker verwendet v43.


## Restaurant-/Café-Filter-Nachtrag · Release r72 · 02.12.2026
Restaurants und Cafés verfügen nun zusätzlich über getrennte Filter für Preisstufe, Mindest-Sternebewertung und Stadtteil. Die Filter sind mit Küche beziehungsweise Schwerpunkt, Suche, Favoriten und Themen kombinierbar; Optionen für Stadtteile und vorhandene Preis-/Bewertungsdaten werden aus den kuratierten Ortsdaten gebildet. Die Seiten wurden bei 390 Pixeln interaktiv ohne JavaScript-Fehler geprüft. Der Service Worker verwendet v44.


## Filtergruppen-UI-Nachtrag · Release r73 · 02.12.2026
Die Restaurant- und Café-Filter stehen nun in einer gemeinsamen, kompakt hervorgehobenen Gesamtgruppe. Preis, Sternebewertung und Stadtteil unterstützen Mehrfachauswahl; Werte innerhalb einer Gruppe werden als Oder-Auswahl, verschiedene Filtergruppen als Und-Auswahl verarbeitet. Die Dropdown-Abstände und aktiven Zustände wurden optimiert, und beim Öffnen eines Filters schließt sich das zuvor geöffnete Menü. Desktop-, Handy- und 320-Pixel-Prüfungen liefen ohne Überlauf oder JavaScript-Fehler. Der Service Worker verwendet v45.


## Mobile-Dropdown-Nachtrag · Release r74 · 02.12.2026
Das geöffnete Filter-Dropdown bleibt auf kleinen Bildschirmen nun als viewport-sicheres Filterfenster innerhalb der sichtbaren Breite und erzeugt keinen horizontalen Überlauf mehr. Die Auswahloptionen stehen kompakt zweispaltig, Mehrfachauswahl und Fertig-Schalter bleiben erhalten; Desktop und Tablet verwenden weiterhin das kompakte Popover. Die Prüfungen für Restaurants und Cafés bei 390/320 Pixeln sowie die Gesamtregression verliefen ohne JavaScript-Fehler. Der Service Worker verwendet v46.

## Menüdialog-Übersicht · Release r75 · 02.12.2026
Beim Öffnen einer Menükarte zeigt der Guide nun eine kompakte Iconzeile mit bis zu sechs tatsächlich belegten Informationen: Standort, Bewertung, Öffnungszeiten, Vorschauseiten, strukturierte Gerichte und offizielle Quelle. Unter langen mobilen Originalvorschauen beziehungsweise bei weiteren strukturierten Menüseiten erscheint nur dann der dezente Hinweis „Nach unten wischen für weitere Gerichte“. Die bestehende Menü-, Quellen-, Seitenwechsel-, Originalkarten- und Tastaturbedienung bleibt erhalten; der Service Worker verwendet v47.

## Startseite, Kartenmarker und Reservierungsfortschritt · Release r76 · 02.12.2026
Die Startseite ist klarer gegliedert und auf kleinen Bildschirmen kompakter. Kartenmarker unterscheiden Restaurants (HSV-Blau), Cafés (Amber) und Events (Bordeaux) eindeutig; die vorhandene Legende und Darkmode-Kontraste bleiben erhalten. Der Reservierungswizard zeigt seinen vorhandenen Ablauf nun als klaren professionellen Fortschritt in drei Schritten, ohne Buchungs- oder Verfügbarkeitslogik zu verändern. Der Service Worker verwendet v48.

## Reservierungssteuerung · Release r77 · 02.12.2026
Die Personenzahl wird jetzt mit klaren Minus-/Plus-Schaltflächen eingestellt. Die Wunschzeit ist ein gemeinsames Dropdown mit festen 15-Minuten-Schritten, beispielsweise 17:00, 17:15, 17:30, 17:45 und 18:00. Der Drei-Schritte-Ablauf, die externe Weiterleitung und der Hinweis auf Wunschzeiten statt Live-Verfügbarkeit bleiben unverändert; der Service Worker verwendet v49.

### Release 20261202-r78
Das sichtbare Reservierungsformular verwendet nun ein gemeinsames Zeit-Dropdown mit festen 15-Minuten-Schritten (08:00–22:30) sowie eine kompakte Personensteuerung per Minus-/Plus-Schaltflächen mit 1–8 Personen. Der Drei-Schritte-Ablauf und die bestehenden offiziellen Buchungswege bleiben erhalten.

### Release 20261202-r79
Der aktive JavaScript-Importgraph verwendet keinen separaten r65-Einstiegskern mehr. Die r79-Seitenmodule teilen die benannten Exporte über eine kleine Kompatibilitätsdatei mit dem aktiven Einstieg; dadurch wird die App nur einmal initialisiert. Zusätzlich wurde ein Syntaxfehler im vorhandenen Detailmodul behoben, der das Laden der Detailansicht verhinderte. Der r78-Seitenstand bleibt im Übrigen unverändert. Der Service Worker verwendet v51.
