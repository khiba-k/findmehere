'use client';

import { useState, useRef, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import { CalendarDays } from 'lucide-react';

// Same structure as components/ui/date-picker.tsx, but every color/radius
// is a --t-* CSS var so it re-skins to match whichever template it's
// rendered inside (see templates/theme.ts).
const CAL_CLASSNAMES = {
  root: 'w-full',
  months: '',
  month: 'relative',
  month_caption: 'flex items-center justify-center h-9 mb-2',
  caption_label: 'text-[14px] font-semibold text-[var(--t-text,#1A1A2E)]',
  button_previous:
    'absolute left-0 top-0.5 flex items-center justify-center w-8 h-8 rounded-[var(--t-radius,0.75rem)] text-[var(--t-text,#1A1A2E)] hover:bg-[var(--t-section-bg,#E0F2FE)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed',
  button_next:
    'absolute right-0 top-0.5 flex items-center justify-center w-8 h-8 rounded-[var(--t-radius,0.75rem)] text-[var(--t-text,#1A1A2E)] hover:bg-[var(--t-section-bg,#E0F2FE)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed',
  chevron: 'fill-[var(--t-text,#1A1A2E)] w-4 h-4',
  month_grid: 'w-full border-collapse table-fixed',
  weekdays: '',
  weekday: 'text-center text-[11px] font-medium text-[var(--t-text,#1A1A2E)]/30 pb-2',
  weeks: '',
  week: '',
  day: 'h-10 text-center',
  day_button:
    'w-9 h-9 flex items-center justify-center text-[13px] text-[var(--t-text,#1A1A2E)] rounded-full mx-auto hover:bg-[var(--t-section-bg,#E0F2FE)] transition-colors',
  today: '[&>button]:bg-[var(--t-section-bg,#E0F2FE)]',
  selected: '[&>button]:!bg-[var(--t-accent,#FF0064)] [&>button]:!text-[var(--t-accent-text,#fff)]',
  outside: 'opacity-30',
  disabled: '[&>button]:pointer-events-none [&>button]:opacity-30',
  hidden: 'invisible',
  focused: '',
  range_start: '',
  range_middle: '',
  range_end: '',
};

// selectedDate etc. are plain 'YYYY-MM-DD' strings throughout the booking
// flow — parse/format in local time so this stays consistent with the
// localToday()/addDays() helpers in embedded-booking-section.tsx.
function parseLocalDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatLocalDate(d: Date): string {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Deterministic, locale-independent — toLocaleDateString formats
// differently between the Node server and the browser's Intl (e.g. comma
// placement), which causes a hydration mismatch.
function formatDisplay(s: string): string {
  const date = parseLocalDate(s);
  return `${WEEKDAYS[date.getDay()]}, ${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]}`;
}

interface Props {
  value: string;
  onChange: (date: string) => void;
  min: string;
  max: string;
  disabled?: boolean;
}

export default function ThemedDatePicker({ value, onChange, min, max, disabled = false }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        disabled={disabled}
        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 border border-[var(--t-border,#e5e7eb)] rounded-[var(--t-radius,0.75rem)] bg-white text-left text-[14px] font-medium text-[var(--t-text,#1A1A2E)] hover:border-[var(--t-accent,#FF0064)] focus:outline-none focus:border-[var(--t-accent,#FF0064)] focus:ring-1 focus:ring-[var(--t-accent,#FF0064)] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
      >
        <CalendarDays className="w-4 h-4 text-[var(--t-text,#1A1A2E)]/40 shrink-0" />
        {formatDisplay(value)}
      </button>

      {open && (
        <div className="absolute z-50 top-full mt-1.5 left-0 bg-white border border-[var(--t-border,#e5e7eb)] rounded-[var(--t-radius,1rem)] shadow-[0_8px_32px_rgba(26,26,46,0.12)] p-4 min-w-[280px]">
          <DayPicker
            mode="single"
            selected={parseLocalDate(value)}
            onSelect={date => {
              if (!date) return;
              onChange(formatLocalDate(date));
              setOpen(false);
            }}
            disabled={[{ before: parseLocalDate(min) }, { after: parseLocalDate(max) }]}
            navLayout="around"
            classNames={CAL_CLASSNAMES}
          />
        </div>
      )}
    </div>
  );
}
