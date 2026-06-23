'use client';

import { useEffect, useRef, useState } from 'react';
import type { StepProps } from '@/types/onboarding.types';

export default function StepAvatar({ data, onNext, onBack }: StepProps) {
  const [file, setFile] = useState<File | null>(data.profilePictureFile ?? null);
  const [preview, setPreview] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
  }

  function handleRemove() {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  function handleContinue() {
    onNext({ profilePictureFile: file ?? undefined });
  }

  const isCompany = data.isCompany ?? false;

  return (
    <div className="w-full">
      <h2 className="font-clash text-[28px] font-bold text-[#1A1A2E] mb-2">
        {isCompany ? 'Add a logo' : 'Add a profile picture'}
      </h2>
      <p className="text-[14px] text-gray-400 mb-8">
        {isCompany ? 'Helps clients recognise your brand instantly.' : 'Helps clients recognise you instantly.'}
      </p>

      <div className="flex flex-col items-center mb-8">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-28 h-28 rounded-full overflow-hidden border-2 border-dashed border-gray-200 hover:border-[#FF0064] transition-colors flex items-center justify-center bg-[#E0F2FE]/30 group"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Profile preview" className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <svg
                className="w-7 h-7 text-gray-300 group-hover:text-[#FF0064] transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
              <span className="text-[11px] text-gray-300 group-hover:text-[#FF0064] transition-colors">
                Upload
              </span>
            </div>
          )}
        </button>

        {file && (
          <button
            type="button"
            onClick={handleRemove}
            className="mt-3 text-[12px] text-gray-400 underline underline-offset-2 hover:text-[#FF0064] transition-colors"
          >
            {isCompany ? 'Remove logo' : 'Remove photo'}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />

      <div className="flex gap-3">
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
          {file ? 'Continue' : 'Skip for now'}
        </button>
      </div>
    </div>
  );
}
