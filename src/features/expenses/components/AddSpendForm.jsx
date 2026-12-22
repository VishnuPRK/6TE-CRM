import { useState } from 'react';
import { Button, ChoiceChips, Field, Input, MoneyInput, useToast } from '@/components/ui';
import { ProjectSelect, WorkSelect } from '@/components/forms/Pickers';
import { EXPENSE_CATEGORIES } from '@/constants';
import { inr } from '@/lib/format';
import { todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { activeProjects, defaultWorkId, projectWorks } from '@/store/selectors';

/**
 * The one form for recording a spend. Used on the Expenses page, the phone
 * "Add spend" screen and the work page.
 */
export function AddSpendForm({ defaults = {}, showDate = true, autoFocus = false, onSaved, formId }) {
  const { state, actions } = useStore();
  const toast = useToast();

  const firstProject = defaults.projectId ?? activeProjects(state)[0]?.id ?? '';
  const blank = () => ({
    amount: 0,
    category: defaults.category ?? 'Material',
    date: defaults.date ?? todayISO(),
    projectId: firstProject,
    workId: defaults.workId ?? defaultWorkId(projectWorks(state, firstProject)),
    note: '',
  });
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const changeProject = (projectId) => set({ projectId, workId: defaultWorkId(projectWorks(state, projectId)) });

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!(form.amount > 0)) next.amount = 'Enter the amount spent.';
    if (!form.projectId) next.projectId = 'Choose a project.';
    if (!form.date) next.date = 'Pick a date.';
    setErrors(next);
    if (Object.keys(next).length) return;

    actions.addExpense({
      date: form.date,
      projectId: form.projectId,
      workId: form.workId || null,
      category: form.category,
      amount: form.amount,
      note: form.note.trim() || `${form.category} spend`,
    });
    toast(`Spend of ${inr(form.amount)} saved`);
    setForm({ ...blank(), projectId: form.projectId, workId: form.workId, category: form.category, date: form.date });
    onSaved?.();
  };

  return (
    <form id={formId} className="form-stack" onSubmit={submit} noValidate>
      <Field label="Amount (₹)" error={errors.amount}>
        <MoneyInput className="input--xl" placeholder="0" value={form.amount} onChange={(amount) => set({ amount })} autoFocus={autoFocus} />
      </Field>

      <Field label="Category">
        <ChoiceChips variant="tile" label="Category" options={EXPENSE_CATEGORIES} value={form.category} onChange={(category) => set({ category })} />
      </Field>

      {showDate && (
        <Field label="Date" error={errors.date}>
          <Input type="date" value={form.date} max={todayISO()} onChange={(e) => set({ date: e.target.value })} />
        </Field>
      )}

      <Field label="Project" error={errors.projectId}>
        <ProjectSelect activeOnly value={form.projectId} onChange={changeProject} />
      </Field>

      <Field label="Work">
        <WorkSelect projectId={form.projectId} noneLabel="General (no work)" value={form.workId} onChange={(workId) => set({ workId })} />
      </Field>

      <Field label="Note">
        <Input placeholder="e.g. Cement, 120 bags" value={form.note} onChange={(e) => set({ note: e.target.value })} />
      </Field>

      {!formId && (
        <Button type="submit" variant="primary" size="lg" block>
          Save spend
        </Button>
      )}
    </form>
  );
}
