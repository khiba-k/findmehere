'use client';

import { useState } from 'react';
import type { StepProps } from '@/types/onboarding.types';

const PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'instagram.com/yourhandle' },
  { key: 'linkedin',  label: 'LinkedIn',  placeholder: 'linkedin.com/in/yourhandle' },
  { key: 'twitter',   label: 'Twitter / X', placeholder: 'x.com/yourhandle' },
  { key: 'facebook',  label: 'Facebook',  placeholder: 'facebook.com/yourpage' },
  { key: 'tiktok',    label: 'TikTok',    placeholder: 'tiktok.com/@yourhandle' },
] as const;

type PlatformKey = typeof PLATFORMS[number]['key'];

export default function StepSocial({ data, onNext, onBack }: StepProps) {
  const [links, setLinks] = useState<Record<PlatformKey, string>>({
    instagram: data.socialLinks?.instagram ?? '',
    linkedin:  data.socialLinks?.linkedin  ?? '',
    twitter:   data.socialLinks?.twitter   ?? '',
    facebook:  data.socialLinks?.facebook  ?? '',
    tiktok:    data.socialLinks?.tiktok    ?? '',
  });

  function handleContinue() {
    const filled = Object.fromEntries(
      Object.entries(links).filter(([, v]) => v.trim())
    ) as Partial<Record<PlatformKey, string>>;

    onNext({ socialLinks: Object.keys(filled).length > 0 ? filled : undefined });
  }

  const hasAny = Object.values(links).some((v) => v.trim());

  return (
    <div className="w-full">
      <h2 className="font-clash text-[28px] font-bold text-[#1A1A2E] mb-2">
        Your social links
      </h2>
      <p className="text-[14px] text-gray-400 mb-8">
        All optional — add as many or as few as you like.
      </p>

      <div className="flex flex-col gap-3">
        {PLATFORMS.map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-[12px] font-medium text-gray-400 mb-1">{label}</label>
            <input
              type="text"
              value={links[key]}
              onChange={(e) => setLinks((prev) => ({ ...prev, [key]: e.target.value }))}
              placeholder={placeholder}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors"
            />
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-xl border border-gray-200 text-[14px] font-medium text-gray-400 hover:border-gray-300 transition-colors"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleContinue}
          className="flex-1 py-3 rounded-xl bg-[#1A1A2E] text-white text-[14px] font-medium hover:bg-[#2a2a3e] transition-colors"
        >
          {hasAny ? 'Continue' : 'Skip for now'}
        </button>
      </div>
    </div>
  );
}
