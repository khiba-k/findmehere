'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import type { StepProps } from '@/types/onboarding.types';

const MAX_CHARS = 200;

const PROFESSIONS = [
  'Photographer / Videographer',
  'Hair Stylist / Barber',
  'Life Coach',
  'Psychologist / Therapist',
  'Medical Doctor',
  'Attorney / Advocate',
  'Accountant',
  'Financial Advisor',
  'Tutor',
  'Business Consultant',
  'Tattoo Artist',
  'Other',
] as const;

type Profession = typeof PROFESSIONS[number];

function ProfessionSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    function onEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, []);

  const displayValue = value || 'Select your profession';
  const hasValue = Boolean(value);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={`w-full px-4 py-3 rounded-xl border text-[14px] text-left flex items-center justify-between gap-2 transition-colors ${
          open ? 'border-[#1A1A2E]' : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        <span className={hasValue ? 'text-[#1A1A2E]' : 'text-gray-300'}>
          {displayValue}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-gray-300 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl border border-gray-100 shadow-[0_8px_32px_rgba(26,26,46,0.10)] z-30 overflow-hidden">
          <div className="max-h-60 overflow-y-auto py-1.5">
            {PROFESSIONS.map((p: Profession) => {
              const selected = value === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => { onChange(p); setOpen(false); }}
                  className={`w-full px-4 py-2.5 text-left text-[14px] flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-[#E0F2FE] text-[#1A1A2E] font-medium'
                      : 'text-[#1A1A2E]/70 hover:bg-gray-50'
                  }`}
                >
                  <span>{p}</span>
                  {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#FF0064]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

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
