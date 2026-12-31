'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { disablePush, refreshPush } from '@/lib/push';
import '@/lib/install';
import { Spinner } from './ui';

const AuthCtx = createContext({ admin: null, logout: () => {} });
export const useAuth = () => useContext(AuthCtx);

/** Wraps the admin area. Anyone without a valid session cookie is sent to /login. */
export function AuthGate({ children }) {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    let alive = true;
    api
      .get('/auth/me')
      .then((r) => {
        if (!alive) return;
        setAdmin(r.admin);
        refreshPush();
      })
      .catch(() => alive && router.replace('/login'));
    return () => {
      alive = false;
    };
  }, [router]);

  const logout = useCallback(async () => {
    await disablePush(); // needs the session, so before signing out
    await api.post('/auth/logout').catch(() => {});
    router.replace('/login');
  }, [router]);

  if (!admin) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-brand-600">
        <Spinner className="size-8" />
      </div>
    );
  }
  return <AuthCtx.Provider value={{ admin, logout }}>{children}</AuthCtx.Provider>;
}
