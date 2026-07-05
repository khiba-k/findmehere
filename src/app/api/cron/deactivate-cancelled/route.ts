import type { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date().toISOString();

  const snap = await adminDb
    .collection('users')
    .where('subscriptionStatus', '==', 'cancelled')
    .where('nextPaymentDate', '!=', '')
    .where('nextPaymentDate', '<', now)
    .get();

  const uids: string[] = [];

  for (const doc of snap.docs) {
    await doc.ref.update({ isActive: false });
    uids.push(doc.id);
    console.log(`[cron/deactivate-cancelled] Deactivated user ${doc.id}`);
  }

  return Response.json({ deactivated: uids.length, uids });
}
