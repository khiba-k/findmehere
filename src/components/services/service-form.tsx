'use client';

import { useState } from 'react';
import type { MeetingType, Service, ServiceFormData } from '@/types/service.types';

const MEETING_OPTIONS: { value: MeetingType; label: string }[] = [
  { value: 'inperson', label: 'In person' },
  { value: 'virtual', label: 'Virtual' },
  { value: 'both', label: 'Both' },
];

interface ServiceFormProps {
  initial: Service | null;
  saving: boolean;
  onSave: (data: ServiceFormData) => void;
  onCancel: () => void;
}

export default function ServiceForm({ initial, saving, onSave, onCancel }: ServiceFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [durationUnit, setDurationUnit] = useState<'min' | 'hr'>(() => {
    if (!initial) return 'min';
    return initial.duration >= 60 && initial.duration % 60 === 0 ? 'hr' : 'min';
  });
  const [durationValue, setDurationValue] = useState<string>(() => {
    if (!initial) return '60';
    return initial.duration >= 60 && initial.duration % 60 === 0
      ? String(initial.duration / 60)
      : String(initial.duration);
  });
  const [meetingType, setMeetingType] = useState<MeetingType>(initial?.meetingType ?? 'virtual');
  const [isFree, setIsFree] = useState(initial?.isFree ?? false);
  const [price, setPrice] = useState(initial?.price != null ? String(initial.price) : '');
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!name.trim()) {
      setError('Service name is required.');
      return;
    }
    const durationNum = Number(durationValue);
    if (!durationValue || isNaN(durationNum) || durationNum <= 0) {
      setError('Enter a valid duration.');
      return;
    }
    if (!isFree && (price === '' || Number(price) <= 0)) {
      setError('Enter a valid price, or mark the service as free.');
      return;
    }
    setError('');
    onSave({
      name: name.trim(),
      duration: durationUnit === 'hr' ? durationNum * 60 : durationNum,
      meetingType,
      isFree,
      price: isFree ? null : Number(price),
    });
  }

  return (
    <div className="space-y-5">
      {/* Name */}
      <div>
        <label className="block text-[12px] font-medium text-gray-400 mb-1.5">
          Service name
        </label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. 1-on-1 consultation"
          className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors"
        />
      </div>

      {/* Duration */}
      <div>
        <label className="block text-[12px] font-medium text-gray-400 mb-2">
          Duration
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="1"
            step="1"
            value={durationValue}
            onChange={e => setDurationValue(e.target.value)}
            placeholder="60"
            className="w-24 px-3 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] focus:outline-none focus:border-[#1A1A2E] transition-colors text-center"
          />
          <div className="flex border border-gray-200 rounded-xl overflow-hidden">
            {(['min', 'hr'] as const).map(unit => (
              <button
                key={unit}
                type="button"
                onClick={() => setDurationUnit(unit)}
                className={`px-4 py-3 text-[13px] font-medium transition-colors ${
                  durationUnit === unit
                    ? 'bg-[#1A1A2E] text-white'
                    : 'bg-white text-gray-400 hover:bg-gray-50'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Meeting type */}
      <div>
        <label className="block text-[12px] font-medium text-gray-400 mb-2">
          Meeting type
        </label>
        <div className="flex gap-2 flex-wrap">
          {MEETING_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setMeetingType(opt.value)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
                meetingType === opt.value
                  ? 'bg-[#1A1A2E] text-white border-[#1A1A2E]'
                  : 'bg-white text-gray-400 border-gray-200 hover:border-gray-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <label className="block text-[12px] font-medium text-gray-400 mb-2">
          Price
        </label>

        {/* Free toggle */}
        <label className="flex items-center gap-2.5 cursor-pointer mb-3 w-fit">
          <input
            type="checkbox"
            checked={isFree}
            onChange={e => {
              setIsFree(e.target.checked);
              if (e.target.checked) setPrice('');
            }}
            className="w-4 h-4 rounded accent-[#1A1A2E] cursor-pointer"
          />
          <span className="text-[13px] text-[#1A1A2E]">This service is free</span>
        </label>

        {!isFree && (
          <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:border-[#1A1A2E] transition-colors">
            <span className="px-3 py-3 text-[14px] text-gray-400 bg-gray-50 border-r border-gray-200 select-none">
              R
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="0"
              className="flex-1 px-3 py-3 text-[14px] text-[#1A1A2E] focus:outline-none bg-white"
            />
          </div>
        )}
      </div>

      {error && <p className="text-[12px] text-[#FF0064]">{error}</p>}

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl border border-gray-200 text-[13px] font-medium text-gray-500 hover:border-gray-400 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl bg-[#1A1A2E] text-white text-[13px] font-medium hover:bg-[#2a2a3e] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving…
            </>
          ) : initial ? (
            'Save changes'
          ) : (
            'Add service'
          )}
        </button>
      </div>
    </div>
  );
}
