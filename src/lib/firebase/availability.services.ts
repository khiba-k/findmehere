import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from './config';
import type { Availability } from '@/types/availability.types';

const COLLECTION = 'availability';

export async function setAvailability(availability: Availability): Promise<void> {
  await setDoc(doc(db, COLLECTION, availability.uid), availability);
}

export async function getAvailabilityByUid(uid: string): Promise<Availability | null> {
  const snap = await getDoc(doc(db, COLLECTION, uid));
  return snap.exists() ? (snap.data() as Availability) : null;
}

export async function getAllAvailability(): Promise<Availability[]> {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs.map((d) => d.data() as Availability);
}

export async function updateAvailability(uid: string, data: Partial<Availability>): Promise<void> {
  await setDoc(doc(db, COLLECTION, uid), data as Record<string, unknown>, { merge: true });
}

export async function deleteAvailability(uid: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, uid));
}
