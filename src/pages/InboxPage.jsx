import { useMemo, useState } from 'react';
import { MessageCircle, MessageSquareText, Send, Sparkles } from 'lucide-react';
import { demoConversations, demoThreads } from '../data/demoData.js';
import { DemoBadge, PageIntro, PlatformBadge } from '../components/ui/ScreenPrimitives.jsx';

export default function InboxPage() {
  const [kind, setKind] = useState('All');
  const [selectedId, setSelectedId] = useState(demoConversations[0].id);
  const conversations = useMemo(() => demoConversations.filter((item) => kind === 'All' || (kind === 'Comments' ? item.type === 'Comment' : item.type !== 'Comment')), [kind]);
  const selected = conversations.find((item) => item.id === selectedId) ?? conversations[0];

  return (
    <div className="screen-page">
      <PageIntro eyebrow="COMMUNITY WORKSPACE" title="Inbox" description="A sample conversation view for the interface. Messages and comments here are not connected to social accounts." action={<DemoBadge />} />
      <section className="inbox-layout panel">
        <aside className="conversation-pane"><header className="conversation-header"><div><h3>Conversations</h3><span>Demo inbox preview</span></div><span className="conversation-count">{conversations.length}</span></header><div className="inbox-filter-tabs">{['All', 'Messages', 'Comments'].map((tab) => <button key={tab} type="button" className={kind === tab ? 'inbox-tab inbox-tab-active' : 'inbox-tab'} onClick={() => setKind(tab)}>{tab}</button>)}</div><div className="conversation-list">{conversations.map((conversation) => <button type="button" className={`conversation-item${selected?.id === conversation.id ? ' conversation-selected' : ''}`} onClick={() => setSelectedId(conversation.id)} key={conversation.id}><span className={`conversation-avatar avatar-${conversation.color}`}>{conversation.initials}</span><span className="conversation-summary"><span className="conversation-name-line"><strong>{conversation.name}</strong><small>{conversation.time}</small></span><span className="conversation-preview">{conversation.text}</span><span className="conversation-item-meta"><PlatformBadge id={conversation.platform} compact /><span>{conversation.type}</span>{conversation.unread && <i />}</span></span></button>)}</div></aside>
        {selected ? <div className="thread-pane"><header className="thread-header"><div className={`conversation-avatar avatar-${selected.color}`}>{selected.initials}</div><div><strong>{selected.name}</strong><span>{selected.type} · sample conversation</span></div><PlatformBadge id={selected.platform} /></header><div className="thread-demo-strip"><Sparkles size={13} /> Demo data · This sample thread is not synced to a platform.</div><div className="thread-messages">{(demoThreads[selected.id] ?? []).map((message, index) => <div className={`thread-message-row${message.inbound ? '' : ' thread-message-outbound'}`} key={`${selected.id}-${index}`}><div className={`thread-bubble${message.inbound ? '' : ' thread-bubble-outbound'}`}><span>{message.text}</span><small>{message.time}</small></div></div>)}</div><div className="reply-composer"><textarea aria-label="Demo reply composer" placeholder="Replies are not available in this demo" disabled /><button className="button button-primary" type="button" disabled title="Replies are visual only in this phase"><Send size={15} /> Reply unavailable</button><p><MessageCircle size={13} /> Nothing will be sent from this screen.</p></div></div> : <div className="thread-empty"><MessageSquareText size={24} /><strong>No conversations in this view</strong><span>Choose another inbox filter.</span></div>}
      </section>
    </div>
  );
}
