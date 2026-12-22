import { RulerBar } from '@/components/ui';
import { inr, percent } from '@/lib/format';

/** Black headline card: total spent across all projects against total budget. */
export function PortfolioHero({ portfolio, compact = false }) {
  const { spent, budget, remaining, used, active, completed } = portfolio;

  if (compact) {
    return (
      <section className="hero hero--compact">
        <div className="hero__label">Total spent</div>
        <div className="hero__value">{inr(spent)}</div>
        <RulerBar theme="dark" value={used} over={used > 1} label="Budget used" />
        <div className="hero__foot">
          <span>of {inr(budget)}</span>
          <span>{inr(remaining)} left</span>
        </div>
      </section>
    );
  }

  const stats = [
    ['Budget allocated', inr(budget)],
    ['Remaining', inr(remaining)],
    ['Active projects', active],
    ['Completed', completed],
  ];

  return (
    <section className="hero">
      <div className="hero__top">
        <div>
          <div className="hero__label">Total spent, all projects</div>
          <div className="hero__value">{inr(spent)}</div>
        </div>
        <dl className="hero__stats">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <RulerBar theme="dark" value={used} over={used > 1} label="Budget used" />
      <div className="hero__foot">
        <span>{percent(used, 1)} used</span>
        <span>{percent(Math.max(0, 1 - used), 1)} left</span>
      </div>
    </section>
  );
}
