import { useEffect, useState } from 'react';
import { Button, Field, Input, Modal, MoneyInput, useToast } from '@/components/ui';
import { useStore } from '@/store/AppProvider';

const FORM_ID = 'work-form';

/** Add a work to a project, or edit a work's name, budget and dates. */
export function WorkFormModal({ open, onClose, project, work }) {
  const { actions } = useStore();
  const toast = useToast();
  const blank = { name: '', budget: 0, startDate: project.startDate, endDate: project.endDate };
  const [form, setForm] = useState(work ?? blank);
  const [errors, setErrors] = useState({});
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  useEffect(() => {
    if (open) {
      setForm(work ?? blank);
      setErrors({});
    }
  }, [open, work]);

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Name the work.';
    if (!form.startDate) next.startDate = 'Pick a start date.';
    if (!form.endDate || form.endDate < form.startDate) next.endDate = 'End date must be after the start date.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const data = { name: form.name.trim(), budget: form.budget, startDate: form.startDate, endDate: form.endDate };
    if (work) {
      actions.updateWork(work.id, data);
      toast(`${data.name} updated`);
    } else {
      actions.addWork({ ...data, projectId: project.id });
      toast(`${data.name} added to ${project.name}`);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={work ? 'Edit work' : 'Add work'}
      subtitle={project.name}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form={FORM_ID} variant="primary">
            {work ? 'Save changes' : 'Add work'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="form-stack" onSubmit={submit} noValidate>
        <Field label="Work name" error={errors.name}>
          <Input placeholder="e.g. False ceiling" value={form.name} onChange={(e) => set({ name: e.target.value })} autoFocus />
        </Field>
        <Field label="Budget (₹)">
          <MoneyInput placeholder="3,20,000" value={form.budget} onChange={(budget) => set({ budget })} />
        </Field>
        <div className="form-grid">
          <Field label="Start date" error={errors.startDate}>
            <Input type="date" value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} />
          </Field>
          <Field label="End date" error={errors.endDate}>
            <Input type="date" value={form.endDate} min={form.startDate} onChange={(e) => set({ endDate: e.target.value })} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
