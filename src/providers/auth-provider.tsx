import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { setUnauthorizedHandler } from '@/services/api';
import {
  getStoredAccessToken,
  removeStoredAccessToken,
  registerWithEmailPassword,
  signInWithEmailPassword,
} from '@/services/auth';
import { getErrorMessage } from '@/utils/errors';

const SESSION_EXPIRED_MESSAGE = 'Sesi login telah berakhir. Silakan masuk kembali.';

function isTokenExpired(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    if (typeof atob !== 'function') return false;
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

type AuthContextValue = {
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const accessTokenRef = useRef<string | null>(null);

  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const expireSession = useCallback(() => {
    if (!accessTokenRef.current) return;
    accessTokenRef.current = null;
    setAccessToken(null);
    setError(SESSION_EXPIRED_MESSAGE);
    void removeStoredAccessToken().catch(() => undefined);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(expireSession);
    return () => setUnauthorizedHandler(null);
  }, [expireSession]);

  useEffect(() => {
    getStoredAccessToken()
      .then(async (storedToken) => {
        if (storedToken && isTokenExpired(storedToken)) {
          await removeStoredAccessToken().catch(() => undefined);
          setAccessToken(null);
          setError(SESSION_EXPIRED_MESSAGE);
          return;
        }
        setAccessToken(storedToken);
      })
      .catch((cause: unknown) => setError(getErrorMessage(cause)))
      .finally(() => setIsLoading(false));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const response = await signInWithEmailPassword(email, password);
    setAccessToken(response.access_token);
    setError(null);
  }, []);

  const register = useCallback(async (
    name: string,
    email: string,
    password: string,
  ) => {
    const response = await registerWithEmailPassword(name, email, password);
    setAccessToken(response.access_token);
    setError(null);
  }, []);

  const signOut = useCallback(async () => {
    await removeStoredAccessToken();
    setAccessToken(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const value = useMemo(
    () => ({
      accessToken,
      isLoading,
      error,
      signIn,
      register,
      signOut,
      clearError,
    }),
    [accessToken, isLoading, error, signIn, register, signOut, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
