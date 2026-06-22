import {
  GoogleAuthProvider,
  OAuthProvider,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './config';

export async function signInWithGoogle(): Promise<UserCredential> {
  const provider = new GoogleAuthProvider();
  provider.addScope('https://www.googleapis.com/auth/calendar');
  provider.setCustomParameters({
    access_type: 'offline',
    prompt: 'consent',
  });
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  console.log('[signInWithGoogle] full credential:', JSON.stringify(credential, null, 2));
  await setDoc(
    doc(db, 'users', result.user.uid),
    {
      email: result.user.email,
      accessToken: credential?.accessToken ?? '',
      refreshToken: result.user.refreshToken,
      provider: 'google',
      calendarProvider: 'google',
      updatedAt: new Date(),
    },
    { merge: true }
  );
  return result;
}

export async function signInWithMicrosoft(): Promise<UserCredential> {
  const provider = new OAuthProvider('microsoft.com');
  provider.addScope('email');
  provider.addScope('profile');
  const result = await signInWithPopup(auth, provider);
  const credential = OAuthProvider.credentialFromResult(result);
  await setDoc(
    doc(db, 'users', result.user.uid),
    {
      email: result.user.email,
      accessToken: credential?.accessToken ?? '',
      refreshToken: result.user.refreshToken,
      provider: 'microsoft',
      calendarProvider: 'microsoft',
      updatedAt: new Date(),
    },
    { merge: true }
  );
  return result;
}

export async function connectMicrosoftCalendar(): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('No signed-in user.');

  const provider = new OAuthProvider('microsoft.com');
  provider.addScope('Calendars.Read');

  const result = await reauthenticateWithPopup(currentUser, provider);
  const credential = OAuthProvider.credentialFromResult(result);

  await updateDoc(doc(db, 'users', currentUser.uid), {
    accessToken: credential?.accessToken ?? '',
    calendarConnected: true,
    updatedAt: new Date(),
  });
}

export async function signOut(): Promise<void> {
  return firebaseSignOut(auth);
}

export function onAuthStateChanged(callback: (user: User | null) => void): () => void {
  return firebaseOnAuthStateChanged(auth, callback);
}
