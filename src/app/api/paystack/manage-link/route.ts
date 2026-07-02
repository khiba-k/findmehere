import type { NextRequest } from 'next/server';
import { getSubscriptionManageLink } from '@/lib/paystack/paystack.services';

export async function GET(request: NextRequest) {
  const subscriptionCode = new URL(request.url).searchParams.get('subscriptionCode');

  if (!subscriptionCode) {
    return Response.json({ error: 'subscriptionCode is required' }, { status: 400 });
  }

  try {
    const { link } = await getSubscriptionManageLink(subscriptionCode);
    return Response.json({ link });
  } catch (err) {
    console.error('[paystack/manage-link] Error:', err);
    return Response.json({ error: 'Failed to get manage link' }, { status: 500 });
  }
}
