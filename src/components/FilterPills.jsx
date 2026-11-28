import { c } from '../theme';

/** Status filter. Counts live in the labels so the row doubles as a summary. */
export default function FilterPills({ value, counts, total, accent, onChange }) {
  const options = [
    { key: 'all', label: `All ${total}` },
    { key: 'open', label: `Open ${counts.open}` },
    { key: 'recess', label: `Recess ${counts.recess}` },
    { key: 'pre', label: `Pre-market ${counts.pre}` },
    { key: 'closed', label: `Closed ${counts.closed}` },
  ];

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      {options.map((option) => {
        const on = value === option.key;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.key)}
            style={{
              borderRadius: 20, fontSize: 12.5, height: 32, padding: '0 14px',
              background: on ? c.selected : 'transparent',
              border: `1px solid ${on ? accent : c.border}`,
              color: on ? c.text : c.textMuted,
              cursor: 'pointer', font: 'inherit',
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
