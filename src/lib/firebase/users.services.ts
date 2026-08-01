import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db } from './config';
import type { User } from '@/types/user.types';

const COLLECTION = 'users';

export async function createUser(user: User): Promise<void> {
  await setDoc(doc(db, COLLECTION, user.uid), user);
}

export async function getUserById(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, COLLECTION, uid));
  // Doc ID is always the Firebase Auth UID, but some writes (e.g.
  // signInWithGoogle) don't include uid in the payload — fall back to it.
  return snap.exists() ? ({ uid: snap.id, ...snap.data() } as User) : null;
}

export async function getUserBySubdomain(subdomain: string): Promise<User | null> {
  const q = query(collection(db, COLLECTION), where('subdomain', '==', subdomain));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { uid: d.id, ...d.data() } as User;
}

export async function updateUser(uid: string, data: Partial<User>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, uid), data as Record<string, unknown>);
}

export async function deleteUser(uid: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, uid));
}

export async function checkSubdomainAvailability(subdomain: string): Promise<boolean> {
  const q = query(collection(db, COLLECTION), where('subdomain', '==', subdomain), limit(1));
  const snap = await getDocs(q);
  return snap.empty;
}
