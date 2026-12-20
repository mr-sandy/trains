import { Hono } from 'hono';
import { setCookie } from 'hono/cookie';
import { COOKIE_MAX_AGE_SECONDS, signSession } from '../auth/jwt.js';
import { verifyPassword } from '../auth/password.js';
import { SESSION_COOKIE_NAME } from '../middleware/auth.js';

/** Uniform timing: a malformed body still costs one argon2 verify (E01-REQ-03). */
async function uniformReject(): Promise<void> {
  await verifyPassword('—malformed-body—');
}

function readPassword(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return null;
  const password = (body as Record<string, unknown>).password;
  return typeof password === 'string' && password.length > 0 ? password : null;
}

export const authRoute = new Hono().post('/login', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    await uniformReject();
    return c.json({ error: 'password is required' }, 400);
  }
  const password = readPassword(body);
  if (password === null) {
    await uniformReject();
    return c.json({ error: 'password is required' }, 400);
  }
  const ok = await verifyPassword(password);
  if (!ok) return c.json({ error: 'wrong password' }, 401);

  const nowSeconds = Math.floor(Date.now() / 1000);
  const token = await signSession(nowSeconds);
  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    maxAge: COOKIE_MAX_AGE_SECONDS,
    path: '/',
  });
  return c.json({ status: 'ok' as const });
});
