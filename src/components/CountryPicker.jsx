import { useMemo, useRef, useState, useEffect } from 'react';
import { REGIONS } from '../data/countries';
import { VENUE_LABEL_BY_COUNTRY } from '../data/venues';
import { c } from '../theme';

function GlobeIcon({ stroke }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={stroke}
         strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9h17M3.5 15h17M12 3a16 16 0 0 0 0 18M12 3a16 16 0 0 1 0 18" />
    </svg>
  );
}

/**
 * Top-left scope switcher: the top 20 board, or any one of 195 countries.
 *
 * Countries with no listed exchange are deliberately kept in the list and
 * marked with an em-dash. Well over half the world lands there, and hiding
 * them would make the picker feel broken when someone searches for one.
 */
export default function CountryPicker({ scope, label, sublabel, accent, onPick }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const boxRef = useRef(null);

  // Close on outside click. Escape is handled on the container's onKeyDown
  // rather than a window listener, so the component cleans up after itself.
  useEffect(() => {
    if (!open) return undefined;
    function onDocClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return REGIONS
      .map(([region, rows]) => ({
        region,
        items: rows
          .filter(([, name]) => !needle || name.toLowerCase().includes(needle))
          .map(([code, name]) => ({ code, name, venue: VENUE_LABEL_BY_COUNTRY[code] })),
      }))
      .filter((g) => g.items.length > 0);
  }, [query]);

  function choose(nextScope) {
    onPick(nextScope);
    setOpen(false);
    setQuery('');
  }

  return (
    <div
      ref={boxRef}
      style={{ position: 'relative', minWidth: 0 }}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        style={{
          display: 'flex', alignItems: 'center', gap: 10, height: 42, padding: '0 13px',
          background: c.panel, border: `1px solid ${open ? accent : c.border}`,
          borderRadius: 10, color: c.text, textAlign: 'left', cursor: 'pointer',
          font: 'inherit',
        }}
      >
        <GlobeIcon stroke={accent} />
        <span style={{ minWidth: 0 }}>
          <span style={{
            display: 'block', fontSize: 13.5, fontWeight: 500, maxWidth: 200,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{label}</span>
          <span style={{ display: 'block', fontSize: 10.5, color: c.textDim, marginTop: 1 }}>
            {sublabel}
          </span>
        </span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={c.textDim}
             strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M6 9.5l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          style={{
            position: 'absolute', top: 50, left: 0, width: 340, zIndex: 40,
            background: c.panel, border: `1px solid ${c.borderStrong}`,
            borderRadius: 12, padding: 10, boxSizing: 'border-box',
          }}
        >
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 10px',
            background: c.bg, border: `1px solid ${c.border}`, borderRadius: 8, marginBottom: 8,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={c.textDim}
                 strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search countries"
              placeholder="Search 195 countries"
              autoFocus
              style={{
                flex: 1, minWidth: 0, background: 'transparent', border: 0, outline: 'none',
                color: c.text, fontSize: 13, font: 'inherit',
              }}
            />
          </div>

          <button
            type="button"
            className="mc-row"
            onClick={() => choose('top20')}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
              width: '100%', height: 34, padding: '0 10px', border: 0, borderRadius: 7,
              background: scope === 'top20' ? c.selected : 'transparent',
              color: c.text, fontSize: 13, textAlign: 'left', marginBottom: 4, cursor: 'pointer',
              font: 'inherit',
            }}
          >
            <span>Top 20 exchanges</span>
            <span className="mono" style={{ fontSize: 10.5, color: c.textDim }}>by market cap</span>
          </button>

          <div className="mc-pane">
            {groups.map((group) => (
              <div key={group.region}>
                <div style={{ padding: '9px 10px 5px', fontSize: 10.5, color: c.textFaint, letterSpacing: 0.3 }}>
                  {group.region}
                </div>
                {group.items.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    className="mc-row"
                    role="option"
                    aria-selected={scope === item.code}
                    onClick={() => choose(item.code)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                      width: '100%', height: 32, padding: '0 10px', border: 0, borderRadius: 7,
                      background: scope === item.code ? c.selected : 'transparent',
                      color: scope === item.code ? c.text : c.textCalm,
                      fontSize: 13, textAlign: 'left', cursor: 'pointer', font: 'inherit',
                    }}
                  >
                    <span style={{ minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.name}
                    </span>
                    <span className="mono" style={{
                      fontSize: 10.5, flex: 'none',
                      color: item.venue ? c.textDim : c.textEmpty,
                    }}>
                      {item.venue || '—'}
                    </span>
                  </button>
                ))}
              </div>
            ))}

            {groups.length === 0 && (
              <div style={{ padding: '18px 10px', fontSize: 12.5, color: c.textDim, textAlign: 'center' }}>
                No country matches that search
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
