/**
 * Pure time + session logic. No React, no DOM, no network.
 *
 * Everything here is a function of (venue, instant), so it is trivially
 * testable and runs identically on the server.
 *
 * KNOWN GAP: holidays are not modelled. A venue will report "Open" on
 * Christmas Day. Closing that gap means a per-venue calendar of closures
 * and half-days — either a static JSON you maintain, or a calendar API —
 * checked inside `statusOf` before the weekday test.
 */

const MINUTES_PER_DAY = 1440;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_NAMES = {
  Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday',
  Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday',
};

/** Mon–Fri unless the venue says otherwise (e.g. Sun–Thu in the Gulf). */
export const DEFAULT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const daysCache = new WeakMap();

/** The set of weekdays ('Mon', 'Tue', ...) on which this venue trades. */
export function tradingDays(venue) {
  let days = daysCache.get(venue);
  if (!days) {
    days = new Set(venue.days || DEFAULT_DAYS);
    daysCache.set(venue, days);
  }
  return days;
}

/**
 * Whole days from `weekday` until the venue's next trading day, strictly
 * after today. 1 = tomorrow.
 */
function daysToNextSession(venue, weekday) {
  const days = tradingDays(venue);
  const today = WEEKDAYS.indexOf(weekday);
  for (let d = 1; d <= 7; d += 1) {
    if (days.has(WEEKDAYS[(today + d) % 7])) return d;
  }
  return 7;
}

/** "tomorrow" or "Sunday", for the venue's next trading day after today. */
function nextSessionDayLabel(venue, weekday) {
  const d = daysToNextSession(venue, weekday);
  if (d === 1) return 'tomorrow';
  return DAY_NAMES[WEEKDAYS[(WEEKDAYS.indexOf(weekday) + d) % 7]];
}

/**
 * Intl.DateTimeFormat construction is expensive and we format ~20 zones
 * every second, so formatters are built once per time zone and reused.
 */
const formatterCache = new Map();

function formatterFor(timeZone) {
  let fmt = formatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'shortOffset',
    });
    formatterCache.set(timeZone, fmt);
  }
  return fmt;
}

/** "09:30" -> 570 */
export function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':');
  return Number(h) * 60 + Number(m);
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

/** 570 -> "09:30", wrapping safely across midnight */
export function formatMinutes(mins) {
  const m = ((Math.round(mins) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

/** 395 -> "6h 35m"; 42 -> "42m" */
export function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return h === 0 ? `${m}m` : `${h}h ${pad2(m)}m`;
}

/**
 * Read a zone's wall clock AND its current UTC offset in one pass.
 *
 * This is the load-bearing function of the whole app. Note what it does
 * NOT do: it never builds an intermediate Date from a formatted string
 * (`new Date(d.toLocaleString('en-US', { timeZone }))`), which is the
 * common shortcut and which misreads DST boundaries and non-US locales.
 * `formatToParts` with `shortOffset` gives the offset the zone is actually
 * on for this instant, DST already applied.
 *
 * @returns {{weekday: string, minutes: number, clock: string, offset: number}}
 *          offset is minutes east of UTC (Calgary in winter = -420).
 */
export function zoneParts(timeZone, date) {
  const parts = {};
  for (const p of formatterFor(timeZone).formatToParts(date)) {
    parts[p.type] = p.value;
  }

  const hour = Number(parts.hour) % 24;

  // "GMT-7" -> -420, "GMT+5:30" -> 330, bare "GMT" -> 0
  const raw = String(parts.timeZoneName || '').replace('GMT', '');
  let offset = 0;
  if (raw) {
    const sign = raw.startsWith('-') ? -1 : 1;
    const [oh, om] = raw.replace(/[+-]/, '').split(':');
    offset = sign * (Number(oh || 0) * 60 + Number(om || 0));
  }

  return {
    weekday: parts.weekday,
    minutes: hour * 60 + Number(parts.minute),
    clock: `${pad2(hour)}:${parts.minute}`,
    offset,
  };
}

/** Minutes east of UTC for the browser's own zone. */
export function viewerOffset(date = new Date()) {
  return -date.getTimezoneOffset();
}

/** "MST", "GMT+1", etc. for the browser's own zone. */
export function viewerZoneLabel(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(date);
  const found = parts.find((p) => p.type === 'timeZoneName');
  return found ? found.value : 'Local';
}

/** 'open' | 'recess' | 'pre' | 'closed' */
export function statusOf(venue, parts) {
  // TODO: holiday lookup belongs here, ahead of the weekend test.
  if (!tradingDays(venue).has(parts.weekday)) return 'closed';

  const open = toMinutes(venue.open);
  const close = toMinutes(venue.close);
  const pre = toMinutes(venue.pre);
  const { minutes } = parts;

  if (minutes >= open && minutes < close) {
    if (venue.brk) {
      const [b0, b1] = venue.brk.map(toMinutes);
      if (minutes >= b0 && minutes < b1) return 'recess';
    }
    return 'open';
  }
  if (minutes >= pre && minutes < open) return 'pre';
  return 'closed';
}

/** Percent through the current session (or pre-market run-up). */
export function progressOf(venue, parts, status) {
  if (status === 'open' || status === 'recess') {
    const open = toMinutes(venue.open);
    const close = toMinutes(venue.close);
    return Math.round(((parts.minutes - open) / (close - open)) * 100);
  }
  if (status === 'pre') {
    const pre = toMinutes(venue.pre);
    const open = toMinutes(venue.open);
    return Math.round(((parts.minutes - pre) / (open - pre)) * 100);
  }
  return 0;
}

/**
 * Minutes until this venue's next open bell, skipping the weekend.
 * Approximate by design — it does not know about holidays.
 */
export function minutesUntilOpen(venue, parts) {
  const gap = toMinutes(venue.open) - parts.minutes;
  if (gap > 0 && tradingDays(venue).has(parts.weekday)) return gap;
  return gap + daysToNextSession(venue, parts.weekday) * MINUTES_PER_DAY;
}

/** Human sentence for whatever happens to this venue next. */
export function nextEventLabel(venue, parts, status) {
  const { minutes } = parts;

  if (status === 'recess') {
    return `Resumes in ${formatDuration(toMinutes(venue.brk[1]) - minutes)}`;
  }
  if (status === 'open') {
    if (venue.brk) {
      const b0 = toMinutes(venue.brk[0]);
      if (minutes < b0) return `Recess in ${formatDuration(b0 - minutes)}`;
    }
    return `Closes in ${formatDuration(toMinutes(venue.close) - minutes)}`;
  }
  if (status === 'pre') {
    return `Opens in ${formatDuration(toMinutes(venue.open) - minutes)}`;
  }
  const tradesToday = tradingDays(venue).has(parts.weekday);
  if (tradesToday && minutes < toMinutes(venue.pre)) {
    return `Pre-market in ${formatDuration(toMinutes(venue.pre) - minutes)}`;
  }
  return `Opens ${nextSessionDayLabel(venue, parts.weekday)} ${venue.open}`;
}

/**
 * Convert a venue-local minute-of-day into the viewer's minute-of-day.
 * This is what lets the ribbon be drawn on the user's own 24-hour day
 * rather than on UTC.
 */
export function shiftToViewer(minutes, venueOffsetMins, viewerOffsetMins) {
  return (((minutes - venueOffsetMins + viewerOffsetMins) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

/**
 * The venue's session as 0-100% spans on the viewer's day.
 *
 * Returns more than one span when the session straddles the viewer's
 * midnight (so it must be drawn in two pieces) or when the venue takes a
 * midday recess (so the bar has a visible gap).
 */
export function sessionSegments(venue, parts, viewerOffsetMins) {
  const localIntervals = venue.brk
    ? [
        [toMinutes(venue.open), toMinutes(venue.brk[0])],
        [toMinutes(venue.brk[1]), toMinutes(venue.close)],
      ]
    : [[toMinutes(venue.open), toMinutes(venue.close)]];

  const out = [];
  for (const [from, to] of localIntervals) {
    const start = shiftToViewer(from, parts.offset, viewerOffsetMins);
    const end = shiftToViewer(to, parts.offset, viewerOffsetMins);
    const spans = end > start ? [[start, end]] : [[start, MINUTES_PER_DAY], [0, end]];

    for (const [s, e] of spans) {
      if (e - s <= 0) continue;
      out.push({
        left: `${((s / MINUTES_PER_DAY) * 100).toFixed(2)}%`,
        width: `${(((e - s) / MINUTES_PER_DAY) * 100).toFixed(2)}%`,
      });
    }
  }
  return out;
}

/** The venue's trading window expressed in the viewer's own clock. */
export function windowInViewerTime(venue, parts, viewerOffsetMins) {
  const open = shiftToViewer(toMinutes(venue.open), parts.offset, viewerOffsetMins);
  const close = shiftToViewer(toMinutes(venue.close), parts.offset, viewerOffsetMins);
  return `${formatMinutes(open)}–${formatMinutes(close)}`;
}
