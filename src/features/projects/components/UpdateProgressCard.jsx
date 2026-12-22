import { useEffect, useState } from 'react';
import { Button, Card, Field, Input, Select, useToast } from '@/components/ui';
import { WORK_STATUS_OPTIONS } from '@/constants';
import { useStore } from '@/store/AppProvider';

/** Status, progress slider and end date for a work. Status and progress keep each other in sync. */
export function UpdateProgressCard({ work }) {
  const { actions } = useStore();
  const toast = useToast();
  const fromWork = () => ({ status: work.status, progress: work.progress, endDate: work.endDate });
  const [form, setForm] = useState(fromWork);

  useEffect(() => {
    setForm(fromWork());
  }, [work.id, work.status, work.progress, work.endDate]);

  const setStatus = (status) =>
    setForm((f) => ({
      ...f,
      status,
      progress: status === 'completed' ? 100 : status === 'not_started' ? 0 : f.progress === 100 ? 90 : f.progress,
    }));

  const setProgress = (progress) =>
    setForm((f) => ({
      ...f,
      progress,
      status: progress === 100 ? 'completed' : progress === 0 ? 'not_started' : 'in_progress',
    }));

  const dirty = form.status !== work.status || form.progress !== work.progress || form.endDate !== work.endDate;

  const save = (e) => {
    e.preventDefault();
    actions.updateWork(work.id, form);
    toast(`${work.name} updated to ${form.progress}%`);
  };

  return (
    <Card title="Update progress">
      <form className="form-stack" onSubmit={save}>
        <Field label="Status">
          <Select value={form.status} onChange={(e) => setStatus(e.target.value)}>
            {WORK_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Progress" aside={<strong className="field__aside">{form.progress}%</strong>}>
          <input
            type="range"
            className="range"
            min="0"
            max="100"
            step="5"
            value={form.progress}
            style={{ '--fill': `${form.progress}%` }}
            onChange={(e) => setProgress(Number(e.target.value))}
          />
        </Field>
        <Field label="End date">
          <Input type="date" value={form.endDate} min={work.startDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </Field>
        <Button type="submit" variant="primary" block disabled={!dirty}>
          Save update
        </Button>
      </form>
    </Card>
  );
}
