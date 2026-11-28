import { c, status as statusTheme } from '../theme';

/**
 * One venue: its name, its own wall clock, and the two facts a reader
 * actually wants — when it trades in THEIR time, and what happens next.
 */
export default function VenueCard({ card, density = 'comfortable' }) {
  const tone = statusTheme[card.status];
  const trading = card.status === 'open' || card.status === 'recess';

  return (
    <div style={{
      background: c.panel,
      border: `1px solid ${trading ? tone.border : c.border}`,
      borderRadius: 13,
      padding: density === 'compact' ? '13px 14px' : '16px 17px',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: 14.5, fontWeight: 500,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {card.name}
          </div>
          <div style={{
            fontSize: 10.5, color: c.textDim, marginTop: 2,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {card.subtitle}
          </div>
        </div>

        <span style={{
          display: 'flex', alignItems: 'center', gap: 5, flex: 'none',
          fontSize: 10.5, fontWeight: 500, borderRadius: 20, padding: '3px 9px',
          background: tone.pillBg, color: tone.pillText,
        }}>
          <span style={{
            width: 5, height: 5, borderRadius: '50%',
            background: 'currentColor', display: 'inline-block',
          }} />
          {tone.label}
        </span>
      </div>

      <div className="mono" style={{
        fontSize: 29, fontWeight: 500, letterSpacing: -0.8,
        margin: '13px 0 0', color: tone.clock,
      }}>
        {card.clock}
      </div>

      <div className="mono" style={{ fontSize: 10.5, color: c.textFaint, marginTop: 4 }}>
        {card.viewerWindow}
      </div>

      <div style={{
        height: 3, borderRadius: 2, background: c.bar,
        marginTop: 13, overflow: 'hidden',
      }}>
        <div style={{ height: 3, borderRadius: 2, width: card.progress, background: tone.bar }} />
      </div>

      <div style={{ fontSize: 10.5, color: c.textDim, marginTop: 8 }}>{card.next}</div>
    </div>
  );
}
