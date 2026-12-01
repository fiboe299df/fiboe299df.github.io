# Runde 42 – Kartenengine und amtliche Stadtteilgrenzen

Die statische Karte verwendet **MapLibre GL JS 5.24.1** mit dem OpenFreeMap-Style **Positron** (`https://tiles.openfreemap.org/styles/positron`). OpenFreeMap dokumentiert eine kostenlose öffentliche Instanz ohne Registrierung, API-Key, Cookies oder Limits für Kartenaufrufe; auch kommerzielle Nutzung ist erlaubt. Eine Verfügbarkeitsgarantie besteht nicht. Die Quellenattribution OpenFreeMap, OpenMapTiles und OpenStreetMap bleibt im Karten-Control erreichbar und wird nicht von eigenen Bedienelementen überdeckt. Gewässer werden auf `#b9cbe8`, Land auf Weiß/Hellgrau angepasst; die vorhandenen Positron-Labels bleiben zurückhaltend. [1] [2]

Die aktuellen Quick-Start-Beispiele beschreiben bereits MapLibre v6 mit `maplibre-gl-worker.mjs?worker&url`. Die im Projekt installierte v5.24.1 enthält diesen Dateinamen nicht. Deshalb importiert die Engine ihren tatsächlich enthaltenen, bereits eigenständigen **`maplibre-gl/dist/maplibre-gl-csp-worker.js?url`** und setzt ihn über `setWorkerUrl(workerUrl)`. Vite gibt diesen als lokal gehostetes Asset mit Inhalts-Hash aus. Ein Upgrade auf v6 benötigt entsprechend einen angepassten Worker-Import; Engine und Worker müssen aus derselben Paketversion stammen. Die Unterschiede zwischen v5-CSP-Bundle und v6-ESM-Worker sind offiziell dokumentiert. [2] [8]

## Amtlicher Datenabruf und Bearbeitung

Die amtliche Grundlage ist **ALKIS Verwaltungsgrenzen Hamburg** der Freien und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV). Das Transparenzportal nennt Stadtteile explizit als Bestandteil und verweist auf den amtlichen OGC API Features-Dienst `https://api.hamburg.de/datasets/v1/verwaltungsgrenzen`. Die Daten stehen unter Datenlizenz Deutschland – Namensnennung – Version 2.0. [3] [4]

Abruf am **01.12.2026** von `https://api.hamburg.de/datasets/v1/verwaltungsgrenzen/collections/stadtteile/items?f=json&limit=200`. Der amtliche Dienst antwortete mit HTTP 200 und `Content-Type: application/geo+json`; `numberMatched` und `numberReturned` waren jeweils 104. Die Collection-Dokumentation nennt 104 Stadtteile und verlinkt diesen GeoJSON-Endpunkt ausdrücklich. Es gab keinen `next`-Link und somit keine ausgelassene Folgeseite. Die Transparenzportal-Metadatenversion wurde am 20.05.2026 veröffentlicht; dies ist kein behaupteter Aktualitätszeitpunkt jedes einzelnen Grenzpunktes. [3] [6] [7]

Die lokale Datei `client/public/data/hamburg-districts.geojson` enthält sämtliche **104 amtlichen Stadtteile**, 56.634 Koordinatenpunkte und den einen amtlichen Innenring. Geometrien und originale Feature-IDs wurden unverändert übernommen und gegen die originale OGC-Antwort verglichen. Es gab **keine Vereinfachung und keine Koordinatenrundung**, Toleranz also 0. Entfernt wurden nur OGC-Antwortmetadaten; `stadtteil_name` wurde in `properties.name` und `bezirk_name` in `properties.district` überführt. Dateigröße: 2.201.918 Bytes; SHA-256: `1cea34fc2fbd8c1117dc22bcf8a45474819727c770f0f17efae37d4f7fe75716`. Es handelt sich um einen lokalen Snapshot, nicht um einen Laufzeitabruf des Verwaltungsdienstes. Es wurden keine konstruierten Ersatzpolygone verwendet.

Der Quellenvermerk lautet: „Grenzen: Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV) · dl-de/by-2-0 · Properties geändert“. Bereitsteller, Datensatz-URI und Lizenz sind im Attribution-Control verlinkt. Dies dokumentiert die Property-Bearbeitung entsprechend der Lizenz. [4]

## Komponentenvertrag

`InteractiveMap` behält `points`, `selectedId`, `onSelect`, `kind`, `legend`, `showChips` und `view3d`. Ergänzt werden `districts?: DistrictCollection`, `selectedDistrict?: string`, `onDistrictSelect?: (name: string) => void`, `districtCounts?: Record<string, number>` und `route?: { id: string; name: string; coordinates: [number, number][] }`. `InteractiveMapProps`, `MapPoint` und `MapPointKind` sind exportiert. Routenkoordinaten sind GeoJSON-konform **Längengrad, Breitengrad**. Die gestrichelte Linie verbindet Stopps; sie ist kein berechneter Fußweg. Die Parent-Seite muss diesen Hinweis in der Touren-UI anzeigen.

`client/src/lib/districts.ts` exportiert `DistrictFeature`, `DistrictCollection`, `loadDistricts(): Promise<DistrictCollection>`, `districtForPoint(collection, lat, lng): string | undefined` und `districtBounds(collection, name): [number, number, number, number] | undefined`. Bounds sind `[west, south, east, north]`. Stadtteilnamen sind amtliche Namen; `properties.district` ist der amtliche Bezirk. Der Loader verwendet den Vite-Basispfad, teilt erfolgreiche Abrufe und lässt fehlgeschlagene Abrufe wiederholen. Punkt-in-Polygon prüft alle MultiPolygon-Teile und Löcher. Außenränder zählen zur Fläche, Lochränder nicht; gemeinsame Stadtteilgrenzen werden deterministisch nach Dateireihenfolge aufgelöst.

Die Parent-Seite koordiniert Filter und Detailansicht; die Engine liefert Auswahl-Callbacks. Hover setzt 20 % `#003399` mit kräftiger Kontur und Badge. Spotzahlen kommen ausschließlich aus `districtCounts`; bei fehlender Zahl wird „Spotzahl nicht verfügbar“ angezeigt. Tippen/Klicken zoomt auf die amtlichen Stadtteilgrenzen und ruft `onDistrictSelect` auf. Für Tastaturauswahl verwendet die Parent-Seite ihre Stadtteilnavigation; Ortschips bleiben bei `showChips=true` tastaturbedienbar.

Die Engine verwendet eine clusternde GeoJSON-Punktquelle und eigene SVG-Kategorie-Icons; Cluster-Klicks verwenden `getClusterExpansionZoom`. Eine separate Auswahlquelle hält den selektierten Pin auch beim Clustering sichtbar. Datenaktualisierungen ändern Quellen, nicht den Kamerastand; nur eine geänderte Orts-/Stadtteilauswahl bewegt die Kamera. Löschen der Auswahl entfernt Highlight und Popup. `view3d` verändert den echten Kamera-Pitch auf 45°, nicht einen CSS-Transform. Kameraanimationen und Spinner berücksichtigen reduzierte Bewegung. [5]

Standortzugriff startet ausschließlich durch den mindestens 44 px großen Standortbutton und die Browser-Geolocation-Abfrage. Es gibt kein `watchPosition`, keine Speicherung und keine Übermittlung an ein eigenes Backend; die Basiskarte ist weiterhin ein externer Tile-Dienst. Ladefehler oder fehlendes WebGL zeigen einen neutralen Zustand mit Wiederholen-Button, keine nachgebaute Karte. Die separate `map-engine.css` wird direkt in `InteractiveMap.tsx` importiert; Seiten-/Sidebar-/Sheet-Layout verbleibt beim Parent.

## Prüfung

`pnpm build:static` hat mit MapLibre 5.24.1 und dem lokal ausgegebenen CSP-Worker erfolgreich gebaut. Die Karte/Engine wird dynamisch geladen; Vite weist erwartungsgemäß auf den großen MapLibre-Chunk hin. Die Geometrieprüfung bestätigte 104/104 unveränderte amtliche Geometrien und IDs. Eine gezielte Rechenprüfung bestätigte Rathaus → Hamburg-Altstadt, St. Pauli → St. Pauli, außerhalb Hamburg → undefined sowie das Ausschließen von Innenring und Lochrand. Browser-/Screenshot-/Hardwareprüfungen wurden nicht durchgeführt.

`pnpm check` wurde nach den Änderungen ausgeführt. Die zugewiesenen Engine-/Geohelper-Dateien lieferten keine TypeScript-Diagnosen. Der Gesamtcheck meldete zum Übergabezeitpunkt ausschließlich `App.tsx:294`: Die parallel im Parent erweiterte MapPage-Aufrufstelle übergab `eventsError`, während deren bisheriger Props-Typ noch nicht aktualisiert war. Der Parent muss den Gesamtcheck nach Abschluss seiner MapPage-Änderungen erneut ausführen.

## References

[1]: https://openfreemap.org/ "OpenFreeMap: Kosten, Nutzung, Attribution und Verfügbarkeit"
[2]: https://openfreemap.org/quick_start/ "OpenFreeMap Quick Start: Positron und MapLibre mit Vite"
[3]: https://suche.transparenz.hamburg.de/dataset/alkis-verwaltungsgrenzen-hamburg31 "Transparenzportal: ALKIS Verwaltungsgrenzen Hamburg"
[4]: https://www.govdata.de/dl-de/by-2-0 "Datenlizenz Deutschland – Namensnennung – Version 2.0"
[5]: https://maplibre.org/maplibre-gl-js/docs/examples/create-and-style-clusters/ "MapLibre GL JS: Create and style clusters"
[6]: https://api.hamburg.de/datasets/v1/verwaltungsgrenzen/collections?f=json "Amtlicher OGC-Service: Collections mit 104 Stadtteilen und GeoJSON-Verweisen"
[7]: https://api.hamburg.de/datasets/v1/verwaltungsgrenzen/collections/stadtteile/items?f=json&limit=200 "Amtlicher OGC-Service: vollständige Stadtteil-GeoJSON-Features"
[8]: https://maplibre.org/maplibre-gl-js/docs/guides/v5-to-v6-migration-guide/ "MapLibre GL JS: v5-v6 Migration und Workeränderungen"
