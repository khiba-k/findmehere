'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export const PROFESSIONS = [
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

export type Profession = typeof PROFESSIONS[number];

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function ProfessionSelect({ value, onChange }: Props) {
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
          {value || 'Select your profession'}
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
