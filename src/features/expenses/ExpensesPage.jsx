import { useMemo, useState } from 'react';
import { ReceiptText } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectSelect } from '@/components/forms/Pickers';
import { Card, EmptyState, Filter, FilterBar, Input, Select, useToast } from '@/components/ui';
import { EXPENSE_CATEGORIES } from '@/constants';
import { inr } from '@/lib/format';
import { formatRange, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { filterExpenses, sum, totalsByCategory } from '@/store/selectors';
import { AddSpendForm } from './components/AddSpendForm';
import { CategoryBars } from './components/CategoryBars';
import { ExpenseTable } from './components/ExpenseTable';
import './expenses.css';

export default function ExpensesPage() {
  const { state, actions } = useStore();
  const toast = useToast();
  const today = todayISO();
  const [filters, setFilters] = useState({ from: today, to: today, projectId: 'all', category: 'all' });
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));

  const rows = useMemo(
    () =>
      filterExpenses(state, {
        from: filters.from,
        to: filters.to,
        projectId: filters.projectId === 'all' ? null : filters.projectId,
        category: filters.category === 'all' ? null : filters.category,
      }).sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount),
    [state, filters],
  );

  const total = sum(rows, 'amount');
  const multiDay = filters.from !== filters.to;
  const range = filters.from && filters.to ? formatRange(filters.from, filters.to) : 'All dates';

  const remove = (expense) => {
    actions.removeExpense(expense.id);
    toast(`Removed “${expense.note}”`);
  };

  return (
    <div className="page">
      <PageHeader
        title="Daily expenses"
        subtitle={`${range}, ${inr(total)} across ${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}`}
      />

      <FilterBar>
        <Filter label="From">
          <Input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} />
        </Filter>
        <Filter label="To">
          <Input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} />
        </Filter>
        <Filter label="Project">
          <ProjectSelect allLabel="All projects" value={filters.projectId} onChange={(projectId) => set({ projectId })} />
        </Filter>
        <Filter label="Category">
          <Select value={filters.category} onChange={(e) => set({ category: e.target.value })}>
            <option value="all">All</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Filter>
      </FilterBar>

      <div className="split">
        <div className="split__main">
          <Card title="Spends by category">
            <CategoryBars rows={totalsByCategory(rows)} />
          </Card>
          <Card title="Entries">
            {rows.length ? (
              <ExpenseTable rows={rows} showTotal showDate={multiDay} onDelete={remove} />
            ) : (
              <EmptyState icon={ReceiptText} title="No spends found">
                Change the dates or filters, or add a spend on the right.
              </EmptyState>
            )}
          </Card>
        </div>
        <aside className="split__side">
          <Card title="Add spend" className="sticky-card">
            <AddSpendForm />
          </Card>
        </aside>
      </div>
    </div>
  );
}
