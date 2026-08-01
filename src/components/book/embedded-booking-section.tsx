'use client';

import { useState, useCallback, useEffect } from 'react';
import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import DateServiceStep from './date-service-step';
import SlotsStep from './slots-step';
import BookingFormStep from './booking-form-step';
import ConfirmationStep from './confirmation-step';

function localToday(): string {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

type Step = 1 | 2 | 3 | 4;

interface Props {
  user: User;
  availability: Availability | null;
  services: Service[];
  // Set when a service was picked from the Services section above — jumps
  // straight to slot selection instead of making them pick the service again.
  initialService?: Service | null;
  isPreview?: boolean;
}

// Same booking flow as /book, but embedded as a section on the public hero
// page instead of living on its own route — "Book Now" just scrolls here.
export default function EmbeddedBookingSection({ user, availability, services, initialService, isPreview = false }: Props) {
  const today = localToday();
  const maxDate = addDays(today, 60);

  const [step, setStep] = useState<Step>(1);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookerEmail, setBookerEmail] = useState('');

  useEffect(() => {
    if (initialService) {
      setSelectedService(initialService);
      setSelectedSlot(null);
      setStep(2);
    }
  }, [initialService]);

  const handleDateChange = useCallback((date: string) => {
    setSelectedDate(date);
    setStep(1);
    setSelectedService(null);
    setSelectedSlot(null);
  }, []);

  const ownerName = user.isCompany && user.companyName ? user.companyName : user.displayName;

  return (
    <section id="book" className="bg-white px-6 sm:px-10 py-16 sm:py-20 scroll-mt-6">
      <div className={`max-w-sm mx-auto ${isPreview ? 'pointer-events-none select-none opacity-70' : ''}`}>
        {/* Section heading */}
        {step < 4 && (
          <div className="text-center mb-8">
            <p className="text-[11px] font-semibold text-[var(--t-accent,#FF0064)] uppercase tracking-widest mb-2">
              Booking
            </p>
            <h2 className="font-[family-name:var(--t-display-font,var(--font-clash))] font-bold text-[26px] text-[var(--t-text,#1A1A2E)] mb-2">
              Book a time with {ownerName}
            </h2>
            <p className="text-[13px] text-[var(--t-text,#1A1A2E)]/45">Pick a date to see available services</p>
          </div>
        )}

        {/* Date picker */}
        {step < 4 && (
          <div className="bg-[var(--t-section-bg,#E0F2FE)]/40 border border-[var(--t-section-bg,#E0F2FE)] rounded-[var(--t-radius,1rem)] px-4 py-4 mb-6">
            <label className="block text-[11px] font-semibold text-[var(--t-text,#1A1A2E)]/40 uppercase tracking-widest mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              min={today}
              max={maxDate}
              onChange={e => handleDateChange(e.target.value)}
              disabled={isPreview}
              className="w-full border border-[var(--t-border,#e5e7eb)] rounded-[var(--t-radius,0.75rem)] px-3.5 py-2.5 text-[14px] text-[var(--t-text,#1A1A2E)] font-medium bg-white focus:outline-none focus:border-[var(--t-accent,#FF0064)] focus:ring-1 focus:ring-[var(--t-accent,#FF0064)] disabled:cursor-not-allowed"
            />
          </div>
        )}

        {/* Step content */}
        {step === 1 && (
          <DateServiceStep
            user={user}
            availability={availability}
            selectedDate={selectedDate}
            services={services}
            onServiceSelect={service => {
              setSelectedService(service);
              setStep(2);
            }}
          />
        )}

        {step === 2 && selectedService && (
          <SlotsStep
            uid={user.uid}
            date={selectedDate}
            service={selectedService}
            onSlotSelect={slot => {
              setSelectedSlot(slot);
              setStep(3);
            }}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && selectedService && selectedSlot && (
          <BookingFormStep
            user={user}
            service={selectedService}
            date={selectedDate}
            slot={selectedSlot}
            onConfirm={email => {
              setBookerEmail(email);
              setStep(4);
            }}
            onBack={() => setStep(2)}
          />
        )}

        {step === 4 && (
          <ConfirmationStep
            ownerName={ownerName ?? 'them'}
            bookerEmail={bookerEmail}
          />
        )}
      </div>
    </section>
  );
}
