import { useEffect, useState } from 'react';
import { isFirebaseConfigured } from '../../../shared/firebase/client';
import {
  loginWithGoogle,
  logoutAdmin,
  subscribeAuthState,
  type AdminUser,
} from '../services/authService';

function formatGoogleAuthError(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = String((err as { code: unknown }).code);
    if (code === 'auth/popup-closed-by-user') {
      return 'Login com Google cancelado.';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'Domínio não autorizado no Firebase Auth. Adicione o domínio da Vercel em Authentication -> Settings -> Authorized domains.';
    }
  }
  return err instanceof Error ? err.message : 'Falha ao autenticar com Google.';
}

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

  const loginGoogle = async () => {
    setSubmitting(true);
    setAuthError(null);
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(formatGoogleAuthError(err));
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
    loginGoogle,
    logout,
  };
}
