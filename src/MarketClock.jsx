import { useMemo, useState } from 'react';
import { useNow } from './hooks/useNow';
import { buildBoard } from './lib/buildBoard';
import { viewerZoneLabel } from './lib/marketTime';
import { c } from './theme';

import Clocks from './components/Clocks';
import CountryPicker from './components/CountryPicker';
import FilterPills from './components/FilterPills';
import MetricTiles from './components/MetricTiles';
import SessionRibbon from './components/SessionRibbon';
import VenueCard from './components/VenueCard';

/**
 * The dashboard.
 *
 * Holds exactly three pieces of state — the instant, the scope, the filter.
 * Everything visible is derived from those by buildBoard, so there is no
 * second source of truth to fall out of sync.
 *
 * @param {string} accent   accent colour for the "now" marker and selections
 * @param {string} density  'comfortable' | 'compact' card padding
 */
export default function MarketClock({ accent = '#58A6FF', density = 'comfortable' }) {
  const now = useNow(1000);
  const [scope, setScope] = useState('top20');
  const [filter, setFilter] = useState('all');

  // Recomputed every tick. Cheap — ~70 venues of integer arithmetic plus
  // cached Intl formatters — but memoised so an unchanged second is free.
  const board = useMemo(() => buildBoard(now, scope, filter), [now, scope, filter]);

  const zoneLabel = viewerZoneLabel(now);
  const scopeLabel = board.country ? board.country.name : 'Top 20 exchanges';

  function pickScope(next) {
    setScope(next);
    setFilter('all');
  }

  return (
    <div style={{
      minHeight: '100%', boxSizing: 'border-box', background: c.bg,
      color: c.text, padding: '26px 32px 44px',
    }}>
      <div style={{
        maxWidth: 1296, margin: '0 auto',
        display: 'flex', flexDirection: 'column', gap: 18,
      }}>
        <header style={{
          display: 'flex', flexWrap: 'wrap', gap: 16,
          alignItems: 'center', justifyContent: 'space-between',
        }}>
          <CountryPicker
            scope={scope}
            label={scopeLabel}
            sublabel={board.country ? board.country.tz : 'Ranked by market cap'}
            accent={accent}
            onPick={pickScope}
          />
          <Clocks now={now} />
        </header>

        <MetricTiles counts={board.counts} nextBell={board.nextBell} accent={accent} />

        <SessionRibbon
          rows={board.rows}
          nowPercent={board.nowPercent}
          zoneLabel={zoneLabel}
          emptyLabel={scopeLabel}
          accent={accent}
        />

        <FilterPills
          value={filter}
          counts={board.counts}
          total={board.total}
          accent={accent}
          onChange={setFilter}
        />

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 14,
        }}>
          {board.cards.map((card) => (
            <VenueCard key={card.key} card={card} density={density} />
          ))}
        </div>

        <footer style={{ fontSize: 14, color: c.textFaint, marginTop: 2, lineHeight: 1.6 }}>
          Ranks and market caps are approximate, from World Federation of Exchanges domestic
          market capitalisation during 2026, and move month to month.
          <br></br>Powered by Francis.
        </footer>
      </div>
    </div>
  );
}
