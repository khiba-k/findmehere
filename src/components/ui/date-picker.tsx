'use client';

import { useState, useRef, useEffect } from 'react';
import { DayPicker, type Matcher } from 'react-day-picker';
import { CalendarDays } from 'lucide-react';

// No base CSS import — all styling handled via Tailwind classNames below.

const CAL_CLASSNAMES = {
  root: 'w-full',
  months: '',
  // Relative here so the absolutely-positioned prev/next siblings anchor correctly
  month: 'relative',
  month_caption: 'flex items-center justify-center h-9 mb-2',
  caption_label: 'text-[14px] font-semibold text-[#1A1A2E]',
  button_previous:
    'absolute left-0 top-0.5 flex items-center justify-center w-8 h-8 rounded-lg text-[#1A1A2E] hover:bg-[#E0F2FE] transition-colors disabled:opacity-30 disabled:cursor-not-allowed',
  button_next:
    'absolute right-0 top-0.5 flex items-center justify-center w-8 h-8 rounded-lg text-[#1A1A2E] hover:bg-[#E0F2FE] transition-colors disabled:opacity-30 disabled:cursor-not-allowed',
  chevron: 'fill-[#1A1A2E] w-4 h-4',
  month_grid: 'w-full border-collapse table-fixed',
  weekdays: '',
  weekday: 'text-center text-[11px] font-medium text-[#1A1A2E]/30 pb-2',
  weeks: '',
  week: '',
  day: 'h-10 text-center',
  day_button:
    'w-9 h-9 flex items-center justify-center text-[13px] text-[#1A1A2E] rounded-full mx-auto hover:bg-[#E0F2FE] transition-colors',
  // Modifier classes apply to the <td> and target the inner <button> via [&>button]:
  today: '[&>button]:bg-[#E0F2FE]',
  selected: '[&>button]:!bg-[#FF0064] [&>button]:!text-white',
  outside: 'opacity-30',
  disabled: '[&>button]:pointer-events-none [&>button]:opacity-30',
  hidden: 'invisible',
  focused: '',
  range_start: '',
  range_middle: '',
  range_end: '',
};

function formatDisplay(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

interface Props {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  min?: Date;
  max?: Date;
  disabled?: Matcher | Matcher[];
  placeholder?: string;
  className?: string;
  inline?: boolean;
}

export default function DatePicker({
  value,
  onChange,
  min,
  max,
  disabled,
  placeholder = 'Select a date',
  className = '',
  inline = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inline) return;
    function onMouseDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [inline]);

  const disabledMatchers: Matcher[] = [
    ...(min ? [{ before: min } as Matcher] : []),
    ...(max ? [{ after: max } as Matcher] : []),
    ...(disabled ? (Array.isArray(disabled) ? disabled : [disabled]) : []),
  ];

  const picker = (
    <DayPicker
      mode="single"
      selected={value}
      onSelect={date => {
        onChange(date);
        if (!inline) setOpen(false);
      }}
      disabled={disabledMatchers.length ? disabledMatchers : undefined}
      navLayout="around"
      classNames={CAL_CLASSNAMES}
    />
  );

  if (inline) {
    return <div className={className}>{picker}</div>;
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-3.5 py-2.5 border border-gray-200 rounded-xl text-left text-[14px] hover:border-gray-300 focus:outline-none focus:border-[#FF0064] focus:ring-1 focus:ring-[#FF0064] transition-colors"
      >
        <CalendarDays className="w-4 h-4 text-[#1A1A2E]/30 shrink-0" />
        <span className={value ? 'text-[#1A1A2E] font-medium flex-1' : 'text-[#1A1A2E]/30 flex-1'}>
          {value ? formatDisplay(value) : placeholder}
        </span>
      </button>

      {open && (
        <div className="absolute z-50 top-full mt-1.5 left-0 bg-white border border-gray-100 rounded-2xl shadow-[0_8px_32px_rgba(26,26,46,0.12)] p-4 min-w-[280px]">
          {picker}
        </div>
      )}
    </div>
  );
}
