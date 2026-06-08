'use client';

import { useState } from 'react';
import type { StepProps } from '@/types/onboarding.types';

const MAX_CHARS = 200;

export default function StepBio({ data, onNext, onBack }: StepProps) {
  const [bio, setBio] = useState(data.bio ?? '');

  return (
    <div className="w-full">
      <h2 className="font-clash text-[28px] font-bold text-[#1A1A2E] mb-2">
        Tell people what you do
      </h2>
      <p className="text-[14px] text-gray-400 mb-8">
        A short line that appears below your name on your profile.
      </p>

      <div className="relative">
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value.slice(0, MAX_CHARS))}
          placeholder="e.g. Clinical psychologist specialising in anxiety and trauma. Based in Sandton."
          rows={4}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors resize-none"
        />
        <span
          className={`absolute bottom-3 right-3 text-[11px] ${
            bio.length >= MAX_CHARS ? 'text-[#FF0064]' : 'text-gray-300'
          }`}
        >
          {bio.length}/{MAX_CHARS}
        </span>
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
          onClick={() => onNext({ bio: bio.trim() || undefined })}
          className="flex-1 py-3 rounded-xl bg-[#1A1A2E] text-white text-[14px] font-medium hover:bg-[#2a2a3e] transition-colors"
        >
          {bio.trim() ? 'Continue' : 'Skip for now'}
        </button>
      </div>
    </div>
  );
}
