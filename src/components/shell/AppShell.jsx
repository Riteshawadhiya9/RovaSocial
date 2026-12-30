import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useTheme } from '../../app/useTheme.js';
import { useAuth } from '../../app/useAuth.js';
import Sidebar from './Sidebar.jsx';
import { navigation } from './navigation.js';
import NotificationCenter from './NotificationCenter.jsx';
import UserAvatar from '../ui/UserAvatar.jsx';

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const [drawerPath, setDrawerPath] = useState(null);
  const mobileOpen = drawerPath === location.pathname;
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const page = navigation.find((item) => item.path === location.pathname) ?? navigation[0];
  const pageTitle = location.pathname === '/auth' ? 'Account' : location.pathname === '/content/new' ? 'Create post' : location.pathname.endsWith('/edit') && location.pathname.startsWith('/content/') ? 'Edit post' : page.label;

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const closeOnEscape = (event) => event.key === 'Escape' && setDrawerPath(null);
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);

  return (
    <div className="app-frame">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onClose={() => setDrawerPath(null)}
      />
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-leading">
            <motion.button className="icon-button mobile-menu-button" type="button" onClick={() => setDrawerPath(location.pathname)} aria-label="Open navigation menu" whileTap={{ scale: reduceMotion ? 1 : 0.96 }}>
              <Menu size={20} />
            </motion.button>
            <div className="page-heading">
              <span className="eyebrow">ROVASOCIAL WORKSPACE</span>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} aria-hidden="true" />
              <input type="search" placeholder="Search workspace" aria-label="Search workspace" />
              <kbd>⌘ K</kbd>
            </label>
            <NotificationCenter />
            <motion.button className="icon-button theme-button" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} whileTap={{ scale: reduceMotion ? 1 : 0.94 }}>
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </motion.button>
            <Link className="profile-chip" to="/settings" aria-label="Open account settings">
              <UserAvatar user={user} className="profile-avatar" />
              <div className="profile-copy"><span>{user?.name || 'RovaWare'}</span><small>Account settings</small></div>
            </Link>
          </div>
        </header>

        <main className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              className="page-transition"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -3 }}
              transition={{ duration: reduceMotion ? 0 : 0.16, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
