'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signInWithGoogle, signInWithMicrosoft } from '@/lib/firebase/auth.services';
import { useAuth } from '@/hooks/use-auth';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 21 21" className="w-5 h-5 shrink-0" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg
      className="w-4 h-4 animate-spin shrink-0 text-gray-400"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export default function SignInForm() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [microsoftLoading, setMicrosoftLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogle() {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      router.push('/onboarding');
    } catch {
      setError('Google sign-in failed. Please try again.');
      setGoogleLoading(false);
    }
  }

  async function handleMicrosoft() {
    setError(null);
    setMicrosoftLoading(true);
    try {
      await signInWithMicrosoft();
      router.push('/onboarding');
    } catch(error) {
      setError('Microsoft sign-in failed. Please try again.');
      setMicrosoftLoading(false);
    }
  }

  useEffect(() => {
    if (!loading && user) router.replace('/availability');
  }, [loading, user, router]);

  const busy = googleLoading || microsoftLoading;

  if (loading || user) return null;

  return (
    <div className="min-h-screen bg-brand-sky flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-brand-bg rounded-2xl shadow-[0_8px_40px_rgba(26,26,46,0.10)] px-8 py-10 flex flex-col items-center">

        {/* Wordmark */}
        <div className="flex items-center gap-1.5 mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/findmehere-logo.png" alt="" className="w-8 h-8 object-contain" />
          <span className="font-clash text-[22px] font-bold tracking-tight text-brand-ink">
            FindMeHere
          </span>
        </div>

        {/* Tagline */}
        <p className="text-[13px] text-gray-400 text-center mb-8 leading-snug">
          Your professional presence, one link.
        </p>

        {/* Divider */}
        <div className="w-full border-t border-gray-100 mb-8" />

        {/* Buttons */}
        <div className="w-full flex flex-col gap-3">
          <button
            onClick={handleGoogle}
            disabled={busy}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 bg-white text-[14px] font-medium text-brand-ink hover:bg-gray-50 hover:border-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {googleLoading ? <Spinner /> : <GoogleIcon />}
            <span>Continue with Google</span>
          </button>

          <button
            onClick={handleMicrosoft}
            disabled={busy}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 bg-white text-[14px] font-medium text-brand-ink hover:bg-gray-50 hover:border-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {microsoftLoading ? <Spinner /> : <MicrosoftIcon />}
            <span>Continue with Microsoft</span>
          </button>
        </div>

        {/* Error */}
        {error && (
          <p className="mt-5 text-[12px] text-brand-accent text-center">{error}</p>
        )}

        {/* Fine print */}
        <p className="mt-8 text-[11px] text-gray-400 text-center leading-relaxed">
          By continuing, you agree to our{' '}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-[#FF0064] transition-colors">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
