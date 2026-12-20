import { useEffect, useState } from 'react';
import { type AuthStatus, fetchMe } from './auth/auth-api.js';
import { Home } from './routes/home.js';
import { Login } from './routes/login.js';

/**
 * Two screens, no router: switch on auth state. `unknown` renders nothing
 * while the /me probe is in flight. A probe that fails (network, 5xx) falls
 * back to the sign-in screen, which reports the outage if sign-in fails.
 */
export function App() {
  const [status, setStatus] = useState<AuthStatus>('unknown');

  useEffect(() => {
    let cancelled = false;
    fetchMe().then((next) => {
      if (!cancelled) setStatus(next === 'authenticated' ? next : 'unauthenticated');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'unknown') return null;
  if (status === 'authenticated') return <Home />;
  return <Login onSignedIn={() => setStatus('authenticated')} />;
}
