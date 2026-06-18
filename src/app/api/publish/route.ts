import type { NextRequest } from 'next/server';
import { collection, doc, getDoc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';

type MissingItem = 'profile' | 'availability' | 'services';

export async function POST(request: NextRequest) {
  try {
    const { uid } = (await request.json()) as { uid: string };

    if (!uid) {
      return Response.json({ error: 'uid is required' }, { status: 400 });
    }

    const [userSnap, availSnap, servicesSnap] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDoc(doc(db, 'availability', uid)),
      getDocs(query(collection(db, 'services'), where('uid', '==', uid))),
    ]);

    if (!userSnap.exists()) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const user = userSnap.data() as User;
    const availability = availSnap.exists() ? (availSnap.data() as Availability) : null;

    const missing: MissingItem[] = [];

    if (!user.displayName?.trim() || !user.bio?.trim()) {
      missing.push('profile');
    }

    const hasEnabledDay = Object.values(availability?.days ?? {}).some(d => d?.enabled === true);
    if (!hasEnabledDay) {
      missing.push('availability');
    }

    if (servicesSnap.empty) {
      missing.push('services');
    }

    if (missing.length > 0) {
      return Response.json({ success: false, missing });
    }

    await updateDoc(doc(db, 'users', uid), { isActive: true });

    return Response.json({ success: true, subdomain: user.subdomain });
  } catch (err) {
    console.error('[publish] Error:', err);
    return Response.json({ error: 'Failed to publish' }, { status: 500 });
  }
}
