/**
 * Standalone Event dialog for the existing, unbundled Vite export.
 * Mount directly inside Suspense, NOT inside a second dialog/overlay.
 * The callback onToggleFavorite is the parent's event-bound, no-argument callback.
 */
import { HSVSelect, HSVDateInput, HSVTimeInput } from "./guide-form-controls-20261202-r79-guide-r87.js";
import { r as React, j as jsxRuntime } from "./core-DAZLcMxk-20261202-r83-guide-r87.js";
import { normalizeEvent, safeEventUrl, formatUpdatedAt } from "./guide-events-data-20261201-r65-guide-r87.js";
import { calendarTiming, downloadEventCalendar } from "./guide-event-calendar-20261201-r65-guide-r87.js";

const { jsx, jsxs } = jsxRuntime;
const THEME_KEYS = ["hsv-guide-event-theme-v1"];
const REMINDERS = [[0, "Ohne"], [15, "15 Min"], [30, "30 Min"], [60, "60 Min"], [1440, "1 Tag"]];
const clockFormat = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});
const dateFormat = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long", year: "numeric"
});
const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit"
});

// A native ES module cannot import CSS as JavaScript. Load this scoped sheet once.
if (typeof document !== "undefined" && !document.querySelector("link[data-hsev-detail-styles]")) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("./guide-event-detail-20261201-r65.css", import.meta.url).href;
  link.dataset.hsevDetailStyles = "true";
  document.head.appendChild(link);
}

function plain(value) {
  return typeof value === "string" ? value.trim() : "";
}

function explicitValue(event, key) {
  return event?.[key] ?? event?.raw?.[key];
}

function eventTheme() {
  if (typeof window === "undefined") return "light";
  try {
    for (const key of THEME_KEYS) {
      const choice = localStorage.getItem(key);
      if (choice === "light" || choice === "dark") return choice;
      if (choice === "system") break;
    }
  } catch { /* Private browsing may deny storage; system preference still works. */ }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function useEventTheme() {
  const [theme, setTheme] = React.useState(eventTheme);
  React.useEffect(() => {
    const update = () => setTheme(eventTheme());
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    media?.addEventListener?.("change", update);
    window.addEventListener("storage", update);
    window.addEventListener("hsev-theme-change", update);
    window.addEventListener("hsev-theme", update);
    // A same-tab localStorage change has no storage event. The Event page's
    // data-theme mutation is an additional signal, without changing global theme.
    const observer = typeof MutationObserver === "function" ? new MutationObserver(update) : null;
    observer?.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-theme", "data-hsev-theme"] });
    return () => {
      media?.removeEventListener?.("change", update);
      window.removeEventListener("storage", update);
      window.removeEventListener("hsev-theme-change", update);
      window.removeEventListener("hsev-theme", update);
      observer?.disconnect();
    };
  }, []);
  return theme;
}

function focusableElements(dialog) {
  return [...dialog.querySelectorAll("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")]
    .filter(element => !element.hidden && element.getAttribute("aria-hidden") !== "true" &&
      !element.closest("[inert]") && element.getClientRects().length > 0 && element.tabIndex >= 0);
}

/** Inert only siblings along the dialog's ancestor path, never its own ancestor. */
function isolateDialog(overlay) {
  const previous = [];
  let node = overlay;
  while (node?.parentElement) {
    const parent = node.parentElement;
    for (const sibling of parent.children) {
      if (sibling === node || ["SCRIPT", "STYLE", "LINK"].includes(sibling.tagName)) continue;
      previous.push({ element: sibling, inert: sibling.getAttribute("inert"), hidden: sibling.getAttribute("aria-hidden") });
      sibling.setAttribute("inert", "");
      sibling.setAttribute("aria-hidden", "true");
    }
    if (parent === document.body) break;
    node = parent;
  }
  return () => {
    for (const entry of previous.reverse()) {
      if (entry.inert === null) entry.element.removeAttribute("inert");
      else entry.element.setAttribute("inert", entry.inert);
      if (entry.hidden === null) entry.element.removeAttribute("aria-hidden");
      else entry.element.setAttribute("aria-hidden", entry.hidden);
    }
  };
}

function useModal(overlayRef, dialogRef, closeRef, initialFocusRef) {
  React.useEffect(() => {
    const dialog = dialogRef.current;
    const overlay = overlayRef.current;
    if (!dialog || !overlay) return undefined;
    const before = document.activeElement;
    const body = document.body;
    const root = document.documentElement;
    const styles = { bodyOverflow: body.style.overflow, rootOverflow: root.style.overflow, padding: body.style.paddingRight };
    const gap = Math.max(0, window.innerWidth - root.clientWidth);
    if (gap > 0) body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight || "0") + gap}px`;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    const release = isolateDialog(overlay);
    const focusFirst = () => (focusableElements(dialog)[0] || dialog).focus({ preventScroll: true });
    (initialFocusRef.current || dialog).focus({ preventScroll: true });

    const keydown = key => {
      if (key.key === "Escape") {
        key.preventDefault();
        key.stopPropagation();
        closeRef.current?.();
      } else if (key.key === "Tab") {
        const elements = focusableElements(dialog);
        if (elements.length === 0) {
          key.preventDefault();
          dialog.focus({ preventScroll: true });
          return;
        }
        const first = elements[0];
        const last = elements[elements.length - 1];
        const outsideTabOrder = !elements.includes(document.activeElement);
        if (key.shiftKey && (document.activeElement === first || outsideTabOrder)) {
          key.preventDefault();
          last.focus();
        } else if (!key.shiftKey && (document.activeElement === last || outsideTabOrder)) {
          key.preventDefault();
          first.focus();
        }
      }
    };
    const keepFocus = focus => {
      if (!dialog.contains(focus.target)) focusFirst();
    };
    document.addEventListener("keydown", keydown, true);
    document.addEventListener("focusin", keepFocus, true);
    return () => {
      document.removeEventListener("keydown", keydown, true);
      document.removeEventListener("focusin", keepFocus, true);
      release();
      body.style.overflow = styles.bodyOverflow;
      root.style.overflow = styles.rootOverflow;
      body.style.paddingRight = styles.padding;
      if (before?.isConnected && typeof before.focus === "function") before.focus({ preventScroll: true });
    };
  }, []);
}

function imageSource(value) {
  const source = plain(value);
  if (!source || /[\u0000-\u0020\u007f]/.test(source)) return "";
  // These files are the legacy category illustrations, not evidence of an event.
  if (/\/images\/events\/(?:alster-sound|kunstmeile|deichkino|streetfood)(?:[.-]|$)/i.test(source)) return "";
  if (/^(?:\/[^/]|\.\/)/.test(source)) return source;
  return safeEventUrl(source) || "";
}

function eventImages(event) {
  const supplied = Array.isArray(event.images) ? event.images : [];
  const fallback = [
    ...(Array.isArray(explicitValue(event, "gallery")) ? explicitValue(event, "gallery") : []),
    explicitValue(event, "photo")
  ].filter(Boolean).map(src => ({ src, credit: explicitValue(event, "photoTag"), alt: explicitValue(event, "photoAlt") }));
  const result = new Map();
  for (const candidate of supplied.length ? supplied : fallback) {
    const image = typeof candidate === "string" ? { src: candidate } : candidate;
    if (!image || typeof image !== "object") continue;
    const credit = plain(image.credit);
    if (/symbolbild|symbolfoto|illustration|platzhalter|placeholder|stock\s*foto/i.test(credit)) continue;
    if (image.src === explicitValue(event, "photo") && /symbolbild|symbolfoto|illustration/i.test(plain(explicitValue(event, "photoTag")))) continue;
    const src = imageSource(image.src);
    if (src && !result.has(src)) result.set(src, { src, credit, alt: plain(image.alt) || plain(event.title) || "Veranstaltungsfoto" });
  }
  return [...result.values()].slice(0, 5);
}

function Gallery({ event }) {
  const images = React.useMemo(() => eventImages(event), [event]);
  const [active, setActive] = React.useState(0);
  const [failed, setFailed] = React.useState(() => new Set());
  React.useEffect(() => { setActive(0); setFailed(new Set()); }, [event.instanceId, event.id]);
  const visible = images.filter(image => !failed.has(image.src));
  const index = Math.min(active, Math.max(0, visible.length - 1));
  const image = visible[index];
  if (!image) return jsx("p", { className: "hsev-detail-photo-empty", children: "Keine belegten Veranstaltungsfotos verfügbar." });
  const failure = src => setFailed(previous => new Set([...previous, src]));
  const move = step => setActive((index + step + visible.length) % visible.length);
  return jsxs("section", {
    className: "hsev-detail-gallery", "aria-label": "Veranstaltungsfotos", children: [
      jsxs("figure", { className: "hsev-detail-figure", children: [
        jsx("img", { className: "hsev-detail-photo", src: image.src, alt: image.alt, width: 720, height: 240,
          decoding: "async", referrerPolicy: "no-referrer", onError: () => failure(image.src) }),
        (image.credit || visible.length > 1) && jsxs("figcaption", {
          className: "hsev-detail-caption", children: [
            jsx("span", { children: image.credit || "Foto aus der Veranstaltungsquelle" }),
            visible.length > 1 && jsx("span", { "aria-live": "polite", "aria-atomic": "true", children: `${index + 1} / ${visible.length}` })
          ]
        })
      ] }),
      visible.length > 1 && jsxs("div", { className: "hsev-detail-gallery-controls", children: [
        jsx("button", { type: "button", className: "hsev-detail-icon-button", onClick: () => move(-1), "aria-label": "Vorheriges Foto", children: "‹" }),
        jsx("div", { className: "hsev-detail-thumbnails", children: visible.map((item, itemIndex) => jsx("button", {
          type: "button", className: "hsev-detail-thumbnail", onClick: () => setActive(itemIndex),
          "aria-label": `Foto ${itemIndex + 1} anzeigen`, "aria-pressed": itemIndex === index,
          children: jsx("img", { src: item.src, alt: "", width: 52, height: 38, loading: "lazy", decoding: "async",
            referrerPolicy: "no-referrer", onError: () => failure(item.src) })
        }, item.src)) }),
        jsx("button", { type: "button", className: "hsev-detail-icon-button", onClick: () => move(1), "aria-label": "Nächstes Foto", children: "›" })
      ] })
    ]
  });
}

function addressLabel(event, original) {
  const address = explicitValue(event, "address") || explicitValue(original, "address");
  if (typeof address === "string" && address.trim()) return address.trim();
  if (address && typeof address === "object") {
    const parts = [address.street, address.houseNumber, address.postcode ?? address.postalCode, address.city].map(plain).filter(Boolean);
    if (parts.length) return parts.join(" ");
  }
  return "";
}

function eventPrice(event) {
  const info = event.priceInfo;
  if (info?.status === "free") return "Kostenlos";
  const original = plain(explicitValue(event, "price"));
  if (info?.status !== "unknown" && typeof info?.amount === "number" && Number.isFinite(info.amount) && info.amount >= 0) {
    if (original && /\d/.test(original)) return original;
    return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(info.amount);
  }
  if (original && !/unbekannt|keine?\s+angab|auf\s+anfrage|siehe|prüfen/i.test(original) && /\d\s*(?:€|EUR\b|Euro\b)/i.test(original)) return original;
  return "Preis unbekannt";
}

function eventDate(event, timing) {
  if (timing.dateISO) return dateFormat.format(new Date(`${timing.dateISO}T12:00:00Z`));
  return plain(event.dateLabel) || "Datum unbekannt";
}

function eventTime(event, timing) {
  if (!timing.hasTime) {
    if (!timing.canExport && plain(event.time)) return `${event.time} · Zeitangabe bitte prüfen`;
    return "Uhrzeit unbekannt · beim Veranstalter prüfen";
  }
  const start = clockFormat.format(new Date(timing.startMs));
  if (timing.endMs === null) return `${start} Uhr · Ende unbekannt`;
  const end = clockFormat.format(new Date(timing.endMs));
  const overnight = dayFormat.format(new Date(timing.startMs)) !== dayFormat.format(new Date(timing.endMs));
  const endNote = overnight ? (timing.endMs - timing.startMs < 86400000 ? " (Ende am Folgetag)" :
    ` (Ende ${dateFormat.format(new Date(timing.endMs))})`) : "";
  return `${start}–${end} Uhr${endNote}`;
}

function fact(label, value) {
  return jsxs("div", { className: "hsev-detail-fact", children: [
    jsx("dt", { children: label }), jsx("dd", { children: value })
  ] }, label);
}

function externalLink(href, label, primary = false) {
  return href ? jsx("a", { className: primary ? "hsev-detail-link hsev-detail-link-primary" : "hsev-detail-link",
    href, target: "_blank", rel: "noopener noreferrer", children: label }) : null;
}

/** Props: {event, updatedAt, isFavorite, onToggleFavorite, onClose}. */
export function EventDetail({ event: rawEvent, updatedAt, isFavorite = false, onToggleFavorite, onClose }) {
  const event = React.useMemo(() => {
    const normalized = normalizeEvent(rawEvent, updatedAt) || rawEvent || {};
    if (!normalized.address) normalized.address = addressLabel(normalized, rawEvent) || null;
    // Preserve a caller's already-resolved timestamp, including its deliberate
    // choice of one of the two autumn DST instances.
    if (typeof rawEvent?.startMs === "number" && Number.isFinite(new Date(rawEvent.startMs).getTime())) {
      normalized.startMs = rawEvent.startMs;
      if (typeof rawEvent.endMs === "number" && Number.isFinite(new Date(rawEvent.endMs).getTime())) normalized.endMs = rawEvent.endMs;
    }
    return normalized;
  }, [rawEvent, updatedAt]);
  const timing = React.useMemo(() => calendarTiming(event), [event]);
  const theme = useEventTheme();
  const overlayRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const closeButtonRef = React.useRef(null);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  const uniqueId = React.useId();
  const titleId = `hsev-detail-title-${uniqueId}`;
  const introId = `hsev-detail-intro-${uniqueId}`;
  const reminderId = `hsev-detail-reminder-${uniqueId}`;
  const calendarNoteId = `hsev-detail-calendar-note-${uniqueId}`;
  const [reminderMinutes, setReminderMinutes] = React.useState(0);
  const [calendarStatus, setCalendarStatus] = React.useState("");
  useModal(overlayRef, dialogRef, closeRef, closeButtonRef);
  React.useEffect(() => { setReminderMinutes(0); setCalendarStatus(""); }, [event.id, event.instanceId]);

  const sourceUrl = safeEventUrl(explicitValue(event, "sourceUrl"));
  const organizerUrl = safeEventUrl(explicitValue(rawEvent, "organizerUrl"));
  const ticketUrl = safeEventUrl(explicitValue(rawEvent, "ticketUrl"));
  const fetchedAt = event.sourceFetchedAt ?? updatedAt;
  const fetchedMs = fetchedAt === null || fetchedAt === undefined || fetchedAt === "" ? NaN :
    (fetchedAt instanceof Date ? fetchedAt.getTime() : typeof fetchedAt === "number" ? fetchedAt : Date.parse(fetchedAt));
  const fetchedLabel = Number.isFinite(fetchedMs) ? formatUpdatedAt(fetchedAt) : "Abrufzeitpunkt unbekannt";
  const venue = plain(explicitValue(event, "venue")) || "Veranstaltungsort unbekannt";
  const district = plain(event.district);
  const title = plain(event.title) || "Veranstaltung";
  const description = plain(event.description) || "Keine Beschreibung in der Veranstaltungsquelle vorhanden.";
  const exportCalendar = () => {
    try {
      downloadEventCalendar(event, { reminderMinutes: timing.hasTime ? reminderMinutes : 0 });
      setCalendarStatus("Kalenderdatei erstellt. Öffne die ICS-Datei zum Import in deiner Kalender-App.");
    } catch (error) {
      setCalendarStatus(error instanceof Error ? error.message : "Die Kalenderdatei konnte nicht erstellt werden.");
    }
  };

  return jsx("div", {
    className: "hsev-detail-overlay", "data-theme": theme, ref: overlayRef,
    onClick: click => { if (click.target === click.currentTarget) onClose?.(); },
    children: jsxs("section", {
      className: "hsev-detail-dialog", role: "dialog", "aria-modal": "true",
      "aria-labelledby": titleId, "aria-describedby": introId, tabIndex: -1, ref: dialogRef,
      children: [
        jsxs("header", { className: "hsev-detail-header", children: [
          jsxs("div", { className: "hsev-detail-heading", children: [
            jsx("p", { className: "hsev-detail-kicker", children: "HSV Hamburg Guide · Events" }),
            jsx("h2", { className: "hsev-detail-title", id: titleId, children: title })
          ] }),
          jsx("button", { className: "hsev-detail-close", type: "button", ref: closeButtonRef,
            onClick: () => onClose?.(), "aria-label": "Veranstaltungsdetails schließen", children: "×" })
        ] }),
        jsxs("div", { className: "hsev-detail-content", children: [
          jsx("p", { className: "hsev-detail-intro", id: introId, children: "Veranstaltungsdetails aus der Originalquelle. Bitte prüfe Angaben vor deinem Besuch." }),
          jsx(Gallery, { event }),
          jsx("dl", { className: "hsev-detail-facts", children: [
            fact("Datum", eventDate(event, timing)),
            fact("Uhrzeit", eventTime(event, timing)),
            fact("Ort", district ? `${venue} · ${district}` : venue),
            fact("Adresse", addressLabel(event, rawEvent) || "Adresse unbekannt"),
            fact("Kategorie", plain(event.categoryLabel) || plain(event.category) || "Kategorie unbekannt"),
            fact("Preis", eventPrice(event))
          ] }),
          jsx("p", { className: "hsev-detail-description", children: description }),
          jsxs("div", { className: "hsev-detail-actions", children: [
            jsx("button", { className: "hsev-detail-favorite", type: "button", "aria-pressed": Boolean(isFavorite),
              disabled: typeof onToggleFavorite !== "function", onClick: () => onToggleFavorite?.(),
              children: isFavorite ? "Als Favorit gespeichert" : "Favorit speichern" }),
            externalLink(sourceUrl, "Originalquelle öffnen", true),
            externalLink(organizerUrl, "Veranstalterseite öffnen"),
            externalLink(ticketUrl, "Tickets ansehen")
          ] }),
          !ticketUrl && jsx("p", { className: "hsev-detail-note", children: "Kein gesonderter Ticketlink belegt. Preis und Tickets bitte bei der Originalquelle prüfen; die Quelle ist kein bestätigter Ticketshop." }),
          !organizerUrl && jsx("p", { className: "hsev-detail-note", children: "Keine gesonderte Veranstalterseite belegt. Weitere Kontaktangaben findest du gegebenenfalls in der Originalquelle." }),
          jsxs("section", { className: "hsev-detail-calendar", "aria-label": "Kalenderexport", children: [
            jsx("h3", { className: "hsev-detail-section-title", children: "In deinen Kalender" }),
            jsxs("div", { className: "hsev-detail-calendar-row", children: [
              jsxs("div", { className: "hsev-detail-reminder", children: [
                jsx("label", { htmlFor: reminderId, children: "Kalender-Erinnerung" }),
                jsx("select", { id: reminderId, className: "hsev-detail-select", value: timing.hasTime ? reminderMinutes : 0,
                  disabled: !timing.hasTime || !timing.canExport, "aria-describedby": calendarNoteId,
                  onChange: change => setReminderMinutes(Number(change.target.value)),
                  children: REMINDERS.map(([value, label]) => jsx("option", { value, children: label }, value)) })
              ] }),
              jsx("button", { type: "button", className: "hsev-detail-calendar-button", onClick: exportCalendar,
                disabled: !timing.canExport, "aria-describedby": calendarNoteId, children: "ICS herunterladen" })
            ] }),
            !timing.canExport && jsx("p", { className: "hsev-detail-warning", children: timing.reason }),
            timing.canExport && !timing.hasTime && jsx("p", { className: "hsev-detail-note", children: "Uhrzeit unbekannt: Export als Ganztag ohne Uhrzeitalarm. Uhrzeit beim Veranstalter prüfen." }),
            timing.warning && jsx("p", { className: "hsev-detail-warning", children: timing.warning }),
            jsx("p", { id: calendarNoteId, className: "hsev-detail-note", children: "Die Erinnerung wird von deiner Kalender-App ausgeführt, nicht von dieser Website. Keine Website-Push-Erinnerung bei geschlossener Website. Der Download garantiert keinen automatischen Import oder Alarm; Kalenderberechtigungen und Einstellungen entscheiden." }),
            jsx("p", { className: "hsev-detail-calendar-status", role: "status", "aria-live": "polite", "aria-atomic": "true", children: calendarStatus })
          ] }),
          jsxs("footer", { className: "hsev-detail-source", children: [
            jsxs("p", { children: ["Originalquelle: ", sourceUrl ? jsx("a", { href: sourceUrl, target: "_blank", rel: "noopener noreferrer",
              children: plain(event.sourceLabel) || "Veranstaltungsquelle" }) : "Keine gültige Originalquelle angegeben" ] }),
            jsx("p", { children: Number.isFinite(fetchedMs) ? `Quelle abgerufen: ${fetchedLabel}` : fetchedLabel }),
            jsx("p", { children: "Der Abrufstand ist kein Änderungsdatum der Veranstaltung. Keine Live-Zusage zu Ticketverfügbarkeit; Angaben können sich ändern." })
          ] })
        ] })
      ]
    })
  });
}

export default EventDetail;
