const BASE_URL = 'https://api.paystack.co';

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  };
}

async function paystackFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options?.headers ?? {}) },
  });
  const json = await res.json();
  if (!res.ok || !json.status) {
    throw new Error(json.message ?? `Paystack request failed: ${res.status}`);
  }
  return json.data as T;
}

export async function createCustomer(
  email: string,
  firstName: string,
  lastName: string,
): Promise<{ customerCode: string }> {
  const data = await paystackFetch<{ customer_code: string }>('/customer', {
    method: 'POST',
    body: JSON.stringify({ email, first_name: firstName, last_name: lastName }),
  });
  return { customerCode: data.customer_code };
}

export async function initializeTransaction(
  email: string,
  amount: number,
  planCode: string,
  callbackUrl: string,
  metadata: object,
): Promise<{ authorizationUrl: string; reference: string; accessCode: string }> {
  const data = await paystackFetch<{
    authorization_url: string;
    reference: string;
    access_code: string;
  }>('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email,
      amount,
      plan: planCode,
      callback_url: callbackUrl,
      metadata,
    }),
  });
  return {
    authorizationUrl: data.authorization_url,
    reference: data.reference,
    accessCode: data.access_code,
  };
}

export async function verifyTransaction(reference: string): Promise<{
  status: string;
  amount: number;
  customer: Record<string, unknown>;
  authorization: Record<string, unknown>;
  plan: Record<string, unknown>;
  subscriptionCode?: string;
  metadata?: Record<string, unknown>;
}> {
  const data = await paystackFetch<{
    status: string;
    amount: number;
    customer: Record<string, unknown>;
    authorization: Record<string, unknown>;
    plan: Record<string, unknown>;
    subscription_code?: string;
    metadata?: Record<string, unknown>;
  }>(`/transaction/verify/${encodeURIComponent(reference)}`);
  return {
    status: data.status,
    amount: data.amount,
    customer: data.customer,
    authorization: data.authorization,
    plan: data.plan,
    subscriptionCode: data.subscription_code,
    metadata: data.metadata,
  };
}

export async function disableSubscription(
  subscriptionCode: string,
  emailToken: string,
): Promise<void> {
  await paystackFetch('/subscription/disable', {
    method: 'POST',
    body: JSON.stringify({ code: subscriptionCode, token: emailToken }),
  });
}

export async function getSubscriptionManageLink(
  subscriptionCode: string,
): Promise<{ link: string }> {
  const data = await paystackFetch<{ link: string }>(
    `/subscription/${encodeURIComponent(subscriptionCode)}/manage/link`,
  );
  return { link: data.link };
}

export async function fetchSubscription(subscriptionCode: string): Promise<{
  status: string;
  nextPaymentDate: string;
  emailToken: string;
}> {
  const data = await paystackFetch<{
    status: string;
    next_payment_date: string;
    email_token: string;
  }>(`/subscription/${encodeURIComponent(subscriptionCode)}`);
  return {
    status: data.status,
    nextPaymentDate: data.next_payment_date,
    emailToken: data.email_token,
  };
}

export async function listCustomerSubscriptions(customerCode: string): Promise<
  Array<{
    subscriptionCode: string;
    emailToken: string;
    nextPaymentDate: string;
    status: string;
  }>
> {
  const data = await paystackFetch<
    Array<{
      subscription_code: string;
      email_token: string;
      next_payment_date: string;
      status: string;
    }>
  >(`/subscription?customer=${encodeURIComponent(customerCode)}`);
  return (Array.isArray(data) ? data : []).map(s => ({
    subscriptionCode: s.subscription_code,
    emailToken: s.email_token,
    nextPaymentDate: s.next_payment_date,
    status: s.status,
  }));
}
