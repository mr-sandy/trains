export type AuthStatus = 'unknown' | 'unauthenticated' | 'authenticated';

/**
 * Calls GET /api/v1/me.
 *   - 200 → 'authenticated'
 *   - 401 → 'unauthenticated'
 *   - network failure or anything else → 'unknown'
 */
export async function fetchMe(): Promise<AuthStatus> {
  let res: Response;
  try {
    res = await fetch('/api/v1/me', { credentials: 'same-origin' });
  } catch {
    return 'unknown';
  }
  if (res.status === 200) return 'authenticated';
  if (res.status === 401) return 'unauthenticated';
  return 'unknown';
}

/** Returns true on accepted login, false on wrong password, throws on anything else. */
export async function login(password: string): Promise<boolean> {
  const res = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password }),
    credentials: 'same-origin',
  });
  if (res.status === 200) return true;
  if (res.status === 401) return false;
  throw new Error(`Unexpected login status ${res.status}`);
}
