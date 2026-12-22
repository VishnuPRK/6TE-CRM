export const EXPENSE_CATEGORIES = ['Salary', 'Material', 'Transport', 'Food', 'Rent', 'Other'];

/** Every spend rolls up into one of three buckets: salary, material or other. */
export function categoryGroup(category) {
  if (category === 'Salary') return 'salary';
  if (category === 'Material') return 'material';
  return 'other';
}

/** Works offered as quick picks when creating a project. */
export const WORK_TEMPLATES = [
  'Basement',
  'Brickwork',
  'Plastering',
  'Electrical',
  'Plumbing',
  'Painting',
  'Flooring',
  'Doors and windows',
];

export const WORK_STATUS = {
  not_started: { label: 'Not started', tone: 'neutral' },
  in_progress: { label: 'In progress', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
};

export const WORK_STATUS_OPTIONS = Object.entries(WORK_STATUS).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export const PROJECT_HEALTH = {
  on_track: { label: 'On track', tone: 'info' },
  late: { label: 'Delayed', tone: 'warning' },
  over: { label: 'Over budget', tone: 'danger' },
  completed: { label: 'Completed', tone: 'success' },
};

export const WORKER_TYPES = [
  'Mason',
  'Helper',
  'Painter',
  'Electrician',
  'Plumber',
  'Carpenter',
  'Tile layer',
  'Welder',
  'Supervisor',
];

export const SALARY_TYPES = [
  { value: 'day', label: 'Day' },
  { value: 'month', label: 'Month' },
  { value: 'hour', label: 'Hour' },
];

export const SALARY_HINTS = {
  day: 'Half day pays half. Absent days are not paid.',
  month: 'Split across working days (Mon–Sat). Absent days are cut.',
  hour: 'Enter hours worked on the attendance screen.',
};

export const ATTENDANCE_OPTIONS = [
  { value: 'present', label: 'Present', tone: 'ink' },
  { value: 'half', label: 'Half day', tone: 'yellow' },
  { value: 'absent', label: 'Absent', tone: 'danger' },
];

export const HOURLY_ATTENDANCE_OPTIONS = [
  { value: 'present', label: 'Worked', tone: 'ink' },
  { value: 'absent', label: 'Absent', tone: 'danger' },
];

export const DEFAULT_HOURS = 8;

export const UNITS = {
  bag: { one: 'bag', many: 'bags', per: 'per bag' },
  kg: { one: 'kg', many: 'kg', per: 'per kg' },
  nos: { one: 'no', many: 'nos', per: 'each' },
  litre: { one: 'litre', many: 'litre', per: 'per litre' },
  metre: { one: 'metre', many: 'metre', per: 'per metre' },
  box: { one: 'box', many: 'boxes', per: 'per box' },
  load: { one: 'load', many: 'loads', per: 'per load' },
  tonne: { one: 'tonne', many: 'tonnes', per: 'per tonne' },
};

export const UNIT_OPTIONS = Object.keys(UNITS);
