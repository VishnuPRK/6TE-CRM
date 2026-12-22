import { Card, Legend, StackedBar } from '@/components/ui';
import { inr, lakh } from '@/lib/format';

const PARTS = [
  { key: 'salary', label: 'Salary', tone: 'ink' },
  { key: 'material', label: 'Materials', tone: 'yellow' },
  { key: 'other', label: 'Other', tone: 'grey' },
];

/** One stacked bar per project, all on the same scale. */
export function ProjectSpendChart({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <Card title="What each project was spent on" action={<Legend items={PARTS} />}>
      <ul className="spend-chart">
        {rows.map((r) => (
          <li key={r.id} className="spend-chart__row">
            <span className="spend-chart__name">{r.name}</span>
            <span className="spend-chart__track" style={{ width: `${(Math.max(0, r.total) / max) * 100}%` }}>
              <StackedBar
                size="lg"
                parts={PARTS.map((p) => ({ label: p.label, tone: p.tone, value: r[p.key], title: `${p.label}: ${inr(r[p.key])}` }))}
              />
            </span>
            <strong className="spend-chart__total">{lakh(r.total)}</strong>
          </li>
        ))}
      </ul>
    </Card>
  );
}
