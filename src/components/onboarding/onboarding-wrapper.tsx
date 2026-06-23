'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/hooks/use-auth';
import { useOnboarding } from '@/hooks/use-onboarding';
import type { OnboardingData } from '@/types/onboarding.types';
import dynamic from 'next/dynamic';
import StepName from './step-name';
import StepAvatar from './step-avatar';
import StepBio from './step-bio';
import StepSocial from './step-social';
import StepSubdomain from './step-subdomain';

const StepLocation = dynamic(() => import('./step-location'), { ssr: false });

export default function OnboardingWrapper() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    getDoc(doc(db, 'users', user.uid))
      .then(snap => {
        if (snap.exists()) {
          const d = snap.data();
          if (d.displayName && d.subdomain && d.phone) {
            router.replace('/profile');
            return;
          }
        }
        setChecking(false);
      })
      .catch(() => setChecking(false));
  }, [authLoading, user, router]);

  if (authLoading || checking) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <span className="w-5 h-5 border-2 border-[#FF0064] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <OnboardingFlow uid={user!.uid} />;
}

function OnboardingFlow({ uid }: { uid: string }) {
  const router = useRouter();
  const {
    step,
    stepIndex,
    totalSteps,
    data,
    goNext,
    goBack,
    submit,
    saving,
    saveError,
    isFirst,
    isLast,
  } = useOnboarding(uid);

  const progress = ((stepIndex + 1) / totalSteps) * 100;

  function handleNext(stepData: Partial<OnboardingData>) {
    if (isLast) {
      submit(stepData)
        .then(() => router.push('/profile'))
        .catch(() => {});
    } else {
      goNext(stepData);
    }
  }

  const stepEl = {
    name:      <StepName      data={data} onNext={handleNext} onBack={goBack} isFirst={isFirst} />,
    avatar:    <StepAvatar    data={data} onNext={handleNext} onBack={goBack} uid={uid} />,
    bio:       <StepBio       data={data} onNext={handleNext} onBack={goBack} />,
    social:    <StepSocial    data={data} onNext={handleNext} onBack={goBack} />,
    subdomain: <StepSubdomain data={data} onNext={handleNext} onBack={goBack} />,
    location:  <StepLocation  data={data} onNext={handleNext} onBack={goBack} saving={saving} />,
  }[step];

  return (
    <div className="min-h-screen bg-white">
      {/* Thin progress bar pinned to top */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-[#E0F2FE] z-50">
        <div
          className="h-full bg-[#FF0064] transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-7 pb-4">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF0064]" />
          <span className="font-clash text-[17px] font-bold text-[#1A1A2E]">FindMeHere</span>
        </div>
        <span className="text-[12px] text-gray-400">
          {stepIndex + 1} / {totalSteps}
        </span>
      </header>

      {/* Step */}
      <main className="flex justify-center px-4 pt-4 pb-20">
        <div className="w-full max-w-md">
          {stepEl}
          {saveError && (
            <p className="mt-4 text-center text-[12px] text-[#FF0064]">{saveError}</p>
          )}
        </div>
      </main>
    </div>
  );
}
