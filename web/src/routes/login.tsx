import { type FormEvent, useState } from 'react';
import { login } from '../auth/auth-api.js';

export interface LoginProps {
  onSignedIn: () => void;
}

export function Login({ onSignedIn }: LoginProps) {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (await login(password)) {
        onSignedIn();
        return;
      }
      setError('Wrong password.');
    } catch {
      setError('Service unavailable.');
    }
    setSubmitting(false);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-4">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Trains</h1>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
        <label htmlFor="password" className="text-sm font-medium text-slate-700">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={submitting}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-base focus:border-slate-900 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting || password.length === 0}
          className="w-full rounded-md bg-slate-900 px-3 py-2 text-base font-medium text-white disabled:opacity-50"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        {error && (
          <p role="alert" aria-live="polite" className="text-sm text-red-700">
            {error}
          </p>
        )}
      </form>
    </main>
  );
}
