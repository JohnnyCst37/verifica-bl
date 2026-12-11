import { useEffect, useState } from 'react';
import { isFirebaseConfigured } from '../../../shared/firebase/client';
import {
  loginWithEmailPassword,
  logoutAdmin,
  subscribeAuthState,
  type AdminUser,
} from '../services/authService';

export function useAdminAuth() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(isFirebaseConfigured);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAuthState((nextUser) => {
      setUser(nextUser);
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      await loginWithEmailPassword({ email, password });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Falha ao autenticar no Firebase.';
      setAuthError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const logout = async () => {
    await logoutAdmin();
  };

  return {
    user,
    loadingAuth,
    submitting,
    authError,
    isFirebaseConfigured,
    login,
    logout,
  };
}
