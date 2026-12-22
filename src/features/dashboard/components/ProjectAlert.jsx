import { Link } from 'react-router-dom';
import { TriangleAlert } from 'lucide-react';
import { inr } from '@/lib/format';

/** Red banner for a project that is over budget and/or past its end date. */
export function ProjectAlert({ project, stats }) {
  const problems = [];
  if (stats.over) problems.push(`has spent ${inr(-stats.balance)} more than its budget`);
  if (stats.late) {
    const days = Math.abs(stats.daysLeft);
    problems.push(`is ${days} ${days === 1 ? 'day' : 'days'} late`);
  }

  return (
    <div className="alert" role="alert">
      <TriangleAlert size={18} strokeWidth={2} aria-hidden />
      <p>
        <strong>{project.name}</strong> {problems.join(' and ')}.
      </p>
      <Link to={`/projects/${project.id}`} className="alert__link">
        Review project
      </Link>
    </div>
  );
}
