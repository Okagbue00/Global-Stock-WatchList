import { COUNTRY_BY_CODE } from '../data/countries';
import { VENUES, TOP_20 } from '../data/venues';
import {
  nextEventLabel,
  minutesUntilOpen,
  progressOf,
  sessionSegments,
  statusOf,
  windowInViewerTime,
  viewerOffset,
  zoneParts,
} from './marketTime';

/**
 * Turn (instant, scope, filter) into everything the UI renders.
 *
 * Kept out of the components so the whole dashboard is one pure
 * transformation of the current time — easy to snapshot-test, and easy to
 * reason about when a status looks wrong.
 *
 * @param {Date}   now
 * @param {string} scope  'top20' or an ISO-3166 alpha-2 country code
 * @param {string} filter 'all' | 'open' | 'recess' | 'pre' | 'closed'
 */
export function buildBoard(now, scope, filter) {
  const offset = viewerOffset(now);
  const country = scope === 'top20' ? null : COUNTRY_BY_CODE[scope];

  const selected = scope === 'top20' ? TOP_20 : VENUES.filter((v) => v.cc === scope);

  const board = selected.map((venue) => {
    const home = COUNTRY_BY_CODE[venue.cc];
    const parts = zoneParts(home.tz, now);
    return { venue, parts, home, status: statusOf(venue, parts) };
  });

  const counts = { open: 0, recess: 0, pre: 0, closed: 0 };
  for (const entry of board) counts[entry.status] += 1;

  // The soonest opening bell among venues that are not currently trading.
  let nextBell = null;
  for (const entry of board) {
    if (entry.status === 'open' || entry.status === 'recess') continue;
    const gap = minutesUntilOpen(entry.venue, entry.parts);
    if (!nextBell || gap < nextBell.minutes) {
      nextBell = { minutes: gap, name: entry.venue.name };
    }
  }

  const visible = filter === 'all' ? board : board.filter((e) => e.status === filter);

  const cards = visible.map(({ venue, parts, home, status }) => ({
    key: `${venue.cc}-${venue.name}`,
    name: venue.name,
    subtitle: venue.rank
      ? `${venue.city} · #${venue.rank} · $${venue.cap}`
      : `${venue.city} · ${home.name}`,
    clock: parts.clock,
    status,
    progress: `${progressOf(venue, parts, status)}%`,
    viewerWindow: `${windowInViewerTime(venue, parts, offset)} your time`,
    next: nextEventLabel(venue, parts, status),
  }));

  // A country with no listed exchange still gets a card: its local clock,
  // and an honest empty state rather than a blank screen.
  if (country && board.length === 0) {
    const parts = zoneParts(country.tz, now);
    cards.push({
      key: `empty-${country.code}`,
      name: country.name,
      subtitle: country.tz,
      clock: parts.clock,
      status: 'none',
      progress: '0%',
      viewerWindow: 'Local time only',
      next: 'No listed venue in this country',
    });
  }

  const rows = board.map(({ venue, parts, status }) => ({
    key: `${venue.cc}-${venue.name}`,
    rank: venue.rank ? `#${venue.rank}` : '',
    name: venue.name,
    status,
    segments: sessionSegments(venue, parts, offset),
  }));

  return {
    country,
    counts,
    nextBell,
    cards,
    rows,
    total: board.length,
    nowPercent: `${(((now.getHours() * 60 + now.getMinutes()) / 1440) * 100).toFixed(2)}%`,
  };
}
