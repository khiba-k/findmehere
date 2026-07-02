import type { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { disableSubscription } from '@/lib/paystack/paystack.services';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildSubscriptionCancelledEmail } from '@/lib/microsoft/mail-templates/subscription-cancelled';
import type { User } from '@/types/user.types';

const FROM = 'billing@findmehere.co.za';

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

    if (!user.paystackSubscriptionCode || !user.paystackEmailToken) {
      return Response.json({ error: 'No active subscription found' }, { status: 400 });
    }

    await disableSubscription(user.paystackSubscriptionCode, user.paystackEmailToken);

    await adminDb.collection('users').doc(uid).update({
      subscriptionStatus: 'cancelled',
    });

    const activeUntil = user.nextPaymentDate
      ? new Date(user.nextPaymentDate).toLocaleDateString('en-ZA', {
          day: 'numeric', month: 'long', year: 'numeric',
        })
      : 'the end of your billing period';

    const email = buildSubscriptionCancelledEmail({
      ownerName: user.displayName,
      activeUntil,
    });

    await sendEmail({ to: user.email, subject: email.subject, html: email.html, from: FROM })
      .catch(err => console.error('[disable-subscription] email error:', err));

    return Response.json({ success: true });
  } catch (err) {
    console.error('[paystack/disable-subscription] Error:', err);
    return Response.json({ error: 'Failed to cancel subscription' }, { status: 500 });
  }
}
