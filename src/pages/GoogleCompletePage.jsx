import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../app/useAuth.js';
import PublicBrand from '../components/public/PublicBrand.jsx';

export default function GoogleCompletePage() {
  const { completeGoogle } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const started = useRef(false);
  const [error, setError] = useState('');
  const ticket = params.get('ticket');
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!ticket) { Promise.resolve().then(() => setError('The Google sign-in link is incomplete.')); return; }
    completeGoogle(ticket).then((next) => navigate(next || '/overview', { replace: true })).catch((cause) => setError(cause.message));
  }, [ticket, completeGoogle, navigate]);
  return <main className="auth-complete"><PublicBrand /><section className="panel"><h1>{error ? 'Google sign-in failed' : 'Finishing sign-in…'}</h1>{error ? <><p role="alert">{error}</p><Link to="/auth/signin" className="button button-primary">Return to sign in</Link></> : <p role="status">Checking your account and opening your workspace.</p>}</section></main>;
}
