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

Direkte offizielle Buchungswege ersetzen den lokalen Reservierungsassistenten. Eventkarten zeigen Preise oder deren Fehlen sowie offizielle Detail-/Ticket-Einstiege. Die drei ergänzten Google-Werte sind als Nutzerangaben mit Stichtag gekennzeichnet, Michelin bleibt separat. Die neue Glocke verwendet echte Guide-Eventdaten und nur bestätigte Neueröffnungen; sie verspricht keine Push-Erinnerungen bei geschlossener Website. Alle aktiven Module erhalten neue Release-Adressen; Service Worker v22 invalidiert alte Laufzeit-Caches. Der konkrete [Prüfbericht](docs/pruefbericht-2026-12-01.md) dokumentiert fehlende und reparierte Karten.

Die gewünschte neue GitHub-Organisation `hsv-guide` wurde nicht erstellt. Organisationseinrichtung und Domainumzug sind auf Nutzerwunsch gestoppt; das Konto `fiboe299df` bleibt bestehen. Vercel wurde als mögliche Hostingalternative erklärt, aber ein Umzug wurde noch nicht beauftragt.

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

Eine allgemein frei zugängliche, kostenlose OpenTable-API ist nicht zugesichert. Laut [offizieller API-Dokumentation](https://docs.opentable.com/) sind Partnerfreigabe und eine Vereinbarung für Produktionsdaten erforderlich; Kosten und verfügbare APIs hängen vom jeweiligen Zugang ab. Ein solcher Zugang liegt nicht vor. Für eine Einbettung beschreibt [OpenTable den vom Restaurantkonto generierten Widget-Code](https://support.opentable.com/s/article/How-do-I-install-the-reservation-widget-to-take-reservations-on-my-website-and-Facebook). Auch dieser wurde bisher nicht bereitgestellt; deshalb wird kein improvisiertes Widget geladen. Die offiziellen externen Links sind die unmittelbar nutzbare Lösung.

Der Nachtrag `20261201-r50` wurde mit Commit `9de3aa920bc710cfa04e3427183d4057e2dd0c9e` veröffentlicht. Sechs Live-Routen und Service Worker v22 sowie acht gezielte Reservierungs-/Dashboard-/Event-/Menüdateien sind bestätigt. Suche, Ortsart und Buchungsweg sind kombinierbar; drei OpenTable-Ziele, neun Betriebsformulare und 18 Website-/Kontaktwege wurden mit echten Ortsdaten geprüft. Bereits veröffentlichte r49-Dateien und das Supabase-Backend wurden für den Nachtrag nicht geändert.
