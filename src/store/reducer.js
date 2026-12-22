import { createSeed } from './seed';

const replaceById = (list, id, patch) => list.map((item) => (item.id === id ? { ...item, ...patch } : item));

const upsert = (list, item) =>
  list.some((x) => x.id === item.id) ? replaceById(list, item.id, item) : [...list, item];

export function reducer(state, action) {
  switch (action.type) {
    case 'reset':
      return createSeed();

    case 'project/add':
      return { ...state, projects: [...state.projects, action.project], works: [...state.works, ...action.works] };

    case 'project/update':
      return { ...state, projects: replaceById(state.projects, action.id, action.patch) };

    case 'work/add':
      return { ...state, works: [...state.works, action.work] };

    case 'work/update':
      return { ...state, works: replaceById(state.works, action.id, action.patch) };

    case 'worker/save':
      return { ...state, workers: upsert(state.workers, action.worker) };

    case 'attendance/save': {
      // One record per worker per day: the new marks replace anything saved before.
      const marked = new Set(action.records.map((r) => r.workerId));
      const attendance = state.attendance
        .filter((r) => !(r.date === action.date && marked.has(r.workerId)))
        .concat(action.records);
      // The day's salary for the team is kept as a single spend entry.
      const expenses = state.expenses.filter(
        (e) => !(e.source?.kind === 'attendance' && e.source.workId === action.workId && e.date === action.date),
      );
      if (action.expense) expenses.push(action.expense);
      return { ...state, attendance, expenses };
    }

    case 'payment/add':
      return { ...state, payments: [...state.payments, action.payment] };

    case 'expense/add':
      return { ...state, expenses: [...state.expenses, ...action.expenses] };

    case 'expense/remove':
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.id) };

    case 'material/add':
      return { ...state, materials: [...state.materials, action.material] };

    case 'stock/add':
      return {
        ...state,
        stock: [...state.stock, action.movement],
        expenses: action.expense ? [...state.expenses, action.expense] : state.expenses,
      };

    case 'estimate/save': {
      const existing = state.estimates.find(
        (e) => e.workId === action.estimate.workId && e.materialId === action.estimate.materialId,
      );
      const estimates = existing
        ? replaceById(state.estimates, existing.id, { qty: action.estimate.qty })
        : [...state.estimates, action.estimate];
      return { ...state, estimates };
    }

    case 'transfer/add':
      return {
        ...state,
        transfers: [...state.transfers, action.transfer],
        expenses: [...state.expenses, ...action.expenses],
      };

    default:
      return state;
  }
}
