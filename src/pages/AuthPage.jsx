import { useEffect, useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../app/useAuth.js';
import { apiRequest } from '../features/api/client.js';
import PublicBrand from '../components/public/PublicBrand.jsx';
import AuthVisual from '../components/public/AuthVisual.jsx';
import { useTheme } from '../app/useTheme.js';

const returnRoute = /^\/(?:overview|accounts|content(?:\/(?:new|[a-f\d]{24}\/edit))?|calendar|inbox|analytics|media|settings)$/;
const safeNext = (value) => {
  if (typeof value !== 'string' || !value.startsWith('/') || value.includes('\\')) return '/overview';
  try {
    const url = new URL(value, 'https://rovasocial.invalid');
    return url.origin === 'https://rovasocial.invalid' && returnRoute.test(url.pathname) ? `${url.pathname}${url.search}` : '/overview';
  } catch { return '/overview'; }
};

export default function AuthPage({ mode }) {
  const { signIn, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const isSignup = mode === 'signup';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState(params.get('error') === 'google' ? 'Google sign-in could not be completed. Please try again.' : '');
  const [working, setWorking] = useState(false);
  const [google, setGoogle] = useState({ loading: true, enabled: false, startUrl: null });
  useEffect(() => {
    let active = true;
    apiRequest('/auth/providers').then((result) => { if (active) setGoogle({ loading: false, enabled: result.google, startUrl: result.googleStartUrl }); }).catch(() => { if (active) setGoogle({ loading: false, enabled: false, startUrl: null }); });
    return () => { active = false; };
  }, []);
  const submit = async (event) => {
    event.preventDefault(); setError('');
    if (isSignup && name.trim().length < 2) return setError('Enter your full name (at least 2 characters).');
    if (password.length < 10) return setError('Use a password of at least 10 characters.');
    if (isSignup && password !== confirmation) return setError('Passwords do not match.');
    setWorking(true);
    try { await signIn(mode, email.trim(), password, name.trim()); navigate(next, { replace: true }); }
    catch (cause) { setError(cause.message); }
    finally { setWorking(false); }
  };
  const googleStart = () => {
    if (!google.enabled || !google.startUrl) return;
    window.location.assign(`${google.startUrl}?next=${encodeURIComponent(next)}&origin=${encodeURIComponent(window.location.origin)}`);
  };
  return <div className="auth-page"><div className="auth-layout"><div className="auth-content"><div className="auth-top"><PublicBrand /><button type="button" className="auth-theme" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button></div><div className="auth-form-wrap"><span className="auth-accent-line" /><span className="auth-eyebrow">YOUR ROVASOCIAL WORKSPACE</span><h1>{isSignup ? 'Create your workspace' : 'Welcome back'}</h1><p>{isSignup ? 'Set up your account to plan posts and manage private drafts in one place.' : 'Sign in to plan and manage your social content in one place.'}</p>{user ? <div className="auth-signed-in"><p>Signed in as {user.email}.</p><Link className="button button-primary" to={next}>Open workspace</Link></div> : <><form onSubmit={submit} noValidate>{isSignup && <label>Full name<span className="auth-input"><UserRound size={18} /><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Enter your full name" required minLength={2} /></span></label>}<label>Email<span className="auth-input"><Mail size={18} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="Enter your email" required /></span></label><label>Password<span className="auth-input"><LockKeyhole size={18} /><input type={visible ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder={isSignup ? 'Create a password' : 'Enter your password'} required minLength={10} /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>{isSignup && <label>Confirm password<span className="auth-input"><LockKeyhole size={18} /><input type={visible ? 'text' : 'password'} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" placeholder="Confirm your password" required /></span></label>}{error && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" type="submit" disabled={working}>{working ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}</button></form><div className="auth-separator"><span />or<span /></div><button className="auth-google" type="button" disabled={!google.enabled || google.loading} onClick={googleStart}><span className="google-g">G</span> Continue with Google</button>{!google.loading && !google.enabled && <p className="auth-google-note">Google sign-in is unavailable until OAuth credentials are configured. Use email and password.</p>}<p className="auth-switch">{isSignup ? 'Already have an account?' : 'Don’t have an account?'} <Link to={`${isSignup ? '/auth/signin' : '/auth/signup'}?next=${encodeURIComponent(next)}`}>{isSignup ? 'Sign in' : 'Create account'}</Link></p></>}</div></div><div className="auth-art"><AuthVisual /><div className="auth-art-copy"><strong>One calm place for every plan.</strong><span>Private drafts and in-app schedules. No social accounts are connected yet.</span></div></div></div></div>;
}
