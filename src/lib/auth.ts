import { useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  getAuth,
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { get, limitToLast, query, ref } from 'firebase/database';
import { ROOT, app, db } from './firebase';

// Only the studio pages import this file, so the public page never loads sign-in code.
const auth = app ? getAuth(app) : null;

export interface Session {
  user: { email: string | null };
}

export async function signInWithGoogle(): Promise<void> {
  if (!auth) throw new Error('Sign-in is not configured.');
  await setPersistence(auth, browserLocalPersistence);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
}

export async function signOut(): Promise<void> {
  if (auth) await firebaseSignOut(auth);
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!auth) {
      setLoaded(true);
      return;
    }
    return onAuthStateChanged(auth, (user) => {
      setSession(user ? { user: { email: user.email } } : null);
      setLoaded(true);
    });
  }, []);

  return { session, loaded };
}

/**
 * The database rules let only the admin read click data, so a successful read
 * is the admin check. The allowlisted email lives in the rules, not in the app.
 */
export async function isAdmin(): Promise<boolean> {
  if (!db || !auth?.currentUser) return false;
  try {
    await get(query(ref(db, `${ROOT}/clicks`), limitToLast(1)));
    return true;
  } catch {
    return false;
  }
}
