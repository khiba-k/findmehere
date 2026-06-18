// Server-side only — no firebase/auth or firebase/storage imports.
// Used by React Server Components (public profile pages) where the Auth
// SDK's browser-global access causes a crash.

import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, getDoc, getDocs, doc, collection, query, where } from 'firebase/firestore';
import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { Service } from '@/types/service.types';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const SERVER_APP_NAME = 'server-public';

function getDb() {
  const app =
    getApps().find(a => a.name === SERVER_APP_NAME) ??
    initializeApp(firebaseConfig, SERVER_APP_NAME);
  return getFirestore(app);
}

export async function getPublicUserBySubdomain(subdomain: string): Promise<User | null> {
  const db = getDb();
  const snap = await getDocs(
    query(collection(db, 'users'), where('subdomain', '==', subdomain))
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  // Spread doc.id as uid — the document ID is always the Firebase Auth UID,
  // but some writes (e.g. signInWithGoogle) don't include uid in the payload.
  return { uid: d.id, ...d.data() } as User;
}

export async function getPublicAvailability(uid: string): Promise<Availability | null> {
  const db = getDb();
  const snap = await getDoc(doc(db, 'availability', uid));
  return snap.exists() ? (snap.data() as Availability) : null;
}

export async function getPublicServices(uid: string): Promise<Service[]> {
  const db = getDb();
  const snap = await getDocs(
    query(collection(db, 'services'), where('uid', '==', uid))
  );
  return snap.docs.map(d => d.data() as Service);
}
