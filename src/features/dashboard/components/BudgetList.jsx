import { Link } from 'react-router-dom';
import { ProgressBar } from '@/components/ui';
import { inr, lakh, percent } from '@/lib/format';

/**
 * Budget use per project.
 * variant "amount": "₹29.4 L of ₹48 L"   variant "percent": "61%" or "₹2,15,000 over"
 */
export function BudgetList({ rows, variant = 'amount' }) {
  return (
    <ul className="budget-list">
      {rows.map(({ project, stats }) => {
        const right =
          variant === 'percent'
            ? stats.over
              ? `${inr(-stats.balance)} over`
              : percent(stats.used)
            : `${lakh(stats.spent)} of ${lakh(project.budget)}`;
        return (
          <li key={project.id}>
            <Link to={`/projects/${project.id}`} className="budget-list__item">
              <span className="budget-list__head">
                <span className="budget-list__name">{project.name}</span>
                <span className={`budget-list__value ${stats.over ? 'text-danger' : ''}`}>{right}</span>
              </span>
              <ProgressBar value={stats.used} tone={stats.over ? 'danger' : 'ink'} label={`${project.name} budget used`} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
