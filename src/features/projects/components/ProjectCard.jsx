import { Link } from 'react-router-dom';
import { Badge, ProgressBar } from '@/components/ui';
import { PROJECT_HEALTH } from '@/constants';
import { inr } from '@/lib/format';
import { formatDay } from '@/lib/dates';
import { timeLabel } from '@/store/selectors';

export function ProjectCard({ project, stats }) {
  const health = PROJECT_HEALTH[stats.health];
  const money = stats.over
    ? { text: `${inr(-stats.balance)} over`, danger: true }
    : { text: `${inr(stats.balance)} ${stats.completed ? 'saved' : 'left'}` };

  return (
    <Link to={`/projects/${project.id}`} className="card project-card">
      <div className="project-card__head">
        <div>
          <h3 className="project-card__name">{project.name}</h3>
          <p className="project-card__client">
            {project.client}, {project.location}
          </p>
        </div>
        <Badge tone={health.tone}>{health.label}</Badge>
      </div>

      <ProgressBar value={stats.used} tone={stats.over ? 'danger' : 'ink'} size="lg" label="Budget used" />

      <div className="project-card__row">
        <span>
          <strong>{inr(stats.spent)}</strong> of {inr(project.budget)}
        </span>
        <span className={money.danger ? 'text-danger' : 'muted'}>{money.text}</span>
      </div>

      <div className="project-card__row project-card__foot">
        <span>
          {stats.worksDone} of {stats.worksTotal} works done
        </span>
        <span>{timeLabel(stats, formatDay(project.endDate))}</span>
      </div>
    </Link>
  );
}
