import { useState } from 'react';
import { HardHat } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectSelect } from '@/components/forms/Pickers';
import { Button, Card, EmptyState, Filter, FilterBar, Person, Select } from '@/components/ui';
import { WORKER_TYPES } from '@/constants';
import { maskPhone, salaryLabel } from '@/lib/format';
import { useStore } from '@/store/AppProvider';
import { activeProjects, getProject, getWork } from '@/store/selectors';
import { WorkerForm } from './WorkerForm';

export default function WorkersPage() {
  const { state } = useStore();
  const [projectId, setProjectId] = useState(activeProjects(state)[0]?.id ?? 'all');
  const [type, setType] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [formVersion, setFormVersion] = useState(0);

  const allProjects = projectId === 'all';
  const workers = state.workers.filter(
    (w) => (allProjects || w.projectId === projectId) && (type === 'all' || w.type === type),
  );
  const editing = state.workers.find((w) => w.id === editingId) ?? null;
  const scope = allProjects ? 'across all projects' : `on ${getProject(state, projectId)?.name}`;

  return (
    <div className="page">
      <PageHeader title="Workers" subtitle={`${workers.length} ${workers.length === 1 ? 'worker' : 'workers'} ${scope}`} />

      <FilterBar>
        <Filter label="Project">
          <ProjectSelect allLabel="All projects" value={projectId} onChange={setProjectId} />
        </Filter>
        <Filter label="Type">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            {WORKER_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Filter>
      </FilterBar>

      <div className="split">
        <Card title="Worker list" className="split__main">
          {workers.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Worker</th>
                    <th className="desktop-only">Type</th>
                    <th className="desktop-only">Salary</th>
                    <th className="desktop-only">Working on</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {workers.map((w) => {
                    const work = getWork(state, w.workId);
                    return (
                      <tr key={w.id} className={w.id === editingId ? 'is-selected' : ''}>
                        <td>
                          <Person
                            name={w.name}
                            sub={
                              <>
                                <span className="desktop-only">{maskPhone(w.phone) || 'No phone'}</span>
                                <span className="mobile-only">
                                  {w.type}, {salaryLabel(w)}
                                  {work && ` · ${work.name}`}
                                </span>
                              </>
                            }
                          />
                        </td>
                        <td className="desktop-only">{w.type}</td>
                        <td className="desktop-only nowrap">{salaryLabel(w)}</td>
                        <td className="desktop-only">
                          {work?.name ?? <span className="muted">Not assigned</span>}
                          {allProjects && work && <span className="sub">{getProject(state, work.projectId)?.name}</span>}
                        </td>
                        <td className="cell-action">
                          <Button size="sm" onClick={() => setEditingId(w.id)}>
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={HardHat} title="No workers here">
              Add a worker with the form{allProjects ? '' : ', or pick another project'}.
            </EmptyState>
          )}
        </Card>

        <aside className="split__side">
          <Card title={editing ? `Edit ${editing.name}` : 'Add worker'} className="sticky-card">
            <WorkerForm
              key={`${editingId ?? 'new'}-${projectId}-${formVersion}`}
              worker={editing}
              projectId={allProjects ? null : projectId}
              onDone={() => {
                setEditingId(null);
                setFormVersion((v) => v + 1);
              }}
            />
          </Card>
        </aside>
      </div>
    </div>
  );
}
