import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app.js';

type Route = (body: unknown) => { status: number; body?: unknown };

function mockApi(routes: Record<string, Route>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const route = routes[url];
    if (!route) throw new Error(`unmocked ${url}`);
    const sent = init?.body ? JSON.parse(String(init.body)) : undefined;
    const { status, body } = route(sent);
    return new Response(body === undefined ? null : JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const signedOut = { '/api/v1/me': () => ({ status: 401 }) };
const loginWith: Route = (body) =>
  (body as { password: string }).password === 'right'
    ? { status: 200, body: { status: 'ok' } }
    : { status: 401, body: { error: 'wrong password' } };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('shows the signed-in home when /me says the session is valid', async () => {
    mockApi({ '/api/v1/me': () => ({ status: 200, body: { status: 'ok' } }) });
    render(<App />);
    expect(await screen.findByText('Signed in')).toBeInTheDocument();
  });

  it('signs in with the right password and shows home', async () => {
    mockApi({ ...signedOut, '/api/v1/auth/login': loginWith });
    const user = userEvent.setup();
    render(<App />);
    await user.type(await screen.findByLabelText('Password'), 'right');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Signed in')).toBeInTheDocument();
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
  });

  it('shows "Wrong password." and stays on sign-in with the wrong password', async () => {
    mockApi({ ...signedOut, '/api/v1/auth/login': loginWith });
    const user = userEvent.setup();
    render(<App />);
    await user.type(await screen.findByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong password.');
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.queryByText('Signed in')).not.toBeInTheDocument();
  });

  it('falls back to sign-in when the /me probe fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('network down');
      }),
    );
    render(<App />);
    expect(await screen.findByLabelText('Password')).toBeInTheDocument();
  });
});
