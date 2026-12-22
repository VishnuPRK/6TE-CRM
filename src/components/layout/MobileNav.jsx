import { NavLink } from 'react-router-dom';
import { MOBILE_NAV } from '@/constants/navigation';

export function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Quick actions">
      {MOBILE_NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `mobile-nav__link ${isActive ? 'is-active' : ''}`}>
          <Icon size={22} strokeWidth={1.8} aria-hidden />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
