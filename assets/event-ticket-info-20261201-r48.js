// Event-calendar-only enhancement. Keep the shared EventTile and its interactions intact.
// The current feed supplies sourceUrl, not verified ticket URLs or event ratings.
export function eventPriceLabel(event) {
  const price = typeof event.price === "string" ? event.price.replace(/\s+/g, " ").trim() : "";
  if (event.isFree === true) return "Eintritt frei";
  if (!price || /^(?:Preis beim Veranstalter|Preis nicht angegeben|Preis auf Anfrage|unbekannt|k\.?\s?A\.?|[-–—])$/i.test(price)) {
    return "Preis nicht angegeben";
  }
  return price;
}

export function safeEventSourceUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function createEventTicketTile({ jsx, jsxs, EventTile, ExternalLink, officialCalendarUrl }) {
  return function EventTicketTile({ event, ...props }) {
    const detailUrl = safeEventSourceUrl(event.sourceUrl);
    const href = detailUrl || safeEventSourceUrl(officialCalendarUrl);
    const price = eventPriceLabel(event);
    const label = detailUrl ? "Tickets & Details beim Veranstalter" : "Offiziellen Kalender öffnen";
    const note = detailUrl
      ? price === "Preis nicht angegeben"
        ? "Kein Preis in der Quelle · Ticketangebote und Preis dort prüfen."
        : "Preis laut Quelle · Ticketangebote und aktuellen Preis dort prüfen."
      : "Keine Event-Detailquelle hinterlegt · im offiziellen Kalender nachsehen.";

    return jsxs("div", {
      className: "event-booking-card",
      "data-event-id": event.id,
      children: [
        jsx(EventTile, { ...props, event: { ...event, price: price === "Preis nicht angegeben" ? price : `Preis: ${price}` } }),
        jsxs("div", {
          className: "event-booking-info",
          children: [
            href && jsxs("a", {
              className: "event-booking-link",
              href,
              target: "_blank",
              rel: "noopener noreferrer",
              "aria-label": `${label}: ${event.title} (neuer Tab)`,
              children: [label, jsx(ExternalLink, { size: 15, "aria-hidden": "true" })],
            }),
            jsx("p", { className: "event-booking-note", children: note }),
          ],
        }),
      ],
    });
  };
}
