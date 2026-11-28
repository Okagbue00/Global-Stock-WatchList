import { c, status as statusTheme } from '../theme';

const HOUR_LABELS = ['00', '03', '06', '09', '12', '15', '18', '21', '24'];
const GRID = '116px minmax(0, 1fr)';

function LegendKey({ colour, children }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <span style={{ width: 9, height: 9, borderRadius: 2, background: colour, display: 'inline-block' }} />
      {children}
    </span>
  );
}

/**
 * The centre of the product: every session laid on the VIEWER's 24-hour day.
 *
 * Because each bar is positioned by converting the venue's local hours
 * through its live UTC offset into the viewer's offset, the rows stay
 * correct through both hemispheres' DST transitions instead of sliding by
 * an hour twice a year. Gaps inside a bar are scheduled recesses.
 */
export default function SessionRibbon({ rows, nowPercent, zoneLabel, emptyLabel, accent }) {
  return (
    <div style={{
      background: c.panel, border: `1px solid ${c.border}`, borderRadius: 14,
      padding: '19px 22px 15px',
    }}>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'baseline',
        justifyContent: 'space-between', marginBottom: 17,
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Trading sessions</div>
          <div style={{ fontSize: 11.5, color: c.textDim, marginTop: 3 }}>
            Every session mapped onto your own 24-hour day in {zoneLabel}. Gaps in a bar are scheduled recesses.
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 15, fontSize: 11, color: c.textDim }}>
          <LegendKey colour={statusTheme.open.bar}>Open</LegendKey>
          <LegendKey colour={statusTheme.recess.bar}>Recess</LegendKey>
          <LegendKey colour={statusTheme.pre.bar}>Pre-market</LegendKey>
          <LegendKey colour={statusTheme.closed.bar}>Closed</LegendKey>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 2, height: 11, background: accent, display: 'inline-block' }} />
            Now
          </span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div style={{ padding: '26px 0', fontSize: 12.5, color: c.textDim, textAlign: 'center' }}>
          {emptyLabel} has no listed exchange, so there is no session to plot.
        </div>
      ) : (
        <>
          {rows.map((row) => (
            <div key={row.key} style={{
              display: 'grid', gridTemplateColumns: GRID, gap: 12,
              alignItems: 'center', marginBottom: 6,
            }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
                <span className="mono" style={{ fontSize: 10, color: c.textGhost, flex: 'none' }}>
                  {row.rank}
                </span>
                <span style={{
                  fontSize: 11.5,
                  color: row.status === 'closed' ? c.textDim : c.textSoft,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {row.name}
                </span>
              </div>

              <div style={{ position: 'relative', height: 17, background: c.track, borderRadius: 4 }}>
                {row.segments.map((seg, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute', top: 0, height: 17, borderRadius: 3,
                      left: seg.left, width: seg.width,
                      background: statusTheme[row.status].bar,
                    }}
                  />
                ))}
                <div style={{
                  position: 'absolute', top: -3, height: 23, width: 2,
                  left: nowPercent, background: accent, borderRadius: 1,
                }} />
              </div>
            </div>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 12, marginTop: 9 }}>
            <div />
            <div className="mono" style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: 10.5, color: c.textFaint,
            }}>
              {HOUR_LABELS.map((h) => <span key={h}>{h}</span>)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
