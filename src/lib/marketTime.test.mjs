import {
  zoneParts, statusOf, sessionSegments, nextEventLabel, windowInViewerTime, minutesUntilOpen
} from './marketTime.js';

let pass = 0, fail = 0;
const check = (label, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  ${ok ? '' : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`);
};

const t = new Date('2026-11-27T03:15:00Z');   // Fri
const VIEWER = zoneParts('America/Edmonton', t).offset;   // read, not assumed

console.log(`viewer offset read from tzdata: ${VIEWER} min\n`);

// Offsets, DST applied
check('Tokyo +9',            zoneParts('Asia/Tokyo', t).offset,        540);
check('Sydney AEDT +11',     zoneParts('Australia/Sydney', t).offset,  660);
check('Mumbai +5:30',        zoneParts('Asia/Kolkata', t).offset,      330);
check('London GMT 0',        zoneParts('Europe/London', t).offset,       0);
check('Kathmandu +5:45',     zoneParts('Asia/Kathmandu', t).offset,    345);
check('Edmonton matches host', VIEWER, -360);

// Wall clocks
check('Tokyo clock',  zoneParts('Asia/Tokyo', t).clock,  '12:15');
check('London clock', zoneParts('Europe/London', t).clock, '03:15');

// Recess detection
const tokyo = { pre:'08:00', open:'09:00', close:'15:30', brk:['11:30','12:30'] };
check('Tokyo in recess at 12:15', statusOf(tokyo, zoneParts('Asia/Tokyo', t)), 'recess');
check('Recess countdown', nextEventLabel(tokyo, zoneParts('Asia/Tokyo', t), 'recess'), 'Resumes in 15m');
check('Tokyo open again at 12:35',
  statusOf(tokyo, zoneParts('Asia/Tokyo', new Date('2026-11-27T03:35:00Z'))), 'open');
check('Pre-recess countdown',
  nextEventLabel(tokyo, zoneParts('Asia/Tokyo', new Date('2026-11-27T01:00:00Z')), 'open'),
  'Recess in 1h 30m');

// Ribbon geometry
check('Tokyo bar: recess split + midnight wrap = 3 spans',
  sessionSegments(tokyo, zoneParts('Asia/Tokyo', t), VIEWER).length, 3);
const nyse = { pre:'04:00', open:'09:30', close:'16:00' };
check('NYSE bar: single span', sessionSegments(nyse, zoneParts('America/New_York', t), VIEWER).length, 1);
check('Sydney 10:00-16:00 AEDT lands 17:00-23:00 in Edmonton, no wrap',
  sessionSegments({pre:'07:00',open:'10:00',close:'16:00'}, zoneParts('Australia/Sydney', t), VIEWER),
  [{ left: '70.83%', width: '25.00%' }]);

// Viewer-time windows
check('NYSE window in Edmonton', windowInViewerTime(nyse, zoneParts('America/New_York', t), VIEWER), '08:30–15:00');
check('NGX window in Edmonton',
  windowInViewerTime({pre:'09:30',open:'10:00',close:'14:30'}, zoneParts('Africa/Lagos', t), VIEWER), '03:00–07:30');

// Weekend + session bands
check('NYSE closed Saturday', statusOf(nyse, zoneParts('America/New_York', new Date('2026-11-28T18:00:00Z'))), 'closed');
check('NYSE pre-market 08:00 ET', statusOf(nyse, zoneParts('America/New_York', new Date('2026-11-27T13:00:00Z'))), 'pre');
check('NGX open at 12:00 WAT',
  statusOf({pre:'09:30',open:'10:00',close:'14:30'}, zoneParts('Africa/Lagos', new Date('2026-11-27T11:00:00Z'))), 'open');

// Sun-Thu venues (Gulf, Cairo)
const tadawul = { pre:'09:30', open:'10:00', close:'15:00', days:['Sun','Mon','Tue','Wed','Thu'] };
const riyadh = (iso) => zoneParts('Asia/Riyadh', new Date(iso));
check('Tadawul open Sunday 11:00', statusOf(tadawul, riyadh('2026-11-29T08:00:00Z')), 'open');
check('Tadawul closed Friday 11:00', statusOf(tadawul, riyadh('2026-11-27T08:00:00Z')), 'closed');
check('Tadawul closed Saturday 11:00', statusOf(tadawul, riyadh('2026-11-28T08:00:00Z')), 'closed');
check('Tadawul Fri label', nextEventLabel(tadawul, riyadh('2026-11-27T08:00:00Z'), 'closed'), 'Opens Sunday 10:00');
check('Tadawul Thu after close label', nextEventLabel(tadawul, riyadh('2026-11-26T13:00:00Z'), 'closed'), 'Opens Sunday 10:00');
check('Tadawul Sat 11:00 -> Sun 10:00 is 23h',
  minutesUntilOpen(tadawul, riyadh('2026-11-28T08:00:00Z')), 23 * 60);
check('Tadawul Sun 08:00 -> 2h', minutesUntilOpen(tadawul, riyadh('2026-11-29T05:00:00Z')), 120);

// Mon-Fri defaults still hold
const ny = (iso) => zoneParts('America/New_York', new Date(iso));
check('NYSE Fri after close label', nextEventLabel(nyse, ny('2026-11-27T22:00:00Z'), 'closed'), 'Opens Monday 09:30');
check('NYSE Wed after close label', nextEventLabel(nyse, ny('2026-11-25T22:00:00Z'), 'closed'), 'Opens tomorrow 09:30');
check('NYSE Sat label', nextEventLabel(nyse, ny('2026-11-28T18:00:00Z'), 'closed'), 'Opens Monday 09:30');
check('NYSE Fri 17:00 -> Mon 09:30', minutesUntilOpen(nyse, ny('2026-11-27T22:00:00Z')), 2 * 1440 + 16 * 60 + 30);
check('NYSE Mon 03:00 -> 6h30', minutesUntilOpen(nyse, ny('2026-11-30T08:00:00Z')), 390);

// Segments must never exceed the day or invert
const allOk = [tokyo, nyse, {pre:'07:00',open:'10:00',close:'16:00'}].every((v) =>
  ['Asia/Tokyo','America/New_York','Australia/Sydney'].every((tz) =>
    sessionSegments(v, zoneParts(tz, t), VIEWER).every((s) =>
      parseFloat(s.left) >= 0 && parseFloat(s.left) + parseFloat(s.width) <= 100.01 && parseFloat(s.width) > 0)));
check('All spans within 0-100% and positive width', allOk, true);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
