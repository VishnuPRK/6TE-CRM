import { categoryGroup } from '@/constants';
import { inr } from '@/lib/format';

/** rows: [{ category, amount }] — drawn as bars against the largest. */
export function CategoryBars({ rows }) {
  const visible = rows.filter((r) => r.amount > 0).sort((a, b) => b.amount - a.amount);
  const max = Math.max(1, ...visible.map((r) => r.amount));

  if (!visible.length) return <p className="muted">No spends in this range.</p>;

  return (
    <ul className="hbars">
      {visible.map((r) => (
        <li key={r.category} className="hbars__row">
          <span className="hbars__label">{r.category}</span>
          <span className="hbars__track">
            <span className={`hbars__fill hbars__fill--${categoryGroup(r.category)}`} style={{ width: `${(r.amount / max) * 100}%` }} />
          </span>
          <span className="hbars__value">{inr(r.amount)}</span>
        </li>
      ))}
    </ul>
  );
}
