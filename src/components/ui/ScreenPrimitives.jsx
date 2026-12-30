import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { platforms } from '../../data/demoData.js';
import PlatformIcon from './PlatformIcon.jsx';

export function DemoBadge({ subtle = false }) {
  return <span className={`demo-badge${subtle ? ' demo-badge-subtle' : ''}`}><Sparkles size={11} /> Demo data</span>;
}

export function PageIntro({ eyebrow = 'WORKSPACE', title, description, action }) {
  return (
    <div className="screen-intro">
      <div className="screen-intro-copy">
        <span className="screen-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="screen-intro-action">{action}</div>}
    </div>
  );
}

export function Panel({ title, subtitle, action, className = '', children }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && <header className="panel-header"><div>{title && <h3>{title}</h3>}{subtitle && <p>{subtitle}</p>}</div>{action}</header>}
      {children}
    </section>
  );
}

export function MotionPanel({ className = '', children, ...props }) {
  const reduceMotion = useReducedMotion();
  return <motion.section className={`panel ${className}`} whileHover={reduceMotion ? undefined : { y: -2 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} {...props}>{children}</motion.section>;
}

export function PlatformBadge({ id, compact = false }) {
  const platform = platforms.find((item) => item.id === id) ?? platforms[0];
  return (
    <span className={`platform-badge${compact ? ' platform-badge-compact' : ''}`} aria-label={compact ? platform.name : undefined} title={compact ? platform.name : undefined}>
      <span className="platform-mark" style={{ '--platform-color': platform.color, '--platform-tint': platform.tint }}><PlatformIcon id={platform.id} size={compact ? 12 : 14} /></span>
      {!compact && platform.name}
    </span>
  );
}

export function StatusBadge({ status, label }) {
  const labels = { scheduled: 'Scheduled · demo', draft: 'Draft · demo', published: 'Published · demo', failed: 'Failed · demo', notConnected: 'Not connected' };
  return <span className={`status-badge status-${status}`}>{label ?? labels[status] ?? status}</span>;
}

export function MetricCard({ label, value, note, icon: Icon, accent = 'orange', demo = true }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.section className="metric-card panel" whileHover={reduceMotion ? undefined : { y: -2 }} transition={{ duration: reduceMotion ? 0 : 0.17 }}>
      <div className="metric-card-top"><span>{label}</span><span className={`metric-icon accent-${accent}`}>{Icon ? <Icon size={16} /> : <span>↗</span>}</span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">{demo && <DemoBadge subtle />}<span>{note}</span></div>
    </motion.section>
  );
}

export function DemoNotice({ message, onDismiss }) {
  if (!message) return null;
  return <div className="demo-notice" role="status"><span><Sparkles size={15} /> {message}</span><button type="button" onClick={onDismiss} aria-label="Dismiss notice">×</button></div>;
}

export function SectionLink({ children, to = '#', onClick }) {
  return <a className="section-link" href={to} onClick={onClick}>{children}<ArrowUpRight size={14} /></a>;
}
