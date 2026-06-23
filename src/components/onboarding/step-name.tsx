'use client';

import { useState } from 'react';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import type { StepProps } from '@/types/onboarding.types';

export default function StepName({ data, onNext, onBack, isFirst }: StepProps) {
  const [isCompany, setIsCompany] = useState(data.isCompany ?? false);
  const [displayName, setDisplayName] = useState(data.displayName ?? '');
  const [companyName, setCompanyName] = useState(data.companyName ?? '');
  const [phone, setPhone] = useState(data.phone ?? '');
  const [error, setError] = useState('');

  function handleContinue() {
    if (!displayName.trim()) {
      setError(isCompany ? 'Please enter your name.' : 'Please enter a display name.');
      return;
    }
    if (isCompany && !companyName.trim()) {
      setError('Please enter your company name.');
      return;
    }
    onNext({
      displayName: displayName.trim(),
      isCompany,
      companyName: isCompany ? companyName.trim() : undefined,
      phone: phone || undefined,
    });
  }

  return (
    <div className="w-full">
      <h2 className="font-clash text-[28px] font-bold text-[#1A1A2E] mb-2">
        What should we call you?
      </h2>
      <p className="text-[14px] text-gray-400 mb-8">This appears on your public profile.</p>

      {/* Type toggle */}
      <div className="flex gap-2 mb-7">
        {(['Individual', 'Company'] as const).map((type) => {
          const active = (type === 'Company') === isCompany;
          return (
            <button
              key={type}
              type="button"
              onClick={() => { setIsCompany(type === 'Company'); setError(''); }}
              className={`px-5 py-2 rounded-full text-[13px] font-medium border transition-colors ${
                active
                  ? 'bg-[#E0F2FE] border-[#E0F2FE] text-[#1A1A2E]'
                  : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'
              }`}
            >
              {type}
            </button>
          );
        })}
      </div>

      {/* Inputs */}
      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
            {isCompany ? 'Your name' : 'Display name'}
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => { setDisplayName(e.target.value); setError(''); }}
            placeholder={isCompany ? 'e.g. Jane Dlamini' : 'e.g. Dr Thabo Mokoena'}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors"
          />
        </div>

        {isCompany && (
          <div>
            <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
              Company name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => { setCompanyName(e.target.value); setError(''); }}
              placeholder="e.g. Dlamini & Associates"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors"
            />
          </div>
        )}

        <div>
          <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
            Cell number
          </label>
          <PhoneInput
            defaultCountry="za"
            value={phone}
            onChange={setPhone}
            style={{ width: '100%' }}
            inputStyle={{
              width: '100%',
              height: '48px',
              fontSize: '14px',
              border: '1px solid #e5e7eb',
              borderRadius: '0 12px 12px 0',
              color: '#1A1A2E',
            }}
            countrySelectorStyleProps={{
              buttonStyle: {
                height: '48px',
                border: '1px solid #e5e7eb',
                borderRight: 'none',
                borderRadius: '12px 0 0 12px',
                backgroundColor: '#fff',
                paddingLeft: '10px',
                paddingRight: '8px',
              },
            }}
          />
        </div>
      </div>

      {error && <p className="mt-3 text-[12px] text-[#FF0064]">{error}</p>}

      <div className="mt-8 flex gap-3">
        {!isFirst && (
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl border border-gray-200 text-[14px] font-medium text-gray-400 hover:border-gray-300 transition-colors"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={handleContinue}
          className="flex-1 py-3 rounded-xl bg-[#1A1A2E] text-white text-[14px] font-medium hover:bg-[#2a2a3e] transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
