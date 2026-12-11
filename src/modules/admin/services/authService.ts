import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../../../shared/firebase/client';

export interface AdminUser {
  readonly uid: string;
  readonly email: string | null;
}

function mapUser(user: User | null): AdminUser | null {
  if (!user) return null;
  return { uid: user.uid, email: user.email };
}

export function subscribeAuthState(
  callback: (user: AdminUser | null) => void,
): Unsubscribe {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(auth, (user) => callback(mapUser(user)));
}

export async function loginWithEmailPassword(params: {
  email: string;
  password: string;
}): Promise<AdminUser> {
  if (!auth) {
    throw new Error('Firebase Auth não configurado.');
  }
  const cred = await signInWithEmailAndPassword(
    auth,
    params.email.trim(),
    params.password,
  );
  return { uid: cred.user.uid, email: cred.user.email };
}

export async function logoutAdmin(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}
