/**
 * AuthContext – SIMULATED user authentication.
 * ------------------------------------------------------------
 * There is no real backend, so accounts live in Local Storage:
 *   shopnest:users    → { [email]: { name, email, passwordHash, createdAt } }
 *   shopnest:session  → { name, email, loggedInAt }
 *   shopnest:orders   → { [email]: [order, …] }
 *
 * Passwords are hashed with SHA-256 (Web Crypto) before saving, so the
 * plain password is never stored. ⚠️ This is for LEARNING ONLY –
 * real apps must authenticate on a server (e.g. JWT / OAuth).
 */
import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { KEYS, readJSON, writeJSON, removeKey } from '../utils/storage';

export const AuthContext = createContext(null);

export async function hashPassword(password) {
  const salted = `shopnest::${password}`;
  if (window.crypto?.subtle && window.TextEncoder) {
    const bytes = new TextEncoder().encode(salted);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for very old browsers / test environments (FNV-1a)
  let h = 2166136261;
  for (let i = 0; i < salted.length; i++) h = Math.imul(h ^ salted.charCodeAt(i), 16777619);
  return `fnv${(h >>> 0).toString(16)}`;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms)); // simulate network latency

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJSON(KEYS.SESSION, null));

  const register = useCallback(async ({ name, email, password }) => {
    await wait(400);
    const key = email.trim().toLowerCase();
    const users = readJSON(KEYS.USERS, {});
    if (users[key]) throw new Error('An account with this email already exists.');
    users[key] = { name: name.trim(), email: key, passwordHash: await hashPassword(password), createdAt: new Date().toISOString() };
    writeJSON(KEYS.USERS, users);
    const session = { name: name.trim(), email: key, loggedInAt: new Date().toISOString() };
    writeJSON(KEYS.SESSION, session);
    setUser(session);
    return session;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    await wait(400);
    const key = email.trim().toLowerCase();
    const account = readJSON(KEYS.USERS, {})[key];
    // Same message for "no user" and "wrong password" – don't reveal which emails exist
    if (!account || account.passwordHash !== (await hashPassword(password))) {
      throw new Error('Incorrect email or password.');
    }
    const session = { name: account.name, email: key, loggedInAt: new Date().toISOString() };
    writeJSON(KEYS.SESSION, session);
    setUser(session);
    return session;
  }, []);

  const logout = useCallback(() => {
    removeKey(KEYS.SESSION);
    setUser(null);
  }, []);

  /* ----- orders belong to the logged-in user ----- */
  const saveOrder = useCallback(
    (order) => {
      if (!user) return;
      const all = readJSON(KEYS.ORDERS, {});
      all[user.email] = [order, ...(all[user.email] || [])];
      writeJSON(KEYS.ORDERS, all);
    },
    [user]
  );

  const getOrders = useCallback(() => (user ? readJSON(KEYS.ORDERS, {})[user.email] || [] : []), [user]);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), register, login, logout, saveOrder, getOrders }),
    [user, register, login, logout, saveOrder, getOrders]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
