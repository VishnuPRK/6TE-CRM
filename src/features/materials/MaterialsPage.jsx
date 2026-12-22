import { useState } from 'react';
import { Package } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectSelect, WorkSelect } from '@/components/forms/Pickers';
import { Badge, Button, Card, EmptyState, Filter, FilterBar } from '@/components/ui';
import { formatNumber, inr, quantity, rateLabel } from '@/lib/format';
import { formatDay } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { activeProjects, getMaterial, getProject, stockLedger, sum } from '@/store/selectors';
import { NewMaterialModal, PurchaseModal } from './components/MaterialModals';
import { MoveMaterialForm } from './components/MoveMaterialForm';
import './materials.css';

function movedLabel(row) {
  const parts = [];
  if (row.movedOut) parts.push(`${formatNumber(row.movedOut, 1)} out`);
  if (row.movedIn) parts.push(`${formatNumber(row.movedIn, 1)} in`);
  return parts.join(', ') || '–';
}

export default function MaterialsPage() {
  const { state } = useStore();
  const [projectId, setProjectId] = useState(activeProjects(state)[0]?.id ?? state.projects[0]?.id);
  const [workId, setWorkId] = useState('');
  const [modal, setModal] = useState(null);

  const project = getProject(state, projectId);
  const stock = stockLedger(state, { projectId, workId: workId || null });
  const transfers = [...state.transfers].sort((a, b) => b.date.localeCompare(a.date));
  const projectName = (id) => getProject(state, id)?.name ?? '—';

  const changeProject = (id) => {
    setProjectId(id);
    setWorkId('');
  };

  return (
    <div className="page">
      <PageHeader
        title="Materials"
        subtitle={`Stock at ${project?.name}, worth ${inr(sum(stock, 'value'))}`}
        actions={
          <>
            <Button onClick={() => setModal('material')}>Add material</Button>
            <Button variant="primary" onClick={() => setModal('purchase')}>
              Add purchase
            </Button>
          </>
        }
      />

      <FilterBar>
        <Filter label="Project">
          <ProjectSelect value={projectId} onChange={changeProject} />
        </Filter>
        <Filter label="Work">
          <WorkSelect projectId={projectId} allLabel="All works" value={workId} onChange={setWorkId} />
        </Filter>
      </FilterBar>

      <div className="split">
        <div className="split__main">
          <Card title="Stock">
            {stock.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Material</th>
                      <th className="num">Purchased</th>
                      <th className="num">Used</th>
                      <th className="num">Moved</th>
                      <th className="num">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stock.map((row) => (
                      <tr key={row.material.id}>
                        <td>
                          <span className="strong">{row.material.name}</span>
                          <span className="sub">{rateLabel(row.material)}</span>
                        </td>
                        <td className="num">{quantity(row.purchased, row.material.unit)}</td>
                        <td className="num">{quantity(row.used, row.material.unit)}</td>
                        <td className="num">{movedLabel(row)}</td>
                        <td className="num strong">
                          <span className="balance-cell">
                            {row.low && <Badge tone="danger">Low</Badge>}
                            {quantity(row.balance, row.material.unit)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState icon={Package} title="No stock recorded" action={<Button onClick={() => setModal('purchase')}>Add purchase</Button>}>
                Purchases for this {workId ? 'work' : 'project'} will show here.
              </EmptyState>
            )}
          </Card>

          <Card title="Transfer history">
            {transfers.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Material</th>
                      <th>Date</th>
                      <th>Quantity</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transfers.map((t) => {
                      const material = getMaterial(state, t.materialId);
                      return (
                        <tr key={t.id}>
                          <td className="strong">{material?.name}</td>
                          <td className="nowrap">{formatDay(t.date)}</td>
                          <td className="nowrap">{material ? quantity(t.qty, material.unit) : t.qty}</td>
                          <td>{projectName(t.fromProjectId)}</td>
                          <td>{projectName(t.toProjectId)}</td>
                          <td>{t.reason || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted">No materials moved between projects yet.</p>
            )}
          </Card>
        </div>

        <aside className="split__side">
          <Card title="Move material" className="sticky-card">
            <MoveMaterialForm key={projectId} defaultProjectId={projectId} />
          </Card>
        </aside>
      </div>

      <NewMaterialModal open={modal === 'material'} onClose={() => setModal(null)} />
      <PurchaseModal open={modal === 'purchase'} onClose={() => setModal(null)} defaultProjectId={projectId} />
    </div>
  );
}
