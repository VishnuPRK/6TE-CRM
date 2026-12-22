import { Card } from '@/components/ui';
import { compactK, inr } from '@/lib/format';
import { formatDate, weekdayShort } from '@/lib/dates';
import { sum } from '@/store/selectors';

const BAR_HEIGHT = 112;

/** Seven-day column chart; today in yellow. */
export function DailySpendsCard({ days, today }) {
  const max = Math.max(1, ...days.map((d) => d.total));
  const todayTotal = days.find((d) => d.date === today)?.total ?? 0;

  return (
    <Card
      title="Daily spends"
      subtitle={`Last 7 days, ${inr(sum(days, 'total'))}`}
      action={
        <div className="daily-today">
          <span>Today</span>
          <strong>{inr(todayTotal)}</strong>
        </div>
      }
    >
      <div className="columns" role="img" aria-label="Spends for the last seven days">
        {days.map((d) => {
          const isToday = d.date === today;
          return (
            <div key={d.date} className={`columns__col ${isToday ? 'is-today' : ''}`} title={`${formatDate(d.date)}: ${inr(d.total)}`}>
              <span className="columns__value">{compactK(d.total)}</span>
              <span className="columns__bar" style={{ height: Math.max(6, (d.total / max) * BAR_HEIGHT) }} />
              <span className="columns__label">{isToday ? 'Today' : weekdayShort(d.date)}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
