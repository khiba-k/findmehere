'use client';

import { DayPicker, type DateRange, type Matcher } from 'react-day-picker';

const RANGE_CLASSNAMES = {
  root: 'w-full',
  months: '',
  month: 'relative',
  month_caption: 'flex items-center justify-center h-7 mb-1',
  caption_label: 'text-[12px] font-semibold text-[#1A1A2E]',
  button_previous:
    'absolute left-0 top-0.5 flex items-center justify-center w-6 h-6 rounded-lg text-[#1A1A2E] hover:bg-[#E0F2FE] transition-colors disabled:opacity-30 disabled:cursor-not-allowed',
  button_next:
    'absolute right-0 top-0.5 flex items-center justify-center w-6 h-6 rounded-lg text-[#1A1A2E] hover:bg-[#E0F2FE] transition-colors disabled:opacity-30 disabled:cursor-not-allowed',
  chevron: 'fill-[#1A1A2E] w-3 h-3',
  month_grid: 'w-full border-collapse table-fixed',
  weekdays: '',
  weekday: 'text-center text-[10px] font-medium text-[#1A1A2E]/30 pb-1',
  weeks: '',
  week: '',
  day: 'h-8 text-center',
  day_button:
    'w-7 h-7 flex items-center justify-center text-[12px] text-[#1A1A2E] rounded-full mx-auto hover:bg-[#E0F2FE] transition-colors',
  today: '[&>button]:bg-[#E0F2FE]',
  selected: '',
  outside: 'opacity-30',
  disabled: '[&>button]:pointer-events-none [&>button]:opacity-30',
  hidden: 'invisible',
  focused: '',
  range_start: '[&>button]:!bg-[#FF0064] [&>button]:!text-white',
  range_middle: '[&>button]:!bg-[#E0F2FE] [&>button]:!text-[#1A1A2E] [&>button]:!rounded-none',
  range_end: '[&>button]:!bg-[#FF0064] [&>button]:!text-white',
};

function fmt(date: Date | undefined): string {
  if (!date) return '–';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

interface Props {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
  min?: Date;
  max?: Date;
}

export default function DateRangePicker({ value, onChange, min, max }: Props) {
  const disabledMatchers: Matcher[] = [
    ...(min ? [{ before: min } as Matcher] : []),
    ...(max ? [{ after: max } as Matcher] : []),
  ];

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-[0_8px_32px_rgba(26,26,46,0.12)] p-3 w-[252px]">
      <div className="flex items-center gap-1.5 mb-2 px-0.5 text-[11px]">
        <span className={value?.from ? 'text-[#1A1A2E] font-semibold' : 'text-[#1A1A2E]/30'}>
          {fmt(value?.from)}
        </span>
        <span className="text-[#1A1A2E]/20">→</span>
        <span className={value?.to ? 'text-[#1A1A2E] font-semibold' : 'text-[#1A1A2E]/30'}>
          {fmt(value?.to)}
        </span>
        {(value?.from || value?.to) && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="ml-auto text-[10px] text-[#1A1A2E]/40 hover:text-[#FF0064] transition-colors"
          >
            Clear
          </button>
        )}
      </div>
      <DayPicker
        mode="range"
        selected={value}
        onSelect={onChange}
        disabled={disabledMatchers.length ? disabledMatchers : undefined}
        navLayout="around"
        classNames={RANGE_CLASSNAMES}
      />
    </div>
  );
}
