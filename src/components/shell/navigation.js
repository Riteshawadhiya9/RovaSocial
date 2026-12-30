import {
  BarChart3,
  CalendarDays,
  Clapperboard,
  FileText,
  Inbox,
  LayoutDashboard,
  Settings2,
  UsersRound,
} from 'lucide-react';

export const navigation = [
  { label: 'Overview', path: '/overview', icon: LayoutDashboard },
  { label: 'Accounts', path: '/accounts', icon: UsersRound },
  { label: 'Content', path: '/content', icon: FileText },
  { label: 'Calendar', path: '/calendar', icon: CalendarDays },
  { label: 'Inbox', path: '/inbox', icon: Inbox },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Media Library', path: '/media', icon: Clapperboard },
  { label: 'Settings', path: '/settings', icon: Settings2 },
];
