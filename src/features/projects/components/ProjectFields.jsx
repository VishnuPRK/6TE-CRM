import { Field, Input, MoneyInput } from '@/components/ui';

export const EMPTY_PROJECT = { name: '', client: '', location: '', budget: 0, startDate: '', endDate: '' };

export function validateProject(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Give the project a name.';
  if (!(form.budget > 0)) errors.budget = 'Enter the total budget.';
  if (!form.startDate) errors.startDate = 'Pick a start date.';
  if (!form.endDate) errors.endDate = 'Pick an end date.';
  else if (form.startDate && form.endDate < form.startDate) errors.endDate = 'End date must be after the start date.';
  return errors;
}

/** The six core project fields, shared by "New project" and "Edit project". */
export function ProjectFields({ form, errors, onChange }) {
  const set = (patch) => onChange({ ...form, ...patch });
  return (
    <div className="form-grid">
      <Field label="Project name" error={errors.name}>
        <Input placeholder="Green Valley Villa" value={form.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <Field label="Client">
        <Input placeholder="Client name" value={form.client} onChange={(e) => set({ client: e.target.value })} />
      </Field>
      <Field label="Location">
        <Input placeholder="Area, city" value={form.location} onChange={(e) => set({ location: e.target.value })} />
      </Field>
      <Field label="Budget (₹)" error={errors.budget}>
        <MoneyInput placeholder="48,00,000" value={form.budget} onChange={(budget) => set({ budget })} />
      </Field>
      <Field label="Start date" error={errors.startDate}>
        <Input type="date" value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} />
      </Field>
      <Field label="End date" error={errors.endDate}>
        <Input type="date" value={form.endDate} min={form.startDate || undefined} onChange={(e) => set({ endDate: e.target.value })} />
      </Field>
    </div>
  );
}
