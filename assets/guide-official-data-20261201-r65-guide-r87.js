/* Public editorial corrections. Guest ratings below were supplied by the owner,
 * not fetched from the Google Places API. Never describe them as live-verified. */
export const REVIEW_DATE = "2026-12-01";
export const guestReviews = {
  newport: {
    score: 4.6, count: 72, source: "Google · Nutzerangabe", asOf: REVIEW_DATE,
    sourceUrl: "https://www.google.com/maps/search/?api=1&query=NEWPORT+Caffee+Wein+Waitzstra%C3%9Fe+18+Hamburg",
    note: "Vom Betreiber des Guides mitgeteilt; nicht live verifiziert. Andere Verzeichnisse nennen abweichende Werte."
  },
  "cafe-johanna": {
    score: 4.4, count: 1245, source: "Google · Nutzerangabe", asOf: REVIEW_DATE,
    sourceUrl: "https://www.google.com/maps/search/?api=1&query=Caf%C3%A9+Johanna+Venusberg+26+Hamburg",
    note: "Vom Betreiber des Guides mitgeteilt; nicht live verifiziert. Nicht mit der Pâtisserie Johanna am Sandtorkai verwechseln."
  },
  "100200-kitchen": {
    score: 3.8, count: 122, source: "Google · Nutzerangabe", asOf: REVIEW_DATE,
    sourceUrl: "https://www.google.com/maps/search/?api=1&query=100%2F200+Kitchen+Brandshofer+Deich+68+Hamburg",
    note: "Vom Betreiber des Guides mitgeteilt; nicht live verifiziert. Gästebewertung, keine Michelin-Auszeichnung."
  }
};

export const officialBookings = {
  "cornelia-poletto": { provider: "OpenTable", url: "https://www.opentable.de/cornelia-poletto" },
  matsumi: { provider: "OpenTable", url: "https://www.opentable.de/booking/restref/availability?lang=de-DE&restRef=264438" },
  "la-maison-avignon": { provider: "OpenTable", url: "https://www.opentable.com/r/la-maison-d-avignon-hamburg" },
  "anleger-1870": { provider: "Restaurant", url: "https://anleger1870.com/reservieren/",
    providerEvidence: {providerKey: "opentable", sourceUrl: "https://anleger1870.com/reservieren/", checkedAt: "2026-12-03", note: "Öffentlich eingebundener OpenTable-Widgetloader, rid 96129. Keine Verfügbarkeitsabfrage."} },
  echtasien: { provider: "Restaurant", url: "https://www.echtasien.de/reservieren" },
  fischereihafen: { provider: "Restaurant", url: "https://www.fischereihafenrestaurant.de/tischreservierung" },
  hennys: { provider: "Restaurant", url: "https://hennys-hamburg.de/reservieren/",
    providerEvidence: {providerKey: "opentable", sourceUrl: "https://hennys-hamburg.de/reservieren/", checkedAt: "2026-12-03", note: "Öffentlich eingebundener OpenTable-Widgetloader, rid 12732. Keine Verfügbarkeitsabfrage."} },
  "100200-kitchen": {
    provider: "Restaurant / Zenchef", url: "https://www.100200.kitchen/reservieren",
    note: "Saison und Termin beim Restaurant auswählen. Laut Betrieb wird das Menü im Voraus bezahlt; es gelten die dortigen Konditionen."
  },
  haerlin: { provider: "Restaurant", url: "https://restaurant-haerlin.de/de/tisch-reservieren.html",
    providerEvidence: {providerKey: "opentable", sourceUrl: "https://restaurant-haerlin.de/de/tisch-reservieren.html", checkedAt: "2026-12-03", note: "Öffentlich eingebundener OpenTable-Widgetloader, rid 320520. Keine Verfügbarkeitsabfrage."} },
  "landhaus-scherrer": { provider: "Restaurant", url: "https://landhausscherrer.de/kontakt/tisch-reservieren/" },
  "the-table": { provider: "Restaurant", url: "https://the-table-hamburg.de/reservierungen/",
    providerEvidence: {providerKey: "opentable", sourceUrl: "https://the-table-hamburg.de/reservierungen/", checkedAt: "2026-12-03", note: "Öffentlich eingebundenes OpenTable-Canvas-Widget, rid 287577. Keine Verfügbarkeitsabfrage."} },
  piment: { provider: "Restaurant", url: "https://restaurant-piment.de/?page_id=16" }
};

export const officialMenus = {
  newport: {
    links: [],
    note: "Keine aktuelle offizielle Speise-, Wein-, Getränke- oder Dessertkarte online verifiziert (01.12.2026). Angebote und Preise bitte telefonisch unter 040 22623045 erfragen. Die frühere Domain newportcafe.de ist eine Verkaufsseite und wird nicht als Betriebswebsite verlinkt."
  },
  "cafe-johanna": {
    links: [],
    note: "Café Johanna am Venusberg 26: keine aktuelle offizielle Online-Speise-, Wein- oder Dessertkarte verifiziert (01.12.2026). Die Drittanbieter-PDF von speisekarte.menu war gesperrt und ist nicht als aktuelle Originalkarte belegt. Aktuelle Angebote und Preise bitte unter info@cafejohanna.de erfragen."
  },
  "100200-kitchen": {
    links: [
      { label: "Saisonmenü · Essen", url: "https://www.100200.kitchen/essen", format: "page", embed: false },
      { label: "Weinkarte · Juli 2026 (PDF)", url: "https://www.100200.kitchen/s/Weinkarte-24072026.pdf", format: "pdf", embed: false },
      { label: "Getränke & Begleitungen", url: "https://www.100200.kitchen/trinken", format: "page", embed: false }
    ],
    note: "Offizielle Quellen am 01.12.2026 geprüft. Keine feste Speisekarte: Das saisonale Carte-blanche-Menü wechselt; Desserts gehören zum Menü. Die Weinkarte vom Juli 2026 ist aktuell auf der Betriebswebsite verlinkt; Preise und Verfügbarkeit dort prüfen. Der alte WordPress-PDF-Link von August 2025 liefert 404."
  }
};

export function applyOfficialCorrections(places, menus) {
  for (const place of places) {
    if (guestReviews[place.id]) place.rating = { ...guestReviews[place.id] };
    if (place.id === "newport") {
      place.price = "Preis auf Anfrage";
      place.description = "NEWPORT – Caffee & Wein an der Waitzstraße 18 in Hamburg. Kaffee, Wein, Kuchen und kleine Speisen. Aktuelle Karte, Preise und Reservierungsmöglichkeiten bitte telefonisch erfragen.";
    }
    if (place.id === "100200-kitchen") {
      place.description = "Carte-blanche-Restaurant von Thomas Imbusch am Brandshofer Deich. Saisonales Menü ohne feste Vorab-Speisekarte. 2022 mit dem zweiten Michelin-Stern ausgezeichnet; diese Auszeichnung ist keine Gästebewertung.";
      place.tags = ["Carte blanche", "Michelin-Auszeichnung 2022", "Rothenburgsort"];
      // Official website: Thu–Mon from 18:30. Do not invent a closing time.
      place.hours = [0,1,2,3,4,5,6].map(day => ({ day, label: ["So","Mo","Di","Mi","Do","Fr","Sa"][day], ranges: [0,1,4,5,6].includes(day) ? [["18:30",""]] : [] }));
      place.hoursNote = "Do–Mo ab 18:30 laut Betrieb; Schließzeit nicht veröffentlicht. Termin im Buchungssystem prüfen.";
    }
  }
  if (menus) Object.assign(menus, officialMenus);
}

export function ratingProvenance(score, count) {
  return Object.values(guestReviews).find(r => r.score === score && r.count === count);
}
