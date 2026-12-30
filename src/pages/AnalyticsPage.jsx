import { BarChart3, Heart, MessageCircle, Share2, UsersRound, Eye } from 'lucide-react';
import { demoMetrics, platforms } from '../data/demoData.js';
import { DemoBadge, MetricCard, PageIntro, Panel, PlatformBadge } from '../components/ui/ScreenPrimitives.jsx';
import EngagementChart from '../components/ui/EngagementChart.jsx';

const icons = { Likes: Heart, Comments: MessageCircle, Shares: Share2, Views: Eye, Followers: UsersRound };
const breakdown = [
  { platform: 'instagram', value: 72, label: '1,420 interactions' },
  { platform: 'facebook', value: 49, label: '980 interactions' },
  { platform: 'x', value: 64, label: '1,180 interactions' },
  { platform: 'youtube', value: 37, label: '760 interactions' },
  { platform: 'whatsapp', value: 19, label: '310 interactions' },
];

export default function AnalyticsPage() {
  return (
    <div className="screen-page">
      <PageIntro eyebrow="PERFORMANCE WORKSPACE" title="Analytics" description="An example reporting layout with sample values only. No platform analytics are connected." action={<DemoBadge />} />
      <div className="analytics-filter-row"><span><BarChart3 size={16} /> Overview · Last 30 days</span><span className="analytics-source"><DemoBadge subtle /></span></div>
      <div className="metric-grid metric-grid-five">{demoMetrics.map((metric) => <MetricCard key={metric.label} {...metric} icon={icons[metric.label]} accent={metric.color} note={`${metric.change} · example`} />)}</div>
      <div className="analytics-grid">
        <Panel title="Engagement over time" subtitle="Interactions across a sample month" action={<DemoBadge subtle />} className="analytics-trend-panel"><EngagementChart /><div className="chart-legend"><span><i className="legend-dot legend-tangerine" /> Interactions</span><span>Sample monthly trend</span></div></Panel>
        <Panel title="Platform breakdown" subtitle="Example distribution by channel" action={<DemoBadge subtle />}><div className="platform-breakdown">{breakdown.map((item) => { const platform = platforms.find((entry) => entry.id === item.platform); return <div className="breakdown-row" key={item.platform}><div className="breakdown-label"><PlatformBadge id={item.platform} /><span>{item.label}</span></div><div className="breakdown-track"><span style={{ width: `${item.value}%`, '--platform-color': platform.color }} /></div></div>; })}</div></Panel>
      </div>
      <div className="analytics-disclaimer"><span>i</span><p>All figures and trends on this page are demo data created for layout review. They do not come from connected accounts.</p></div>
    </div>
  );
}
