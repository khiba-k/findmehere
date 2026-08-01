'use client';

import { Clock } from 'lucide-react';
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

        <div className="flex flex-wrap justify-center gap-3">
          {services.map(service => {
            const price = formatPrice(service);
            return (
              <div
                key={service.serviceId}
                className="flex flex-col w-full max-w-[220px] sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)] bg-white rounded-[var(--t-radius,1rem)] p-3.5 shadow-sm border border-[var(--t-border,#e5e7eb)]"
              >
                <p className="text-[13px] font-semibold text-[var(--t-text,#1A1A2E)] mb-1 leading-snug">
                  {service.name}
                </p>

                <div className="flex items-center gap-2 text-[11px] text-[var(--t-text,#1A1A2E)]/45 mb-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    {formatDuration(service.duration)}
                  </span>
                  {price && <span>· {price}</span>}
                </div>

                {isPreview ? (
                  <span className="mt-auto w-full py-2 rounded-[var(--t-radius,1rem)] bg-[var(--t-accent,#1A1A2E)]/50 text-[var(--t-accent-text,#fff)] text-[12px] font-semibold text-center cursor-not-allowed">
                    Book Now
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="mt-auto w-full py-2 rounded-[var(--t-radius,1rem)] bg-[var(--t-accent,#1A1A2E)] text-[var(--t-accent-text,#fff)] text-[12px] font-semibold hover:opacity-90 transition-opacity"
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
