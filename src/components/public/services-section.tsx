'use client';

import { Clock, MapPin, Video, Users } from 'lucide-react';
import type { Service } from '@/types/service.types';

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
  if (type === 'virtual') return <Video className="w-4 h-4" />;
  if (type === 'inperson') return <MapPin className="w-4 h-4" />;
  return <Users className="w-4 h-4" />;
}

interface Props {
  services: Service[];
  isPreview?: boolean;
  onSelectService: (service: Service) => void;
}

export default function ServicesSection({ services, isPreview = false, onSelectService }: Props) {
  if (services.length === 0) return null;

  return (
    <section id="services" className="bg-[var(--t-section-bg,#E0F2FE)] px-6 sm:px-10 py-16 sm:py-20 scroll-mt-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-[11px] font-semibold text-[var(--t-accent,#FF0064)] uppercase tracking-widest mb-2">
            Services
          </p>
          <h2 className="font-[family-name:var(--t-display-font,var(--font-clash))] font-bold text-[26px] sm:text-[30px] text-[var(--t-text,#1A1A2E)]">
            What I offer
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(service => {
            const price = formatPrice(service);
            return (
              <div
                key={service.serviceId}
                className="flex flex-col bg-white rounded-[var(--t-radius,1rem)] p-5 shadow-sm border border-[var(--t-border,#e5e7eb)]"
              >
                <div className="w-10 h-10 rounded-[var(--t-radius,1rem)] bg-[var(--t-section-bg,#E0F2FE)] flex items-center justify-center text-[var(--t-text,#1A1A2E)]/50 mb-4">
                  <MeetingIcon type={service.meetingType} />
                </div>

                <p className="text-[15px] font-semibold text-[var(--t-text,#1A1A2E)] mb-1 leading-snug">
                  {service.name}
                </p>

                <div className="flex items-center gap-2 text-[12px] text-[var(--t-text,#1A1A2E)]/45 mb-5">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDuration(service.duration)}
                  </span>
                  {price && <span>· {price}</span>}
                </div>

                {isPreview ? (
                  <span className="mt-auto w-full py-2.5 rounded-[var(--t-radius,1rem)] bg-[var(--t-accent,#1A1A2E)]/50 text-[var(--t-accent-text,#fff)] text-[13px] font-semibold text-center cursor-not-allowed">
                    Book Now
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="mt-auto w-full py-2.5 rounded-[var(--t-radius,1rem)] bg-[var(--t-accent,#1A1A2E)] text-[var(--t-accent-text,#fff)] text-[13px] font-semibold hover:opacity-90 transition-opacity"
                  >
                    Book Now
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
