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
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Service, ServiceFormData } from '@/types/service.types';

const COLLECTION = 'services';

export async function addService(uid: string, data: ServiceFormData): Promise<Service> {
  const newRef = doc(collection(db, COLLECTION));
  const serviceId = newRef.id;
  await setDoc(newRef, { ...data, serviceId, uid, createdAt: serverTimestamp() });
  return { ...data, serviceId, uid, createdAt: Timestamp.now() };
}

export async function createService(service: Service): Promise<void> {
  await setDoc(doc(db, COLLECTION, service.serviceId), service);
}

export async function getServiceById(serviceId: string): Promise<Service | null> {
  const snap = await getDoc(doc(db, COLLECTION, serviceId));
  return snap.exists() ? (snap.data() as Service) : null;
}

export async function getServicesByOwner(uid: string): Promise<Service[]> {
  const q = query(collection(db, COLLECTION), where('uid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data() as Service);
}

export async function updateService(serviceId: string, data: Partial<Service>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, serviceId), data as Record<string, unknown>);
}

export async function deleteService(serviceId: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, serviceId));
}
