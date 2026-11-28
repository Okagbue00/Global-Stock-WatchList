# Market Clock

A world clock for equity markets: local time at every major venue, whether
each one is trading right now, and all of it laid onto *your* 24-hour day
rather than UTC.

```bash
npm install
npm run dev
```

No API key, no backend, no network calls. The entire dashboard is computed
from the browser clock and two static data files.

## Layout

```
src/
  data/
    countries.js     195 countries, each with its primary IANA time zone
    venues.js        ~70 exchanges; the top 20 carry a rank and market cap
  lib/
    marketTime.js    pure time + session logic (no React, no DOM)
    buildBoard.js    (instant, scope, filter) -> everything the UI renders
  hooks/
    useNow.js        one interval drives the whole page
  components/
    Clocks.jsx       viewer clock (primary) + UTC (secondary)
    CountryPicker.jsx  top-left scope switcher, searchable
    MetricTiles.jsx  open / recess / pre-market / closed / next bell
    SessionRibbon.jsx  the 24-hour timeline
    FilterPills.jsx  status filter with live counts
    VenueCard.jsx    one venue
  MarketClock.jsx    composition root; holds all three pieces of state
  theme.js           colour tokens and per-status palettes
```

## How the time handling works

`zoneParts(timeZone, date)` in `lib/marketTime.js` is the function
everything rests on. It calls `Intl.DateTimeFormat.formatToParts` once with
`timeZoneName: 'shortOffset'`, which returns the venue's wall clock *and*
the UTC offset that zone is actually on for that instant — DST already
applied.

It deliberately avoids the common shortcut:

```js
// Don't. Lossy round-trip through a formatted string; misreads DST
// boundaries and breaks under non-US locales.
new Date(date.toLocaleString('en-US', { timeZone }));
```

Having the live offset is what makes the ribbon correct. A bar's position is
`venueLocalMinutes − venueOffset + viewerOffset`, so rows stay accurate
through both hemispheres' DST transitions instead of sliding an hour twice a
year. Sessions that straddle the viewer's midnight are returned as two spans
and drawn as two pieces.

Formatters are cached per time zone — constructing ~70 of them every second
would otherwise dominate the frame.

## Session states

| State | Meaning |
| --- | --- |
| `open` | Continuous trading |
| `recess` | Scheduled midday break (Tokyo, Shanghai, Shenzhen, Hong Kong, Singapore, Kuala Lumpur, Bangkok, Jakarta, Manila, Ho Chi Minh City) |
| `pre` | Pre-market / order entry, before the opening bell |
| `closed` | Outside the session, or a weekend |

Without `recess`, four of the top seven venues by market cap would report
"Open" while actually in recess for an hour or more each day.

## Before you trust it

1. **Holidays are not modelled.** A venue will show "Open" on Christmas Day.
   This is the biggest remaining gap. The hook is marked with a `TODO` in
   `statusOf` — add the lookup there, ahead of the weekend test. A static
   per-venue JSON of closures and half-days is enough for the top 20 and
   needs updating once a year.
2. **Trading hours are seeded, not verified.** They came from public
   schedules and should be checked venue by venue against each exchange's
   own published calendar. The smaller markets — Santiago, Muscat, Tunis,
   Port Louis — are the likeliest to be slightly off.
3. **Ranks and caps move.** They are WFE domestic market capitalisation
   during 2026. Ranks 8–10 and 19–20 sit within rounding of each other, so a
   different month's data reorders them.
4. **Half-day closes** (US day after Thanksgiving, Christmas Eve in several
   markets) are a special case of the holiday calendar — an override on
   `close` rather than a full closure.

## Adding a venue

Append to `VENUES` in `src/data/venues.js`. The country must already exist in
`countries.js`; the venue takes that country's time zone. Only `cc`, `name`,
`city`, `pre`, `open` and `close` are required — add `brk` for a midday
recess, and `rank`/`cap` only if it belongs on the default board.

## Where quotes would go

Index levels are intentionally absent: the clock is the product, and it works
with no network at all. If you add prices later, keep them in a separate hook
so a dead quotes API can never stop the clock from rendering.
