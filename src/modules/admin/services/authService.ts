import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { ADMIN_AUTHORIZED_EMAIL } from '../../../shared/domain/bolaoConstants';
import { auth, isFirebaseConfigured } from '../../../shared/firebase/client';

export interface AdminUser {
  readonly uid: string;
  readonly email: string | null;
}

export function isAuthorizedAdminEmail(
  email: string | null | undefined,
): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_AUTHORIZED_EMAIL;
}

function mapUser(user: User | null): AdminUser | null {
  if (!user || !isAuthorizedAdminEmail(user.email)) return null;
  return { uid: user.uid, email: user.email };
}

export function subscribeAuthState(
  callback: (user: AdminUser | null) => void,
): Unsubscribe {
  const authInstance = auth;
  if (!isFirebaseConfigured || !authInstance) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(authInstance, (user) => {
    if (user && !isAuthorizedAdminEmail(user.email)) {
      void signOut(authInstance);
      callback(null);
      return;
    }
    callback(mapUser(user));
  });
}

export async function loginWithGoogle(): Promise<AdminUser> {
  if (!auth) {
    throw new Error('Firebase Auth não configurado.');
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const cred = await signInWithPopup(auth, provider);
  if (!isAuthorizedAdminEmail(cred.user.email)) {
    await signOut(auth);
    throw new Error(
      `Acesso negado: a conta ${cred.user.email ?? 'selecionada'} não está autorizada como administradora do bolão.`,
    );
  }

  return { uid: cred.user.uid, email: cred.user.email };
}

export async function logoutAdmin(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}
