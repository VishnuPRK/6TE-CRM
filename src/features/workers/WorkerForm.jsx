import { useState } from 'react';
import { Button, Field, Input, MoneyInput, Segmented, Select, useToast } from '@/components/ui';
import { WorkPicker } from '@/components/forms/Pickers';
import { SALARY_HINTS, SALARY_TYPES, WORKER_TYPES } from '@/constants';
import { useStore } from '@/store/AppProvider';
import { defaultWorkId, getWork, projectWorks } from '@/store/selectors';

const AMOUNT_LABEL = { day: 'Amount per day (₹)', month: 'Amount per month (₹)', hour: 'Amount per hour (₹)' };

/** Add or edit a worker. `worker` null means a new worker. */
export function WorkerForm({ worker, projectId, onDone }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(
    () =>
      worker ?? {
        name: '',
        phone: '',
        type: 'Mason',
        salaryType: 'day',
        rate: 0,
        workId: projectId ? defaultWorkId(projectWorks(state, projectId)) : '',
      },
  );
  const [errors, setErrors] = useState({});
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!form.name.trim()) next.name = 'Enter the worker’s name.';
    if (form.phone && phoneDigits.length !== 10) next.phone = 'Use a 10-digit mobile number.';
    if (!(form.rate > 0)) next.rate = 'Enter the salary amount.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const work = getWork(state, form.workId);
    actions.saveWorker({
      ...form,
      name: form.name.trim(),
      phone: phoneDigits,
      workId: form.workId || null,
      projectId: work?.projectId ?? null,
    });
    toast(worker ? `${form.name.trim()} updated` : `${form.name.trim()} added`);
    onDone?.();
  };

  return (
    <form className="form-stack" onSubmit={submit} noValidate>
      <Field label="Name" error={errors.name}>
        <Input value={form.name} onChange={(e) => set({ name: e.target.value })} autoComplete="off" />
      </Field>
      <Field label="Phone" error={errors.phone}>
        <Input type="tel" inputMode="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} autoComplete="off" />
      </Field>
      <Field label="Type">
        <Select value={form.type} onChange={(e) => set({ type: e.target.value })}>
          {WORKER_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </Field>
      <Field label="Salary type">
        <Segmented block label="Salary type" options={SALARY_TYPES} value={form.salaryType} onChange={(salaryType) => set({ salaryType })} />
      </Field>
      <Field label={AMOUNT_LABEL[form.salaryType]} hint={SALARY_HINTS[form.salaryType]} error={errors.rate}>
        <MoneyInput placeholder="900" value={form.rate} onChange={(rate) => set({ rate })} />
      </Field>
      <Field label="Assign to work">
        <WorkPicker projectId={projectId} value={form.workId ?? ''} onChange={(workId) => set({ workId })} />
      </Field>
      <div className="btn-row btn-row--stretch">
        {worker && <Button onClick={onDone}>Cancel</Button>}
        <Button type="submit" variant="primary" block>
          {worker ? 'Save changes' : 'Save worker'}
        </Button>
      </div>
    </form>
  );
}
