import type { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { createCustomer, initializeTransaction } from '@/lib/paystack/paystack.services';
import type { User } from '@/types/user.types';

export async function POST(request: NextRequest) {
  try {
    const { uid } = (await request.json()) as { uid: string };

    if (!uid) {
      return Response.json({ error: 'uid is required' }, { status: 400 });
    }

    const userSnap = await adminDb.collection('users').doc(uid).get();
    if (!userSnap.exists) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const user = userSnap.data() as User;

    let customerCode = user.paystackCustomerCode;
    if (!customerCode) {
      const nameParts = (user.displayName ?? '').trim().split(' ');
      const firstName = nameParts[0] ?? '';
      const lastName = nameParts.slice(1).join(' ') || firstName;
      const { customerCode: newCode } = await createCustomer(user.email, firstName, lastName);
      customerCode = newCode;
      await adminDb.collection('users').doc(uid).update({ paystackCustomerCode: customerCode });
    }

    const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/paystack/verify`;

    const { authorizationUrl, reference } = await initializeTransaction(
      user.email,
      28000,
      process.env.PAYSTACK_PLAN_CODE!,
      callbackUrl,
      { uid, userId: uid },
    );

    return Response.json({ authorizationUrl, reference });
  } catch (err) {
    console.error('[paystack/initialize] Error:', err);
    return Response.json({ error: 'Failed to initialize transaction' }, { status: 500 });
  }
}
