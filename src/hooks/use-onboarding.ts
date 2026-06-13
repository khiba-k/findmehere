import { useState } from 'react';
import { ONBOARDING_STEPS, type OnboardingData, type OnboardingStep } from '@/types/onboarding.types';
import { saveOnboardingData } from '@/lib/firebase/onboarding.services';

export function useOnboarding(uid: string) {
  const [stepIndex, setStepIndex] = useState(0);
  const [data, setData] = useState<Partial<OnboardingData>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function goNext(stepData: Partial<OnboardingData>) {
    setData((prev) => ({ ...prev, ...stepData }));
    setStepIndex((i) => Math.min(i + 1, ONBOARDING_STEPS.length - 1));
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  async function submit(stepData: Partial<OnboardingData>): Promise<void> {
    const finalData = { ...data, ...stepData };
    setSaving(true);
    setSaveError(null);
    try {
      await saveOnboardingData(uid, finalData as OnboardingData);
    } catch (e) {
      console.log('*********Error saving onboarding data:', e);
      setSaveError('Something went wrong. Please try again.');
      throw e;
    } finally {
      setSaving(false);
    }
  }

  return {
    step: ONBOARDING_STEPS[stepIndex] as OnboardingStep,
    stepIndex,
    totalSteps: ONBOARDING_STEPS.length,
    data,
    goNext,
    goBack,
    submit,
    saving,
    saveError,
    isFirst: stepIndex === 0,
    isLast: stepIndex === ONBOARDING_STEPS.length - 1,
  };
}
