import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import AppShell from '../components/shell/AppShell.jsx';
import OverviewPage from '../pages/OverviewPage.jsx';
import AccountsPage from '../pages/AccountsPage.jsx';
import ContentPage from '../pages/ContentPage.jsx';
import CalendarPage from '../pages/CalendarPage.jsx';
import InboxPage from '../pages/InboxPage.jsx';
import AnalyticsPage from '../pages/AnalyticsPage.jsx';
import MediaPage from '../pages/MediaPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import PostComposerPage from '../pages/PostComposerPage.jsx';
import AuthPage from '../pages/AuthPage.jsx';
import LandingPage from '../pages/LandingPage.jsx';
import GoogleCompletePage from '../pages/GoogleCompletePage.jsx';
import { useAuth } from './useAuth.js';

const pages = [
  { path: 'overview', component: OverviewPage },
  { path: 'accounts', component: AccountsPage },
  { path: 'content', component: ContentPage },
  { path: 'calendar', component: CalendarPage },
  { path: 'inbox', component: InboxPage },
  { path: 'analytics', component: AnalyticsPage },
  { path: 'media', component: MediaPage },
  { path: 'settings', component: SettingsPage },
];

function EditDraftRoute() {
  const { draftId } = useParams();
  return <PostComposerPage key={draftId} draftId={draftId} />;
}

function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="auth-route-loading" role="status">Loading your workspace…</div>;
  if (!user) return <Navigate to={`/auth/signin?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route index element={<LandingPage />} />
      <Route path="auth" element={<Navigate to="/auth/signin" replace />} />
      <Route path="auth/signin" element={<AuthPage mode="signin" />} />
      <Route path="auth/signup" element={<AuthPage mode="signup" />} />
      <Route path="auth/google/complete" element={<GoogleCompletePage />} />
      <Route element={<RequireAuth />}>
      <Route element={<AppShell />}>
        <Route path="content/new" element={<PostComposerPage />} />
        <Route path="content/:draftId/edit" element={<EditDraftRoute />} />
        {pages.map(({ path, component: Page }) => <Route key={path} path={path} element={<Page />} />)}
      </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
