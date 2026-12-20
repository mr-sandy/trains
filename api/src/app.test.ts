import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getJwtKeyMock, getPasswordHashMock } = vi.hoisted(() => ({
  getJwtKeyMock: vi.fn(),
  getPasswordHashMock: vi.fn(),
}));

vi.mock('./secrets/ssm.js', () => ({
  getJwtKey: getJwtKeyMock,
  getPasswordHash: getPasswordHashMock,
}));

import { app } from './app.js';
import { authMiddleware, PUBLIC_PATHS } from './middleware/auth.js';
import { loggerMiddleware } from './middleware/logger.js';

beforeEach(() => {
  getJwtKeyMock.mockReset();
  getJwtKeyMock.mockResolvedValue(`test-key-${'x'.repeat(40)}`);
});

// INV-2: every registered handler route, whatever its prefix, other than health
// and auth/login sits behind the session middleware. Only the middleware
// registrations themselves are excluded.
const MIDDLEWARE = new Set<unknown>([authMiddleware, loggerMiddleware]);
const handlerRoutes = app.routes.filter((r) => !MIDDLEWARE.has(r.handler));
const gatedRoutes = handlerRoutes.filter((r) => !PUBLIC_PATHS.has(r.path));

describe('route inventory (INV-2)', () => {
  it('exposes only health and auth/login as public paths', () => {
    expect([...PUBLIC_PATHS].sort()).toEqual(['/api/v1/auth/login', '/api/v1/health']);
  });

  it('registers no handler outside the public paths that escapes the inventory', () => {
    expect(handlerRoutes.length).toBe(gatedRoutes.length + PUBLIC_PATHS.size);
  });

  it('gates at least the me route', () => {
    expect(gatedRoutes.map((r) => r.path)).toContain('/api/v1/me');
  });

  it.each(gatedRoutes.map((r) => [r.method, r.path] as const))(
    '%s %s returns 401 with an empty body without a session cookie',
    async (method, path) => {
      const res = await app.request(path, { method: method === 'ALL' ? 'GET' : method });
      expect(res.status).toBe(401);
      expect(await res.text()).toBe('');
    },
  );
});
