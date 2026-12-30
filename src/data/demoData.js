const laptop = '/demo-media/workspace.webp';
const team = '/demo-media/studio.webp';
const systems = '/demo-media/systems.webp';
const portrait = '/demo-media/portrait.webp';

export const platforms = [
  { id: 'instagram', name: 'Instagram', mark: '◎', color: '#d94a78', tint: 'rgba(217, 74, 120, .13)' },
  { id: 'facebook', name: 'Facebook', mark: 'f', color: '#4d8cf5', tint: 'rgba(77, 140, 245, .13)' },
  { id: 'x', name: 'X', mark: '𝕏', color: '#abb0b8', tint: 'rgba(171, 176, 184, .13)' },
  { id: 'youtube', name: 'YouTube', mark: '▶', color: '#f15454', tint: 'rgba(241, 84, 84, .13)' },
  { id: 'whatsapp', name: 'WhatsApp', mark: '◉', color: '#4fc78c', tint: 'rgba(79, 199, 140, .13)' },
];

export const demoPosts = [
  { id: 'p1', title: 'Small rituals for a calmer launch week', body: 'A few practical notes from the team on making release week feel a little more human.', date: 'Dec 31, 2026', time: '10:30 AM', platforms: ['instagram', 'x'], status: 'scheduled', image: team, kind: 'Image' },
  { id: 'p2', title: 'A little look inside the product studio', body: 'Behind the scenes from a week of sketching, testing, and learning together.', date: 'Dec 31, 2026', time: '2:00 PM', platforms: ['instagram', 'facebook'], status: 'scheduled', image: laptop, kind: 'Image' },
  { id: 'p3', title: 'Planning notes for a fresh new year', body: 'A preview of the ideas we are bringing into January.', date: 'Jan 2, 2027', time: '11:00 AM', platforms: ['youtube'], status: 'scheduled', image: systems, kind: 'Video' },
  { id: 'p4', title: 'A few things we learned this month', body: 'One useful lesson from every project, all in one place.', date: 'Dec 28, 2026', time: '4:15 PM', platforms: ['x', 'facebook'], status: 'published', image: portrait, kind: 'Image' },
  { id: 'p5', title: 'What we are making next', body: 'Draft copy is ready for one more thoughtful review.', date: 'Dec 29, 2026', time: '9:20 AM', platforms: ['instagram'], status: 'draft', image: systems, kind: 'Image' },
  { id: 'p6', title: 'A studio note about the new workflow', body: 'This sample item represents an unsuccessful demo outcome.', date: 'Dec 26, 2026', time: '12:10 PM', platforms: ['whatsapp'], status: 'failed', image: laptop, kind: 'Video' },
];

export const demoMetrics = [
  { label: 'Likes', value: '1,284', change: '+8.2%', symbol: '♥', color: 'tangerine' },
  { label: 'Comments', value: '162', change: '+4.6%', symbol: '◌', color: 'emerald' },
  { label: 'Shares', value: '93', change: '+12.1%', symbol: '↗', color: 'blue' },
  { label: 'Views', value: '18.6k', change: '+6.8%', symbol: '◉', color: 'purple' },
  { label: 'Followers', value: '2,840', change: '+3.4%', symbol: '♙', color: 'pink' },
];

export const demoTrend = [
  { day: 'Dec 1', value: 22 }, { day: 'Dec 5', value: 34 }, { day: 'Dec 9', value: 29 },
  { day: 'Dec 13', value: 48 }, { day: 'Dec 17', value: 43 }, { day: 'Dec 21', value: 63 },
  { day: 'Dec 25', value: 56 }, { day: 'Dec 30', value: 76 },
];

export const demoConversations = [
  { id: 'c1', name: 'Maya Patel', platform: 'instagram', type: 'Comment', time: '12m', unread: true, text: 'This is such a lovely look behind the scenes. More of this, please!', initials: 'MP', color: 'coral' },
  { id: 'c2', name: 'Jordan Lee', platform: 'facebook', type: 'Message', time: '38m', unread: true, text: 'Hi! Could you share a little more about your January plans?', initials: 'JL', color: 'blue' },
  { id: 'c3', name: 'Studio North', platform: 'x', type: 'Mention', time: '2h', unread: false, text: 'Loved the notes on making launch week calmer.', initials: 'SN', color: 'violet' },
  { id: 'c4', name: 'Ari Kim', platform: 'youtube', type: 'Comment', time: 'Yesterday', unread: false, text: 'The product studio tour was a great watch.', initials: 'AK', color: 'green' },
];

export const demoThreads = {
  c1: [
    { by: 'Maya Patel', text: 'This is such a lovely look behind the scenes. More of this, please!', time: '12:08 PM', inbound: true },
    { by: 'RovaWare', text: 'Thanks, Maya! We will share more of the small moments along the way.', time: '12:14 PM', inbound: false },
  ],
  c2: [
    { by: 'Jordan Lee', text: 'Hi! Could you share a little more about your January plans?', time: '11:42 AM', inbound: true },
    { by: 'RovaWare', text: 'We are gathering a few ideas and will share an update here soon.', time: '11:48 AM', inbound: false },
  ],
  c3: [
    { by: 'Studio North', text: 'Loved the notes on making launch week calmer.', time: '10:16 AM', inbound: true },
    { by: 'RovaWare', text: 'Appreciate you reading and sharing that with us.', time: '10:31 AM', inbound: false },
  ],
  c4: [
    { by: 'Ari Kim', text: 'The product studio tour was a great watch.', time: 'Yesterday', inbound: true },
    { by: 'RovaWare', text: 'Glad you enjoyed the tour, Ari!', time: 'Yesterday', inbound: false },
  ],
};

export const mediaItems = [
  { id: 'm1', title: 'Studio collaboration', image: team, type: 'Image', date: 'Dec 18, 2026', dimensions: '1200 × 800' },
  { id: 'm2', title: 'Workspace notes', image: laptop, type: 'Image', date: 'Dec 16, 2026', dimensions: '1200 × 800' },
  { id: 'm3', title: 'Systems sketch', image: systems, type: 'Video', date: 'Dec 12, 2026', dimensions: '1920 × 1080' },
  { id: 'm4', title: 'Team portrait study', image: portrait, type: 'Image', date: 'Dec 9, 2026', dimensions: '1024 × 1024' },
  { id: 'm5', title: 'Planning session', image: team, type: 'Video', date: 'Dec 4, 2026', dimensions: '1920 × 1080' },
  { id: 'm6', title: 'Product dashboard concept', image: laptop, type: 'Image', date: 'Nov 28, 2026', dimensions: '1200 × 800' },
];
