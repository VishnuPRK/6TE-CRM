import { NavLink } from 'react-router-dom';
import { LogOut, RotateCcw } from 'lucide-react';
import { MAIN_NAV } from '@/constants/navigation';
import { useAuth } from '@/features/auth/AuthContext';
import { useStore } from '@/store/AppProvider';
import { Avatar, IconButton, useToast } from '@/components/ui';
import { Logo } from './Logo';

export function Sidebar() {
  const { user, logout } = useAuth();
  const { actions } = useStore();
  const toast = useToast();

  const resetDemo = () => {
    if (window.confirm('Reset all data to the demo projects? Your changes will be lost.')) {
      actions.reset();
      toast('Demo data restored');
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <Logo />
      </div>

      <p className="sidebar__label">Menu</p>
      <nav className="sidebar__nav" aria-label="Main">
        {MAIN_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} aria-hidden />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <Avatar name={user?.name ?? 'Owner'} />
          <div className="sidebar__who">
            <div className="sidebar__name">{user?.name ?? 'Owner'}</div>
            <div className="sidebar__role" title={user?.email}>
              {user?.email ?? 'Admin login'}
            </div>
          </div>
          <IconButton label="Log out" icon={LogOut} onClick={logout} />
        </div>
        <button type="button" className="sidebar__reset" onClick={resetDemo}>
          <RotateCcw size={13} aria-hidden /> Reset demo data
        </button>
      </div>
    </aside>
  );
}
