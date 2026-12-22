import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Building2, ClipboardList } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Button, Card, EmptyState, ProgressBar, RulerBar, Stat, StatRow } from '@/components/ui';
import { PROJECT_HEALTH } from '@/constants';
import { inr, percent } from '@/lib/format';
import { formatDate, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { filterExpenses, getProject, projectStats, projectWorks, workStats } from '@/store/selectors';
import { ProjectFormModal } from './components/ProjectFormModal';
import { WorkFormModal } from './components/WorkFormModal';
import { WorksTable } from './components/WorksTable';
import './projects.css';

const STATUS_ORDER = { completed: 0, in_progress: 1, not_started: 2 };

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const { state } = useStore();
  const [modal, setModal] = useState(null);
  const today = todayISO();
  const project = getProject(state, projectId);

  if (!project) {
    return (
      <div className="page">
        <EmptyState icon={Building2} title="Project not found" action={<Button to="/projects">Back to projects</Button>}>
          It may have been removed.
        </EmptyState>
      </div>
    );
  }

  const stats = projectStats(state, project, today);
  const works = projectWorks(state, project.id).map((work) => ({ work, stats: workStats(state, work, today) }));
  const blocks = [...works].sort((a, b) => STATUS_ORDER[a.work.status] - STATUS_ORDER[b.work.status]);
  const unassigned = filterExpenses(state, { projectId: project.id }).some((e) => !e.workId);
  const timeline = stats.completed ? PROJECT_HEALTH.completed : stats.late ? PROJECT_HEALTH.late : PROJECT_HEALTH.on_track;

  return (
    <div className="page">
      <PageHeader
        crumbs={[{ label: 'Projects', to: '/projects' }]}
        title={project.name}
        subtitle={`${project.client}, ${project.location}`}
        actions={
          <>
            <Button onClick={() => setModal('edit')}>Edit project</Button>
            <Button variant="primary" onClick={() => setModal('work')}>
              Add work
            </Button>
          </>
        }
      />

      <Card>
        <StatRow>
          <Stat label="Budget allocated" value={inr(project.budget)} size="lg" />
          <Stat label="Spent" value={inr(stats.spent)} size="lg" />
          <Stat
            label={stats.over ? 'Over budget' : 'Balance'}
            value={inr(Math.abs(stats.balance))}
            size="lg"
            tone={stats.over ? 'danger' : undefined}
          />
          <Stat
            label={stats.completed ? 'Status' : stats.late ? 'Days late' : 'Days left'}
            value={stats.completed ? 'Done' : Math.abs(stats.daysLeft)}
            size="lg"
            tone={stats.late ? 'danger' : undefined}
          />
        </StatRow>
        <div className="ruler-block">
          <RulerBar value={stats.used} over={stats.over} label="Budget used" />
          <div className="ruler-caption">
            <span>{percent(stats.used, 1)} of budget used</span>
            <span>{stats.over ? `${percent(stats.used - 1, 1)} over` : `${percent(1 - stats.used, 1)} left`}</span>
          </div>
        </div>
      </Card>

      <div className="grid grid--3">
        <Card title="Works">
          <div className="work-blocks">
            {blocks.map(({ work }) => (
              <span key={work.id} className={`work-blocks__item is-${work.status}`} title={`${work.name}: ${work.progress}%`} />
            ))}
          </div>
          <p className="work-blocks__legend">
            <span>{stats.worksDone} completed</span>
            <span>{stats.worksInProgress} in progress</span>
            <span>{stats.worksNotStarted} not started</span>
          </p>
        </Card>

        <Card title="Timeline" action={<Badge tone={timeline.tone}>{timeline.label}</Badge>}>
          <ProgressBar value={stats.elapsed} size="xl" label="Time elapsed" />
          <div className="ruler-caption ruler-caption--dark">
            <span>{formatDate(project.startDate)}</span>
            <span>{formatDate(project.endDate)}</span>
          </div>
        </Card>

        <Card title="Where the money went">
          <dl className="kv">
            <div>
              <dt>Materials</dt>
              <dd>{inr(stats.material)}</dd>
            </div>
            <div>
              <dt>Workers’ salary</dt>
              <dd>{inr(stats.salary)}</dd>
            </div>
            <div>
              <dt>Other expenses</dt>
              <dd>{inr(stats.other)}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card title="Works in this project" subtitle={unassigned ? 'Some spends are booked to the project, not a work.' : undefined}>
        {works.length ? (
          <WorksTable projectId={project.id} rows={works} />
        ) : (
          <EmptyState icon={ClipboardList} title="No works yet" action={<Button onClick={() => setModal('work')}>Add work</Button>}>
            Split the project into works like Basement or Painting to track each one.
          </EmptyState>
        )}
      </Card>

      <ProjectFormModal open={modal === 'edit'} onClose={() => setModal(null)} project={project} />
      <WorkFormModal open={modal === 'work'} onClose={() => setModal(null)} project={project} />
    </div>
  );
}
