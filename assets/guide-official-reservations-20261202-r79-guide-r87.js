import { HSVSelect, HSVDateInput, HSVTimeInput } from "./guide-form-controls-20261202-r79-guide-r87.js";
import { F as IconFilterMenu } from "./FilterMenu-DYp1c6bu-20261202-r79-guide-r87.js";
import {r as React, j as jsx, R as restaurants, C as cafes, y as useLocationSearch} from "./core-DAZLcMxk-20261202-r83-guide-r87.js";
import {R as RatingStars} from "./RatingStars-W-Xhp9oB-20261202-r79-guide-r87.js";
import {P as PageHeading} from "./FilterMenu-DYp1c6bu-20261202-r79-guide-r87.js";
import {officialBookings, officialMenus} from "./guide-official-data-20261201-r65-guide-r87.js";
import {menuIndex} from "./guide-menu-index-20261201-r65-guide-r87.js";
import {todayBerlin, validateBookingSelection, getBookingMethods, prepareBooking, getBookingCapability, BOOKING_PROVIDERS} from "./guide-booking-adapters-20261201-r65-guide-r87.js";

const places = [...restaurants, ...cafes];
const bookingChannels = [
  {value: "all", label: "Alle"},
  ...BOOKING_PROVIDERS.map(provider => ({value: provider.key, label: provider.label})),
  {value: "business", label: "Betriebsformular"},
  {value: "contact", label: "Website & Kontakt"}
];
const fieldOrder = ["placeId", "date", "time", "guests"];
const fieldIds = Object.fromEntries(fieldOrder.map(key => [key, `hsv-reservation-${key}`]));

function bookingChannel(place) {
  const capability = getBookingCapability(place);
  if (capability.providerKey) return capability.providerKey;
  const booking = officialBookings[place.id];
  return booking ? "business" : "contact";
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

function bookingTimes(selection, now = new Date()) {
  return Array.from({length: 59}, (_, index) => {
    const total = 480 + index * 15;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }).filter(time => {
    const {errors} = validateBookingSelection({...selection, time}, places, now);
    return !errors.date && !errors.time;
  });
}

function bookingStepErrors(selection, step, now = new Date()) {
  const checked = validateBookingSelection(selection, places, now);
  const keys = step === 1 ? ['placeId'] : fieldOrder;
  return Object.fromEntries(keys.filter(key => checked.errors[key]).map(key => [key, checked.errors[key]]));
}

function bookingAction(booking) {
  if (!booking?.ok) return 'Buchungsweg vorbereiten';
  if (booking.method === 'opentable') return 'Weiter zu OpenTable';
  if (booking.href?.startsWith('tel:')) return 'Betrieb anrufen';
  if (booking.href?.startsWith('mailto:')) return 'E-Mail an den Betrieb';
  if (booking.providerKey) return `Weiter zu ${booking.provider}`;
  return 'Zur Restaurantwebsite';
}

function rankBookingPlaces(items) {
  return [...items].sort((a, b) =>
    (Number(b.rating?.score) || 0) - (Number(a.rating?.score) || 0)
    || (Number(b.rating?.count) || 0) - (Number(a.rating?.count) || 0)
    || a.name.localeCompare(b.name, 'de'));
}

function PlacePhoto({place}) {
  const [failed, setFailed] = React.useState(false);
  return jsx.jsx('span', {className: 'booking-place-photo', 'aria-hidden': true,
    children: place.photo && !failed
      ? jsx.jsx('img', {src: place.photo, alt: '', loading: 'lazy', onError: () => setFailed(true)})
      : 'focus' in place ? 'Café' : 'Ort'
  });
}

function PlacePicker({value, onChange, error}) {
  const [query, setQuery] = React.useState('');
  const [expanded, setExpanded] = React.useState(!value);
  const skipSearchFocus = React.useRef(false);
  const selected = places.find(place => place.id === value);
  const matches = places.filter(place => `${place.name} ${place.area}`.toLocaleLowerCase('de')
    .includes(query.trim().toLocaleLowerCase('de')));
  return jsx.jsxs('div', {className: 'booking-place-picker', onKeyDown: event => {
    if (event.key === 'Escape') {
      event.preventDefault(); setExpanded(false);
      skipSearchFocus.current = !selected;
      focusSoon(() => document.getElementById(selected ? 'booking-place-selected' : fieldIds.placeId)?.focus());
    }
  }, children: [
    jsx.jsx('input', {type: 'hidden', name: 'placeId', value}),
    selected && jsx.jsxs('button', {
      type: 'button', id: 'booking-place-selected', className: 'booking-place-option', 'aria-expanded': expanded,
      'aria-controls': 'booking-place-results', onClick: () => setExpanded(open => !open),
      children: [jsx.jsx(PlacePhoto, {place: selected}, selected.id),
        jsx.jsxs('span', {children: [jsx.jsx('strong', {children: selected.name}),
          jsx.jsx('span', {children: `${selected.area} · Ort ändern`})]})]
    }),
    jsx.jsx('input', {id: fieldIds.placeId, type: 'search', value: query,
      placeholder: 'Name oder Stadtteil suchen …', 'aria-label': 'Restaurant oder Café suchen',
      'aria-invalid': !!error, 'aria-describedby': error ? `${fieldIds.placeId}-error` : undefined,
      'aria-controls': 'booking-place-results', onFocus: () => {
        if (!skipSearchFocus.current) setExpanded(true);
        skipSearchFocus.current = false;
      },
      onChange: event => { setQuery(event.target.value); setExpanded(true); }}),
    jsx.jsxs('div', {id: 'booking-place-results', hidden: !expanded,
      className: 'booking-place-results', children: [
        jsx.jsx('button', {type: 'button', className: 'booking-place-close',
          onClick: () => {
            setExpanded(false);
            skipSearchFocus.current = !selected;
            focusSoon(() => document.getElementById(selected ? 'booking-place-selected' : fieldIds.placeId)?.focus());
          }, children: 'Auswahl schließen'}),
        jsx.jsx('p', {role: 'status', children: `${matches.length} passende Orte`}),
        ...matches.map(place => jsx.jsxs('button', {
          type: 'button', className: 'booking-place-option', 'aria-pressed': value === place.id,
          onClick: () => {
            onChange(place.id); setQuery(''); setExpanded(false);
            focusSoon(() => document.getElementById('booking-place-selected')?.focus());
          },
          children: [jsx.jsx(PlacePhoto, {place}),
            jsx.jsxs('span', {children: [jsx.jsx('strong', {children: place.name}),
              jsx.jsx('span', {children: place.area})]})]
        }, place.id))
      ]})
  ]});
}

function OfficialBookingCard({place, selected, onSelect}) {
  const booking = officialBookings[place.id];
  const capability = getBookingCapability(place);
  const routeLabel = bookingChannels.find(option => option.value === bookingChannel(place)).label;
  const menu = (officialMenus[place.id] || menuIndex[place.id])?.links?.[0];
  const phone = place.phone ? `tel:${place.phone.replace(/\s+/g, "")}` : null;
  const email = place.email ? `mailto:${place.email}` : null;
  return jsx.jsxs('article', {id: `book-${place.id}`, className: `official-booking-card${selected ? ' is-selected' : ''}`, children: [
    jsx.jsxs('div', {className: 'official-booking-card__intro', children: [
      jsx.jsx(PlacePhoto, {place}),
      jsx.jsxs('div', {children: [
        jsx.jsxs('div', {className: 'official-booking-card__head', children: [
          jsx.jsx('span', {children: `${'focus' in place ? 'Café' : 'Restaurant'} · ${place.area}`}),
          jsx.jsx('span', {className: 'official-booking-card__price', children: place.price || 'Preis unbekannt'})
        ]}),
        jsx.jsx('h2', {children: place.name})
      ]})
    ]}),
    place.rating ? jsx.jsx(RatingStars, {...place.rating, size: 14}) : jsx.jsx('p', {className: 'official-booking-card__muted', children: 'Bewertung nicht hinterlegt'}),
    jsx.jsx('p', {className: 'official-bookings__route', children: `${routeLabel}${capability.providerKey ? ' · Anbieter erkannt' : ''}`}),
    jsx.jsx('p', {className: 'official-bookings__availability', children: capability.providerKey
      ? 'Tischverfügbarkeit nur extern · keine Live-API verbunden'
      : 'Tischverfügbarkeit unbekannt · kein Anbieter sicher erkannt'}),
    jsx.jsxs('div', {className: 'official-booking-card__actions', children: [
      booking ? jsx.jsx(ExternalLink, {href: booking.url, primary: true, children: capability.providerKey ? `${capability.providerLabel} beim Betrieb öffnen ↗` : 'Reservieren ↗'}) : place.website ? jsx.jsx(ExternalLink, {href: place.website, primary: true, children: capability.providerKey ? `${capability.providerLabel} öffnen ↗` : 'Website ↗'}) : phone ? jsx.jsx(ExternalLink, {href: phone, primary: true, children: 'Anrufen'}) : null,
      jsx.jsx('button', {type: 'button', className: 'hsv-reservation-form__button hsv-reservation-form__button--secondary hsv-reservation-form__card-select', onClick: () => onSelect(place.id), children: 'Auswählen'})
    ]}),
    jsx.jsxs('details', {className: 'official-booking-card__details', children: [
      jsx.jsx('summary', {children: 'Kontakt & Details'}),
      jsx.jsx('p', {className: 'official-booking-card__address', children: place.address}),
      jsx.jsx('p', {className: 'official-booking-card__note', children: booking?.note || (booking ? `Offizieller Buchungsweg über ${booking.provider}.` : 'Reservierungsmöglichkeiten bitte auf der Betriebswebsite oder direkt beim Betrieb prüfen.')}),
      jsx.jsx('p', {className: 'official-bookings__availability', children: capability.notice}),
      capability.sourceUrl && jsx.jsx(ExternalLink, {href: capability.sourceUrl,
        children: capability.checkedAt ? `Anbieterbeleg · geprüft ${capability.checkedAt} ↗` : 'Anbieterbeleg ansehen ↗'}),
      jsx.jsxs('div', {className: 'official-booking-card__actions', children: [
        menu && jsx.jsx(ExternalLink, {href: menu.url, children: 'Karte & Preise ↗'}),
        phone && jsx.jsx(ExternalLink, {href: phone, children: 'Anrufen'}),
        email && jsx.jsx(ExternalLink, {href: email, children: 'E-Mail'})
      ]}),
      !menu && jsx.jsx('small', {className: 'official-booking-card__muted', children: 'Keine aktuelle offizielle Onlinekarte belegt. Preise bitte direkt erfragen.'})
    ]})
  ]});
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

function ReservationForm({formRef, selection, method, errors, formError, snapshot, revision, step, onChange, onMethodChange, onStepChange, onEdit, onSubmit}) {
  const place = places.find(item => item.id === selection.placeId) || null;
  const methods = getBookingMethods(place);
  const capability = getBookingCapability(place);
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  const times = bookingTimes(selection, now);
  const prepared = prepareBooking(place, selection, method);
  function accessibility(key, hint) {
    return {
      id: fieldIds[key], name: key, required: true,
      'aria-invalid': errors[key] ? 'true' : undefined,
      'aria-describedby': [hint, errors[key] ? `${fieldIds[key]}-error` : ''].filter(Boolean).join(' ') || undefined
    };
  }
  function fieldError(key) {
    return errors[key] && jsx.jsx('span', {id: `${fieldIds[key]}-error`, role: 'alert', className: 'hsv-reservation-form__error', children: errors[key]});
  }
  return jsx.jsxs('section', {className: 'hsv-reservation-form', 'aria-labelledby': 'hsv-reservation-title', children: [
    jsx.jsxs('ol', {className: 'hsv-reservation-form__steps', 'aria-label': 'Reservierung in drei Schritten', children: [
      jsx.jsx('li', {className: step === 1 ? 'is-active' : step > 1 ? 'is-done' : '', children: '1 · Ort'}),
      jsx.jsx('li', {className: step === 2 ? 'is-active' : step > 2 ? 'is-done' : '', children: '2 · Termin & Personen'}),
      jsx.jsx('li', {className: step === 3 ? 'is-active' : '', children: '3 · Buchungsweg'})
    ]}),
    jsx.jsx('h2', {id: 'hsv-reservation-title', children: 'Dein Wunschtermin'}),
    jsx.jsx('p', {className: 'hsv-reservation-form__intro', children: 'Ort und Wünsche wählen. Reservieren kannst du anschließend direkt beim Anbieter.'}),
    place && jsx.jsx('p', {className: 'hsv-reservation-form__notice', role: 'status',
      children: `${capability.providerKey ? `Erkannter Anbieter: ${capability.providerLabel}. ` : ''}${capability.notice}${capability.groupWidget ? ' Das Original-Gruppenwidget kann mehrere Betriebe enthalten.' : ''}`}),
    jsx.jsx('div', {className: 'booking-live-summary', 'aria-label': 'Deine Auswahl bearbeiten', children: [
      ['placeId', 'Ort', place?.name || 'Noch auswählen'],
      ['date', 'Datum', selection.date ? selection.date.split('-').reverse().join('.') : 'Noch auswählen'],
      ['time', 'Wunschzeit', selection.time ? `${selection.time} Uhr` : 'Noch auswählen'],
      ['guests', 'Personen', String(selection.guests)]
    ].map(([key, label, value]) => jsx.jsxs('button', {
      type: 'button', onClick: () => onEdit(key), 'aria-label': `${label} ändern: ${value}`,
      children: [jsx.jsx('span', {children: label}), jsx.jsx('strong', {children: value}),
        jsx.jsx('span', {children: 'Ändern'})]
    }, key))}),
    jsx.jsxs('form', {ref: formRef, noValidate: true, 'data-step': step, onSubmit, 'aria-describedby': 'hsv-reservation-time-help hsv-reservation-privacy', children: [
      jsx.jsxs('div', {className: 'hsv-reservation-form__fields', children: [
        jsx.jsxs('div', {className: 'hsv-reservation-form__field hsv-reservation-form__field--place', children: [
          jsx.jsx('label', {htmlFor: fieldIds.placeId, children: 'Restaurant oder Café'}),
          jsx.jsx(PlacePicker, {value: selection.placeId, error: errors.placeId,
            onChange: value => onChange('placeId', value)}), fieldError('placeId')
        ]}),
        jsx.jsxs('div', {className: 'hsv-reservation-form__field hsv-reservation-form__field--appointment', children: [
          jsx.jsx('label', {htmlFor: fieldIds.date, children: 'Datum'}),
          jsx.jsx(HSVDateInput, {...accessibility('date'), min: todayBerlin(), value: selection.date, onChange: event => onChange('date', event.target.value)}), fieldError('date')
        ]}),
        jsx.jsxs('div', {className: 'hsv-reservation-form__field hsv-reservation-form__field--appointment', children: [
          jsx.jsx('label', {htmlFor: fieldIds.time, children: 'Wunschzeit'}),
          jsx.jsxs(HSVSelect, {...accessibility('time', 'hsv-reservation-time-help'), value: times.includes(selection.time) ? selection.time : '', onChange: event => onChange('time', event.target.value), children: [jsx.jsx('option', {value: '', children: 'Zeit auswählen'}), ...times.map(value => jsx.jsx('option', {value, children: value}, value))]}),
          jsx.jsx('div', {className: 'booking-quick-times', 'aria-label': 'Häufige Wunschzeiten',
            children: ['12:00', '18:00', '18:30', '19:00', '20:00'].filter(time => times.includes(time)).map(time =>
              jsx.jsx('button', {type: 'button', 'aria-pressed': selection.time === time,
                onClick: () => onChange('time', time), children: time}, time))}),
          times.length === 0 && jsx.jsx('p', {role: 'status', children: 'Für dieses Datum sind keine zukünftigen Wunschzeiten auswählbar. Bitte ein späteres Datum wählen.'}),
          fieldError('time')
        ]}),
        jsx.jsxs('div', {className: 'hsv-reservation-form__field hsv-reservation-form__field--appointment', children: [
          jsx.jsx('label', {htmlFor: fieldIds.guests, children: 'Personen'}),
          jsx.jsxs('div', {id: fieldIds.guests, tabIndex: -1, className: 'hsv-reservation-guests-stepper', role: 'group', 'aria-label': 'Personenzahl einstellen', children: [jsx.jsx('button', {type: 'button', className: 'hsv-reservation-guests-stepper__button', onClick: () => onChange('guests', String(Math.max(1, Number(selection.guests) - 1))), disabled: Number(selection.guests) <= 1, 'aria-label': 'Eine Person weniger', children: '−'}), jsx.jsxs('span', {className: 'hsv-reservation-guests-stepper__value', children: [jsx.jsx('strong', {children: selection.guests}), jsx.jsx('small', {children: Number(selection.guests) === 1 ? 'Person' : 'Personen'})]}), jsx.jsx('button', {type: 'button', className: 'hsv-reservation-guests-stepper__button', onClick: () => onChange('guests', String(Math.min(8, Number(selection.guests) + 1))), disabled: Number(selection.guests) >= 8, 'aria-label': 'Eine Person mehr', children: '+'})]}), fieldError('guests')
        ]})
      ]}),
      jsx.jsx('p', {id: 'hsv-reservation-time-help', className: 'hsv-reservation-form__hint', children: 'Hamburger Ortszeit (MEZ/MESZ). Wunschzeit, keine bestätigte Verfügbarkeit.'}),
      jsx.jsxs('details', {className: 'hsv-reservation-form__method-disclosure', children: [
        jsx.jsx('summary', {children: `Buchungsweg: ${methods.find(option => option.key === method)?.label || 'Automatisch'} · ändern`}),
        jsx.jsxs('fieldset', {className: 'hsv-reservation-form__methods', children: [
          jsx.jsx('legend', {children: 'Passenden Buchungsweg wählen'}),
          jsx.jsx('div', {className: 'hsv-reservation-form__method-grid', children: methods.map(option => jsx.jsxs('div', {className: `hsv-reservation-form__method${option.enabled ? '' : ' hsv-reservation-form__method--disabled'}`, children: [
            jsx.jsxs('label', {htmlFor: `hsv-reservation-method-${option.key}`, children: [
              jsx.jsx('input', {id: `hsv-reservation-method-${option.key}`, type: 'radio', name: 'bookingMethod', value: option.key, checked: method === option.key, disabled: !option.enabled, 'aria-describedby': `hsv-reservation-reason-${option.key}`, onChange: () => onMethodChange(option.key)}),
              jsx.jsx('span', {children: option.label})
            ]}),
            jsx.jsx('small', {id: `hsv-reservation-reason-${option.key}`, children: option.reason})
          ]}, option.key))})
        ]})
      ]}),
      formError && jsx.jsx('p', {id: 'hsv-reservation-form-error', role: 'alert', tabIndex: -1, className: 'hsv-reservation-form__error', children: formError}),
      jsx.jsxs('div', {className: `hsv-reservation-form__step-actions hsv-reservation-form__step-actions--${step}`, children: [
        step > 1 && jsx.jsx('button', {type: 'button', className: 'hsv-reservation-form__button hsv-reservation-form__button--secondary', onClick: () => onStepChange(step - 1), children: 'Zurück'}),
        step < 3 && jsx.jsx('button', {type: 'button', className: 'hsv-reservation-form__button', onClick: () => onStepChange(step + 1), children: step === 1 ? 'Weiter zu Termin & Personen' : 'Weiter zum Buchungsweg'}),
        step === 3 && jsx.jsx('button', {type: 'submit', className: 'hsv-reservation-form__button', children: `${bookingAction(prepared)} ↗`}),
        jsx.jsx('small', {id: 'hsv-reservation-privacy', className: 'hsv-reservation-form__hint', children: 'Keine Buchung im Guide. Keine persönlichen Daten.'})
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
  const [step, setStep] = React.useState(1);
  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState("");
  const [snapshot, setSnapshot] = React.useState(null);
  const [revision, setRevision] = React.useState(0);
  const formRef = React.useRef(null);

  function focusField(key) {
    focusSoon(() => {
      const node = document.getElementById(fieldIds[key]);
      (node?.matches('input:not([hidden]), button') ? node
        : node?.querySelector('button, input:not([hidden])') || node)?.focus();
    });
  }
  function editField(key) {
    setStep(key === 'placeId' ? 1 : 2);
    setSnapshot(null);
    focusField(key);
  }
  function changeStep(value) {
    if (value > step) {
      const nextErrors = bookingStepErrors(selection, step);
      setErrors(nextErrors);
      const first = fieldOrder.find(key => nextErrors[key]);
      if (first) { editField(first); return; }
    }
    setStep(Math.max(1, Math.min(3, value)));
    focusSoon(() => {
      if (value === 1) focusField('placeId');
      else if (value === 2) focusField('date');
      else formRef.current?.querySelector('.hsv-reservation-form__method-disclosure summary')?.focus();
    });
  }

  function clearPrepared() {
    setSnapshot(null);
    setErrors({});
    setFormError("");
  }
  function changeSelection(key, value) {
    clearPrepared();
    setSelection(previous => {
      const next = {...previous, [key]: value};
      if (key === 'date' && !bookingTimes(next).includes(next.time)) next.time = '';
      return next;
    });
    if (key === "placeId") { setMethod("auto"); setStep(1); }
  }
  function focusForm() {
    focusSoon(() => {
      const form = formRef.current;
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      form?.scrollIntoView({block: "start", behavior: reduceMotion ? "auto" : "smooth"});
      document.getElementById(fieldIds.placeId)?.focus({preventScroll: true});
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
    if (step < 3) { changeStep(step + 1); return; }
    clearPrepared();
    const checked = validateBookingSelection(selection, places);
    if (!checked.valid) {
      setErrors(checked.errors);
      const firstInvalid = fieldOrder.find(key => checked.errors[key]);
      editField(firstInvalid);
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
    // A deliberate, validated click opens only the verified provider link.
    // The visible result retains a fallback link if the browser blocks a new tab.
    if (/^https?:/i.test(booking.href)) window.open(booking.href, '_blank', 'noopener,noreferrer');
    else window.location.href = booking.href;
  }

  const matchingPlaces = places.filter(place => (kind === "all" || (kind === "cafes" ? "focus" in place : !("focus" in place))) && `${place.name} ${place.area} ${place.address}`.toLocaleLowerCase("de").includes(search.toLocaleLowerCase("de")));
  const channelCounts = matchingPlaces.reduce((counts, place) => {
    counts.all++;
    counts[bookingChannel(place)]++;
    return counts;
  }, Object.fromEntries(bookingChannels.map(option => [option.value, 0])));
  const channelOptions = bookingChannels.filter(option => option.value === 'all' || option.value === channel || channelCounts[option.value] > 0);
  const items = rankBookingPlaces(matchingPlaces.filter(place => channel === "all" || bookingChannel(place) === channel));
  const renderCard = place => jsx.jsx(OfficialBookingCard, {
    place, selected: place.id === selection.placeId, onSelect: selectPlace
  }, place.id);

  return jsx.jsxs(jsx.Fragment, {children: [
    jsx.jsx("div", {className: "official-bookings__heading", children: jsx.jsx("h1", {children: "Reservierung"})}),
    jsx.jsx(ReservationForm, {
      formRef, selection, method, errors, formError, snapshot, revision, step,
      onChange: changeSelection,
      onStepChange: changeStep, onEdit: editField,
      onMethodChange: value => { clearPrepared(); setMethod(value); },
      onSubmit: submitSelection
    }),
    jsx.jsxs("section", {className: "official-bookings", "aria-label": "Offizielle Buchungs- und Kontaktlinks", children: [
      jsx.jsxs("p", {className: "official-bookings__notice", children: ["Alle 30 Orte · Buchung und Bestätigung beim Anbieter. ", jsx.jsx("a", {href: "/events", children: "Eventtickets"})]}),
      jsx.jsxs('details', {className: 'official-bookings__providers', children: [
        jsx.jsx('summary', {children: 'Buchungsanbieter & Verbindungsstatus'}),
        jsx.jsx('p', {children: 'Kostenlose Erkennung vorhandener Links und dokumentierter Widgets, keine Live-Tisch-API. Gebühren oder Kontingente des Anbieters sind davon unabhängig. Neue Anbieter werden nicht allein durch ihre Erkennung freigeschaltet.'}),
        jsx.jsx('ul', {children: BOOKING_PROVIDERS.map(provider => {
          const count = places.filter(place => getBookingCapability(place).providerKey === provider.key).length;
          return jsx.jsx('li', {children: `${provider.label}: ${count ? `${count} Ort${count === 1 ? '' : 'e'} erkannt` : 'kein belegter Link im Guide'} · keine Live-API verbunden`}, provider.key);
        })})
      ]}),
      jsx.jsxs("div", {className: "official-bookings__filters", children: [
        jsx.jsxs("label", {children: [jsx.jsx("span", {children: "Restaurant oder Café suchen"}), jsx.jsx("input", {type: "search", value: search, onChange: event => setSearch(event.target.value), placeholder: "Name, Stadtteil oder Adresse …"})]}),
        jsx.jsx(IconFilterMenu, {label: "Auswahl", options: ["Alle", "Restaurants", "Cafés"],
          selected: [kind === "all" ? "Alle" : kind === "restaurants" ? "Restaurants" : "Cafés"],
          onChange: values => setKind(values[0] === "Restaurants" ? "restaurants" : values[0] === "Cafés" ? "cafes" : "all")}),
        jsx.jsx(IconFilterMenu, {label: "Buchungsweg",
          options: channelOptions.map(option => option.value === "all" ? "Alle" : `${option.label} (${channelCounts[option.value]})`),
          selected: [channel === "all" ? "Alle" : `${bookingChannels.find(option => option.value === channel)?.label} (${channelCounts[channel]})`],
          onChange: values => setChannel(bookingChannels.find(option => values[0] === `${option.label} (${channelCounts[option.value]})`)?.value || "all")})
      ]}),
      jsx.jsx("p", {className: "official-bookings__count", "aria-live": "polite", "aria-atomic": "true", children: `${items.length} ${items.length === 1 ? "Ort" : "Orte"} · Links öffnen extern · keine Buchung im Guide`}),
      jsx.jsx('p', {className: 'official-bookings__ranking', children: 'Die 6 bestbewerteten Orte dieser Auswahl · gespeicherte Guide-Bewertungen, keine Live-Rangliste.'}),
      jsx.jsx("div", {className: "official-bookings__grid", children: items.slice(0, 6).map(renderCard)}),
      items.length > 6 && jsx.jsxs('details', {className: 'official-bookings__more', key: `${search}-${kind}-${channel}`,
        onKeyDown: event => {
          if (event.key === 'Escape') {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }
        }, children: [
          jsx.jsx('summary', {children: `Weitere ${items.length - 6} Orte anzeigen`}),
          jsx.jsx('div', {className: 'official-bookings__grid', children: items.slice(6).map(renderCard)})
        ]}),
      items.length === 0 && jsx.jsx("p", {role: "status", children: "Keine passenden Orte gefunden. Bitte Suche oder Filter ändern."}),
      jsx.jsx("p", {className: "official-bookings__foot", children: "€-Symbole bezeichnen das Preisniveau, keinen Menüpreis. Konkrete Preise stehen in den Originalkarten oder im Buchungssystem. Die drei ergänzten Google-Werte sind Nutzerangaben vom 01.12.2026, nicht live verifiziert. Michelin-Auszeichnungen sind davon unabhängig. Kontaktlinks versenden keine Anfrage automatisch."})
    ]})
  ]});
}
