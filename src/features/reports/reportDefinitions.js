// Each report turns the store + filters into plain tables. The page renders them,
// and the same tables are exported to Excel, so screen and file always match.

import { EXPENSE_CATEGORIES, WORK_STATUS } from '@/constants';
import { quantity, salaryLabel } from '@/lib/format';
import { formatDate } from '@/lib/dates';
import {
  breakdown,
  filterExpenses,
  getMaterial,
  getProject,
  paidFor,
  recordsFor,
  stockLedger,
  sum,
  tallyAttendance,
} from '@/store/selectors';

const text = (key, label, extra) => ({ key, label, ...extra });
const money = (key, label, extra) => ({ key, label, format: 'money', align: 'right', ...extra });
const number = (key, label, extra) => ({ key, label, format: 'number', align: 'right', ...extra });
const pct = (key, label, extra) => ({ key, label, format: 'pct', align: 'right', ...extra });

const projectsIn = (state, f) => (f.projectId === 'all' ? state.projects : state.projects.filter((p) => p.id === f.projectId));
const range = (f) => ({ from: f.from, to: f.to });

function totalRow(rows, label, labelKey, keys) {
  const total = { [labelKey]: label };
  keys.forEach((k) => (total[k] = sum(rows, k)));
  return total;
}

function projectsReport(state, f) {
  const rows = projectsIn(state, f).map((p) => {
    const b = breakdown(filterExpenses(state, { projectId: p.id, ...range(f) }));
    return { id: p.id, name: p.name, salary: b.salary, material: b.material, other: b.other, total: b.total, budget: p.budget, used: p.budget ? b.total / p.budget : 0 };
  });
  const total = totalRow(rows, 'All projects', 'name', ['salary', 'material', 'other', 'total', 'budget']);
  total.used = total.budget ? total.total / total.budget : 0;

  return {
    chart: rows,
    tables: [
      {
        title: 'Project totals',
        columns: [
          text('name', 'Project', { strong: true }),
          money('salary', 'Salary'),
          money('material', 'Materials'),
          money('other', 'Other'),
          money('total', 'Total spent', { strong: true }),
          money('budget', 'Budget'),
          pct('used', 'Used', { danger: (r) => r.used > 1 }),
        ],
        rows,
        total,
      },
    ],
  };
}

function worksReport(state, f) {
  const projectIds = new Set(projectsIn(state, f).map((p) => p.id));
  const rows = state.works
    .filter((w) => projectIds.has(w.projectId))
    .map((w) => {
      const spent = sum(filterExpenses(state, { workId: w.id, ...range(f) }), 'amount');
      return {
        id: w.id,
        project: getProject(state, w.projectId)?.name,
        name: w.name,
        status: WORK_STATUS[w.status].label,
        progress: w.progress / 100,
        budget: w.budget,
        spent,
        balance: w.budget - spent,
      };
    });
  return {
    tables: [
      {
        title: 'Works',
        columns: [
          text('project', 'Project'),
          text('name', 'Work', { strong: true }),
          text('status', 'Status'),
          pct('progress', 'Progress'),
          money('budget', 'Budget'),
          money('spent', 'Spent'),
          money('balance', 'Balance', { danger: (r) => r.balance < 0 }),
        ],
        rows,
        total: totalRow(rows, 'Total', 'project', ['budget', 'spent', 'balance']),
      },
    ],
  };
}

function salaryReport(state, f) {
  const projectIds = new Set(projectsIn(state, f).map((p) => p.id));
  const records = state.attendance.filter((r) => projectIds.has(r.projectId) && r.date >= f.from && r.date <= f.to);
  const workerIds = new Set(records.map((r) => r.workerId));

  const rows = state.workers
    .filter((w) => workerIds.has(w.id))
    .map((w) => {
      const t = tallyAttendance(w, recordsFor(state, { workerId: w.id, from: f.from, to: f.to }).filter((r) => projectIds.has(r.projectId)));
      const earned = Math.round(t.earned);
      const paid = paidFor(state, w.id, f.from, f.to);
      return { id: w.id, name: w.name, type: w.type, salary: salaryLabel(w), present: t.present, half: t.half, absent: t.absent, hours: t.hours, earned, paid, due: earned - paid };
    });

  return {
    tables: [
      {
        title: 'Salary and attendance',
        columns: [
          text('name', 'Worker', { strong: true }),
          text('type', 'Type'),
          text('salary', 'Salary'),
          number('present', 'Present'),
          number('half', 'Half day'),
          number('absent', 'Absent'),
          number('hours', 'Hours'),
          money('earned', 'Earned'),
          money('paid', 'Paid'),
          money('due', 'Due', { strong: true, danger: (r) => r.due < 0 }),
        ],
        rows,
        total: totalRow(rows, 'Total', 'name', ['present', 'half', 'absent', 'hours', 'earned', 'paid', 'due']),
      },
    ],
  };
}

function materialsReport(state, f) {
  const projects = projectsIn(state, f);
  const stockRows = projects.flatMap((p) =>
    stockLedger(state, { projectId: p.id }).map((r) => ({
      id: `${p.id}-${r.material.id}`,
      project: p.name,
      material: r.material.name,
      purchased: quantity(r.purchased, r.material.unit),
      used: quantity(r.used, r.material.unit),
      movedIn: r.movedIn ? quantity(r.movedIn, r.material.unit) : '–',
      movedOut: r.movedOut ? quantity(r.movedOut, r.material.unit) : '–',
      balance: quantity(r.balance, r.material.unit),
      value: r.value,
      low: r.low,
    })),
  );

  const ids = new Set(projects.map((p) => p.id));
  const transferRows = state.transfers
    .filter((t) => t.date >= f.from && t.date <= f.to && (ids.has(t.fromProjectId) || ids.has(t.toProjectId)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) => {
      const m = getMaterial(state, t.materialId);
      return {
        id: t.id,
        date: formatDate(t.date),
        material: m?.name,
        qty: m ? quantity(t.qty, m.unit) : t.qty,
        from: getProject(state, t.fromProjectId)?.name,
        to: getProject(state, t.toProjectId)?.name,
        reason: t.reason || '—',
        cost: t.costMoved ? 'Yes' : 'No',
      };
    });

  return {
    tables: [
      {
        title: 'Current stock',
        columns: [
          text('project', 'Project'),
          text('material', 'Material', { strong: true }),
          text('purchased', 'Purchased', { align: 'right' }),
          text('used', 'Used', { align: 'right' }),
          text('movedIn', 'Moved in', { align: 'right' }),
          text('movedOut', 'Moved out', { align: 'right' }),
          text('balance', 'Balance', { align: 'right', strong: true, danger: (r) => r.low }),
          money('value', 'Stock value'),
        ],
        rows: stockRows,
        total: { project: 'Total', value: sum(stockRows, 'value') },
      },
      {
        title: 'Transfers',
        columns: [
          text('date', 'Date'),
          text('material', 'Material', { strong: true }),
          text('qty', 'Quantity'),
          text('from', 'From'),
          text('to', 'To'),
          text('reason', 'Reason'),
          text('cost', 'Cost moved'),
        ],
        rows: transferRows,
      },
    ],
  };
}

function dailyReport(state, f) {
  const expenses = filterExpenses(state, { ...range(f), projectId: f.projectId === 'all' ? null : f.projectId });
  const days = [...new Set(expenses.map((e) => e.date))].sort().reverse();
  const keys = EXPENSE_CATEGORIES.map((c) => c.toLowerCase());

  const rows = days.map((date) => {
    const dayRows = expenses.filter((e) => e.date === date);
    const row = { id: date, date: formatDate(date), entries: dayRows.length, total: sum(dayRows, 'amount') };
    EXPENSE_CATEGORIES.forEach((c, i) => (row[keys[i]] = sum(dayRows.filter((e) => e.category === c), 'amount')));
    return row;
  });

  return {
    tables: [
      {
        title: 'Daily expenses',
        columns: [
          text('date', 'Date', { strong: true }),
          number('entries', 'Entries'),
          ...EXPENSE_CATEGORIES.map((c, i) => money(keys[i], c)),
          money('total', 'Total', { strong: true }),
        ],
        rows,
        total: totalRow(rows, 'Total', 'date', ['entries', ...keys, 'total']),
      },
    ],
  };
}

export const REPORTS = [
  { key: 'projects', label: 'Projects', build: projectsReport },
  { key: 'works', label: 'Works', build: worksReport },
  { key: 'salary', label: 'Salary and attendance', build: salaryReport },
  { key: 'materials', label: 'Materials and transfers', build: materialsReport },
  { key: 'daily', label: 'Daily expenses', build: dailyReport },
];
