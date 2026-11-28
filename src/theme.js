/** Colour tokens. Dark terminal ground; every value used by more than one component. */
export const c = {
  bg: '#0E1013',
  panel: '#15181D',
  track: '#1A1E25',
  bar: '#232831',
  border: '#242932',
  borderStrong: '#2C333E',
  selected: '#1E2430',
  hover: '#1C222B',

  text: '#E6E9EE',
  textSoft: '#D7DBE2',
  textCalm: '#C6CCD5',
  textMuted: '#99A2AE',
  textDim: '#7E8795',
  textFaint: '#6E7682',
  textGhost: '#5A626E',
  textEmpty: '#4E555F',
};

/**
 * One entry per session state. Each carries its own pill, bar and clock
 * colours so a status change is a single lookup.
 *
 * `recess` is deliberately a much darker green than `open` rather than a
 * different hue: it reads as "this session is running but paused", and it
 * stays distinguishable from `closed` by lightness, not colour alone.
 */
export const status = {
  open: {
    label: 'Open',
    pillBg: 'rgba(63,185,80,0.15)',
    pillText: '#57D364',
    border: 'rgba(63,185,80,0.40)',
    bar: '#3FB950',
    clock: c.text,
  },
  recess: {
    label: 'Recess',
    pillBg: 'rgba(37,92,51,0.26)',
    pillText: '#4E9C63',
    border: 'rgba(37,92,51,0.55)',
    bar: '#255C33',
    clock: c.textCalm,
  },
  pre: {
    label: 'Pre-market',
    pillBg: 'rgba(210,153,34,0.15)',
    pillText: '#E3B341',
    border: 'rgba(210,153,34,0.38)',
    bar: '#D29922',
    clock: c.text,
  },
  closed: {
    label: 'Closed',
    pillBg: 'rgba(153,162,174,0.12)',
    pillText: c.textMuted,
    border: c.border,
    bar: '#39404B',
    clock: '#8D96A2',
  },
  none: {
    label: 'No exchange',
    pillBg: 'rgba(153,162,174,0.12)',
    pillText: c.textMuted,
    border: c.border,
    bar: '#39404B',
    clock: '#8D96A2',
  },
};

export const panel = {
  background: c.panel,
  border: `1px solid ${c.border}`,
  borderRadius: 12,
};
