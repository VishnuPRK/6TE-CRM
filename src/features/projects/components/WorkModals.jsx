// Small dialogs opened from the work page.

import { useEffect, useState } from 'react';
import { Button, Field, Input, Modal, NumberInput, Select, useToast } from '@/components/ui';
import { quantity, unitOf } from '@/lib/format';
import { todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { getMaterial, getProject, stockLedger } from '@/store/selectors';
import { AddSpendForm } from '@/features/expenses/components/AddSpendForm';

function useResetOnOpen(open, reset) {
  useEffect(() => {
    if (open) reset();
  }, [open]);
}

/** "Add material": how much of a material this work is expected to need. */
export function EstimateModal({ open, onClose, work }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const [form, setForm] = useState({ materialId: '', qty: '' });
  const [error, setError] = useState('');
  useResetOnOpen(open, () => {
    setForm({ materialId: state.materials[0]?.id ?? '', qty: '' });
    setError('');
  });

  const material = getMaterial(state, form.materialId);
  const existing = state.estimates.find((e) => e.workId === work.id && e.materialId === form.materialId);

  const submit = (e) => {
    e.preventDefault();
    if (!(form.qty > 0)) return setError('Enter the estimated quantity.');
    actions.saveEstimate({ workId: work.id, materialId: form.materialId, qty: form.qty });
    toast(`${material.name} estimate saved`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add material"
      subtitle={`Estimate for ${work.name}`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="estimate-form" variant="primary">
            Save estimate
          </Button>
        </>
      }
    >
      <form id="estimate-form" className="form-stack" onSubmit={submit} noValidate>
        <Field label="Material" hint="New materials can be added on the Materials page.">
          <Select value={form.materialId} onChange={(e) => setForm({ ...form, materialId: e.target.value })}>
            {state.materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label={`Estimated quantity${material ? ` (${unitOf(material.unit).many})` : ''}`}
          error={error}
          hint={existing ? `Currently estimated: ${quantity(existing.qty, material.unit)}. Saving replaces it.` : undefined}
        >
          <NumberInput min="0" value={form.qty} onChange={(qty) => setForm({ ...form, qty })} />
        </Field>
      </form>
    </Modal>
  );
}

/** "Record use": take stock from the project and book it to this work. */
export function RecordUseModal({ open, onClose, work }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const stock = stockLedger(state, { projectId: work.projectId }).filter((r) => r.balance > 0);
  const [form, setForm] = useState({ materialId: '', qty: '', date: todayISO() });
  const [error, setError] = useState('');
  useResetOnOpen(open, () => {
    setForm({ materialId: stock[0]?.material.id ?? '', qty: '', date: todayISO() });
    setError('');
  });

  const row = stock.find((r) => r.material.id === form.materialId);

  const submit = (e) => {
    e.preventDefault();
    if (!row) return setError('There is no stock at this project to use.');
    if (!(form.qty > 0)) return setError('Enter how much was used.');
    if (form.qty > row.balance) return setError(`Only ${quantity(row.balance, row.material.unit)} in stock.`);
    actions.recordUse({ materialId: form.materialId, projectId: work.projectId, workId: work.id, qty: form.qty, date: form.date });
    toast(`${quantity(form.qty, row.material.unit)} of ${row.material.name} used on ${work.name}`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record material use"
      subtitle={work.name}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="use-form" variant="primary" disabled={!row}>
            Record use
          </Button>
        </>
      }
    >
      <form id="use-form" className="form-stack" onSubmit={submit} noValidate>
        <Field label="Material">
          <Select value={form.materialId} onChange={(e) => setForm({ ...form, materialId: e.target.value })} disabled={!stock.length}>
            {stock.length ? (
              stock.map((r) => (
                <option key={r.material.id} value={r.material.id}>
                  {r.material.name} ({quantity(r.balance, r.material.unit)} in stock)
                </option>
              ))
            ) : (
              <option>No stock at this project</option>
            )}
          </Select>
        </Field>
        <div className="form-grid">
          <Field label="Quantity used" error={error}>
            <NumberInput min="0" value={form.qty} onChange={(qty) => setForm({ ...form, qty })} />
          </Field>
          <Field label="Date">
            <Input type="date" value={form.date} max={todayISO()} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

/** "Assign worker": move any worker onto this work. */
export function AssignWorkerModal({ open, onClose, work }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const candidates = state.workers.filter((w) => w.workId !== work.id);
  const [workerId, setWorkerId] = useState('');
  useResetOnOpen(open, () => setWorkerId(candidates[0]?.id ?? ''));

  const workName = (id) => state.works.find((w) => w.id === id)?.name;
  const projectName = (id) => getProject(state, id)?.name;

  const submit = (e) => {
    e.preventDefault();
    const worker = candidates.find((w) => w.id === workerId);
    if (!worker) return;
    actions.saveWorker({ ...worker, projectId: work.projectId, workId: work.id });
    toast(`${worker.name} assigned to ${work.name}`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Assign worker"
      subtitle={work.name}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="assign-form" variant="primary" disabled={!candidates.length}>
            Assign
          </Button>
        </>
      }
    >
      <form id="assign-form" className="form-stack" onSubmit={submit}>
        <Field label="Worker" hint="Add new workers on the Workers page.">
          <Select value={workerId} onChange={(e) => setWorkerId(e.target.value)} disabled={!candidates.length}>
            {candidates.length ? (
              candidates.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}, {w.type}
                  {w.workId ? ` (now on ${workName(w.workId)}, ${projectName(w.projectId)})` : ' (free)'}
                </option>
              ))
            ) : (
              <option>Everyone is already on this work</option>
            )}
          </Select>
        </Field>
      </form>
    </Modal>
  );
}

/** "Add spend" with the project and work filled in. */
export function AddSpendModal({ open, onClose, work }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add spend"
      subtitle={work.name}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="work-spend-form" variant="primary">
            Save spend
          </Button>
        </>
      }
    >
      <AddSpendForm formId="work-spend-form" defaults={{ projectId: work.projectId, workId: work.id }} onSaved={onClose} />
    </Modal>
  );
}

