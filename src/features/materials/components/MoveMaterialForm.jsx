import { useEffect, useMemo, useState } from 'react';
import { Button, Checkbox, Field, Input, NumberInput, Select, useToast } from '@/components/ui';
import { ProjectSelect } from '@/components/forms/Pickers';
import { inr, quantity, unitOf } from '@/lib/format';
import { todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { activeProjects, balanceOf, getProject, projectWorks, stockLedger } from '@/store/selectors';

/** Moves stock from one project to a work on another project, with an optional cost transfer. */
export function MoveMaterialForm({ defaultProjectId, lockSource = false, onDone }) {
  const { state, actions } = useStore();
  const toast = useToast();

  const [fromProjectId, setFromProjectId] = useState(defaultProjectId);
  const available = useMemo(
    () => stockLedger(state, { projectId: fromProjectId }).filter((r) => r.balance > 0),
    [state, fromProjectId],
  );

  const targets = useMemo(
    () =>
      activeProjects(state)
        .filter((p) => p.id !== fromProjectId)
        .flatMap((p) =>
          projectWorks(state, p.id)
            .filter((w) => w.status !== 'completed')
            .map((w) => ({ key: `${p.id}:${w.id}`, projectId: p.id, workId: w.id, label: `${p.name}, ${w.name}` })),
        ),
    [state, fromProjectId],
  );

  const [form, setForm] = useState({ materialId: '', target: '', qty: '', date: todayISO(), reason: '', moveCost: true });
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  // Keep selections valid when the source project (and so its stock) changes.
  useEffect(() => {
    setForm((f) => ({
      ...f,
      materialId: available.some((r) => r.material.id === f.materialId) ? f.materialId : available[0]?.material.id ?? '',
      target: targets.some((t) => t.key === f.target) ? f.target : targets[0]?.key ?? '',
    }));
  }, [available, targets]);

  const row = available.find((r) => r.material.id === form.materialId);
  const target = targets.find((t) => t.key === form.target);
  const qty = Number(form.qty) || 0;
  const unit = row?.material.unit;
  const cost = row ? qty * row.material.rate : 0;
  const fromProject = getProject(state, fromProjectId);
  const toProject = target && getProject(state, target.projectId);

  const submit = (e) => {
    e.preventDefault();
    if (!row) return setError('No stock to move from this project.');
    if (!target) return setError('Choose where the material goes.');
    if (!(qty > 0)) return setError('Enter the quantity to move.');
    if (qty > row.balance) return setError(`Only ${quantity(row.balance, unit)} in stock.`);

    const label = `${quantity(qty, unit)} ${row.material.name.toLowerCase()}`;
    actions.moveMaterial({
      materialId: row.material.id,
      qty,
      date: form.date,
      fromProjectId,
      toProjectId: target.projectId,
      toWorkId: target.workId,
      reason: form.reason.trim(),
      moveCost: form.moveCost,
      cost,
      label,
      fromName: fromProject.name,
      toName: toProject.name,
    });
    toast(`Moved ${label} to ${toProject.name}`);
    setError('');
    set({ qty: '', reason: '' });
    onDone?.();
  };

  return (
    <form className="form-stack" onSubmit={submit} noValidate>
      <Field label="Material">
        <Select value={form.materialId} onChange={(e) => set({ materialId: e.target.value })} disabled={!available.length}>
          {available.length ? (
            available.map((r) => (
              <option key={r.material.id} value={r.material.id}>
                {r.material.name}
              </option>
            ))
          ) : (
            <option>No stock here</option>
          )}
        </Select>
      </Field>

      {!lockSource && (
        <Field label="From">
          <ProjectSelect activeOnly value={fromProjectId} onChange={setFromProjectId} />
        </Field>
      )}

      <Field label="To">
        <Select value={form.target} onChange={(e) => set({ target: e.target.value })}>
          {targets.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </Select>
      </Field>

      <div className="form-grid form-grid--keep">
        <Field label={`Quantity${unit ? ` (${unitOf(unit).many})` : ''}`} error={error}>
          <NumberInput min="0" value={form.qty} onChange={(v) => set({ qty: v })} />
        </Field>
        <Field label="Date">
          <Input type="date" value={form.date} max={todayISO()} onChange={(e) => set({ date: e.target.value })} />
        </Field>
      </div>

      <Field label="Reason">
        <Input placeholder="Extra stock" value={form.reason} onChange={(e) => set({ reason: e.target.value })} />
      </Field>

      {row && toProject && (
        <div>
          <p className="field__label">Stock after moving</p>
          <div className="after-move">
            <div className="after-move__box">
              <span>{fromProject.name}</span>
              <strong>{quantity(row.balance - qty, unit)}</strong>
            </div>
            <div className="after-move__box">
              <span>{toProject.name}</span>
              <strong>{quantity(balanceOf(state, toProject.id, row.material.id) + qty, unit)}</strong>
            </div>
          </div>
        </div>
      )}

      <Checkbox label={`Move the cost too, ${inr(cost)}`} checked={form.moveCost} onChange={(moveCost) => set({ moveCost })} />

      <Button type="submit" variant="primary" block disabled={!available.length}>
        Move material
      </Button>
    </form>
  );
}
