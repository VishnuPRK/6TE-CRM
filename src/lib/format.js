import { UNITS } from '@/constants';

const numberFormatters = new Map();

function numberFormatter(digits) {
  if (!numberFormatters.has(digits)) {
    numberFormatters.set(digits, new Intl.NumberFormat('en-IN', { maximumFractionDigits: digits }));
  }
  return numberFormatters.get(digits);
}

/** 1416000 -> "14,16,000" (Indian digit grouping). */
export function formatNumber(value, digits = 0) {
  return numberFormatter(digits).format(value || 0);
}

/** 1416000 -> "₹14,16,000". Negative values get a leading minus. */
export function inr(value) {
  const rounded = Math.round(value || 0);
  const sign = rounded < 0 ? '−' : '';
  return `${sign}₹${formatNumber(Math.abs(rounded))}`;
}

/** 2938400 -> "₹29.4 L", 4800000 -> "₹48 L", 14116000 -> "₹1.41 Cr". */
export function lakh(value) {
  const v = value || 0;
  if (Math.abs(v) >= 1e7) return `₹${trimZero((v / 1e7).toFixed(2))} Cr`;
  return `₹${trimZero((v / 1e5).toFixed(1))} L`;
}

function trimZero(text) {
  return text.replace(/\.0+$/, '');
}

/** 72000 -> "72k" */
export function compactK(value) {
  if (!value) return '0';
  if (Math.abs(value) < 1000) return formatNumber(value);
  return `${Math.round(value / 1000)}k`;
}

/** 0.553 -> "55.3%" */
export function percent(ratio, digits = 0) {
  const v = (ratio || 0) * 100;
  return `${trimZero(v.toFixed(digits))}%`;
}

export function parseAmount(text) {
  const n = Number(String(text ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function unitOf(unit) {
  return UNITS[unit] ?? { one: unit, many: unit, per: `per ${unit}` };
}

/** quantity(60, 'bag') -> "60 bags" */
export function quantity(value, unit) {
  const u = unitOf(unit);
  return `${formatNumber(value, 1)} ${Math.abs(value) === 1 ? u.one : u.many}`;
}

/** rateLabel({ rate: 850, unit: 'bag' }) -> "₹850 per bag" */
export function rateLabel(material) {
  return `${inr(material.rate)} ${unitOf(material.unit).per}`;
}

const SALARY_SUFFIX = { day: 'per day', month: 'per month', hour: 'per hour' };
const SALARY_SHORT = { day: '/day', month: '/month', hour: '/hr' };

/** "₹950 per day" */
export function salaryLabel(worker) {
  return `${inr(worker.rate)} ${SALARY_SUFFIX[worker.salaryType] ?? ''}`.trim();
}

/** "₹950/day" */
export function salaryShort(worker) {
  return `${inr(worker.rate)}${SALARY_SHORT[worker.salaryType] ?? ''}`;
}

/** "9876501101" -> "98xxx xx101" */
export function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 6) return phone || '';
  return `${digits.slice(0, 2)}xxx xx${digits.slice(-3)}`;
}

export function plural(count, one, many = `${one}s`) {
  return `${formatNumber(count, 1)} ${count === 1 ? one : many}`;
}
