'use client';

import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import type { User } from '@/types/user.types';
import type { Service } from '@/types/service.types';
import type { BookingMeetingType } from '@/types/booking.types';

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  return `${Math.floor(minutes / 60).toString().padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}`;
}

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-ZA', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
}

function formatSlot(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h < 12 ? 'AM' : 'PM';
  const hour = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
}

interface Props {
  user: User;
  service: Service;
  date: string;
  slot: string;
  onConfirm: (bookerEmail: string) => void;
  onBack: () => void;
}

export default function BookingFormStep({ user, service, date, slot, onConfirm, onBack }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [meetingType, setMeetingType] = useState<BookingMeetingType>('inperson');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const endTime = minutesToTime(timeToMinutes(slot) + service.duration);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const bookingId = crypto.randomUUID();
      const resolvedMeetingType: BookingMeetingType =
        service.meetingType === 'both' ? meetingType : (service.meetingType as BookingMeetingType);

      const res = await fetch('/api/bookings/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          ownerUid: user.uid,
          serviceId: service.serviceId,
          bookerName: name.trim(),
          bookerEmail: email.trim(),
          bookerPhone: phone.trim(),
          date,
          startTime: slot,
          endTime,
          meetingType: resolvedMeetingType,
          status: 'pending',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? 'Failed to create booking');
      }

      onConfirm(email.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full border border-[var(--t-border,#e5e7eb)] rounded-[var(--t-radius,0.75rem)] px-3.5 py-3 text-[14px] text-[var(--t-text,#1A1A2E)] placeholder-[var(--t-text,#1A1A2E)]/25 focus:outline-none focus:border-[var(--t-accent,#FF0064)] focus:ring-1 focus:ring-[var(--t-accent,#FF0064)]';

  return (
    <div>
      {/* Back */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-[var(--t-text,#1A1A2E)]/40 text-[13px] mb-5 hover:text-[var(--t-text,#1A1A2E)]/70 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </button>

      {/* Booking summary */}
      <div className="bg-[var(--t-section-bg,#E0F2FE)]/50 rounded-[var(--t-radius,1rem)] px-4 py-3.5 mb-6">
        <p className="text-[13px] font-semibold text-[var(--t-text,#1A1A2E)] mb-0.5">{service.name}</p>
        <p className="text-[12px] text-[var(--t-text,#1A1A2E)]/50">
          {formatDate(date)} · {formatSlot(slot)} – {formatSlot(endTime)}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-[11px] font-semibold text-[var(--t-text,#1A1A2E)]/40 uppercase tracking-wide mb-1.5">
            Full name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Jane Smith"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[var(--t-text,#1A1A2E)]/40 uppercase tracking-wide mb-1.5">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="jane@example.com"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[var(--t-text,#1A1A2E)]/40 uppercase tracking-wide mb-1.5">
            Phone number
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
              border: '1px solid var(--t-border, #e5e7eb)',
              borderRadius: '0 var(--t-radius, 12px) var(--t-radius, 12px) 0',
              color: 'var(--t-text, #1A1A2E)',
            }}
            countrySelectorStyleProps={{
              buttonStyle: {
                height: '48px',
                border: '1px solid var(--t-border, #e5e7eb)',
                borderRight: 'none',
                borderRadius: 'var(--t-radius, 12px) 0 0 var(--t-radius, 12px)',
                backgroundColor: '#fff',
                paddingLeft: '10px',
                paddingRight: '8px',
              },
            }}
          />
        </div>

        {/* Meeting type selector — only shown when service supports both */}
        {service.meetingType === 'both' && (
          <div>
            <label className="block text-[11px] font-semibold text-[var(--t-text,#1A1A2E)]/40 uppercase tracking-wide mb-1.5">
              How would you like to meet?
            </label>
            <div className="flex rounded-[var(--t-radius,0.75rem)] border border-[var(--t-border,#e5e7eb)] overflow-hidden">
              {(['inperson', 'virtual'] as BookingMeetingType[]).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMeetingType(type)}
                  className={`flex-1 py-3 text-[13px] font-semibold transition-colors ${
                    meetingType === type
                      ? 'bg-[var(--t-text,#1A1A2E)] text-white'
                      : 'bg-white text-[var(--t-text,#1A1A2E)]/40 hover:bg-gray-50'
                  }`}
                >
                  {type === 'inperson' ? 'In-person' : 'Virtual'}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="text-[12px] text-red-500 text-center">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 bg-[var(--t-accent,#FF0064)] text-[var(--t-accent-text,#fff)] text-[15px] font-bold rounded-[var(--t-radius,1rem)] mt-2 disabled:opacity-50 transition-opacity active:scale-[0.99]"
        >
          {submitting ? 'Sending request…' : 'Request Booking'}
        </button>
      </form>
    </div>
  );
}
