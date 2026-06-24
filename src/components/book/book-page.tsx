'use client';

import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { User } from '@/types/user.types';
import type { Availability, WeekDay } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import DateServiceStep from './date-service-step';
import SlotsStep from './slots-step';
import BookingFormStep from './booking-form-step';
import ConfirmationStep from './confirmation-step';
import DatePicker from '@/components/ui/date-picker';

const JS_TO_WEEK_DAY: Record<number, WeekDay> = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday',
};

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

function toLocalDate(str: string): Date {
  return new Date(str + 'T00:00:00');
}

function fromDate(d: Date): string {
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

  // Disabled matcher: days of the week not enabled in the owner's availability
  const disabledDays = useMemo(() => {
    if (!availability) return undefined;
    return (date: Date): boolean => {
      const weekDay = JS_TO_WEEK_DAY[date.getDay()];
      return !(availability.days[weekDay]?.enabled);
    };
  }, [availability]);

  const ownerName = user.isCompany && user.companyName ? user.companyName : user.displayName;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Compact sticky bar — back link + name */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100 px-5 py-3">
        <div className="max-w-sm mx-auto flex items-center justify-between gap-3">
          {step < 4 ? (
            <Link
              href="/"
              className="flex items-center gap-1.5 text-[#1A1A2E]/35 text-[12px] hover:text-[#1A1A2E]/60 transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              Back
            </Link>
          ) : (
            <span />
          )}
          <p className="text-[11px] font-semibold text-[#1A1A2E]/30 uppercase tracking-widest">
            Book with {ownerName}
          </p>
        </div>
      </div>

      {/* Inline calendar — always visible while booking */}
      {step < 4 && (
        <div className="px-5 pt-5 pb-3 border-b border-gray-50 bg-white">
          <div className="max-w-sm mx-auto">
            <DatePicker
              inline
              value={toLocalDate(selectedDate)}
              onChange={d => d && handleDateChange(fromDate(d))}
              min={toLocalDate(today)}
              max={toLocalDate(maxDate)}
              disabled={disabledDays}
            />
          </div>
        </div>
      )}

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
