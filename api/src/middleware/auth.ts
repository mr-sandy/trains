import { getCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import { type SessionClaims, verifySession } from '../auth/jwt.js';

export const SESSION_COOKIE_NAME = 'trains_session';

/** The only /api/v1/* paths reachable without a session (INV-2). */
export const PUBLIC_PATHS: ReadonlySet<string> = new Set(['/api/v1/auth/login', '/api/v1/health']);

declare module 'hono' {
  interface ContextVariableMap {
    session: SessionClaims;
  }
}

export const authMiddleware = createMiddleware(async (c, next) => {
  if (PUBLIC_PATHS.has(c.req.path)) return next();
  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (!token) return c.body(null, 401);
  try {
    const claims = await verifySession(token);
    c.set('session', claims);
  } catch {
    return c.body(null, 401);
  }
  return next();
});
