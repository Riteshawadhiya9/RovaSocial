import { demoTrend } from '../../data/demoData.js';

export default function EngagementChart({ compact = false }) {
  const width = 680;
  const height = compact ? 150 : 230;
  const pad = { top: 12, right: 10, bottom: 25, left: 27 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const points = demoTrend.map((point, index) => ({
    ...point,
    x: pad.left + (plotWidth * index) / (demoTrend.length - 1),
    y: pad.top + plotHeight - (plotHeight * point.value) / 90,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const area = `${pad.left},${pad.top + plotHeight} ${line} ${pad.left + plotWidth},${pad.top + plotHeight}`;

  return (
    <div className={`chart-wrap${compact ? ' chart-wrap-compact' : ''}`}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Demo engagement trend rising through December">
        <defs><linearGradient id="engagementFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--brand-tangerine)" stopOpacity=".22" /><stop offset="100%" stopColor="var(--brand-tangerine)" stopOpacity="0" /></linearGradient></defs>
        {[0, 30, 60, 90].map((value) => {
          const y = pad.top + plotHeight - (plotHeight * value) / 90;
          return <g key={value}><line x1={pad.left} x2={width - pad.right} y1={y} y2={y} className="chart-gridline" /><text x={pad.left - 7} y={y + 3} textAnchor="end" className="chart-axis-label">{value}</text></g>;
        })}
        <polygon points={area} fill="url(#engagementFill)" />
        <polyline points={line} fill="none" stroke="var(--brand-tangerine)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((point) => <circle key={point.day} cx={point.x} cy={point.y} r="3.3" fill="var(--surface)" stroke="var(--brand-tangerine)" strokeWidth="2" />)}
        {points.map((point, index) => index % 2 === 0 || index === points.length - 1 ? <text key={point.day} x={point.x} y={height - 5} textAnchor="middle" className="chart-axis-label">{point.day}</text> : null)}
      </svg>
    </div>
  );
}
