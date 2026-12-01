/**
 * Local iCalendar export; deliberately independent of React, DOM and data modules.
 * Times without an explicit offset are interpreted in Europe/Berlin, never in
 * the device's time zone. Unknown start times remain all-day appointments.
 */
const BERLIN = "Europe/Berlin";
const berlinParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: BERLIN,
  year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});
const encoder = new TextEncoder();

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function rawValue(event, key) {
  return event?.[key] ?? event?.raw?.[key];
}

function validMs(value) {
  return typeof value === "number" && Number.isFinite(value) &&
    Number.isFinite(new Date(value).getTime()) ? value : null;
}

function dateParts(ms) {
  const fields = {};
  for (const part of berlinParts.formatToParts(new Date(ms))) {
    if (part.type !== "literal") fields[part.type] = Number(part.value);
  }
  return fields;
}

function localDate(ms) {
  const p = dateParts(ms);
  return `${String(p.year).padStart(4, "0")}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

function validDateISO(value) {
  const match = text(value).match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (year < 1000 || year > 9999) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day ? match[0].slice(0, 10) : null;
}

function addDays(dateISO, days) {
  const date = new Date(`${dateISO}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** A full clock/range only: do not mistake a date or a descriptive number for a time. */
function parseClock(value) {
  const match = text(value).match(/^(?:(?:ab|von|Beginn\s*:?)\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(?:Uhr)?\s*(?:(?:[–—−-]|bis)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(?:Uhr)?)?$/i);
  if (!match) return null;
  const startHour = Number(match[1]);
  const startMinute = Number(match[2] ?? 0);
  if (startHour > 23 || startMinute > 59) return null;
  const result = { startHour, startMinute, endHour: null, endMinute: null };
  if (match[3] !== undefined) {
    const hour = Number(match[3]);
    const minute = Number(match[4] ?? 0);
    if (hour > 24 || minute > 59 || (hour === 24 && minute !== 0)) return null;
    result.endHour = hour;
    result.endMinute = minute;
  }
  return result;
}

function parseEndClock(value) {
  const match = text(value).match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(?:Uhr)?$/i);
  if (!match) return null;
  const endHour = Number(match[1]);
  const endMinute = Number(match[2] ?? 0);
  if (endHour > 24 || endMinute > 59 || (endHour === 24 && endMinute !== 0)) return null;
  return { endHour, endMinute };
}

/**
 * Resolve a wall clock through actual Berlin offsets around this day. Matching
 * the result back rejects nonexistent spring-forward times. A repeated autumn
 * clock uses its first occurrence only when no normalized timestamp is given.
 */
function berlinInstant(dateISO, hour, minute) {
  const [year, month, day] = dateISO.split("-").map(Number);
  const wallClock = Date.UTC(year, month - 1, day, hour, minute);
  const offsets = new Set();
  for (const shift of [-36, 0, 36]) {
    const sample = wallClock + shift * 3600000;
    const p = dateParts(sample);
    offsets.add(Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - sample);
  }
  const matches = [];
  for (const offset of offsets) {
    const candidate = wallClock - offset;
    const p = dateParts(candidate);
    if (p.year === year && p.month === month && p.day === day &&
        p.hour === hour && p.minute === minute) matches.push(candidate);
  }
  matches.sort((a, b) => a - b);
  return { ms: matches[0] ?? null, ambiguous: matches.length > 1 };
}

function explicitISOInstant(value) {
  const input = text(value);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i.test(input)) return null;
  if (!validDateISO(input)) return null;
  const clock = input.match(/T(\d{2}):(\d{2})(?::(\d{2}))?/);
  if (Number(clock[1]) > 23 || Number(clock[2]) > 59 || Number(clock[3] ?? 0) > 59) return null;
  const ms = Date.parse(input);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Stable public helper. Result: {canExport, allDay, hasTime, dateISO, startMs,
 * endMs, timeZone, warning, reason}. No fallback start hour or duration exists.
 */
export function calendarTiming(event) {
  const input = event && typeof event === "object" ? event : {};
  let dateISO = validDateISO(rawValue(input, "dateISO"));
  let startMs = validMs(input.startMs);
  let endMs = validMs(input.endMs);
  let warning = "";
  const rangeClock = parseClock(rawValue(input, "time"));
  const clock = parseClock(rawValue(input, "startTime")) || rangeClock;
  const endClock = parseEndClock(rawValue(input, "endTime")) ||
    (rangeClock?.endHour !== null && rangeClock?.endHour !== undefined ? rangeClock : null);
  if (startMs === null) startMs = explicitISOInstant(rawValue(input, "dateISO"));
  if (startMs !== null) dateISO = localDate(startMs);
  const result = {
    canExport: Boolean(dateISO), allDay: false, hasTime: false,
    dateISO, startMs: null, endMs: null, timeZone: BERLIN, warning: "",
    reason: dateISO ? "" : "Kein verlässliches Veranstaltungsdatum vorhanden."
  };
  if (!dateISO) return result;

  if (startMs === null && clock) {
    const start = berlinInstant(dateISO, clock.startHour, clock.startMinute);
    if (start.ms === null) {
      return { ...result, canExport: false,
        reason: "Diese Ortszeit existiert wegen der Zeitumstellung nicht. Bitte die Uhrzeit bei der Originalquelle prüfen." };
    }
    startMs = start.ms;
    if (start.ambiguous) warning = "Doppelte Ortszeit bei der Zeitumstellung: erste Zeitinstanz gewählt. Bitte bei der Originalquelle prüfen.";
  }
  if (startMs === null) return { ...result, allDay: true };

  if (endMs !== null && endMs <= startMs) endMs = null;
  if (endMs === null && endClock) {
    const start = dateParts(startMs);
    const endMinuteOfDay = (endClock.endHour % 24) * 60 + endClock.endMinute;
    const startMinuteOfDay = start.hour * 60 + start.minute;
    const nextDay = endClock.endHour === 24 || endMinuteOfDay < startMinuteOfDay;
    const explicitEndDate = validDateISO(rawValue(input, "endDateISO"));
    let endDate = explicitEndDate || (nextDay ? addDays(dateISO, 1) : dateISO);
    if (explicitEndDate && endClock.endHour === 24) endDate = addDays(explicitEndDate, 1);
    const end = berlinInstant(endDate, endClock.endHour % 24, endClock.endMinute);
    if (end.ms !== null && end.ms > startMs) {
      endMs = end.ms;
      if (end.ambiguous) warning ||= "Die Endzeit liegt in einer doppelten Ortszeit bei der Zeitumstellung. Bitte beim Veranstalter prüfen.";
    } else {
      warning ||= "Endzeit nicht verlässlich nach dem Beginn nutzbar (etwa wegen einer Zeitumstellung); sie wird nicht exportiert.";
    }
  }
  return { ...result, hasTime: true, startMs, endMs, warning };
}

function escapeText(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function safeURL(value) {
  const input = text(value);
  if (!input || /[\u0000-\u0020\u007f]/.test(input)) return "";
  try {
    const url = new URL(input);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

function utcStamp(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) throw new RangeError("Ungültiger Zeitstempel für den Kalenderexport.");
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function identityHash(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** Fold at 75 UTF-8 octets, counting the continuation space, never inside a character. */
function foldLine(line) {
  const lines = [];
  let current = "";
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      lines.push(current);
      current = " ";
      bytes = 1;
    }
    current += character;
    bytes += size;
  }
  lines.push(current);
  return lines.join("\r\n");
}

function addressText(event) {
  const address = rawValue(event, "address");
  if (typeof address === "string") return address.trim();
  if (!address || typeof address !== "object") return "";
  return [address.street, address.houseNumber, address.postcode ?? address.postalCode, address.city]
    .filter(value => typeof value === "string" && value.trim()).join(" ");
}

function alarmTrigger(minutes) {
  if (minutes % 1440 === 0) return `-P${minutes / 1440}D`;
  if (minutes % 60 === 0) return `-PT${minutes / 60}H`;
  return `-PT${minutes}M`;
}

/** Return a standards-compliant VCALENDAR string with CRLF and a stable date-instance UID. */
export function createEventICS(event, { reminderMinutes = 0, now = new Date() } = {}) {
  const timing = calendarTiming(event);
  if (!timing.canExport) throw new RangeError(timing.reason);
  const title = text(rawValue(event, "title")) || "Veranstaltung";
  const sourceUrl = safeURL(rawValue(event, "sourceUrl"));
  const sourceLabel = text(rawValue(event, "sourceLabel"));
  const identity = String(event?.instanceId || rawValue(event, "id") || sourceUrl || `${title}|${text(rawValue(event, "venue"))}`);
  const dateKey = timing.dateISO.replace(/-/g, "");
  const instanceKey = timing.hasTime ? utcStamp(timing.startMs) : `${dateKey}-allday`;
  const uid = `${identityHash(identity)}-${instanceKey}@hsv-guide.local`;
  const description = [
    text(rawValue(event, "description")),
    !timing.hasTime ? "Uhrzeit unbekannt, beim Veranstalter prüfen" : "",
    timing.warning,
    sourceLabel ? `Originalquelle: ${sourceLabel}` : "",
    sourceUrl ? `Details prüfen: ${sourceUrl}` : ""
  ].filter(Boolean).join("\n\n");
  const venue = text(rawValue(event, "venue"));
  const address = addressText(event);
  const area = text(rawValue(event, "district")) || text(rawValue(event, "area"));
  const location = [...new Set([venue, address || area].filter(Boolean))].join(", ");
  const category = text(event?.categoryLabel) || text(rawValue(event, "category"));
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0",
    "PRODID:-//HSV Hamburg Guide//Events//DE",
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:${uid}`, `DTSTAMP:${utcStamp(now)}`,
    timing.hasTime ? `DTSTART:${utcStamp(timing.startMs)}` : `DTSTART;VALUE=DATE:${dateKey}`
  ];
  if (timing.hasTime && timing.endMs !== null) lines.push(`DTEND:${utcStamp(timing.endMs)}`);
  lines.push(`SUMMARY:${escapeText(title)}`);
  if (description) lines.push(`DESCRIPTION:${escapeText(description)}`);
  if (location) lines.push(`LOCATION:${escapeText(location)}`);
  if (category) lines.push(`CATEGORIES:${escapeText(category)}`);
  if (sourceUrl) lines.push(`URL:${sourceUrl}`);

  // An unknown clock never gets a midnight alarm disguised as an event reminder.
  const minutes = Number(reminderMinutes);
  if (timing.hasTime && Number.isInteger(minutes) && minutes > 0 && minutes <= 525600) {
    lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `TRIGGER:${alarmTrigger(minutes)}`,
      `DESCRIPTION:${escapeText(title)}`, "END:VALARM");
  }
  lines.push("END:VEVENT", "END:VCALENDAR");
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

/** Download only; importing the file and executing its alarm belongs to the calendar app. */
export function downloadEventCalendar(event, options = {}) {
  const content = createEventICS(event, options);
  if (typeof document === "undefined" || typeof URL.createObjectURL !== "function") {
    throw new Error("Ein Dateidownload ist nur im Browser verfügbar; createEventICS liefert den reinen Inhalt.");
  }
  const dateKey = calendarTiming(event).dateISO;
  const title = text(rawValue(event, "title")) || "Veranstaltung";
  const filename = title.replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 80) || "Veranstaltung";
  const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${dateKey}-${filename}.ics`;
  anchor.hidden = true;
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}
