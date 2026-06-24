'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/hooks/use-auth';

export default function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace('/auth');
      return;
    }

    getDoc(doc(db, 'users', user.uid))
      .then(snap => {
        const d = snap.exists() ? snap.data() : null;
        if (!d || !d.displayName || !d.subdomain || !d.phone) {
          router.replace('/onboarding');
          return;
        }
        setReady(true);
      })
      .catch(() => setReady(true));
  }, [authLoading, user, router]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <span className="w-5 h-5 border-2 border-[#FF0064] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
