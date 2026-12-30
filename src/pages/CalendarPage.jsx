import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { demoPosts } from '../data/demoData.js';
import { useServerData } from '../features/api/useServerData.js';
import { formatSchedule, scheduleParts } from '../features/scheduling/scheduleTime.js';
import { PageIntro, PlatformBadge } from '../components/ui/ScreenPrimitives.jsx';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const demoEvents = demoPosts.filter((post) => post.status === 'scheduled').map((post) => ({ ...post, dateKey: post.id === 'p3' ? '2027-01-02' : post.id === 'p1' ? '2026-12-31' : '2026-12-31' }));
function currentKolkataMonth() {
  const [year, month] = scheduleParts(new Date().toISOString()).date.split('-').map(Number);
  return new Date(year, month - 1, 1);
}

export default function CalendarPage() {
  const { items: drafts, loading, error } = useServerData('posts');
  const [month, setMonth] = useState(currentKolkataMonth);
  const monthLabel = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const todayKey = scheduleParts(new Date().toISOString()).date;
  const localEvents = useMemo(() => drafts.filter((draft) => draft.status === 'scheduled' && draft.scheduledAtUtc).map((draft) => ({ id: draft.id, dateKey: scheduleParts(draft.scheduledAtUtc).date, title: draft.text.split(/\r?\n/)[0] || 'Local scheduled post', time: formatSchedule(draft.scheduledAtUtc), shortTime: `${scheduleParts(draft.scheduledAtUtc).time} IST`, platforms: draft.platformIds, local: true })), [drafts]);
  const { days, monthEvents } = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const count = Math.ceil((offset + daysInMonth) / 7) * 7;
    const yearMonth = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
    const cells = Array.from({ length: count }, (_, index) => {
      const date = new Date(month.getFullYear(), month.getMonth(), index - offset + 1);
      return { date, inMonth: date.getMonth() === month.getMonth(), key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` };
    });
    return { days: cells, monthEvents: [...localEvents, ...demoEvents].filter((event) => event.dateKey.startsWith(yearMonth)) };
  }, [month, localEvents]);
  const changeMonth = (delta) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));

  return (
    <div className="screen-page">
      <PageIntro eyebrow="PUBLISHING WORKSPACE" title="Calendar" description="Private in-app schedules and clearly labeled demo plans. Nothing is published to a platform." action={<span className="local-storage-tag">Workspace + demo plans</span>} />
      {loading && <p>Loading your schedules…</p>}{error && <div className="composer-errors" role="alert"><p>{error}</p></div>}
      <div className="calendar-layout">
        <section className="panel calendar-panel">
          <header className="calendar-toolbar"><div><span className="screen-eyebrow">MONTHLY OVERVIEW · ASIA/KOLKATA</span><h3>{monthLabel}</h3></div><div className="calendar-controls"><button className="icon-button" type="button" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button><button className="button button-secondary button-small" type="button" onClick={() => setMonth(currentKolkataMonth())}>Today</button><button className="icon-button" type="button" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button></div></header>
          <div className="calendar-weekdays">{weekDays.map((day) => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid">{days.map(({ date, inMonth, key }) => {
            const events = monthEvents.filter((event) => event.dateKey === key);
            return <div key={key} className={`calendar-day${inMonth ? '' : ' calendar-day-muted'}${key === todayKey ? ' calendar-day-today' : ''}`}><span className="calendar-date">{date.getDate()}{key === todayKey && <i>Today</i>}</span>{events.map((event) => <div className={`calendar-event${event.local ? ' calendar-event-local' : ''}`} key={event.id}><span className="event-time"><Clock3 size={11} /> {event.local ? event.shortTime : event.time}</span>{event.local ? <Link className="calendar-event-title" to={`/content/${event.id}/edit`}>{event.title}</Link> : <strong className="calendar-event-title">{event.title}</strong>}<div className="calendar-event-platforms">{event.platforms.map((id) => <PlatformBadge key={id} id={id} compact />)}</div><span className="calendar-event-source">{event.local ? 'Scheduled in-app · open' : 'Demo data'}</span></div>)}</div>;
          })}</div>
          {monthEvents.length === 0 && <div className="calendar-empty"><span>No scheduled items in this month</span><small>Change the month or schedule a post.</small></div>}
        </section>
        <aside className="calendar-aside panel"><div className="aside-heading"><div><span className="screen-eyebrow">WORKSPACE AND DEMO PLANS</span><h3>Coming up</h3></div></div>{monthEvents.length ? <div className="calendar-upcoming">{monthEvents.map((event) => <div className="calendar-upcoming-row" key={event.id}><div className="date-tile"><strong>{Number(event.dateKey.slice(-2))}</strong><span>{month.toLocaleDateString('en-US', { month: 'short' })}</span></div><div>{event.local ? <Link to={`/content/${event.id}/edit`}>{event.title}</Link> : <strong>{event.title}</strong>}<span>{event.time}</span><small>{event.local ? 'Scheduled in-app' : 'Demo data'}</small><div className="calendar-event-platforms">{event.platforms.map((id) => <PlatformBadge key={id} id={id} compact />)}</div></div></div>)}</div> : <div className="empty-state empty-state-small"><p>No scheduled items for this month.</p></div>}<div className="calendar-note">In-app schedules remain planned after their time passes. Nothing is sent to a social platform.</div></aside>
      </div>
    </div>
  );
}
