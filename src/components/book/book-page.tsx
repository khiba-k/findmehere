'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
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
}

export default function BookPage({ user, availability, services }: Props) {
  const today = localToday();
  const maxDate = addDays(today, 60);

  const [step, setStep] = useState<Step>(1);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookerEmail, setBookerEmail] = useState('');

  const handleDateChange = useCallback((date: string) => {
    setSelectedDate(date);
    setStep(1);
    setSelectedService(null);
    setSelectedSlot(null);
  }, []);

  const ownerName = user.isCompany && user.companyName ? user.companyName : user.displayName;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Sticky header — date picker always visible */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100 px-5 py-4">
        <div className="max-w-sm mx-auto">
          {step < 4 && (
            <Link
              href="/"
              className="flex items-center gap-1.5 text-[#1A1A2E]/35 text-[12px] mb-3 hover:text-[#1A1A2E]/60 transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to profile
            </Link>
          )}
          <p className="text-[11px] font-semibold text-[#1A1A2E]/30 uppercase tracking-widest mb-1.5">
            Book with {ownerName}
          </p>
          <input
            type="date"
            value={selectedDate}
            min={today}
            max={maxDate}
            onChange={e => handleDateChange(e.target.value)}
            disabled={step === 4}
            className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-[14px] text-[#1A1A2E] font-medium focus:outline-none focus:border-[#FF0064] focus:ring-1 focus:ring-[#FF0064] disabled:opacity-40"
          />
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 px-5 py-6 max-w-sm mx-auto w-full">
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
    </div>
  );
}
