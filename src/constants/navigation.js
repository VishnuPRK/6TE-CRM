import {
  BarChart3,
  Building2,
  CalendarCheck,
  HardHat,
  House,
  IndianRupee,
  LayoutDashboard,
  Package,
  Plus,
  ReceiptText,
} from 'lucide-react';

export const MAIN_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: Building2 },
  { to: '/workers', label: 'Workers', icon: HardHat },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/salary', label: 'Salary', icon: IndianRupee },
  { to: '/materials', label: 'Materials', icon: Package },
  { to: '/expenses', label: 'Expenses', icon: ReceiptText, end: true },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

/** Bottom bar on phones: the three things done on site every day. */
export const MOBILE_NAV = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/expenses/new', label: 'Add spend', icon: Plus },
];
