'use client';

import { useEffect, useState } from 'react';
import type { StepProps } from '@/types/onboarding.types';
import { checkSubdomainAvailability } from '@/lib/firebase/users.services';

function sanitize(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-');
}

function validate(val: string): string | null {
  if (!val) return null;
  if (val.length < 3) return 'Must be at least 3 characters.';
  if (val.startsWith('-') || val.endsWith('-')) return 'Cannot start or end with a hyphen.';
  return null;
}

export default function StepSubdomain({ data, onNext, onBack }: StepProps) {
  const [value, setValue] = useState(data.subdomain ?? '');
  const [validationError, setValidationError] = useState('');
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    if (!value) {
      setValidationError('');
      setAvailable(null);
      setChecking(false);
      return;
    }

    const err = validate(value);
    if (err) {
      setValidationError(err);
      setAvailable(null);
      setChecking(false);
      return;
    }

    setValidationError('');
    setAvailable(null);
    setChecking(true);

    const timer = setTimeout(async () => {
      try {
        const isAvailable = await checkSubdomainAvailability(value);
        setAvailable(isAvailable);
      } catch {
        setAvailable(null);
      } finally {
        setChecking(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [value]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(sanitize(e.target.value));
  }

  function handleContinue() {
    if (!value || validationError || checking || available !== true) return;
    onNext({ subdomain: value });
  }

  const blocked = !value || !!validationError || checking || available !== true;

  const borderColor = available === true
    ? 'border-green-400'
    : available === false
    ? 'border-[#FF0064]'
    : 'border-gray-200';

  return (
    <div className="w-full">
      <h2 className="font-clash text-[28px] font-bold text-[#1A1A2E] mb-2">
        Claim your URL
      </h2>
      <p className="text-[14px] text-gray-400 mb-8">This is how people will find you.</p>

      {/* Live preview */}
      <div className="mb-6 px-4 py-3 rounded-xl bg-[#E0F2FE] flex items-center gap-2.5">
        <svg
          className="w-4 h-4 text-gray-400 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
          />
        </svg>
        <span className="text-[14px] font-medium">
          {value ? (
            <>
              <span className="text-[#FF0064]">{value}</span>
              <span className="text-[#1A1A2E]">.findmehere.co.za</span>
            </>
          ) : (
            <span className="text-gray-400">{data.isCompany ? 'yourcompanyname' : 'yourname'}.findmehere.co.za</span>
          )}
        </span>
      </div>

      {/* Input */}
      <div>
        <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
          Your subdomain
        </label>
        <div
          className={`flex items-center border rounded-xl overflow-hidden transition-colors focus-within:border-[#1A1A2E] ${borderColor}`}
        >
          <input
            type="text"
            value={value}
            onChange={handleChange}
            placeholder="drmokoena"
            className="flex-1 px-4 py-3 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none bg-white"
          />

          {/* Availability indicator */}
          {value && !validationError && (
            <span className="flex items-center justify-center w-10 shrink-0">
              {checking ? (
                <span className="w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
              ) : available === true ? (
                <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              ) : available === false ? (
                <svg className="w-4 h-4 text-[#FF0064]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : null}
            </span>
          )}

          <span className="px-3 py-3 text-[13px] text-gray-400 bg-gray-50 border-l border-gray-200 whitespace-nowrap select-none">
            .findmehere.co.za
          </span>
        </div>

        {validationError && (
          <p className="mt-2 text-[12px] text-[#FF0064]">{validationError}</p>
        )}
        {!validationError && available === false && (
          <p className="mt-2 text-[12px] text-[#FF0064]">This subdomain is already taken.</p>
        )}
        {!validationError && available === true && (
          <p className="mt-2 text-[12px] text-green-500">This subdomain is available!</p>
        )}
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
          disabled={blocked}
          className="flex-1 py-3 rounded-xl bg-[#1A1A2E] text-white text-[14px] font-medium hover:bg-[#2a2a3e] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
