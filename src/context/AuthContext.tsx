import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { signIn } from '../api';
import { setAuthToken, setUnauthorizedHandler } from '../api/client';
import type { User } from '../types';

interface Session {
  token: string;
  user: User;
}

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  /** Exchanges a Google ID token for our own session. Throws on failure. */
  login: (googleCredential: string) => Promise<void>;
  logout: () => void;
}

const STORAGE_KEY = 'spevnik.session';

function tokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp !== 'number' || payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function loadSession(): Session | null {
  localStorage.removeItem('loggedIn'); // flag from the old, fake login
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Session | null;
    if (session && !tokenExpired(session.token)) {
      setAuthToken(session.token);
      return session;
    }
  } catch {
    /* corrupted storage – start signed out */
  }
  localStorage.removeItem(STORAGE_KEY);
  return null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthToken(null);
    setSession(null);
  }, []);

  const login = useCallback(async (googleCredential: string) => {
    const newSession = await signIn(googleCredential);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSession));
    setAuthToken(newSession.token);
    setSession(newSession);
  }, []);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({ user: session?.user ?? null, isAdmin: session !== null, login, logout }),
    [session, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
