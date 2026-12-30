import { Activity, ArrowRight, CalendarClock, FileText, Heart, Plus, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { platforms } from '../data/demoData.js';
import { DemoBadge, MetricCard, PageIntro, Panel, PlatformBadge, StatusBadge } from '../components/ui/ScreenPrimitives.jsx';
import EngagementChart from '../components/ui/EngagementChart.jsx';
import { useOverviewData } from '../features/api/useOverviewData.js';

const preview = (post) => post.text.split(/\r?\n/)[0] || 'Untitled post';
const dateLabel = (value) => value ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '';

export default function OverviewPage() {
  const { data, loading, error } = useOverviewData();
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const metricCards = [
    { label: 'Connected accounts', value: data ? `${data.connectedAccounts} / 5` : '—', note: 'No social integration configured', icon: UsersRound, accent: 'emerald' },
    { label: 'Scheduled in-app', value: data?.scheduled ?? '—', note: 'Private plans, never auto-published', icon: CalendarClock, accent: 'orange' },
    { label: 'Drafts', value: data?.drafts ?? '—', note: 'Saved in your account', icon: FileText, accent: 'blue' },
    { label: 'Live engagement', value: '—', note: 'Unavailable until an account is connected', icon: Heart, accent: 'purple' },
  ];
  return (
    <div className="screen-page overview-page">
      <PageIntro eyebrow="YOUR SOCIAL WORKSPACE" title={`${greeting}, RovaWare team`} description="Plan your next post and review what you have saved in your workspace." action={<Link className="button button-primary" to="/content/new"><Plus size={16} /> Create post</Link>} />
      {loading && <div className="content-storage-note" role="status">Loading your workspace data…</div>}
      {error && <div className="composer-errors" role="alert"><p>Workspace data is unavailable: {error}</p></div>}
      <div className="metric-grid metric-grid-four">{metricCards.map((metric) => <MetricCard key={metric.label} {...metric} demo={false} />)}</div>
      <div className="overview-grid overview-primary-grid">
        <Panel title="Engagement trend" subtitle="Illustrative chart while live analytics are unavailable" action={<DemoBadge />} className="trend-panel">
          <EngagementChart /><div className="chart-legend"><span><i className="legend-dot legend-tangerine" /> Demo interactions</span><span>Demo data</span></div>
        </Panel>
        <Panel title="Channel status" subtitle="No real accounts are connected" action={<Link className="text-link" to="/accounts">View accounts <ArrowRight size={14} /></Link>} className="channel-panel">
          <div className="channel-list">{platforms.map((platform) => <div className="channel-row" key={platform.id}><PlatformBadge id={platform.id} /><StatusBadge status="notConnected" /></div>)}</div>
          <p className="panel-footnote">Connection previews only. Official platform access is not configured.</p>
        </Panel>
      </div>
      <div className="overview-grid overview-secondary-grid">
        <Panel title="Upcoming posts" subtitle="Your future in-app schedules" action={<Link className="text-link" to="/calendar">Open calendar <ArrowRight size={14} /></Link>}>
          {data?.upcoming?.length ? <div className="upcoming-list">{data.upcoming.map((post) => <article className="upcoming-row" key={post.id}><span className="activity-icon accent-orange"><CalendarClock size={17} /></span><div className="upcoming-copy"><h4>{preview(post)}</h4><div className="upcoming-platforms">{post.platformIds.map((id) => <PlatformBadge id={id} key={id} compact />)}</div></div><div className="upcoming-time"><strong>{dateLabel(post.scheduledAtUtc)}</strong><span>Asia/Kolkata</span></div><StatusBadge status="scheduled" label="In-app only" /></article>)}</div> : <div className="empty-state empty-state-small"><p>No upcoming in-app schedules yet.</p><Link className="text-link" to="/content/new">Create a post</Link></div>}
        </Panel>
        <Panel title="Recent activity" subtitle="Your latest saved posts">
          {data?.recentPosts?.length ? <div className="activity-list">{data.recentPosts.map((post) => <div className="activity-row" key={post.id}><span className="activity-icon accent-emerald"><Activity size={15} /></span><div><strong>{post.status === 'scheduled' ? 'Scheduled in-app' : 'Draft updated'}: {preview(post)}</strong><span>{dateLabel(post.updatedAt)} · No external publishing</span></div></div>)}</div> : <div className="empty-state empty-state-small"><p>No saved post activity yet.</p></div>}
          <Link className="activity-more" to="/content">Open Content <ArrowRight size={14} /></Link>
        </Panel>
      </div>
    </div>
  );
}
