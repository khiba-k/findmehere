import type { NextRequest } from 'next/server';
import { redirect } from 'next/navigation';
import { adminDb } from '@/lib/firebase/admin';
import { verifyTransaction } from '@/lib/paystack/paystack.services';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get('reference') ?? searchParams.get('trxref') ?? '';

  if (!reference) {
    redirect('/billing?error=payment_failed');
  }

  try {
    const txn = await verifyTransaction(reference);

    if (txn.status !== 'success') {
      redirect('/billing?error=payment_failed');
    }

    const customer = txn.customer as Record<string, string>;
    const authorization = txn.authorization as Record<string, string>;
    const metadata = (txn.metadata ?? {}) as Record<string, string>;

    const uid = metadata.uid ?? metadata.userId;
    if (!uid) {
      redirect('/billing?error=payment_failed');
    }

    const customerCode = customer.customer_code;

    await adminDb.collection('users').doc(uid).update({
      isActive: true,
      subscriptionStatus: 'active',
      paystackCustomerCode: customerCode,
      paystackSubscriptionCode: '',
      paystackEmailToken: '',
      nextPaymentDate: '',
      cardLast4: authorization.last4 ?? '',
      cardBrand: authorization.brand ?? '',
      cardExpMonth: authorization.exp_month ?? '',
      cardExpYear: authorization.exp_year ?? '',
    });
  } catch (err) {
    console.error('[paystack/verify] Error:', err);
    redirect('/billing?error=payment_failed');
  }

  redirect('/billing?success=true');
}
