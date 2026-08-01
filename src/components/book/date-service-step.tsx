'use client';

import { Clock, MapPin, Video, Users } from 'lucide-react';
import type { User } from '@/types/user.types';
import type { Availability, WeekDay } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import { WEEK_DAYS, DAY_SHORT } from '@/types/availability.types';

const WEEK_DAY_MAP: WeekDay[] = [
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
];

function getWeekDay(dateStr: string): WeekDay {
  const [y, m, d] = dateStr.split('-').map(Number);
  return WEEK_DAY_MAP[new Date(y, m - 1, d).getDay()];
}

function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function formatPrice(s: Service): string | null {
  if (s.isFree) return 'Free';
  if (s.price == null) return null;
  return `R${s.price.toLocaleString('en-ZA')}`;
}

function MeetingIcon({ type }: { type: Service['meetingType'] }) {
  if (type === 'virtual') return <Video className="w-3.5 h-3.5" />;
  if (type === 'inperson') return <MapPin className="w-3.5 h-3.5" />;
  return <Users className="w-3.5 h-3.5" />;
}

interface Props {
  user: User;
  availability: Availability | null;
  selectedDate: string;
  services: Service[];
  onServiceSelect: (service: Service) => void;
}

export default function DateServiceStep({
  user,
  availability,
  selectedDate,
  services,
  onServiceSelect,
}: Props) {
  const days = availability?.days ?? {};
  const enabledDays = WEEK_DAYS.filter(d => days[d]?.enabled);

  const weekDay = selectedDate ? getWeekDay(selectedDate) : null;
  const isWorkingDay = weekDay ? (days[weekDay]?.enabled === true) : false;

  const name = user.isCompany && user.companyName ? user.companyName : user.displayName;

  return (
    <div>
      {/* Day availability pills */}
      <div className="flex items-center gap-1.5 mb-5">
        {WEEK_DAYS.map(day => {
          const active = days[day]?.enabled === true;
          return (
            <div
              key={day}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold select-none ${
                active
                  ? 'bg-[var(--t-text,#1A1A2E)] text-white'
                  : 'bg-gray-100 text-[var(--t-text,#1A1A2E)]/20'
              }`}
            >
              {DAY_SHORT[day].charAt(0)}
            </div>
          );
        })}
      </div>

      {/* Unavailability message */}
      {selectedDate && !isWorkingDay && (
        <div className="bg-[var(--t-section-bg,#E0F2FE)]/50 rounded-[var(--t-radius,1rem)] px-4 py-4 mb-6">
          <p className="text-[13px] text-[var(--t-text,#1A1A2E)]/60 font-medium mb-1">
            {name} is not available on this day.
          </p>
          <p className="text-[12px] text-[var(--t-text,#1A1A2E)]/40">
            Available:{' '}
            {enabledDays.map(d => DAY_SHORT[d]).join(' · ')}
          </p>
        </div>
      )}

      {/* Services */}
      {services.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <Clock className="w-8 h-8 text-[var(--t-text,#1A1A2E)]/15 mb-3" />
          <p className="text-[13px] text-[var(--t-text,#1A1A2E)]/40">No services available yet.</p>
        </div>
      ) : (
        <>
          <p className="text-[11px] font-semibold text-[var(--t-text,#1A1A2E)]/30 uppercase tracking-widest mb-3">
            Select a service
          </p>
          <div className="space-y-2.5">
            {services.map(service => {
              const price = formatPrice(service);
              const disabled = !isWorkingDay;
              return (
                <button
                  key={service.serviceId}
                  type="button"
                  disabled={disabled}
                  onClick={() => onServiceSelect(service)}
                  className={`w-full flex items-center gap-3.5 p-4 rounded-[var(--t-radius,1rem)] border text-left transition-all ${
                    disabled
                      ? 'border-gray-100 bg-gray-50/40 opacity-40 cursor-not-allowed'
                      : 'border-[var(--t-border,#f3f4f6)] bg-white hover:border-[var(--t-accent,#FF0064)]/30 hover:bg-[var(--t-accent,#FF0064)]/5 active:scale-[0.99]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-[var(--t-radius,0.75rem)] bg-[var(--t-section-bg,#E0F2FE)] flex items-center justify-center text-[var(--t-text,#1A1A2E)]/50 shrink-0">
                    <MeetingIcon type={service.meetingType} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-[var(--t-text,#1A1A2E)] truncate">{service.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1 text-[11px] text-[var(--t-text,#1A1A2E)]/40">
                        <Clock className="w-3 h-3" />
                        {formatDuration(service.duration)}
                      </span>
                      {price && <span className="text-[11px] text-[var(--t-text,#1A1A2E)]/30">·</span>}
                      {price && <span className="text-[11px] font-medium text-[var(--t-text,#1A1A2E)]/50">{price}</span>}
                    </div>
                  </div>
                  <div className="text-[var(--t-text,#1A1A2E)]/20 text-[11px] font-semibold shrink-0">›</div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
