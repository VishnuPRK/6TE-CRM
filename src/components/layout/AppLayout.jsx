import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { IconButton } from '@/components/ui';
import { Logo } from './Logo';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <div className={`app__sidebar ${menuOpen ? 'is-open' : ''}`}>
        <Sidebar />
      </div>
      {menuOpen && <div className="app__scrim" onClick={() => setMenuOpen(false)} aria-hidden />}

      <div className="app__main">
        <header className="topbar no-print">
          <IconButton label="Open menu" icon={Menu} onClick={() => setMenuOpen(true)} />
          <Logo />
        </header>
        <main className="app__content">
          <Outlet />
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
