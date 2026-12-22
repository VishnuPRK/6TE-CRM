import { useEffect, useState } from 'react';
import { Button, Checkbox, Field, Input, Modal, MoneyInput, NumberInput, Select, useToast } from '@/components/ui';
import { ProjectSelect, WorkSelect } from '@/components/forms/Pickers';
import { UNIT_OPTIONS } from '@/constants';
import { inr, quantity, unitOf } from '@/lib/format';
import { todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { defaultWorkId, getMaterial, projectWorks } from '@/store/selectors';

/** Adds a material to the catalogue so it can be bought, estimated and moved. */
export function NewMaterialModal({ open, onClose }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const blank = { name: '', unit: 'bag', rate: 0, reorderLevel: '' };
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(blank);
      setErrors({});
    }
  }, [open]);

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const name = form.name.trim();
    if (!name) next.name = 'Name the material.';
    else if (state.materials.some((m) => m.name.toLowerCase() === name.toLowerCase())) next.name = 'This material already exists.';
    if (!(form.rate > 0)) next.rate = 'Enter the usual rate.';
    setErrors(next);
    if (Object.keys(next).length) return;
    actions.addMaterial({ name, unit: form.unit, rate: form.rate, reorderLevel: Number(form.reorderLevel) || 0 });
    toast(`${name} added`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add material"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="material-form" variant="primary">
            Add material
          </Button>
        </>
      }
    >
      <form id="material-form" className="form-stack" onSubmit={submit} noValidate>
        <Field label="Name" error={errors.name}>
          <Input placeholder="e.g. M-sand" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
        </Field>
        <div className="form-grid form-grid--keep">
          <Field label="Unit">
            <Select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
              {UNIT_OPTIONS.map((u) => (
                <option key={u} value={u}>
                  {unitOf(u).many}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={`Rate (₹ ${unitOf(form.unit).per})`} error={errors.rate}>
            <MoneyInput value={form.rate} onChange={(rate) => setForm({ ...form, rate })} />
          </Field>
        </div>
        <Field label="Warn when stock falls to" hint="Stock at or below this shows as Low.">
          <NumberInput min="0" value={form.reorderLevel} onChange={(reorderLevel) => setForm({ ...form, reorderLevel })} />
        </Field>
      </form>
    </Modal>
  );
}

/** Stock bought for a project. Also books a Material spend unless turned off. */
export function PurchaseModal({ open, onClose, defaultProjectId }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const blank = () => {
    const material = state.materials[0];
    return {
      materialId: material?.id ?? '',
      projectId: defaultProjectId,
      workId: defaultWorkId(projectWorks(state, defaultProjectId)),
      qty: '',
      rate: material?.rate ?? 0,
      date: todayISO(),
      addSpend: true,
    };
  };
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  useEffect(() => {
    if (open) {
      setForm(blank());
      setError('');
    }
  }, [open]);

  const material = getMaterial(state, form.materialId);
  const total = (Number(form.qty) || 0) * (form.rate || 0);

  const submit = (e) => {
    e.preventDefault();
    if (!(form.qty > 0)) return setError('Enter the quantity bought.');
    const note = `${material.name}, ${quantity(form.qty, material.unit)}`;
    actions.addPurchase({ ...form, note });
    toast(`${note} added to stock`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add purchase"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="purchase-form" variant="primary">
            Save purchase
          </Button>
        </>
      }
    >
      <form id="purchase-form" className="form-stack" onSubmit={submit} noValidate>
        <Field label="Material">
          <Select
            value={form.materialId}
            onChange={(e) => set({ materialId: e.target.value, rate: getMaterial(state, e.target.value)?.rate ?? 0 })}
          >
            {state.materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="form-grid form-grid--keep">
          <Field label="Project">
            <ProjectSelect
              activeOnly
              value={form.projectId}
              onChange={(projectId) => set({ projectId, workId: defaultWorkId(projectWorks(state, projectId)) })}
            />
          </Field>
          <Field label="Work">
            <WorkSelect projectId={form.projectId} noneLabel="General stock" value={form.workId} onChange={(workId) => set({ workId })} />
          </Field>
        </div>
        <div className="form-grid form-grid--keep">
          <Field label={`Quantity${material ? ` (${unitOf(material.unit).many})` : ''}`} error={error}>
            <NumberInput min="0" value={form.qty} onChange={(qty) => set({ qty })} />
          </Field>
          <Field label={`Rate (₹${material ? ` ${unitOf(material.unit).per}` : ''})`}>
            <MoneyInput value={form.rate} onChange={(rate) => set({ rate })} />
          </Field>
        </div>
        <Field label="Date">
          <Input type="date" value={form.date} max={todayISO()} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <Checkbox label={`Add ${inr(total)} to today's spends`} checked={form.addSpend} onChange={(addSpend) => set({ addSpend })} />
      </form>
    </Modal>
  );
}
