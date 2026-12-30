import { motion, useReducedMotion } from 'motion/react';
import { House, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { navigation } from './navigation.js';

export default function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  const reduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)');
    const update = (event) => setIsMobile(event.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const links = navigation.map(({ label, path, icon: Icon }) => (
    <NavLink
      key={path}
      to={path}
      onClick={onClose}
      title={collapsed ? label : undefined}
      className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
    >
      <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
      <span className="nav-label">{label}</span>
    </NavLink>
  ));

  return (
    <>
      {mobileOpen && (
        <motion.button
          type="button"
          className="drawer-backdrop"
          aria-label="Close navigation menu"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
        />
      )}
      <motion.aside
        className={`sidebar${collapsed ? ' sidebar-collapsed' : ''}${mobileOpen ? ' sidebar-mobile-open' : ''}`}
        animate={{ width: collapsed ? 76 : 256, x: isMobile ? (mobileOpen ? 0 : '-100%') : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <Link to="/" className="sidebar-brand-link" aria-label="RovaSocial home" onClick={onClose}><span className="brand-mark">R</span><span className="brand-copy">
            <span className="brand-name">RovaSocial</span>
            <span className="brand-caption">WORKSPACE</span>
          </span></Link>
          <motion.button className="icon-button sidebar-close" type="button" onClick={onClose} aria-label="Close navigation" whileTap={{ scale: reduceMotion ? 1 : 0.94 }}>
            <X size={19} />
          </motion.button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-symbol">RW</div>
          <div className="workspace-copy">
            <span className="workspace-label">Workspace</span>
            <span className="workspace-name">RovaWare Technologies</span>
          </div>
        </div>

        <div className="nav-section-label">WORKSPACE</div>
        <nav className="sidebar-nav">{links}</nav>

        <div className="sidebar-bottom">
          <Link className="sidebar-home-link" to="/" onClick={onClose}><House size={17} /><span className="nav-label">Back to landing page</span></Link>
          <div className="sidebar-note"><span className="status-dot" /> Workspace ready</div>
          <motion.button className="collapse-button" type="button" onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} whileTap={{ scale: reduceMotion ? 1 : 0.98 }}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            <span className="nav-label">Collapse sidebar</span>
          </motion.button>
        </div>
      </motion.aside>
    </>
  );
}
