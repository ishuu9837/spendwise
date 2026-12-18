import { expect, it, vi } from 'vitest';
import { api } from '../src/api';

it('attaches the current token and signs out on a matching 401', async () => {
  localStorage.setItem('token', 'old-session');
  const signOut = vi.fn();
  window.addEventListener('signedOut', signOut, { once: true });
  const adapter = async (config) => {
    expect(config.headers.Authorization).toBe('Bearer old-session');
    throw Object.assign(new Error('Unauthorized'), {
      config,
      response: { status: 401, data: { message: 'Expired session' } },
    });
  };
  await expect(api.get('/auth/me', { adapter })).rejects.toThrow(
    'Expired session',
  );
  expect(localStorage.getItem('token')).toBeNull();
  expect(signOut).toHaveBeenCalledOnce();
});
it('keeps a newer session when an earlier request fails', async () => {
  localStorage.setItem('token', 'old-session');
  const adapter = async (config) => {
    localStorage.setItem('token', 'new-session');
    throw Object.assign(new Error('Unauthorized'), {
      config,
      response: { status: 401, data: { message: 'Expired session' } },
    });
  };
  await expect(api.get('/auth/me', { adapter })).rejects.toThrow(
    'Expired session',
  );
  expect(localStorage.getItem('token')).toBe('new-session');
});
