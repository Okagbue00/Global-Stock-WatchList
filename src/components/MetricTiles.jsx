import { c, panel, status as statusTheme } from '../theme';
import { formatDuration } from '../lib/marketTime';

function Tile({ label, children }) {
  return (
    <div style={{ ...panel, padding: '15px 17px' }}>
      <div style={{ fontSize: 11.5, color: c.textDim }}>{label}</div>
      {children}
    </div>
  );
}

function Count({ value, color }) {
  return (
    <div className="mono" style={{
      fontSize: 27, fontWeight: 500, color, marginTop: 5, letterSpacing: -0.6,
    }}>
      {value}
    </div>
  );
}

export default function MetricTiles({ counts, nextBell, accent }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 13 }}>
      <Tile label="Open now">
        <Count value={counts.open} color={statusTheme.open.pillText} />
      </Tile>
      <Tile label="In recess">
        <Count value={counts.recess} color={statusTheme.recess.pillText} />
      </Tile>
      <Tile label="Pre-market">
        <Count value={counts.pre} color={statusTheme.pre.pillText} />
      </Tile>
      <Tile label="Closed">
        <Count value={counts.closed} color={c.textMuted} />
      </Tile>
      <Tile label="Next bell">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginTop: 5 }}>
          <div style={{
            fontSize: 17, fontWeight: 500,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {nextBell ? nextBell.name : 'None'}
          </div>
          <div className="mono" style={{
            fontSize: 17, fontWeight: 500, color: accent, letterSpacing: -0.3, flex: 'none',
          }}>
            {nextBell ? formatDuration(nextBell.minutes) : '—'}
          </div>
        </div>
      </Tile>
    </div>
  );
}
