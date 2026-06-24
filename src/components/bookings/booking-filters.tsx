'use client';

import type { BookingStatus } from '@/types/booking.types';

export type FilterOption = 'all' | BookingStatus | 'completed';

const FILTERS: { value: FilterOption; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'declined', label: 'Declined' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'completed', label: 'Completed' },
];

interface Props {
  selected: FilterOption;
  onChange: (filter: FilterOption) => void;
}

export default function BookingFilters({ selected, onChange }: Props) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-all ${
            selected === value
              ? 'bg-[#FF0064] text-white'
              : 'bg-[#FF0064]/10 text-[#FF0064]/70 hover:text-[#FF0064]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
