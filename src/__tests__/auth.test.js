import { renderHook, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
beforeEach(() => localStorage.clear());

test('TC-A1 register logs the user in and never stores the plain password', async () => {
  const { result } = renderHook(() => useAuth(), { wrapper });
  await act(() => result.current.register({ name: 'Keval', email: 'Keval@Example.com', password: 'Shop@2026' }));
  expect(result.current.isAuthenticated).toBe(true);
  expect(result.current.user.email).toBe('keval@example.com');
  expect(localStorage.getItem('shopnest:users')).not.toContain('Shop@2026');
});

test('TC-A2 duplicate email is rejected', async () => {
  const { result } = renderHook(() => useAuth(), { wrapper });
  await act(() => result.current.register({ name: 'A', email: 'a@b.com', password: 'Shop@2026' }));
  await expect(result.current.register({ name: 'B', email: 'a@b.com', password: 'Other@2026' })).rejects.toThrow(/already exists/);
});

test('TC-A3 login with wrong password fails, correct password works, logout clears session', async () => {
  const { result } = renderHook(() => useAuth(), { wrapper });
  await act(() => result.current.register({ name: 'A', email: 'a@b.com', password: 'Shop@2026' }));
  act(() => result.current.logout());
  expect(result.current.user).toBeNull();
  await expect(result.current.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow(/Incorrect/);
  await act(() => result.current.login({ email: 'a@b.com', password: 'Shop@2026' }));
  expect(result.current.isAuthenticated).toBe(true);
});

test('TC-A4 session survives a reload (read from Local Storage)', async () => {
  const first = renderHook(() => useAuth(), { wrapper });
  await act(() => first.result.current.register({ name: 'A', email: 'a@b.com', password: 'Shop@2026' }));
  first.unmount();
  const second = renderHook(() => useAuth(), { wrapper });
  expect(second.result.current.user.email).toBe('a@b.com');
});
