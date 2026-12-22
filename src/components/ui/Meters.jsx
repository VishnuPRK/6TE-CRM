const clampPct = (value) => Math.max(0, Math.min(1, value || 0)) * 100;

/**
 * The yellow "measuring tape" bar from the design. Use for headline budget use.
 * theme: light (grey track) | dark (on the black hero card)
 */
export function RulerBar({ value, theme = 'light', over = false, label }) {
  const pct = clampPct(value);
  return (
    <div
      className={`ruler ruler--${theme} ${over ? 'ruler--over' : ''}`}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <div className="ruler__fill" style={{ width: `${pct}%` }} />
      {pct > 0 && pct < 100 && <div className="ruler__marker" style={{ left: `${pct}%` }} />}
    </div>
  );
}

/** Thin progress bar. tone: ink | danger | yellow */
export function ProgressBar({ value, tone = 'ink', size = 'md', label }) {
  const pct = clampPct(value);
  return (
    <div
      className={`bar bar--${size}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <span className={`bar__fill bar__fill--${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Horizontal bar split into parts: [{ value, tone, label }] */
export function StackedBar({ parts, max, size = 'md' }) {
  const total = max ?? parts.reduce((t, p) => t + Math.max(0, p.value), 0);
  return (
    <div className={`stacked stacked--${size}`}>
      {parts.map((p) =>
        p.value > 0 ? (
          <span
            key={p.label}
            className={`stacked__part stacked__part--${p.tone}`}
            style={{ width: `${total ? (p.value / total) * 100 : 0}%` }}
            title={p.title ?? p.label}
          />
        ) : null,
      )}
    </div>
  );
}

export function Legend({ items }) {
  return (
    <ul className="legend">
      {items.map((item) => (
        <li key={item.label}>
          <span className={`legend__swatch legend__swatch--${item.tone}`} />
          {item.label}
          {item.value != null && <strong>{item.value}</strong>}
        </li>
      ))}
    </ul>
  );
}
