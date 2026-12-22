// Business rules for Site CRM. Pages read data only through these helpers,
// so every screen agrees on how spend, salary and stock are worked out.

import { categoryGroup, EXPENSE_CATEGORIES } from '@/constants';
import { addDays, diffDays, monthBounds, monthKey, todayISO, workingDaysInMonth } from '@/lib/dates';

// ---- Generic helpers ------------------------------------------------------

export function sum(list, pick = (x) => x) {
  const fn = typeof pick === 'string' ? (x) => x[pick] : pick;
  return list.reduce((total, item) => total + (Number(fn(item)) || 0), 0);
}

export const byId = (list, id) => list.find((item) => item.id === id);
export const getProject = (state, id) => byId(state.projects, id);
export const getWork = (state, id) => byId(state.works, id);
export const getWorker = (state, id) => byId(state.workers, id);
export const getMaterial = (state, id) => byId(state.materials, id);

export const isActive = (project) => project.status !== 'completed';
export const activeProjects = (state) => state.projects.filter(isActive);
export const projectWorks = (state, projectId) => state.works.filter((w) => w.projectId === projectId);

/** In-progress work first, otherwise the first work of the project. */
export function defaultWorkId(works) {
  return (works.find((w) => w.status === 'in_progress') ?? works[0])?.id ?? '';
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---- Spends ---------------------------------------------------------------

export function filterExpenses(state, { from, to, projectId, workId, category } = {}) {
  return state.expenses.filter(
    (e) =>
      (!from || e.date >= from) &&
      (!to || e.date <= to) &&
      (!projectId || e.projectId === projectId) &&
      (!workId || e.workId === workId) &&
      (!category || e.category === category),
  );
}

/** Totals by bucket: { salary, material, other, total } */
export function breakdown(expenses) {
  const result = { salary: 0, material: 0, other: 0, total: 0 };
  for (const e of expenses) {
    result[categoryGroup(e.category)] += e.amount;
    result.total += e.amount;
  }
  return result;
}

export function totalsByCategory(expenses) {
  return EXPENSE_CATEGORIES.map((category) => ({
    category,
    amount: sum(expenses.filter((e) => e.category === category), 'amount'),
  }));
}

/** [{ date, total }] for the last `days` days, oldest first. */
export function dailyTotals(state, days = 7, today = todayISO()) {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - days + 1);
    return { date, total: sum(filterExpenses(state, { from: date, to: date }), 'amount') };
  });
}

// ---- Works & projects -----------------------------------------------------

export function workStats(state, work, today = todayISO()) {
  const spend = breakdown(filterExpenses(state, { workId: work.id }));
  const balance = work.budget - spend.total;
  return {
    ...spend,
    spent: spend.total,
    balance,
    over: balance < 0,
    used: work.budget ? spend.total / work.budget : 0,
    daysLeft: diffDays(today, work.endDate),
  };
}

export function projectStats(state, project, today = todayISO()) {
  const works = projectWorks(state, project.id);
  const spend = breakdown(filterExpenses(state, { projectId: project.id }));
  const completed = project.status === 'completed';
  const balance = project.budget - spend.total;
  const daysLeft = diffDays(today, project.endDate);
  const over = balance < 0;
  const late = !completed && daysLeft < 0;
  const span = Math.max(1, diffDays(project.startDate, project.endDate));

  return {
    ...spend,
    spent: spend.total,
    balance,
    over,
    late,
    completed,
    daysLeft,
    used: project.budget ? spend.total / project.budget : 0,
    elapsed: completed ? 1 : clamp01(diffDays(project.startDate, today) / span),
    worksTotal: works.length,
    worksDone: works.filter((w) => w.status === 'completed').length,
    worksInProgress: works.filter((w) => w.status === 'in_progress').length,
    worksNotStarted: works.filter((w) => w.status === 'not_started').length,
    health: completed ? 'completed' : over ? 'over' : late ? 'late' : 'on_track',
  };
}

export function portfolioStats(state, today = todayISO()) {
  const rows = state.projects.map((project) => ({ project, stats: projectStats(state, project, today) }));
  const budget = sum(rows, (r) => r.project.budget);
  const spent = sum(rows, (r) => r.stats.spent);
  return {
    rows,
    budget,
    spent,
    remaining: budget - spent,
    used: budget ? spent / budget : 0,
    active: rows.filter((r) => isActive(r.project)).length,
    completed: rows.filter((r) => !isActive(r.project)).length,
  };
}

/** "68 days left", "7 days late", "Ended 20 Oct" */
export function timeLabel(stats, endDateLabel) {
  if (stats.completed) return `Ended ${endDateLabel}`;
  const n = Math.abs(stats.daysLeft);
  const days = `${n} ${n === 1 ? 'day' : 'days'}`;
  if (stats.daysLeft < 0) return `${days} late`;
  if (stats.daysLeft === 0) return 'Ends today';
  return `${days} left`;
}

// ---- Salary & attendance --------------------------------------------------

/** What one full day is worth for this worker on this date. */
export function dayRate(worker, date) {
  if (worker.salaryType === 'month') return worker.rate / workingDaysInMonth(monthKey(date));
  if (worker.salaryType === 'hour') return worker.rate * 8;
  return worker.rate;
}

/** Money earned from one attendance entry. */
export function earning(worker, entry) {
  if (!worker || !entry?.status || entry.status === 'absent') return 0;
  if (worker.salaryType === 'hour') return (Number(entry.hours) || 0) * worker.rate;
  const rate = dayRate(worker, entry.date);
  return entry.status === 'half' ? rate / 2 : rate;
}

export function tallyAttendance(worker, records) {
  const tally = { present: 0, half: 0, absent: 0, hours: 0, days: 0, earned: 0 };
  for (const r of records) {
    tally[r.status] += 1;
    if (r.status !== 'absent') tally.days += r.status === 'half' ? 0.5 : 1;
    tally.hours += r.hours || 0;
    tally.earned += earning(worker, r);
  }
  return tally;
}

export function recordsFor(state, { workerId, workId, projectId, from, to }) {
  return state.attendance.filter(
    (r) =>
      (!workerId || r.workerId === workerId) &&
      (!workId || r.workId === workId) &&
      (!projectId || r.projectId === projectId) &&
      (!from || r.date >= from) &&
      (!to || r.date <= to),
  );
}

/** Workers on a work for a given day: those assigned to it plus anyone already marked there. */
export function teamFor(state, workId, date) {
  const markedHere = new Set(
    state.attendance.filter((r) => r.date === date && r.workId === workId).map((r) => r.workerId),
  );
  return state.workers.filter((w) => w.workId === workId || markedHere.has(w.id));
}

export function paidFor(state, workerId, from, to) {
  return sum(
    state.payments.filter((p) => p.workerId === workerId && p.date >= from && p.date <= to),
    'amount',
  );
}

/** Earned, paid and due per worker for a month (optionally one project). */
export function salarySheet(state, { projectId, month }) {
  const { start, end } = monthBounds(month);
  const records = recordsFor(state, { projectId, from: start, to: end });
  const workerIds = new Set(records.map((r) => r.workerId));
  state.workers.forEach((w) => {
    if (!projectId || w.projectId === projectId) workerIds.add(w.id);
  });

  const rows = state.workers
    .filter((w) => workerIds.has(w.id))
    .map((worker) => {
      const tally = tallyAttendance(worker, records.filter((r) => r.workerId === worker.id));
      const earned = Math.round(tally.earned);
      const paid = paidFor(state, worker.id, start, end);
      return { worker, ...tally, earned, paid, due: earned - paid };
    })
    .filter((row) => !projectId || row.worker.projectId === projectId || row.present + row.half + row.absent > 0);

  const earned = sum(rows, 'earned');
  const paid = sum(rows, 'paid');
  return {
    rows,
    earned,
    paid,
    due: sum(rows, (r) => Math.max(0, r.due)),
    withDues: rows.filter((r) => r.due > 0).length,
    paidRatio: earned ? Math.min(1, paid / earned) : 0,
  };
}

/** Workers who have worked on (or are assigned to) a work, with salary cost on it. */
export function workWorkers(state, workId) {
  const records = recordsFor(state, { workId });
  const ids = new Set(records.map((r) => r.workerId));
  state.workers.forEach((w) => w.workId === workId && ids.add(w.id));
  return state.workers
    .filter((w) => ids.has(w.id))
    .map((worker) => {
      const tally = tallyAttendance(worker, records.filter((r) => r.workerId === worker.id));
      return { worker, days: tally.days, hours: tally.hours, cost: Math.round(tally.earned) };
    });
}

// ---- Materials --------------------------------------------------------------

/** Stock per material at a project (optionally narrowed to one work). */
export function stockLedger(state, { projectId, workId }) {
  const rows = new Map();
  const row = (materialId) => {
    if (!rows.has(materialId)) rows.set(materialId, { purchased: 0, used: 0, movedIn: 0, movedOut: 0 });
    return rows.get(materialId);
  };

  for (const m of state.stock) {
    if (m.projectId !== projectId || (workId && m.workId !== workId)) continue;
    row(m.materialId)[m.type === 'purchase' ? 'purchased' : 'used'] += m.qty;
  }
  for (const t of state.transfers) {
    if (t.fromProjectId === projectId && (!workId || t.fromWorkId === workId)) row(t.materialId).movedOut += t.qty;
    if (t.toProjectId === projectId && (!workId || t.toWorkId === workId)) row(t.materialId).movedIn += t.qty;
  }

  return state.materials
    .filter((m) => rows.has(m.id))
    .map((material) => {
      const r = rows.get(material.id);
      const balance = r.purchased + r.movedIn - r.used - r.movedOut;
      return {
        material,
        ...r,
        balance,
        value: Math.max(0, balance) * material.rate,
        low: balance <= (material.reorderLevel ?? 0),
      };
    });
}

export function balanceOf(state, projectId, materialId) {
  return stockLedger(state, { projectId }).find((r) => r.material.id === materialId)?.balance ?? 0;
}

/** Estimated vs used materials for a work. */
export function workMaterials(state, workId) {
  const used = new Map();
  state.stock
    .filter((m) => m.workId === workId && m.type === 'use')
    .forEach((m) => used.set(m.materialId, (used.get(m.materialId) ?? 0) + m.qty));

  const estimates = state.estimates.filter((e) => e.workId === workId);
  const ids = [...new Set([...estimates.map((e) => e.materialId), ...used.keys()])];

  return ids
    .map((id) => {
      const material = getMaterial(state, id);
      if (!material) return null;
      const estimated = estimates.find((e) => e.materialId === id)?.qty ?? 0;
      const usedQty = used.get(id) ?? 0;
      return {
        material,
        estimated,
        used: usedQty,
        remaining: estimated - usedQty,
        estimatedCost: estimated * material.rate,
        usedCost: usedQty * material.rate,
      };
    })
    .filter(Boolean);
}
