import { useEffect, useState } from 'react';
import { Button, Field, Input, Modal, MoneyInput, Segmented, Select, useToast } from '@/components/ui';
import { inr } from '@/lib/format';
import { todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';

const TYPES = [
  { value: 'payment', label: 'Salary payment' },
  { value: 'advance', label: 'Advance' },
];

/**
 * Records money given to a worker. Advances count as paid, so they reduce what is due.
 * rows: salary sheet rows (to show what each worker is owed).
 */
export function PaymentModal({ open, onClose, rows, initial }) {
  const { actions } = useStore();
  const toast = useToast();
  const [form, setForm] = useState({ workerId: '', type: 'payment', amount: 0, date: todayISO(), note: '' });
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  useEffect(() => {
    if (!open) return;
    const workerId = initial?.workerId ?? rows.find((r) => r.due > 0)?.worker.id ?? rows[0]?.worker.id ?? '';
    const due = rows.find((r) => r.worker.id === workerId)?.due ?? 0;
    const type = initial?.type ?? 'payment';
    setForm({ workerId, type, amount: type === 'payment' ? Math.max(0, due) : 0, date: todayISO(), note: '' });
    setError('');
  }, [open]);

  const row = rows.find((r) => r.worker.id === form.workerId);

  const chooseWorker = (workerId) => {
    const due = rows.find((r) => r.worker.id === workerId)?.due ?? 0;
    set({ workerId, amount: form.type === 'payment' ? Math.max(0, due) : form.amount });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!row) return setError('Choose a worker.');
    if (!(form.amount > 0)) return setError('Enter the amount given.');
    actions.addPayment({
      workerId: form.workerId,
      type: form.type,
      amount: form.amount,
      date: form.date,
      note: form.note.trim() || (form.type === 'advance' ? 'Advance' : 'Salary payment'),
    });
    toast(`${inr(form.amount)} ${form.type === 'advance' ? 'advance given to' : 'paid to'} ${row.worker.name}`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={form.type === 'advance' ? 'Give advance' : 'Record payment'}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="payment-form" variant="primary">
            Save
          </Button>
        </>
      }
    >
      <form id="payment-form" className="form-stack" onSubmit={submit} noValidate>
        <Segmented block label="Payment type" options={TYPES} value={form.type} onChange={(type) => set({ type })} />
        <Field
          label="Worker"
          hint={row ? (row.due > 0 ? `Due this month: ${inr(row.due)}` : row.due < 0 ? `Already paid ${inr(-row.due)} ahead` : 'Nothing due this month') : undefined}
        >
          <Select value={form.workerId} onChange={(e) => chooseWorker(e.target.value)}>
            {rows.map((r) => (
              <option key={r.worker.id} value={r.worker.id}>
                {r.worker.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="form-grid form-grid--keep">
          <Field label="Amount (₹)" error={error}>
            <MoneyInput value={form.amount} onChange={(amount) => set({ amount })} />
          </Field>
          <Field label="Date">
            <Input type="date" value={form.date} max={todayISO()} onChange={(e) => set({ date: e.target.value })} />
          </Field>
        </div>
        <Field label="Note">
          <Input placeholder={form.type === 'advance' ? 'e.g. Festival advance' : 'e.g. Weekly payment'} value={form.note} onChange={(e) => set({ note: e.target.value })} />
        </Field>
      </form>
    </Modal>
  );
}
