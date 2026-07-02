import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildPaymentFailedEmail } from '@/lib/microsoft/mail-templates/payment-failed';
import { buildSubscriptionCancelledEmail } from '@/lib/microsoft/mail-templates/subscription-cancelled';
import type { User } from '@/types/user.types';

const FROM = 'billing@findmehere.co.za';

async function getUserByCustomerCode(customerCode: string): Promise<{ uid: string; user: User } | null> {
  const snap = await adminDb
    .collection('users')
    .where('paystackCustomerCode', '==', customerCode)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { uid: doc.id, user: doc.data() as User };
}

function gracePeriodDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
}

function gracePeriodIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString();
}

async function processEvent(event: string, data: Record<string, unknown>) {
  console.log('[webhook] received event:', event, 'data:', JSON.stringify(data).slice(0, 200));

  try {
    if (event === 'charge.success') {
      const metadata = (data.metadata ?? {}) as Record<string, string>;
      const uid = metadata.uid ?? metadata.userId;
      console.log('[webhook] charge.success — uid:', uid);
      if (!uid) return;
      await adminDb.collection('users').doc(uid).update({
        subscriptionStatus: 'active',
        gracePeriodEndsAt: null,
      });
    }

    if (event === 'invoice.payment_failed') {
      const customer = (data.customer ?? {}) as Record<string, string>;
      const metadata = (data.metadata ?? {}) as Record<string, string>;
      let uid = metadata.uid ?? metadata.userId;
      let user: User | null = null;
      console.log('[webhook] invoice.payment_failed — uid from metadata:', uid, 'customerCode:', customer.customer_code);

      if (!uid && customer.customer_code) {
        const result = await getUserByCustomerCode(customer.customer_code);
        if (result) { uid = result.uid; user = result.user; }
        console.log('[webhook] invoice.payment_failed — resolved uid from customerCode:', uid);
      }
      if (!uid) return;

      const gracePeriodEndsAt = gracePeriodIso();
      await adminDb.collection('users').doc(uid).update({
        subscriptionStatus: 'past_due',
        gracePeriodEndsAt,
      });

      if (!user) {
        const snap = await adminDb.collection('users').doc(uid).get();
        user = snap.exists ? (snap.data() as User) : null;
      }
      if (user) {
        const email = buildPaymentFailedEmail({
          ownerName: user.displayName,
          gracePeriodEndsAt: gracePeriodDate(),
        });
        await sendEmail({ to: user.email, subject: email.subject, html: email.html, from: FROM })
          .catch(err => console.error('[webhook] payment_failed email error:', err));
      }
    }

    if (event === 'invoice.update') {
      const subscription = (data.subscription ?? {}) as Record<string, string>;
      const customer = (data.customer ?? {}) as Record<string, string>;
      console.log('[webhook] invoice.update — customerCode:', customer.customer_code);
      if (!customer.customer_code) return;
      const result = await getUserByCustomerCode(customer.customer_code);
      if (!result) return;
      await adminDb.collection('users').doc(result.uid).update({
        subscriptionStatus: 'active',
        gracePeriodEndsAt: null,
        nextPaymentDate: subscription.next_payment_date ?? '',
      });
    }

    if (event === 'subscription.create') {
      const sub = data as Record<string, unknown>;
      const customer = (sub.customer ?? {}) as Record<string, string>;
      const customerCode = customer.customer_code;
      console.log('[webhook] subscription.create — customerCode:', customerCode, 'subscriptionCode:', sub.subscription_code);

      if (!customerCode) return;

      const result = await getUserByCustomerCode(customerCode);
      if (!result) {
        console.log('[webhook] subscription.create — no user found for customerCode:', customerCode);
        return;
      }

      await result.uid && adminDb.collection('users').doc(result.uid).update({
        paystackSubscriptionCode: sub.subscription_code ?? '',
        paystackEmailToken: sub.email_token ?? '',
        nextPaymentDate: sub.next_payment_date ?? '',
      });
      console.log('[webhook] subscription.create — saved subscription code for customer:', customerCode);
    }

    if (event === 'subscription.disable' || event === 'subscription.not_renew') {
      const subscription = data as Record<string, unknown>;
      const customer = (subscription.customer ?? {}) as Record<string, string>;
      console.log('[webhook]', event, '— customerCode:', customer.customer_code);
      if (!customer.customer_code) return;
      const result = await getUserByCustomerCode(customer.customer_code);
      if (!result) return;

      await adminDb.collection('users').doc(result.uid).update({
        subscriptionStatus: 'cancelled',
      });

      const activeUntil = result.user.nextPaymentDate
        ? new Date(result.user.nextPaymentDate).toLocaleDateString('en-ZA', {
            day: 'numeric', month: 'long', year: 'numeric',
          })
        : 'the end of your billing period';

      const email = buildSubscriptionCancelledEmail({
        ownerName: result.user.displayName,
        activeUntil,
      });
      await sendEmail({ to: result.user.email, subject: email.subject, html: email.html, from: FROM })
        .catch(err => console.error('[webhook] cancellation email error:', err));
    }
  } catch (err) {
    console.error(`[webhook] processEvent(${event}) error:`, err);
  }
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-paystack-signature') ?? '';

  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET!)
    .update(rawBody)
    .digest('hex');

  if (hash !== signature) {
    return Response.json({ error: 'Invalid signature' }, { status: 401 });
  }

  // Respond immediately — Paystack requires a fast 200
  const response = Response.json({ received: true });

  const payload = JSON.parse(rawBody) as { event: string; data: Record<string, unknown> };
  void processEvent(payload.event, payload.data);

  return response;
}
