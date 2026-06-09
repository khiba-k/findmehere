'use client';

import type { BreakSlot } from '@/types/availability.types';

interface BreakItemProps {
  breakSlot: BreakSlot;
  index: number;
  onChange: (b: BreakSlot) => void;
  onRemove: () => void;
}

export default function BreakItem({ breakSlot, index, onChange, onRemove }: BreakItemProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[12px] text-gray-400 w-5 shrink-0 text-right">{index + 1}.</span>
      <input
        type="time"
        value={breakSlot.start}
        onChange={e => onChange({ ...breakSlot, start: e.target.value })}
        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-[13px] text-[#1A1A2E] bg-white focus:outline-none focus:border-[#1A1A2E] transition-colors"
      />
      <span className="text-[12px] text-gray-400 shrink-0">to</span>
      <input
        type="time"
        value={breakSlot.end}
        onChange={e => onChange({ ...breakSlot, end: e.target.value })}
        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-[13px] text-[#1A1A2E] bg-white focus:outline-none focus:border-[#1A1A2E] transition-colors"
      />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove break"
        className="shrink-0 text-gray-300 hover:text-[#FF0064] transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
