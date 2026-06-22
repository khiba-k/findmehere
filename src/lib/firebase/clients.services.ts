import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from './config';
import type { Client } from '@/types/client.types';

export async function getClientsByOwner(ownerUid: string): Promise<Client[]> {
  const snap = await getDocs(
    query(collection(db, 'clients'), where('ownerUid', '==', ownerUid))
  );
  return snap.docs.map(d => ({ clientId: d.id, ...d.data() } as Client));
}

export async function getClientByEmail(ownerUid: string, email: string): Promise<Client | null> {
  const snap = await getDocs(
    query(
      collection(db, 'clients'),
      where('ownerUid', '==', ownerUid),
      where('email', '==', email)
    )
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { clientId: d.id, ...d.data() } as Client;
}
