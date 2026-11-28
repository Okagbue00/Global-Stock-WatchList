import { c } from '../theme';
import { pad2, viewerZoneLabel } from '../lib/marketTime';

/**
 * The viewer's own clock is primary; UTC is kept as a smaller secondary
 * readout. Anchoring to the reader's zone rather than UTC is what makes
 * "opens in 40 minutes" mean something without arithmetic.
 */
export default function Clocks({ now }) {
  const local = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  const utc = `${pad2(now.getUTCHours())}:${pad2(now.getUTCMinutes())}`;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 18 }}>
      <div style={{ textAlign: 'right' }}>
        <div className="mono" style={{ fontSize: 21, fontWeight: 500, letterSpacing: -0.4 }}>
          {local}
        </div>
        <div style={{ fontSize: 11, color: c.textDim, marginTop: 1 }}>
          {viewerZoneLabel(now)} · your time
        </div>
      </div>

      <div style={{ width: 1, height: 30, background: c.border }} />

      <div style={{ textAlign: 'right' }}>
        <div className="mono" style={{
          fontSize: 16, fontWeight: 500, color: '#8D96A2', letterSpacing: -0.2,
        }}>
          {utc}
        </div>
        <div style={{ fontSize: 11, color: c.textDim, marginTop: 1 }}>UTC</div>
      </div>
    </div>
  );
}
