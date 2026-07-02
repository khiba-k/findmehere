import type { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import type { User } from '@/types/user.types';

export async function GET(request: NextRequest) {
  const uid = new URL(request.url).searchParams.get('uid');

  if (!uid) {
    return Response.json({ error: 'uid is required' }, { status: 400 });
  }

  const snap = await adminDb.collection('users').doc(uid).get();
  if (!snap.exists) {
    return Response.json({ error: 'User not found' }, { status: 404 });
  }

  const user = snap.data() as User;

  return Response.json({
    subscriptionStatus: user.subscriptionStatus ?? 'inactive',
    nextPaymentDate: user.nextPaymentDate ?? null,
    gracePeriodEndsAt: user.gracePeriodEndsAt ?? null,
    cardLast4: user.cardLast4 ?? null,
    cardBrand: user.cardBrand ?? null,
    cardExpMonth: user.cardExpMonth ?? null,
    cardExpYear: user.cardExpYear ?? null,
    paystackSubscriptionCode: user.paystackSubscriptionCode ?? null,
  });
}
