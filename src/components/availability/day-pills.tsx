'use client';

import type { WeekDay } from '@/types/availability.types';
import { WEEK_DAYS, DAY_LABELS } from '@/types/availability.types';

interface DayPillsProps {
  selectedDays: WeekDay[];
  configuredDays: WeekDay[];
  onToggle: (day: WeekDay) => void;
}

export default function DayPills({ selectedDays, configuredDays, onToggle }: DayPillsProps) {
  return (
    <div className="flex gap-2">
      {WEEK_DAYS.map(day => {
        const isSelected = selectedDays.includes(day);
        const isConfigured = configuredDays.includes(day);
        return (
          <button
            key={day}
            type="button"
            onClick={() => onToggle(day)}
            title={day.charAt(0).toUpperCase() + day.slice(1)}
            className={`relative w-10 h-10 rounded-full text-[13px] font-semibold transition-colors flex items-center justify-center ${
              isSelected
                ? 'bg-[#1A1A2E] text-white'
                : isConfigured
                ? 'bg-[#E0F2FE] text-[#1A1A2E] hover:bg-[#bde5f9]'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            }`}
          >
            {DAY_LABELS[day]}
            {isConfigured && (
              <span
                className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                  isSelected ? 'bg-white' : 'bg-[#1A1A2E]'
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
