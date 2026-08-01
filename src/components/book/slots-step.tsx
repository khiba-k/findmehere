'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Service } from '@/types/service.types';

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-ZA', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
}

function formatSlot(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h < 12 ? 'AM' : 'PM';
  const hour = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
}

interface Props {
  uid: string;
  date: string;
  service: Service;
  onSlotSelect: (slot: string) => void;
  onBack: () => void;
}

export default function SlotsStep({ uid, date, service, onSlotSelect, onBack }: Props) {
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(false);
    setReason(null);
    fetch(`/api/slots?uid=${uid}&date=${date}&serviceDuration=${service.duration}`)
      .then(r => r.json())
      .then(data => {
        setSlots(data.slots ?? []);
        if (data.unavailable) {
          setError(true);
          setReason(data.reason ?? null);
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [uid, date, service.duration]);

  const emptyMessage =
    reason === 'not_accepting'
      ? 'This person is not currently accepting bookings.'
      : reason === 'public_holiday'
        ? 'This day is a public holiday and unavailable for bookings.'
        : 'No available slots for this date.';

  return (
    <div>
      {/* Back + summary */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-[var(--t-text,#1A1A2E)]/40 text-[13px] mb-5 hover:text-[var(--t-text,#1A1A2E)]/70 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </button>

      <div className="mb-5">
        <p className="font-[family-name:var(--t-display-font,var(--font-clash))] font-bold text-[18px] text-[var(--t-text,#1A1A2E)] mb-0.5">{service.name}</p>
        <p className="text-[12px] text-[var(--t-text,#1A1A2E)]/40">{formatDate(date)}</p>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-14">
          <div className="w-6 h-6 border-2 border-[var(--t-text,#1A1A2E)]/15 border-t-[var(--t-accent,#FF0064)] rounded-full animate-spin" />
        </div>
      )}

      {!loading && (error || slots.length === 0) && (
        <div className="text-center py-10">
          <p className="text-[14px] font-semibold text-[var(--t-text,#1A1A2E)]/50 mb-1">{emptyMessage}</p>
          <p className="text-[12px] text-[var(--t-text,#1A1A2E)]/30 mb-5">Try selecting a different date above.</p>
          <button
            type="button"
            onClick={onBack}
            className="text-[13px] font-semibold text-[var(--t-accent,#FF0064)]"
          >
            ← Choose another service
          </button>
        </div>
      )}

      {!loading && slots.length > 0 && (
        <>
          <p className="text-[11px] font-semibold text-[var(--t-text,#1A1A2E)]/30 uppercase tracking-widest mb-3">
            Available times
          </p>
          <div className="grid grid-cols-3 gap-2">
            {slots.map(slot => (
              <button
                key={slot}
                type="button"
                onClick={() => onSlotSelect(slot)}
                className="py-3 rounded-[var(--t-radius,0.75rem)] border border-[var(--t-border,#e5e7eb)] text-[13px] font-semibold text-[var(--t-text,#1A1A2E)] hover:border-[var(--t-accent,#FF0064)] hover:bg-[var(--t-accent,#FF0064)]/5 hover:text-[var(--t-accent,#FF0064)] transition-all active:scale-[0.97]"
              >
                {formatSlot(slot)}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
