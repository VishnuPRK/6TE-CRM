import { uid } from '@/lib/id';

/** Action creators bound to the store's dispatch. Each returns the new record's id where useful. */
export function createActions(dispatch) {
  return {
    reset() {
      dispatch({ type: 'reset' });
    },

    addProject(data, workNames = []) {
      const project = { id: uid('p'), status: 'active', ...data };
      const works = workNames.map((name) => ({
        id: uid('w'),
        projectId: project.id,
        name,
        budget: 0,
        startDate: data.startDate,
        endDate: data.endDate,
        status: 'not_started',
        progress: 0,
      }));
      dispatch({ type: 'project/add', project, works });
      return project.id;
    },

    updateProject(id, patch) {
      dispatch({ type: 'project/update', id, patch });
    },

    addWork(data) {
      const work = { id: uid('w'), status: 'not_started', progress: 0, ...data };
      dispatch({ type: 'work/add', work });
      return work.id;
    },

    updateWork(id, patch) {
      dispatch({ type: 'work/update', id, patch });
    },

    saveWorker(data) {
      const worker = { ...data, id: data.id || uid('wk') };
      dispatch({ type: 'worker/save', worker });
      return worker.id;
    },

    /** Saves a day's attendance for a work and books the day's salary as a spend. */
    saveAttendance({ date, projectId, workId, workName, records, total }) {
      const rows = records.map((r) => ({ id: uid('a'), date, projectId, workId, ...r }));
      const amount = Math.round(total);
      const expense =
        amount > 0
          ? {
              id: uid('e'),
              date,
              projectId,
              workId,
              category: 'Salary',
              amount,
              note: `Day salary, ${workName.toLowerCase()} team`,
              source: { kind: 'attendance', workId, date },
            }
          : null;
      dispatch({ type: 'attendance/save', date, workId, records: rows, expense });
    },

    addPayment(data) {
      dispatch({ type: 'payment/add', payment: { id: uid('pay'), ...data } });
    },

    addExpense(data) {
      dispatch({ type: 'expense/add', expenses: [{ id: uid('e'), ...data }] });
    },

    removeExpense(id) {
      dispatch({ type: 'expense/remove', id });
    },

    addMaterial(data) {
      const material = { id: uid('m'), ...data };
      dispatch({ type: 'material/add', material });
      return material.id;
    },

    /** Stock comes in; optionally booked as a Material spend. */
    addPurchase({ materialId, projectId, workId, qty, rate, date, note, addSpend }) {
      const movement = { id: uid('s'), type: 'purchase', materialId, projectId, workId: workId || null, qty, date };
      const expense = addSpend
        ? { id: uid('e'), date, projectId, workId: workId || null, category: 'Material', amount: Math.round(qty * rate), note }
        : null;
      dispatch({ type: 'stock/add', movement, expense });
    },

    /** Stock used on a work. The cost was already booked when it was bought. */
    recordUse({ materialId, projectId, workId, qty, date }) {
      dispatch({ type: 'stock/add', movement: { id: uid('s'), type: 'use', materialId, projectId, workId, qty, date } });
    },

    saveEstimate({ workId, materialId, qty }) {
      dispatch({ type: 'estimate/save', estimate: { id: uid('est'), workId, materialId, qty } });
    },

    /** Moves stock between projects. With `moveCost`, the cost leaves one budget and lands on the other. */
    moveMaterial({ materialId, qty, date, fromProjectId, toProjectId, toWorkId, reason, moveCost, cost, label, fromName, toName }) {
      const transfer = { id: uid('t'), materialId, qty, date, fromProjectId, toProjectId, toWorkId, reason, costMoved: moveCost };
      const expenses = moveCost
        ? [
            { id: uid('e'), date, projectId: fromProjectId, workId: null, category: 'Material', amount: -cost, note: `Moved out: ${label} to ${toName}` },
            { id: uid('e'), date, projectId: toProjectId, workId: toWorkId, category: 'Material', amount: cost, note: `Moved in: ${label} from ${fromName}` },
          ]
        : [];
      dispatch({ type: 'transfer/add', transfer, expenses });
    },
  };
}
