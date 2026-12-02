# Native Quellenprüfung für GitHub Pages

Die tägliche Prüfung läuft per GitHub Actions um 05:17 UTC. Sie prüft Root, fünf Inhaltsrouten einschließlich /karte, 404-Shell, gehashte JS-/CSS-Einstiegsdateien, Routenmanifest, lokale amtliche Stadtteilpolygone und den Service Worker. Außerdem folgt sie der offiziellen Eventquelle auf das jeweils aktuelle Widget und prüft Kalender und Item-Ausgabe für heute und die sechs folgenden Tage einschließlich CORS für die echte Website. Dies prüft die technische Erreichbarkeit, nicht die Vollständigkeit aller Hamburger Veranstaltungen.

Montags um 06:43 UTC prüft ein separater Lauf die exportierten offiziellen Orts-, Menü- und Neueröffnungsquellen. Der Export stammt aus den aktuellen Guide-Daten und wird beim Build neu erzeugt. HTTP 401/403/429 werden ausdrücklich als blockiert, nicht als nachgewiesen defekt eingeordnet. Das Skript ändert keine öffentlichen Inhalte oder Buchungen. Ergebnisdateien werden 30 Tage als Actions-Artefakt gespeichert; harte Fehler verursachen einen fehlgeschlagenen Lauf. Manuelles Starten ist mit den Modi health und links möglich.

Die bestehende Manus-Aufgabe für redaktionelle Ortsaktualisierung wird nicht dupliziert oder geändert: Linkerreichbarkeit ist keine neue redaktionelle Inhaltsprüfung. Der tägliche Monitor und der wöchentliche Linkmonitor sind technische, native Repository-Aufgaben.

GitHub-Zeitpläne laufen auf dem Default-Branch und können bei hoher Last verspätet oder verworfen werden. Öffentliche Repositories können Zeitpläne nach 60 Tagen ohne Repository-Aktivität deaktivieren. Der Actions-Tab zeigt den aktuellen Zustand. E-Mail-/Web-Benachrichtigungen hängen von den GitHub-Benachrichtigungseinstellungen des Nutzers ab; es wird keine garantierte E-Mail-Zustellung behauptet.

Quellen: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows und https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs (gelesen 01.12.2026).

Offline werden Einstieg, Restaurants, Cafés, Events, Reservierung und Karte als App-Shell vorgeladen. Bereits besuchte Code-/Bildinhalte sowie die lokalen Stadtteilgrenzen bleiben ebenfalls verfügbar. Bilder werden auf 64, Code-/Shell-Einträge auf 180, feste Datendateien auf 12 Cache-Einträge begrenzt. Fremde Vektorkacheln, Live-Events und Anbieterformulare werden nicht pauschal offline gespeichert. Auf der Kartenseite weist der Guide deshalb ausdrücklich darauf hin, dass die Basiskarte offline nicht verfügbar ist; die lokale Ortsliste bleibt nutzbar. Ein Cache ist keine Aktualitäts- oder Vollständigkeitsgarantie.

## Halbstündlicher zentraler Event-Refresh

Die Migration `20261202120000_hsv_event_refresh_cron.sql` plant im bestätigten Supabase-Projekt alle 30 Minuten einen GET-Aufruf der vorhandenen Edge Function `hsv-event-feed`. Der Aufruf nutzt nur die öffentliche Projektkennung aus Supabase Vault. Service-Role-Schlüssel werden weder im Cronjob noch im Browser gespeichert. Die Edge Function entscheidet selbst anhand des 20-Minuten-Frischefensters, ob ein Quellabruf nötig ist, schützt ihn mit einer 90-Sekunden-Lease und veröffentlicht nur vollständig validierte Snapshots atomar. Bei einem Fehler bleibt der letzte konsistente Stand erhalten und wird als `stale` gekennzeichnet.

Der tägliche GitHub-Health-Check validiert zusätzlich den zentralen Feed: HTTP/CORS, nichtleere Ereignisliste, höchstens 90 Minuten altes `updatedAt`, vollständige Sieben-Tage-Abdeckung sowie fehlende `stale`-/Fehlerkennzeichen. Der Check selbst darf einen fälligen Refresh auslösen und wartet deshalb bis zu 50 Sekunden auf den Feed. Cron-Ausführungen und HTTP-Antworten können in Supabase über `cron.job_run_details` und `net._http_response` geprüft werden.
