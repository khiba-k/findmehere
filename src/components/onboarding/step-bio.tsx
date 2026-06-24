'use client';

import { useState } from 'react';
import type { StepProps } from '@/types/onboarding.types';
import ProfessionSelect, { PROFESSIONS, type Profession } from '@/components/ui/profession-select';

const MAX_CHARS = 200;

export default function StepBio({ data, onNext, onBack }: StepProps) {
  const initialProfession = data.profession ?? '';
  const isKnown = PROFESSIONS.slice(0, -1).includes(initialProfession as Profession);

  const [profession, setProfession] = useState(isKnown ? initialProfession : initialProfession ? 'Other' : '');
  const [otherProfession, setOtherProfession] = useState(!isKnown ? initialProfession : '');
  const [bio, setBio] = useState(data.bio ?? '');

  const effectiveProfession = profession === 'Other' ? otherProfession.trim() : profession;

  return (
    <div className="w-full">
      <h2 className="font-clash text-[28px] font-bold text-[#1A1A2E] mb-2">
        Tell people what you do
      </h2>
      <p className="text-[14px] text-gray-400 mb-8">
        A short line that appears below your name on your profile.
      </p>

      {/* Profession */}
      <div className="flex flex-col gap-4 mb-4">
        <div>
          <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
            Profession
          </label>
          <ProfessionSelect value={profession} onChange={setProfession} />
        </div>

        {profession === 'Other' && (
          <div>
            <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
              Your profession
            </label>
            <input
              type="text"
              value={otherProfession}
              onChange={e => setOtherProfession(e.target.value)}
              placeholder="e.g. Florist, Sound Engineer…"
              autoFocus
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors"
            />
          </div>
        )}
      </div>

      {/* Bio */}
      <div>
        <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
          Bio <span className="text-gray-300 font-normal">(optional)</span>
        </label>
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
          onClick={() => onNext({ profession: effectiveProfession || undefined, bio: bio.trim() || undefined })}
          className="flex-1 py-3 rounded-xl bg-[#1A1A2E] text-white text-[14px] font-medium hover:bg-[#2a2a3e] transition-colors"
        >
          {effectiveProfession || bio.trim() ? 'Continue' : 'Skip for now'}
        </button>
      </div>
    </div>
  );
}
