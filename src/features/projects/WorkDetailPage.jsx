import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ClipboardList, Pencil } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, Card, EmptyState, IconButton, Legend, Modal, RulerBar, StackedBar, Stat, StatRow } from '@/components/ui';
import { inr, percent } from '@/lib/format';
import { formatDate, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { getProject, getWork, timeLabel, workMaterials, workStats, workWorkers } from '@/store/selectors';
import { MoveMaterialForm } from '@/features/materials/components/MoveMaterialForm';
import { UpdateProgressCard } from './components/UpdateProgressCard';
import { WorkFormModal } from './components/WorkFormModal';
import { WorkMaterialsCard } from './components/WorkMaterialsCard';
import { AddSpendModal, AssignWorkerModal, EstimateModal, RecordUseModal } from './components/WorkModals';
import { WorkWorkersCard } from './components/WorkWorkersCard';
import './projects.css';

export default function WorkDetailPage() {
  const { projectId, workId } = useParams();
  const { state } = useStore();
  const [modal, setModal] = useState(null);
  const close = () => setModal(null);
  const today = todayISO();

  const project = getProject(state, projectId);
  const work = getWork(state, workId);

  if (!project || !work || work.projectId !== project.id) {
    return (
      <div className="page">
        <EmptyState icon={ClipboardList} title="Work not found" action={<Button to="/projects">Back to projects</Button>} />
      </div>
    );
  }

  const stats = workStats(state, work, today);
  const done = work.status === 'completed';
  const when = timeLabel({ completed: done, daysLeft: stats.daysLeft }, formatDate(work.endDate));
  const parts = [
    { label: 'Workers’ salary', value: stats.salary, tone: 'ink' },
    { label: 'Materials used', value: stats.material, tone: 'grey' },
    { label: 'Other', value: stats.other, tone: 'light' },
  ];

  return (
    <div className="page">
      <PageHeader
        crumbs={[
          { label: 'Projects', to: '/projects' },
          { label: project.name, to: `/projects/${project.id}` },
        ]}
        title={
          <span className="title-with-action">
            {work.name}
            <IconButton label="Edit work" icon={Pencil} className="no-print" onClick={() => setModal('edit')} />
          </span>
        }
        subtitle={`${formatDate(work.startDate)} – ${formatDate(work.endDate)}, ${done ? 'completed' : when}`}
        actions={
          <>
            <Button onClick={() => setModal('estimate')}>Add material</Button>
            <Button variant="primary" onClick={() => setModal('spend')}>
              Add spend
            </Button>
          </>
        }
      />

      <div className="split split--work">
        <Card className="split__main">
          <StatRow>
            <Stat label="Budget" value={inr(work.budget)} size="lg" />
            <Stat label="Spent" value={inr(stats.spent)} size="lg" />
            <Stat
              label={stats.over ? 'Over budget' : 'Balance'}
              value={inr(Math.abs(stats.balance))}
              size="lg"
              tone={stats.over ? 'danger' : undefined}
            />
          </StatRow>
          <div className="ruler-block ruler-block--spaced">
            <RulerBar value={stats.used} over={stats.over} label="Budget used" />
            <div className="ruler-caption">
              <span>{work.budget ? `${percent(stats.used)} of budget used` : 'No budget set yet'}</span>
              <span>{work.budget ? (stats.over ? `${percent(stats.used - 1)} over` : `${percent(1 - stats.used)} left`) : ''}</span>
            </div>
          </div>
          <div className="breakdown">
            <StackedBar parts={parts} />
            <Legend items={parts.map((p) => ({ ...p, value: inr(p.value) }))} />
          </div>
        </Card>
        <aside className="split__side">
          <UpdateProgressCard work={work} />
        </aside>
      </div>

      <WorkMaterialsCard
        rows={workMaterials(state, work.id)}
        onRecordUse={() => setModal('use')}
        onMove={() => setModal('move')}
        onAddEstimate={() => setModal('estimate')}
      />

      <WorkWorkersCard rows={workWorkers(state, work.id)} onAssign={() => setModal('assign')} />

      <WorkFormModal open={modal === 'edit'} onClose={close} project={project} work={work} />
      <EstimateModal open={modal === 'estimate'} onClose={close} work={work} />
      <RecordUseModal open={modal === 'use'} onClose={close} work={work} />
      <AssignWorkerModal open={modal === 'assign'} onClose={close} work={work} />
      <AddSpendModal open={modal === 'spend'} onClose={close} work={work} />
      <Modal open={modal === 'move'} onClose={close} title="Move material" subtitle={`From ${project.name}`}>
        <MoveMaterialForm defaultProjectId={project.id} lockSource onDone={close} />
      </Modal>
    </div>
  );
}
