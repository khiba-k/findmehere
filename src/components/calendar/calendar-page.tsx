'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useCalendar } from '@/hooks/use-calendar';
import PageHeader from '@/components/layout/page-header';
import CalendarView from './calendar-view';
import BookingDetailModal from './booking-detail-modal';
import type { Booking } from '@/types/booking.types';

export default function CalendarPage() {
  const { user, loading: authLoading } = useAuth();
  const { events, businessHours, loading, error, refetch } = useCalendar(user?.uid ?? null);
  const [selected, setSelected] = useState<{ booking: Booking; serviceName: string } | null>(null);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 rounded-full border-2 border-[#FF0064] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        title="Calendar"
        subtitle="Your schedule and upcoming bookings"
      />
      <div className="max-w-6xl mx-auto px-6 py-8 lg:pl-28 lg:max-w-4xl">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF0064]" />
            <span className="text-xs text-[#1A1A2E]/60">FindMeHere bookings</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9]" />
            <span className="text-xs text-[#1A1A2E]/60">External calendar</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1A1A2E]/15" />
            <span className="text-xs text-[#1A1A2E]/60">Breaks / blocked</span>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl bg-red-50 border border-red-100 p-4 text-sm text-red-600">
            {error}
          </div>
        ) : (
          <CalendarView
            events={events}
            businessHours={businessHours}
            onBookingClick={(booking, serviceName) => setSelected({ booking, serviceName })}
          />
        )}
      </div>

      {selected && (
        <BookingDetailModal
          booking={selected.booking}
          serviceName={selected.serviceName}
          onClose={() => setSelected(null)}
          onCancelled={refetch}
        />
      )}
    </div>
  );
}
