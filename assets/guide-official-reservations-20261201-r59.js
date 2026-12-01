import { HSVSelect, HSVDateInput, HSVTimeInput } from "./guide-form-controls-20261201-r58.js";
import {r as React, j as jsx, R as restaurants, C as cafes, y as useLocationSearch} from "./index-DAZLcMxk-20261201-r53.js";
import {R as RatingStars} from "./RatingStars-W-Xhp9oB-20261201-r53.js";
import {P as PageHeading} from "./FilterMenu-DYp1c6bu-20261201-r53.js";
import {officialBookings, officialMenus} from "./guide-official-data-20261201-r53.js";
import {menuIndex} from "./guide-menu-index-20261201-r53.js";
import {todayBerlin, validateBookingSelection, getBookingMethods, prepareBooking} from "./guide-booking-adapters-20261201-r53.js";

const places = [...restaurants, ...cafes];
const bookingChannels = [
  {value: "all", label: "Alle"},
  {value: "opentable", label: "OpenTable"},
  {value: "business", label: "Betriebsformular"},
  {value: "contact", label: "Website & Kontakt"}
];
const fieldOrder = ["placeId", "date", "time", "guests"];
const fieldIds = Object.fromEntries(fieldOrder.map(key => [key, `hsv-reservation-${key}`]));

function bookingChannel(place) {
  const booking = officialBookings[place.id];
  return booking?.provider === "OpenTable" ? "opentable" : booking ? "business" : "contact";
}

function ExternalLink({href, children, primary = false}) {
  const external = /^https?:/i.test(href);
  return jsx.jsx("a", {
    href, target: external ? "_blank" : undefined,
    rel: external ? "noopener noreferrer" : undefined,
    className: primary ? "button-primary" : "button-secondary", children
  });
}

function focusSoon(callback) {
  requestAnimationFrame(callback);
}

function OriginalBookingWidget({widget, fallbackHref}) {
  const [loaded, setLoaded] = React.useState(false);
  const [help, setHelp] = React.useState("");

  React.useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      setHelp("Falls das Originalformular leer bleibt oder blockiert wird, nutze den externen Ersatzlink. Der Guide kann die Funktion des fremden Formulars nicht prüfen.");
    }, 20000);
    return () => clearTimeout(timer);
  }, [loaded]);

  function toggleWidget() {
    setHelp("");
    setLoaded(value => !value);
  }

  return jsx.jsxs("section", {
    className: "hsv-reservation-form__widget", "aria-labelledby": "hsv-reservation-widget-title",
    children: [
      jsx.jsx("h4", {id: "hsv-reservation-widget-title", children: "Originalformular des Anbieters"}),
      jsx.jsx("p", {id: "hsv-reservation-widget-privacy", children: "Erst mit „Originalformular laden“ wird eine Verbindung zum Drittanbieter hergestellt. Dabei werden insbesondere deine IP-Adresse und Browserdaten übermittelt; der Anbieter kann Cookies einsetzen. Weitere Angaben machst du ausschließlich im fremden Originalformular. Alternativ kannst du den Buchungsweg extern öffnen."}),
      jsx.jsxs("div", {className: "hsv-reservation-form__actions", children: [
        jsx.jsx("a", {className: "hsv-reservation-form__text-link", href: widget.sourceUrl, target: "_blank", rel: "noopener noreferrer", children: "Originalquelle ansehen ↗"}),
        jsx.jsx("a", {className: "hsv-reservation-form__text-link", href: fallbackHref || widget.sourceUrl, target: "_blank", rel: "noopener noreferrer", children: "Ersatzlink: Originalformular extern öffnen ↗"})
      ]}),
      jsx.jsx("button", {
        type: "button", className: "hsv-reservation-form__button hsv-reservation-form__button--secondary",
        "aria-describedby": "hsv-reservation-widget-privacy", "aria-expanded": loaded,
        "aria-controls": "hsv-reservation-widget-frame", onClick: toggleWidget,
        children: loaded ? "Originalformular entladen" : "Originalformular laden"
      }),
      loaded && jsx.jsx("iframe", {
        id: "hsv-reservation-widget-frame", className: "hsv-reservation-form__iframe",
        src: widget.src, title: widget.title, width: "100%", height: "900",
        allow: "payment",
        sandbox: "allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation",
        referrerPolicy: "strict-origin-when-cross-origin",
        onError: () => setHelp("Das Originalformular könnte blockiert sein. Bitte öffne den externen Ersatzlink; hier wird keine erfolgreiche Buchung bestätigt.")
      }),
      help && jsx.jsx("p", {className: "hsv-reservation-form__hint", role: "status", children: help}),
      jsx.jsx("small", {className: "hsv-reservation-form__hint", children: "Ein eingeblendeter Rahmen oder ein Ladeereignis bestätigt weder Verfügbarkeit noch eine Reservierung. Nur der Anbieter kann deine Buchung bestätigen."})
    ]
  });
}

function PreparedBooking({snapshot}) {
  const {booking, selection, placeName} = snapshot;
  const [copyMessage, setCopyMessage] = React.useState("");
  const summaryRef = React.useRef(null);
  const headingRef = React.useRef(null);

  React.useEffect(() => {
    focusSoon(() => headingRef.current?.focus());
  }, []);

  async function copySummary() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(booking.summary);
      setCopyMessage("Wunschzusammenfassung kopiert. Damit wurde keine Anfrage versendet.");
    } catch {
      summaryRef.current?.focus();
      summaryRef.current?.select();
      setCopyMessage("Automatisches Kopieren ist nicht möglich. Der Wunschtext ist unten sichtbar und markiert: bitte mit Strg+C / ⌘C oder über das Auswahlmenü kopieren.");
    }
  }

  return jsx.jsxs("section", {
    className: "hsv-reservation-form__result", "aria-labelledby": "hsv-reservation-result-title",
    children: [
      jsx.jsx("h3", {id: "hsv-reservation-result-title", tabIndex: -1, ref: headingRef, children: "Dein Buchungsweg ist vorbereitet – noch keine Reservierung"}),
      jsx.jsxs("p", {children: [jsx.jsx("strong", {children: "Anbieter: "}), booking.provider]}),
      jsx.jsxs("dl", {className: "hsv-reservation-form__snapshot", children: [
        jsx.jsxs("div", {children: [jsx.jsx("dt", {children: "Ort"}), jsx.jsx("dd", {children: placeName})]}),
        jsx.jsxs("div", {children: [jsx.jsx("dt", {children: "Wunschdatum"}), jsx.jsx("dd", {children: selection.date.split("-").reverse().join(".")})]}),
        jsx.jsxs("div", {children: [jsx.jsx("dt", {children: "Wunschzeit"}), jsx.jsx("dd", {children: `${selection.time} Uhr · Europe/Berlin`})]}),
        jsx.jsxs("div", {children: [jsx.jsx("dt", {children: "Personen"}), jsx.jsx("dd", {children: selection.guests})]})
      ]}),
      jsx.jsx("p", {className: "hsv-reservation-form__notice", children: booking.notice}),
      jsx.jsx("p", {className: "hsv-reservation-form__hint", children: "Der Guide prüft keine freien Tische und versendet keine Reservierungsanfrage. Prüfe deine Wünsche beim Anbieter und buche dort selbstständig; verbindlich ist nur dessen Bestätigung."}),
      booking.href && jsx.jsx("a", {
        className: "hsv-reservation-form__button", href: booking.href,
        target: /^https?:/i.test(booking.href) ? "_blank" : undefined,
        rel: "noopener noreferrer",
        children: booking.method === "opentable" ? "Bei OpenTable freie Tische prüfen ↗" : "Offiziellen Buchungsweg öffnen ↗"
      }),
      jsx.jsx("label", {className: "hsv-reservation-form__summary-label", htmlFor: "hsv-reservation-summary", children: "Wunschzusammenfassung zum Mitnehmen (keine Buchungsbestätigung)"}),
      jsx.jsx("textarea", {
        id: "hsv-reservation-summary", className: "hsv-reservation-form__summary",
        ref: summaryRef, readOnly: true, rows: 5, value: booking.summary,
        "aria-describedby": "hsv-reservation-copy-status"
      }),
      jsx.jsx("button", {type: "button", className: "hsv-reservation-form__button hsv-reservation-form__button--secondary", onClick: copySummary, children: "Wunschzusammenfassung kopieren"}),
      jsx.jsx("p", {id: "hsv-reservation-copy-status", className: "hsv-reservation-form__hint", role: "status", children: copyMessage}),
      booking.widget && jsx.jsx(OriginalBookingWidget, {widget: booking.widget, fallbackHref: booking.href})
    ]
  });
}

function ReservationForm({formRef, selection, method, errors, formError, snapshot, revision, onChange, onMethodChange, onSubmit}) {
  const place = places.find(item => item.id === selection.placeId) || null;
  const methods = getBookingMethods(place);
  const [step, setStep] = React.useState(1);
  function advance() {
    if (step === 1 && !selection.placeId) return;
    if (step === 2 && (!selection.date || !selection.time || !selection.guests)) return;
    setStep(current => Math.min(3, current + 1));
  }
  function accessibility(key, hint) {
    return {
      id: fieldIds[key], name: key, required: true,
      "aria-invalid": errors[key] ? "true" : undefined,
      "aria-describedby": [hint, errors[key] ? `${fieldIds[key]}-error` : ""].filter(Boolean).join(" ") || undefined
    };
  }
  function fieldError(key) {
    return errors[key] && jsx.jsx("span", {id: `${fieldIds[key]}-error`, className: "hsv-reservation-form__error", children: errors[key]});
  }
  return jsx.jsxs("section", {className: "hsv-reservation-form", "aria-labelledby": "hsv-reservation-title", children: [
    jsx.jsx("h2", {id: "hsv-reservation-title", children: "Ein Formular. Dein direkter Buchungsweg."}),
    jsx.jsx("p", {className: "hsv-reservation-form__intro", children: "Ort und Wünsche auswählen, dann OpenTable, ein belegtes Original-Widget oder einen offiziellen Link vorbereiten. Hier wird nichts gebucht und nichts an einen Anbieter gesendet."}),
    jsx.jsxs("form", {ref: formRef, noValidate: true, onSubmit, "data-step": step, "aria-describedby": "hsv-reservation-time-help hsv-reservation-privacy", children: [
      jsx.jsxs("div", {className: "hsv-reservation-form__fields", children: [
        jsx.jsxs("div", {className: "hsv-reservation-form__field hsv-reservation-form__field--place", children: [
          jsx.jsx("label", {htmlFor: fieldIds.placeId, children: "Restaurant oder Café"}),
          jsx.jsxs(HSVSelect, {...accessibility("placeId"), value: selection.placeId, onChange: event => onChange("placeId", event.target.value), children: [
            jsx.jsx("option", {value: "", children: "Bitte einen Ort auswählen"}),
            ...places.map(item => jsx.jsx("option", {value: item.id, children: `${item.name} · ${"focus" in item ? "Café" : "Restaurant"} · ${item.area}`}, item.id))
          ]}), fieldError("placeId")
        ]}),
        jsx.jsxs("div", {className: "hsv-reservation-form__field hsv-reservation-form__step-two", children: [
          jsx.jsx("label", {htmlFor: fieldIds.date, children: "Wunschdatum"}),
          jsx.jsx(HSVDateInput, {...accessibility("date"), min: todayBerlin(), value: selection.date, onChange: event => onChange("date", event.target.value)}), fieldError("date")
        ]}),
        jsx.jsxs("div", {className: "hsv-reservation-form__field hsv-reservation-form__step-two", children: [
          jsx.jsx("label", {htmlFor: fieldIds.time, children: "Wunschzeit"}),
          jsx.jsx(HSVTimeInput, {...accessibility("time", "hsv-reservation-time-help"), step: 60, value: selection.time, onChange: event => onChange("time", event.target.value)}), fieldError("time")
        ]}),
        jsx.jsxs("div", {className: "hsv-reservation-form__field hsv-reservation-form__step-two", children: [
          jsx.jsx("label", {htmlFor: fieldIds.guests, children: "Personenzahl"}),
          jsx.jsx(HSVSelect, {...accessibility("guests"), value: selection.guests, onChange: event => onChange("guests", event.target.value), children: Array.from({length: 20}, (_, index) => jsx.jsx("option", {value: index + 1, children: index + 1}, index + 1))}), fieldError("guests")
        ]})
      ]}),
      jsx.jsx("p", {id: "hsv-reservation-time-help", className: "hsv-reservation-form__hint", children: "Datum und Wunschzeit gelten für Hamburg: Zeitzone Europe/Berlin (MEZ/MESZ). Die Wunschzeit ist keine verfügbare Tischzeit und wird nicht von jedem Anbieter übernommen."}),
      jsx.jsxs("fieldset", {className: "hsv-reservation-form__methods hsv-reservation-form__step-three", children: [
        jsx.jsx("legend", {children: "Buchungsweg wählen"}),
        jsx.jsx("div", {className: "hsv-reservation-form__method-grid", children: methods.map(option => jsx.jsxs("div", {className: `hsv-reservation-form__method${option.enabled ? "" : " hsv-reservation-form__method--disabled"}`, children: [
          jsx.jsxs("label", {htmlFor: `hsv-reservation-method-${option.key}`, children: [
            jsx.jsx("input", {id: `hsv-reservation-method-${option.key}`, type: "radio", name: "bookingMethod", value: option.key, checked: method === option.key, disabled: !option.enabled, "aria-describedby": `hsv-reservation-reason-${option.key}`, onChange: () => onMethodChange(option.key)}),
            jsx.jsx("span", {children: option.label})
          ]}),
          jsx.jsx("small", {id: `hsv-reservation-reason-${option.key}`, children: option.reason})
        ]}, option.key))})
      ]}),
      formError && jsx.jsx("p", {id: "hsv-reservation-form-error", role: "alert", tabIndex: -1, className: "hsv-reservation-form__error", children: formError}),
      Object.keys(errors).length > 0 && jsx.jsx("p", {role: "alert", className: "hsv-reservation-form__error", children: "Bitte korrigiere die markierten Felder. Es wurde nichts versendet."}),
      jsx.jsxs("div", {className: "hsv-reservation-form__submit-row", children: [
        step > 1 && jsx.jsx("button", {type: "button", className: "hsv-reservation-form__button hsv-reservation-form__button--secondary", onClick: () => setStep(current => Math.max(1, current - 1)), children: "Zurück"}),
        step < 3 && jsx.jsx("button", {type: "button", className: "hsv-reservation-form__button", onClick: advance, children: step === 1 ? "Weiter zu Datum und Zeit" : "Weiter zum Buchungsweg"}),
        step === 3 && jsx.jsx("button", {type: "submit", className: "hsv-reservation-form__button", children: "Buchungsweg vorbereiten"}),
        jsx.jsx("small", {id: "hsv-reservation-privacy", className: "hsv-reservation-form__hint", children: `Schritt ${step} von 3 · Ohne Name, E-Mail oder Telefonnummer. Deine Auswahl bleibt lokal.`})
      ]})
    ]}),
    snapshot && jsx.jsx(PreparedBooking, {snapshot}, revision)
  ]});
}

export default function OfficialReservations() {
  const query = useLocationSearch();
  const params = new URLSearchParams(query);
  const candidate = params.get("place") || params.get("cafe") || params.get("restaurant") || "";
  const selected = places.some(place => place.id === candidate) ? candidate : "";
  const [search, setSearch] = React.useState("");
  const [kind, setKind] = React.useState("all");
  const [channel, setChannel] = React.useState("all");
  const [selection, setSelection] = React.useState(() => ({placeId: selected, date: todayBerlin(), time: "", guests: 2}));
  const [method, setMethod] = React.useState("auto");
  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState("");
  const [snapshot, setSnapshot] = React.useState(null);
  const [revision, setRevision] = React.useState(0);
  const formRef = React.useRef(null);

  function clearPrepared() {
    setSnapshot(null);
    setErrors({});
    setFormError("");
  }
  function changeSelection(key, value) {
    clearPrepared();
    setSelection(previous => ({...previous, [key]: value}));
    if (key === "placeId") setMethod("auto");
  }
  function focusForm() {
    focusSoon(() => {
      const form = formRef.current;
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      form?.scrollIntoView({block: "start", behavior: reduceMotion ? "auto" : "smooth"});
      form?.elements.namedItem("placeId")?.focus({preventScroll: true});
    });
  }
  function selectPlace(placeId) {
    changeSelection("placeId", placeId);
    focusForm();
  }

  React.useEffect(() => {
    changeSelection("placeId", selected);
    if (selected) {
      setSearch("");
      setKind("all");
      setChannel("all");
      focusForm();
    }
  }, [selected]);

  function submitSelection(event) {
    event.preventDefault();
    clearPrepared();
    const checked = validateBookingSelection(selection, places);
    if (!checked.valid) {
      setErrors(checked.errors);
      const firstInvalid = fieldOrder.find(key => checked.errors[key]);
      focusSoon(() => formRef.current?.elements.namedItem(firstInvalid)?.focus());
      return;
    }
    const booking = prepareBooking(checked.place, checked.selection, method);
    if (!booking.ok) {
      setFormError(booking.error);
      focusSoon(() => document.getElementById("hsv-reservation-form-error")?.focus());
      return;
    }
    // Keep the prepared wishes independent of later edits. No request or navigation occurs here.
    const frozenBooking = Object.freeze({...booking, widget: booking.widget ? Object.freeze({...booking.widget}) : null});
    setSnapshot(Object.freeze({booking: frozenBooking, selection: Object.freeze({...checked.selection}), placeName: checked.place.name}));
    setRevision(value => value + 1);
  }

  const matchingPlaces = places.filter(place => (kind === "all" || (kind === "cafes" ? "focus" in place : !("focus" in place))) && `${place.name} ${place.area} ${place.address}`.toLocaleLowerCase("de").includes(search.toLocaleLowerCase("de")));
  const channelCounts = matchingPlaces.reduce((counts, place) => {
    counts.all++;
    counts[bookingChannel(place)]++;
    return counts;
  }, {all: 0, opentable: 0, business: 0, contact: 0});
  const items = matchingPlaces.filter(place => channel === "all" || bookingChannel(place) === channel);

  return jsx.jsxs(jsx.Fragment, {children: [
    jsx.jsx(PageHeading, {eyebrow: "Offiziell buchen", title: "Dein Tisch.", accent: "Direkt beim Betrieb.", description: "Buchungslinks, Karten mit Preisen und Kontaktwege – ohne Umweg und ohne Scheinreservierung."}),
    jsx.jsx(ReservationForm, {
      formRef, selection, method, errors, formError, snapshot, revision,
      onChange: changeSelection,
      onMethodChange: value => { clearPrepared(); setMethod(value); },
      onSubmit: submitSelection
    }),
    jsx.jsxs("section", {className: "official-bookings", "aria-label": "Offizielle Buchungs- und Kontaktlinks", children: [
      jsx.jsxs("div", {className: "official-bookings__notice", children: [jsx.jsx("strong", {children: "Tischreservierung oder Eventticket?"}), jsx.jsxs("p", {children: ["Restaurants und Cafés buchst du über die unten verlinkten Anbieter. Bei OpenTable prüfst du freie Tische direkt im Anbieterformular. Der Guide zeigt kein eigenes Live-Inventar. Verfügbarkeit, Endpreise und Buchungsbestätigung kommen ausschließlich vom jeweiligen Anbieter. Konzert-, Kultur- und Sporttickets findest du im ", jsx.jsx("a", {href: "/events/", children: "Eventkalender"}), "."]})]}),
      jsx.jsxs("div", {className: "official-bookings__filters", children: [
        jsx.jsxs("label", {children: [jsx.jsx("span", {children: "Restaurant oder Café suchen"}), jsx.jsx("input", {type: "search", value: search, onChange: event => setSearch(event.target.value), placeholder: "Name, Stadtteil oder Adresse …"})]}),
        jsx.jsxs("label", {children: [jsx.jsx("span", {children: "Auswahl"}), jsx.jsxs(HSVSelect, {value: kind, onChange: event => setKind(event.target.value), children: [jsx.jsx("option", {value: "all", children: "Alle Orte"}), jsx.jsx("option", {value: "restaurants", children: "Restaurants"}), jsx.jsx("option", {value: "cafes", children: "Cafés"})]})]}),
        jsx.jsxs("label", {children: [jsx.jsx("span", {children: "Buchungsweg"}), jsx.jsx(HSVSelect, {value: channel, onChange: event => setChannel(event.target.value), children: bookingChannels.map(option => jsx.jsx("option", {value: option.value, children: `${option.label} (${channelCounts[option.value]})`}, option.value))})]})
      ]}),
      jsx.jsx("p", {className: "official-bookings__count", "aria-live": "polite", "aria-atomic": "true", children: `${items.length} ${items.length === 1 ? "Ort" : "Orte"} · Links öffnen extern · keine Buchung im Guide`}),
      jsx.jsx("div", {className: "official-bookings__grid", children: items.map(place => {
        const booking = officialBookings[place.id];
        const isOpenTable = booking?.provider === "OpenTable";
        const routeLabel = bookingChannels.find(option => option.value === bookingChannel(place)).label;
        const menu = (officialMenus[place.id] || menuIndex[place.id])?.links?.[0];
        const phone = place.phone ? `tel:${place.phone.replace(/\s+/g, "")}` : null;
        const email = place.email ? `mailto:${place.email}` : null;
        return jsx.jsxs("article", {id: `book-${place.id}`, className: `official-booking-card${place.id === selection.placeId ? " is-selected" : ""}`, children: [
          jsx.jsxs("div", {className: "official-booking-card__head", children: [jsx.jsx("span", {children: `${"focus" in place ? "Café" : "Restaurant"} · ${place.area}`}), jsx.jsx("span", {className: "official-booking-card__price", children: place.price || "Preis beim Betrieb prüfen"})]}),
          jsx.jsx("h2", {children: place.name}),
          jsx.jsx("p", {className: "official-booking-card__address", children: place.address}),
          place.rating ? jsx.jsx(RatingStars, {...place.rating, size: 16}) : jsx.jsx("p", {className: "official-booking-card__muted", children: "Keine belastbare Gästebewertung hinterlegt"}),
          jsx.jsx("p", {className: "official-bookings__route", children: `Buchungsweg: ${routeLabel}`}),
          jsx.jsx("p", {className: "official-booking-card__note", children: booking?.note || (booking ? `Offizieller Buchungsweg über ${booking.provider}.` : place.website ? "Kein separates Buchungsformular verifiziert. Reservierungsmöglichkeiten bitte auf der Betriebswebsite oder direkt beim Betrieb prüfen." : "Kein offizielles Online-Buchungssystem verifiziert. Bitte telefonisch erfragen, ob Reservierungen möglich sind.")}),
          isOpenTable && jsx.jsx("small", {className: "official-bookings__availability", children: "Aktuelle Verfügbarkeit und Buchungsbestätigung erhältst du direkt im OpenTable-Formular. Der Guide zeigt kein eigenes Live-Inventar."}),
          jsx.jsxs("div", {className: "official-booking-card__actions", children: [
            booking ? jsx.jsx(ExternalLink, {href: booking.url, primary: true, children: isOpenTable ? "Freie Tische bei OpenTable prüfen ↗" : "Reservierung beim Betrieb öffnen ↗"}) : place.website ? jsx.jsx(ExternalLink, {href: place.website, primary: true, children: "Betriebswebsite ↗"}) : phone ? jsx.jsx(ExternalLink, {href: phone, primary: true, children: "Telefonisch anfragen"}) : null,
            menu && jsx.jsx(ExternalLink, {href: menu.url, children: "Karte & Preise ↗"}),
            phone && booking && jsx.jsx(ExternalLink, {href: phone, children: "Anrufen"}),
            email && jsx.jsx(ExternalLink, {href: email, children: "E-Mail"}),
            jsx.jsx("button", {type: "button", className: "hsv-reservation-form__button hsv-reservation-form__button--secondary hsv-reservation-form__card-select", onClick: () => selectPlace(place.id), children: "Im Formular auswählen"})
          ]}),
          !menu && jsx.jsx("small", {className: "official-booking-card__muted", children: "Keine aktuelle offizielle Onlinekarte belegt. Preise bitte direkt erfragen."})
        ]}, place.id);
      })}),
      items.length === 0 && jsx.jsx("p", {role: "status", children: "Keine passenden Orte gefunden. Bitte Suche oder Filter ändern."}),
      jsx.jsx("p", {className: "official-bookings__foot", children: "€-Symbole bezeichnen das Preisniveau, keinen Menüpreis. Konkrete Preise stehen in den Originalkarten oder im Buchungssystem. Die drei ergänzten Google-Werte sind Nutzerangaben vom 01.12.2026, nicht live verifiziert. Michelin-Auszeichnungen sind davon unabhängig. Kontaktlinks versenden keine Anfrage automatisch."})
    ]})
  ]});
}
