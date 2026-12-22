// Demo data. Every figure shown in the design (budgets, spends, salaries, stock)
// is derived from these records, so the screens stay consistent as you add data.

import { categoryGroup } from '@/constants';

export const SEED_VERSION = 1;

const PROJECTS = [
  { id: 'p-gv', name: 'Green Valley Villa', client: 'R. Subramaniam', location: 'Saravanampatti', budget: 4800000, startDate: '2026-09-01', endDate: '2027-02-28', status: 'active' },
  { id: 'p-lk', name: 'Lakshmi Commercial Block', client: 'Lakshmi Traders', location: 'Peelamedu', budget: 7200000, startDate: '2026-05-04', endDate: '2026-12-15', status: 'active' },
  { id: 'p-an', name: 'Anand Residence Renovation', client: 'S. Anand', location: 'RS Puram', budget: 1400000, startDate: '2026-10-05', endDate: '2027-01-30', status: 'active' },
  { id: 'p-pg', name: 'Palm Grove Row Houses', client: 'Palm Grove Homes', location: 'Vadavalli', budget: 9600000, startDate: '2026-11-16', endDate: '2027-06-30', status: 'active' },
  { id: 'p-ks', name: 'Kumar Shop Fit-out', client: 'M. Kumar', location: 'Gandhipuram', budget: 650000, startDate: '2026-08-03', endDate: '2026-10-20', status: 'completed' },
  { id: 'p-sc', name: 'Sunrise Clinic Interiors', client: 'Sunrise Clinic', location: 'Singanallur', budget: 1800000, startDate: '2026-05-04', endDate: '2026-09-30', status: 'completed' },
];

const STATUS = { done: 'completed', wip: 'in_progress', todo: 'not_started' };

// [name, budget, start, end, status, progress, spend weight]
const WORK_SPECS = {
  'p-gv': [
    ['Excavation and basement', 900000, '2026-09-01', '2026-10-04', 'done', 100],
    ['Structure and brickwork', 1400000, '2026-09-28', '2026-11-22', 'done', 100],
    ['Plastering', 400000, '2026-11-16', '2026-12-12', 'done', 100],
    ['Painting', 320000, '2026-12-08', '2027-01-20', 'wip', 45],
    ['Electrical', 380000, '2026-12-01', '2027-01-25', 'wip', 30],
    ['Plumbing', 350000, '2026-12-05', '2027-01-28', 'wip', 20],
    ['Flooring and tiles', 600000, '2027-01-15', '2027-02-15', 'todo', 0],
    ['Doors and windows', 450000, '2027-02-01', '2027-02-25', 'todo', 0],
  ],
  'p-lk': [
    ['Excavation and basement', 900000, '2026-05-04', '2026-06-05', 'done', 100, 9.4],
    ['Structure and brickwork', 2200000, '2026-05-28', '2026-08-10', 'done', 100, 23],
    ['Roofing slab', 800000, '2026-08-01', '2026-08-30', 'done', 100, 8.3],
    ['Plastering', 600000, '2026-08-25', '2026-09-25', 'done', 100, 6.2],
    ['Electrical', 550000, '2026-09-01', '2026-10-15', 'done', 100, 5.7],
    ['Plumbing', 450000, '2026-09-05', '2026-10-15', 'done', 100, 4.7],
    ['Flooring and tiles', 700000, '2026-10-10', '2026-11-20', 'done', 100, 7.3],
    ['Doors and windows', 400000, '2026-11-01', '2026-11-30', 'done', 100, 4.2],
    ['Painting', 350000, '2026-11-15', '2026-12-15', 'wip', 70, 2.6],
    ['Glass facade', 250000, '2026-11-20', '2026-12-15', 'wip', 40, 1.6],
  ],
  'p-an': [
    ['Demolition', 150000, '2026-10-05', '2026-10-20', 'done', 100, 1.5],
    ['Brickwork', 250000, '2026-10-18', '2026-11-25', 'done', 100, 2.4],
    ['Plumbing', 200000, '2026-11-20', '2027-01-05', 'wip', 40, 0.8],
    ['Electrical', 200000, '2026-12-01', '2027-01-10', 'wip', 25, 0.5],
    ['Flooring and tiles', 350000, '2027-01-05', '2027-01-22', 'todo', 0, 0],
    ['Painting', 250000, '2027-01-15', '2027-01-30', 'todo', 0, 0],
  ],
  'p-pg': [
    ['Site clearing', 200000, '2026-11-16', '2026-11-28', 'done', 100, 2],
    ['Basement', 1400000, '2026-11-25', '2027-01-20', 'wip', 45, 6.6],
    ['Structure and brickwork', 3000000, '2027-01-15', '2027-03-31', 'todo', 0, 0],
    ['Roofing slab', 1000000, '2027-03-25', '2027-04-20', 'todo', 0, 0],
    ['Plastering', 600000, '2027-04-15', '2027-05-10', 'todo', 0, 0],
    ['Electrical', 600000, '2027-04-20', '2027-05-31', 'todo', 0, 0],
    ['Plumbing', 600000, '2027-04-20', '2027-05-31', 'todo', 0, 0],
    ['Flooring and tiles', 800000, '2027-05-15', '2027-06-10', 'todo', 0, 0],
    ['Painting', 500000, '2027-06-01', '2027-06-25', 'todo', 0, 0],
    ['Doors and windows', 500000, '2027-06-05', '2027-06-28', 'todo', 0, 0],
    ['Compound wall', 200000, '2027-05-01', '2027-05-31', 'todo', 0, 0],
    ['Landscaping', 200000, '2027-06-10', '2027-06-30', 'todo', 0, 0],
  ],
  'p-ks': [
    ['Demolition', 50000, '2026-08-03', '2026-08-10', 'done', 100, 0.48],
    ['Electrical', 150000, '2026-08-08', '2026-09-05', 'done', 100, 1.45],
    ['False ceiling', 150000, '2026-08-25', '2026-09-20', 'done', 100, 1.43],
    ['Flooring', 150000, '2026-09-15', '2026-10-05', 'done', 100, 1.42],
    ['Painting', 150000, '2026-10-01', '2026-10-20', 'done', 100, 1.43],
  ],
  'p-sc': [
    ['Partition walls', 300000, '2026-05-04', '2026-06-05', 'done', 100, 2.95],
    ['Electrical', 250000, '2026-05-25', '2026-06-30', 'done', 100, 2.45],
    ['Plumbing', 200000, '2026-05-25', '2026-06-25', 'done', 100, 1.97],
    ['False ceiling', 250000, '2026-06-20', '2026-07-25', 'done', 100, 2.45],
    ['Flooring', 300000, '2026-07-15', '2026-08-20', 'done', 100, 2.94],
    ['Painting', 200000, '2026-08-15', '2026-09-10', 'done', 100, 1.96],
    ['Furniture', 300000, '2026-08-25', '2026-09-30', 'done', 100, 2.92],
  ],
};

// Green Valley Villa has an exact per-work split (salary, material, other).
const GV_WORK_SPEND = {
  'w-gv-1': { salary: 360000, material: 532000, other: 50000 },
  'w-gv-2': { salary: 480000, material: 766000, other: 90000 },
  'w-gv-3': { salary: 160000, material: 198000, other: 30000 },
  'w-gv-4': { salary: 57850, material: 56250, other: 4300 },
  'w-gv-5': { salary: 40150, material: 38000, other: 14350 },
  'w-gv-6': { salary: 28000, material: 24150, other: 9350 },
};

// Other projects: total spend per bucket, spread across works by weight.
const PROJECT_SPEND = {
  'p-lk': { salary: 2780000, material: 4195000, other: 440000 },
  'p-an': { salary: 194600, material: 286000, other: 32000 },
  'p-pg': { salary: 261000, material: 548000, other: 55000 },
  'p-ks': { salary: 238500, material: 351000, other: 32000 },
  'p-sc': { salary: 642500, material: 1028000, other: 94000 },
};

// Itemised spends for the last seven days: [date, project, work name, category, note, amount]
const RECENT_SPENDS = [
  ['2026-12-16', 'p-lk', 'Painting', 'Material', 'Exterior emulsion, 120 litre', 38400],
  ['2026-12-16', 'p-pg', 'Basement', 'Salary', 'Day salary, basement team', 11200],
  ['2026-12-16', 'p-lk', 'Painting', 'Salary', 'Day salary, painting team', 9800],
  ['2026-12-16', 'p-gv', 'Electrical', 'Material', 'Wiring cable, 300 metre', 5400],
  ['2026-12-16', 'p-gv', 'Plumbing', 'Material', 'Pipe fittings', 4150],
  ['2026-12-16', 'p-an', 'Plumbing', 'Transport', 'Pipe delivery', 3050],
  ['2026-12-17', 'p-pg', 'Basement', 'Material', 'Steel rods, 500 kg', 31000],
  ['2026-12-17', 'p-pg', 'Basement', 'Salary', 'Day salary, basement team', 12600],
  ['2026-12-17', 'p-lk', 'Glass facade', 'Other', 'Crane hire', 9500],
  ['2026-12-17', 'p-an', 'Electrical', 'Material', 'Switches and sockets', 5300],
  ['2026-12-18', 'p-lk', 'Glass facade', 'Material', 'Toughened glass panels', 64000],
  ['2026-12-18', 'p-pg', 'Basement', 'Material', 'Cement, 80 bags', 32800],
  ['2026-12-18', 'p-an', 'Plumbing', 'Salary', 'Plumber, 3 days', 5500],
  ['2026-12-18', 'p-gv', 'Painting', 'Other', 'Masking tape and rollers', 2700],
  ['2026-12-19', 'p-pg', 'Basement', 'Salary', 'Day salary, basement team', 14000],
  ['2026-12-19', 'p-lk', 'Painting', 'Material', 'Primer, 60 litre', 10800],
  ['2026-12-19', 'p-lk', 'Painting', 'Salary', 'Day salary, painting team', 10200],
  ['2026-12-19', 'p-gv', 'Electrical', 'Salary', 'Electrician, weekly hours', 6800],
  ['2026-12-19', 'p-pg', 'Basement', 'Transport', 'Sand lorry', 4500],
  ['2026-12-19', 'p-an', 'Electrical', 'Food', 'Tea and snacks', 700],
  ['2026-12-20', 'p-lk', 'Glass facade', 'Rent', 'Scaffolding hire', 6000],
  ['2026-12-20', 'p-pg', 'Basement', 'Other', 'Watchman, weekly', 3500],
  ['2026-12-20', 'p-gv', 'Electrical', 'Transport', 'Cable delivery', 2500],
  ['2026-12-21', 'p-pg', 'Basement', 'Material', 'Bricks, 4,000 nos', 36000],
  ['2026-12-21', 'p-pg', 'Basement', 'Salary', 'Day salary, basement team', 13800],
  ['2026-12-21', 'p-an', 'Plumbing', 'Material', 'CPVC pipes', 12600],
  ['2026-12-21', 'p-lk', 'Painting', 'Salary', 'Day salary, painting team', 10400],
  ['2026-12-21', 'p-gv', 'Electrical', 'Material', 'MCB board and breakers', 8200],
  ['2026-12-22', 'p-pg', 'Basement', 'Material', 'Cement, 120 bags', 49200],
  ['2026-12-22', 'p-pg', 'Basement', 'Salary', 'Day salary, basement team', 14200],
  ['2026-12-22', 'p-gv', 'Painting', 'Material', 'Emulsion paint, 40 litre', 10400],
  ['2026-12-22', 'p-lk', 'Plastering', 'Rent', 'Scaffolding hire', 6000],
  ['2026-12-22', 'p-pg', 'Basement', 'Transport', 'Sand lorry', 4500],
  ['2026-12-22', 'p-gv', 'Painting', 'Salary', 'Day salary, painting team', 3600, 'attendance'],
  ['2026-12-22', 'p-an', 'Plumbing', 'Other', 'Pipe fittings delivery', 1250],
  ['2026-12-22', 'p-gv', 'Electrical', 'Food', 'Lunch for electricians', 850],
];

const OPENING_NOTES = {
  salary: 'Salary, earlier days',
  material: 'Materials, earlier purchases',
  other: 'Site spends, earlier days',
};
const OPENING_CATEGORY = { salary: 'Salary', material: 'Material', other: 'Other' };
const OPENING_CUTOFF = '2026-12-15';

// [id, name, phone, type, salary type, rate, project, work]
const WORKERS = [
  ['wk-1', 'Murugan S', '9876501101', 'Painter', 'day', 950, 'p-gv', 'w-gv-4'],
  ['wk-2', 'Selvam K', '9876501102', 'Painter', 'day', 950, 'p-gv', 'w-gv-4'],
  ['wk-3', 'Ravi Kumar', '9876501103', 'Painter', 'day', 900, 'p-gv', 'w-gv-4'],
  ['wk-4', 'Karthik M', '9876501104', 'Helper', 'day', 650, 'p-gv', 'w-gv-4'],
  ['wk-5', 'Abdul Rahman', '9876501105', 'Painter', 'day', 900, 'p-gv', 'w-gv-4'],
  ['wk-6', 'Lakshmi P', '9876501106', 'Helper', 'day', 600, 'p-gv', 'w-gv-4'],
  ['wk-7', 'Senthil V', '9876501107', 'Plumber', 'month', 27000, 'p-gv', 'w-gv-6'],
  ['wk-8', 'Prakash R', '9876501108', 'Electrician', 'hour', 140, 'p-gv', 'w-gv-5'],
  ['wk-9', 'Muthu R', '9876501109', 'Mason', 'day', 1000, 'p-pg', 'w-pg-2'],
  ['wk-10', 'Ganesh T', '9876501110', 'Helper', 'day', 650, 'p-pg', 'w-pg-2'],
  ['wk-11', 'Rajesh N', '9876501111', 'Painter', 'day', 900, 'p-lk', 'w-lk-9'],
  ['wk-12', 'Sundar M', '9876501112', 'Helper', 'day', 600, 'p-lk', 'w-lk-9'],
  ['wk-13', 'Vijay K', '9876501113', 'Plumber', 'day', 950, 'p-an', 'w-an-3'],
];

// December working days so far (Sundays off).
const DEC_DAYS = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 21, 22];

// Exceptions to "present": H = half day, A = absent. Hourly workers list short days.
const ATTENDANCE_EXCEPTIONS = {
  'wk-1': { 5: 'H' },
  'wk-2': { 3: 'A', 16: 'A' },
  'wk-3': { 2: 'A', 10: 'H', 17: 'H', 22: 'H' },
  'wk-4': {},
  'wk-5': { 1: 'A', 4: 'H', 9: 'A', 15: 'A', 18: 'A', 22: 'A' },
  'wk-6': { 7: 'H', 11: 'A' },
  'wk-7': { 12: 'A' },
  'wk-8': { 3: 7, 10: 7, 15: 7, 19: 7 },
};

const PAYMENTS = {
  'wk-1': 14000, 'wk-2': 16150, 'wk-3': 10000, 'wk-4': 9000,
  'wk-5': 12150, 'wk-6': 8000, 'wk-7': 15000, 'wk-8': 20000,
};

const MATERIALS = [
  { id: 'm-cement', name: 'Cement', unit: 'bag', rate: 410, reorderLevel: 20 },
  { id: 'm-steel', name: 'Steel rods', unit: 'kg', rate: 62, reorderLevel: 100 },
  { id: 'm-bricks', name: 'Bricks', unit: 'nos', rate: 9, reorderLevel: 500 },
  { id: 'm-putty', name: 'Wall putty', unit: 'bag', rate: 850, reorderLevel: 10 },
  { id: 'm-primer', name: 'Primer', unit: 'litre', rate: 180, reorderLevel: 10 },
  { id: 'm-emulsion', name: 'Emulsion paint', unit: 'litre', rate: 260, reorderLevel: 20 },
  { id: 'm-sandpaper', name: 'Sandpaper', unit: 'nos', rate: 25, reorderLevel: 20 },
  { id: 'm-wire', name: 'Wiring cable', unit: 'metre', rate: 18, reorderLevel: 100 },
  { id: 'm-tiles', name: 'Floor tiles', unit: 'box', rate: 650, reorderLevel: 10 },
  { id: 'm-sand', name: 'River sand', unit: 'load', rate: 4500, reorderLevel: 1 },
  { id: 'm-pipe', name: 'CPVC pipe', unit: 'metre', rate: 95, reorderLevel: 20 },
];

// [type, project, work, material, qty, date]
const STOCK = [
  ['purchase', 'p-gv', 'w-gv-1', 'm-cement', 300, '2026-09-05'],
  ['purchase', 'p-gv', 'w-gv-2', 'm-cement', 220, '2026-10-01'],
  ['purchase', 'p-gv', 'w-gv-3', 'm-cement', 100, '2026-11-18'],
  ['use', 'p-gv', 'w-gv-1', 'm-cement', 200, '2026-10-01'],
  ['use', 'p-gv', 'w-gv-2', 'm-cement', 260, '2026-11-20'],
  ['use', 'p-gv', 'w-gv-3', 'm-cement', 80, '2026-12-10'],
  ['purchase', 'p-gv', 'w-gv-1', 'm-steel', 1600, '2026-09-05'],
  ['purchase', 'p-gv', 'w-gv-2', 'm-steel', 2600, '2026-10-01'],
  ['use', 'p-gv', 'w-gv-1', 'm-steel', 1500, '2026-10-02'],
  ['use', 'p-gv', 'w-gv-2', 'm-steel', 2550, '2026-11-15'],
  ['purchase', 'p-gv', 'w-gv-2', 'm-bricks', 18000, '2026-09-30'],
  ['use', 'p-gv', 'w-gv-2', 'm-bricks', 16800, '2026-11-20'],
  ['purchase', 'p-gv', 'w-gv-4', 'm-putty', 60, '2026-12-08'],
  ['use', 'p-gv', 'w-gv-4', 'm-putty', 25, '2026-12-20'],
  ['purchase', 'p-gv', 'w-gv-4', 'm-primer', 80, '2026-12-08'],
  ['use', 'p-gv', 'w-gv-4', 'm-primer', 50, '2026-12-20'],
  ['purchase', 'p-gv', 'w-gv-4', 'm-emulsion', 90, '2026-12-08'],
  ['purchase', 'p-gv', 'w-gv-4', 'm-emulsion', 40, '2026-12-22'],
  ['use', 'p-gv', 'w-gv-4', 'm-emulsion', 90, '2026-12-21'],
  ['purchase', 'p-gv', 'w-gv-4', 'm-sandpaper', 120, '2026-12-08'],
  ['use', 'p-gv', 'w-gv-4', 'm-sandpaper', 104, '2026-12-21'],
  ['purchase', 'p-gv', 'w-gv-5', 'm-wire', 600, '2026-12-02'],
  ['purchase', 'p-gv', 'w-gv-5', 'm-wire', 300, '2026-12-16'],
  ['use', 'p-gv', 'w-gv-5', 'm-wire', 420, '2026-12-21'],
  ['purchase', 'p-pg', 'w-pg-2', 'm-cement', 100, '2026-12-01'],
  ['purchase', 'p-pg', 'w-pg-2', 'm-cement', 80, '2026-12-18'],
  ['purchase', 'p-pg', 'w-pg-2', 'm-cement', 120, '2026-12-22'],
  ['use', 'p-pg', 'w-pg-2', 'm-cement', 180, '2026-12-21'],
  ['purchase', 'p-pg', 'w-pg-2', 'm-steel', 500, '2026-12-17'],
  ['use', 'p-pg', 'w-pg-2', 'm-steel', 300, '2026-12-21'],
  ['purchase', 'p-pg', 'w-pg-2', 'm-bricks', 4000, '2026-12-21'],
  ['use', 'p-pg', 'w-pg-2', 'm-bricks', 1500, '2026-12-22'],
  ['purchase', 'p-pg', 'w-pg-2', 'm-sand', 2, '2026-12-19'],
  ['use', 'p-pg', 'w-pg-2', 'm-sand', 1, '2026-12-21'],
  ['purchase', 'p-lk', 'w-lk-7', 'm-tiles', 1200, '2026-10-12'],
  ['use', 'p-lk', 'w-lk-7', 'm-tiles', 1100, '2026-11-18'],
  ['purchase', 'p-lk', 'w-lk-9', 'm-emulsion', 120, '2026-12-16'],
  ['use', 'p-lk', 'w-lk-9', 'm-emulsion', 80, '2026-12-21'],
  ['purchase', 'p-lk', 'w-lk-9', 'm-primer', 60, '2026-12-19'],
  ['use', 'p-lk', 'w-lk-9', 'm-primer', 40, '2026-12-21'],
  ['use', 'p-an', 'w-an-2', 'm-bricks', 600, '2026-12-18'],
  ['purchase', 'p-an', 'w-an-3', 'm-pipe', 130, '2026-12-21'],
  ['use', 'p-an', 'w-an-3', 'm-pipe', 70, '2026-12-22'],
];

// [material, qty, date, from project, to project, to work, reason]
const TRANSFERS = [
  ['m-cement', 40, '2026-12-18', 'p-gv', 'p-pg', 'w-pg-2', 'Extra after plastering'],
  ['m-bricks', 1000, '2026-12-12', 'p-gv', 'p-an', 'w-an-2', 'Partition wall'],
  ['m-tiles', 60, '2026-12-09', 'p-lk', 'p-an', 'w-an-5', 'Extra tiles'],
];

// [work, material, estimated qty]
const ESTIMATES = [
  ['w-gv-2', 'm-cement', 260], ['w-gv-2', 'm-steel', 2600], ['w-gv-2', 'm-bricks', 18000],
  ['w-gv-4', 'm-putty', 60], ['w-gv-4', 'm-primer', 80], ['w-gv-4', 'm-emulsion', 220], ['w-gv-4', 'm-sandpaper', 100],
  ['w-gv-5', 'm-wire', 1200],
  ['w-gv-6', 'm-pipe', 150],
];

// ---------------------------------------------------------------------------

const isoDec = (day) => `2026-12-${String(day).padStart(2, '0')}`;

function buildWorks() {
  return PROJECTS.flatMap((project) =>
    WORK_SPECS[project.id].map(([name, budget, startDate, endDate, status, progress, weight = 0], i) => ({
      id: `${project.id.replace('p-', 'w-')}-${i + 1}`,
      projectId: project.id,
      name,
      budget,
      startDate,
      endDate,
      status: STATUS[status],
      progress,
      weight,
    })),
  );
}

/** Splits `total` by `weights`, rounded to ₹100, with the remainder on the last share. */
function distribute(total, weights) {
  const weightSum = weights.reduce((a, b) => a + b, 0);
  if (!weightSum) return weights.map(() => 0);
  let given = 0;
  const lastIndex = weights.findLastIndex((w) => w > 0);
  return weights.map((w, i) => {
    if (i === lastIndex) return total - given;
    const share = Math.round((total * w) / weightSum / 100) * 100;
    given += share;
    return share;
  });
}

function buildExpenses(works) {
  const workId = (projectId, name) => works.find((w) => w.projectId === projectId && w.name === name).id;

  const recent = RECENT_SPENDS.map(([date, projectId, workName, category, note, amount, source], i) => {
    const id = workId(projectId, workName);
    return {
      id: `e-r${i + 1}`,
      date,
      projectId,
      workId: id,
      category,
      note,
      amount,
      ...(source === 'attendance' ? { source: { kind: 'attendance', workId: id, date } } : {}),
    };
  });

  const recentFor = (id, group) =>
    recent.filter((e) => e.workId === id && categoryGroup(e.category) === group).reduce((t, e) => t + e.amount, 0);

  const opening = [];
  const addOpening = (work, group, amount) => {
    if (amount <= 0) return;
    opening.push({
      id: `e-o-${work.id}-${group}`,
      date: work.status === 'completed' ? work.endDate : OPENING_CUTOFF,
      projectId: work.projectId,
      workId: work.id,
      category: OPENING_CATEGORY[group],
      note: OPENING_NOTES[group],
      amount,
    });
  };

  for (const project of PROJECTS) {
    const projectWorks = works.filter((w) => w.projectId === project.id);
    for (const group of ['salary', 'material', 'other']) {
      if (project.id === 'p-gv') {
        projectWorks.forEach((w) => addOpening(w, group, (GV_WORK_SPEND[w.id]?.[group] ?? 0) - recentFor(w.id, group)));
        continue;
      }
      const recentTotal = projectWorks.reduce((t, w) => t + recentFor(w.id, group), 0);
      const shares = distribute(PROJECT_SPEND[project.id][group] - recentTotal, projectWorks.map((w) => w.weight));
      projectWorks.forEach((w, i) => addOpening(w, group, shares[i]));
    }
  }

  return [...opening, ...recent];
}

function buildAttendance() {
  const records = [];
  for (const [workerId, , , , salaryType, , projectId, assignedWork] of WORKERS) {
    const exceptions = ATTENDANCE_EXCEPTIONS[workerId];
    if (!exceptions) continue;
    for (const day of DEC_DAYS) {
      const date = isoDec(day);
      // The painting team did plastering in the first week of December.
      const workId = assignedWork === 'w-gv-4' && day <= 7 ? 'w-gv-3' : assignedWork;
      const base = { id: `a-${workerId}-${day}`, date, projectId, workId, workerId };
      if (salaryType === 'hour') {
        records.push({ ...base, status: 'present', hours: exceptions[day] ?? 8 });
      } else {
        const code = exceptions[day];
        records.push({ ...base, status: code === 'H' ? 'half' : code === 'A' ? 'absent' : 'present' });
      }
    }
  }
  return records;
}

function buildPayments() {
  return Object.entries(PAYMENTS).flatMap(([workerId, total]) => {
    const first = Math.round((total * 0.6) / 100) * 100;
    return [
      { id: `pay-${workerId}-1`, workerId, date: '2026-12-12', amount: first, type: 'payment', note: 'Weekly payment' },
      { id: `pay-${workerId}-2`, workerId, date: '2026-12-19', amount: total - first, type: 'payment', note: 'Weekly payment' },
    ];
  });
}

export function createSeed() {
  const works = buildWorks();
  return {
    version: SEED_VERSION,
    projects: PROJECTS.map((p) => ({ ...p })),
    works: works.map(({ weight, ...w }) => w),
    workers: WORKERS.map(([id, name, phone, type, salaryType, rate, projectId, workId]) => ({
      id, name, phone, type, salaryType, rate, projectId, workId,
    })),
    attendance: buildAttendance(),
    payments: buildPayments(),
    expenses: buildExpenses(works),
    materials: MATERIALS.map((m) => ({ ...m })),
    stock: STOCK.map(([type, projectId, workId, materialId, qty, date], i) => ({
      id: `s-${i + 1}`, type, projectId, workId, materialId, qty, date,
    })),
    transfers: TRANSFERS.map(([materialId, qty, date, fromProjectId, toProjectId, toWorkId, reason], i) => ({
      id: `t-${i + 1}`, materialId, qty, date, fromProjectId, toProjectId, toWorkId, reason, costMoved: false,
    })),
    estimates: ESTIMATES.map(([workId, materialId, qty]) => ({ id: `est-${workId}-${materialId}`, workId, materialId, qty })),
  };
}
