'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { SubscriptionStatus } from '@/types/payment.types';

interface BillingData {
  subscriptionStatus: SubscriptionStatus;
  nextPaymentDate?: string;
  gracePeriodEndsAt?: string;
  cardLast4?: string;
  cardBrand?: string;
  cardExpMonth?: string;
  cardExpYear?: string;
  paystackSubscriptionCode?: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-ZA', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

function StatusBadge({ status }: { status: SubscriptionStatus }) {
  const map: Record<SubscriptionStatus, { label: string; className: string }> = {
    active: { label: 'Active', className: 'bg-green-100 text-green-700' },
    past_due: { label: 'Payment failed', className: 'bg-amber-100 text-amber-700' },
    cancelled: { label: 'Cancelled', className: 'bg-[#1A1A2E]/10 text-[#1A1A2E]/60' },
    inactive: { label: 'Inactive', className: 'bg-[#1A1A2E]/10 text-[#1A1A2E]/60' },
  };
  const { label, className } = map[status];
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${className}`}>
      {label}
    </span>
  );
}

export default function BillingPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [billing, setBilling] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [manageLoading, setManageLoading] = useState(false);

  const success = searchParams.get('success') === 'true';
  const error = searchParams.get('error') === 'payment_failed';

  useEffect(() => {
    if (!user) return;
    // Read billing fields directly from the auth user profile via Firestore listener
    // We fetch fresh data from the server via API to stay in sync
    async function load() {
      try {
        const res = await fetch(`/api/paystack/billing-status?uid=${encodeURIComponent(user!.uid)}`);
        if (res.ok) {
          const data = await res.json() as BillingData;
          setBilling(data);
        } else {
          setBilling({ subscriptionStatus: 'inactive' });
        }
      } catch {
        setBilling({ subscriptionStatus: 'inactive' });
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [user]);

  async function handleSubscribe() {
    if (!user) return;
    setSubscribing(true);
    try {
      const res = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid }),
      });
      const data = await res.json() as { authorizationUrl?: string; error?: string };
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      }
    } catch {
      // noop — user stays on page
    } finally {
      setSubscribing(false);
    }
  }

  async function handleManageCard() {
    if (!user || !billing?.paystackSubscriptionCode) return;
    setManageLoading(true);
    try {
      const res = await fetch(`/api/paystack/manage-link?subscriptionCode=${encodeURIComponent(billing.paystackSubscriptionCode)}`);
      const data = await res.json() as { link?: string };
      if (data.link) window.location.href = data.link;
    } catch {
      // noop
    } finally {
      setManageLoading(false);
    }
  }

  async function handleCancelConfirmed() {
    if (!user) return;
    setCancelling(true);
    try {
      await fetch('/api/paystack/disable-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid }),
      });
      setBilling(prev => prev ? { ...prev, subscriptionStatus: 'cancelled' } : prev);
      setConfirmCancel(false);
    } catch {
      // noop
    } finally {
      setCancelling(false);
    }
  }

  if (!user || loading) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#FF0064] border-t-transparent animate-spin" />
      </div>
    );
  }

  const status: SubscriptionStatus = billing?.subscriptionStatus ?? 'inactive';
  const isInactive = status === 'inactive';
  const isActive = status === 'active';
  const isPastDue = status === 'past_due';
  const isCancelled = status === 'cancelled';

  return (
    <div className="min-h-screen bg-[#FFFFFF] px-4 py-10 lg:pl-24">
      <div className="max-w-lg mx-auto">

        {/* Page heading */}
        <h1 className="text-2xl font-bold text-[#1A1A2E] mb-1">Billing</h1>
        <p className="text-sm text-[#1A1A2E]/50 mb-8">Manage your FindMeHere subscription</p>

        {/* Banners */}
        {error && (
          <div className="mb-6 rounded-2xl bg-red-50 border border-red-200 px-5 py-4">
            <p className="text-sm font-semibold text-red-700">Payment was not completed. Please try again.</p>
          </div>
        )}
        {success && (
          <div className="mb-6 rounded-2xl bg-green-50 border border-green-200 px-5 py-4">
            <p className="text-sm font-semibold text-green-700">You&apos;re live! Your page is now active.</p>
          </div>
        )}

        {/* ── No subscription ── */}
        {isInactive && (
          <div className="rounded-3xl bg-[#E0F2FE] p-6 flex flex-col gap-5">
            <div>
              <p className="text-xs font-semibold text-[#FF0064] uppercase tracking-widest mb-1">Get started</p>
              <h2 className="text-xl font-bold text-[#1A1A2E]">Get FindMeHere</h2>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-[#1A1A2E]">R280</span>
              <span className="text-sm text-[#1A1A2E]/50">/month</span>
            </div>
            <ul className="flex flex-col gap-2">
              {[
                'Your own booking page at findmehere.co.za',
                'Unlimited bookings and clients',
                'Calendar sync with Google & Microsoft',
                'Automated email confirmations',
                'Service & availability management',
              ].map(item => (
                <li key={item} className="flex items-start gap-2 text-sm text-[#1A1A2E]/70">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-[#FF0064] flex items-center justify-center shrink-0">
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                      <path d="M1 3l2 2 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={handleSubscribe}
              disabled={subscribing}
              className="w-full py-3.5 rounded-2xl bg-[#FF0064] text-white font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {subscribing ? 'Redirecting…' : 'Subscribe now'}
            </button>
          </div>
        )}

        {/* ── Active ── */}
        {isActive && billing && (
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl bg-[#E0F2FE] p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#1A1A2E]">Subscription</h2>
                <StatusBadge status="active" />
              </div>
              {billing.cardBrand && billing.cardLast4 && (
                <p className="text-sm text-[#1A1A2E]/70">
                  {billing.cardBrand.charAt(0).toUpperCase() + billing.cardBrand.slice(1)} card ending in {billing.cardLast4}
                  {billing.cardExpMonth && billing.cardExpYear
                    ? ` · Expires ${billing.cardExpMonth}/${billing.cardExpYear.slice(-2)}`
                    : ''}
                </p>
              )}
              {billing.nextPaymentDate && (
                <p className="text-sm text-[#1A1A2E]/50">
                  Next payment: <span className="text-[#1A1A2E]/70">{formatDate(billing.nextPaymentDate)}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleManageCard}
              disabled={manageLoading}
              className="w-full py-3.5 rounded-2xl bg-[#E0F2FE] text-[#1A1A2E] font-semibold text-sm hover:opacity-80 transition-opacity disabled:opacity-60"
            >
              {manageLoading ? 'Opening…' : 'Update card'}
            </button>

            {!confirmCancel ? (
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="w-full py-3.5 rounded-2xl border border-[#1A1A2E]/10 text-[#1A1A2E]/50 font-semibold text-sm hover:border-red-300 hover:text-red-500 transition-colors"
              >
                Cancel subscription
              </button>
            ) : (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5 flex flex-col gap-3">
                <p className="text-sm text-red-700 font-medium">Are you sure? Your page will stay live until the end of your billing period.</p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleCancelConfirmed}
                    disabled={cancelling}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
                  >
                    {cancelling ? 'Cancelling…' : 'Yes, cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(false)}
                    className="flex-1 py-2.5 rounded-xl bg-white border border-[#1A1A2E]/10 text-[#1A1A2E]/70 font-semibold text-sm hover:bg-[#E0F2FE] transition-colors"
                  >
                    Keep subscription
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Past due ── */}
        {isPastDue && billing && (
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl bg-amber-50 border border-amber-200 p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#1A1A2E]">Subscription</h2>
                <StatusBadge status="past_due" />
              </div>
              <p className="text-sm text-amber-700">
                Your last payment failed. Your page will be deactivated on{' '}
                <strong>
                  {billing.gracePeriodEndsAt ? formatDate(billing.gracePeriodEndsAt) : 'the end of your grace period'}
                </strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={handleManageCard}
              disabled={manageLoading}
              className="w-full py-3.5 rounded-2xl bg-[#E0F2FE] text-[#1A1A2E] font-semibold text-sm hover:opacity-80 transition-opacity disabled:opacity-60"
            >
              {manageLoading ? 'Opening…' : 'Update card'}
            </button>

            <button
              type="button"
              onClick={handleSubscribe}
              disabled={subscribing}
              className="w-full py-3.5 rounded-2xl bg-[#FF0064] text-white font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {subscribing ? 'Redirecting…' : 'Retry payment'}
            </button>
          </div>
        )}

        {/* ── Cancelled ── */}
        {isCancelled && billing && (
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl bg-[#E0F2FE] p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#1A1A2E]">Subscription</h2>
                <StatusBadge status="cancelled" />
              </div>
              <p className="text-sm text-[#1A1A2E]/60">
                Your subscription has been cancelled. Your page will remain active until{' '}
                <strong className="text-[#1A1A2E]/80">
                  {billing.nextPaymentDate ? formatDate(billing.nextPaymentDate) : 'the end of your billing period'}
                </strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSubscribe}
              disabled={subscribing}
              className="w-full py-3.5 rounded-2xl bg-[#FF0064] text-white font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {subscribing ? 'Redirecting…' : 'Resubscribe'}
            </button>
          </div>
        )}

        {/* Pricing note */}
        {!isInactive && (
          <p className="mt-6 text-xs text-[#1A1A2E]/40 text-center">
            R280/month · Cancel anytime
          </p>
        )}
      </div>
    </div>
  );
}
