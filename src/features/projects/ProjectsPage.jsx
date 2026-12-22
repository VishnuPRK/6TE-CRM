import { useMemo, useState } from 'react';
import { Building2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, ChoiceChips, EmptyState } from '@/components/ui';
import { todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { projectStats } from '@/store/selectors';
import { ProjectCard } from './components/ProjectCard';
import './projects.css';

const FILTERS = [
  { value: 'all', label: 'All', test: () => true },
  { value: 'active', label: 'Active', test: (s) => !s.completed },
  { value: 'completed', label: 'Completed', test: (s) => s.completed },
  { value: 'over', label: 'Over budget', test: (s) => s.over },
];

export default function ProjectsPage() {
  const { state } = useStore();
  const [filter, setFilter] = useState('all');
  const today = todayISO();

  const rows = useMemo(
    () => state.projects.map((project) => ({ project, stats: projectStats(state, project, today) })),
    [state, today],
  );
  const test = FILTERS.find((f) => f.value === filter).test;
  const visible = rows.filter((r) => test(r.stats));
  const active = rows.filter((r) => !r.stats.completed).length;

  return (
    <div className="page">
      <PageHeader
        title="Projects"
        subtitle={`${rows.length} projects, ${active} active and ${rows.length - active} completed`}
        actions={
          <Button to="/projects/new" variant="primary">
            New project
          </Button>
        }
      />

      <ChoiceChips variant="pill" tone="ink" label="Filter projects" options={FILTERS} value={filter} onChange={setFilter} />

      {visible.length ? (
        <div className="project-grid">
          {visible.map(({ project, stats }) => (
            <ProjectCard key={project.id} project={project} stats={stats} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Building2} title="No projects here">
          Nothing matches this filter yet.
        </EmptyState>
      )}
    </div>
  );
}
