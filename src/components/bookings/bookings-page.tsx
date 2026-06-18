'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Calendar } from 'lucide-react';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/hooks/use-auth';
import { getBookingsByOwner } from '@/lib/firebase/bookings.services';
import { getDisplayStatus, type DisplayStatus } from '@/lib/booking-status';
import type { Booking } from '@/types/booking.types';
import type { Service } from '@/types/service.types';
import PageHeader from '@/components/layout/page-header';
import BookingFilters, { type FilterOption } from './booking-filters';
import BookingCard from './booking-card';

const STATUS_ORDER: DisplayStatus[] = ['pending', 'confirmed', 'cancelled', 'declined', 'completed'];

const EMPTY_MESSAGES: Partial<Record<FilterOption, string>> & { all: string } = {
  all: 'No bookings yet',
  pending: 'No pending bookings',
  confirmed: 'No confirmed bookings',
  declined: 'No declined bookings',
  cancelled: 'No cancelled bookings',
  completed: 'No completed bookings',
};

export default function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [serviceNames, setServiceNames] = useState<Map<string, string>>(new Map());
  const [filter, setFilter] = useState<FilterOption>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    getBookingsByOwner(user.uid)
      .then(async results => {
        setBookings(results);

        // Batch-fetch unique service names
        const uniqueIds = [...new Set(results.map(b => b.serviceId))];
        const entries = await Promise.all(
          uniqueIds.map(async id => {
            const snap = await getDoc(doc(db, 'services', id));
            const name = snap.exists() ? (snap.data() as Service).name : 'Service';
            return [id, name] as [string, string];
          })
        );
        setServiceNames(new Map(entries));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user?.uid]);

  function handleStatusChange(
    bookingId: string,
    status: 'confirmed' | 'declined' | 'cancelled',
    meetLink?: string | null,
  ) {
    setBookings(prev =>
      prev.map(b => {
        if (b.bookingId !== bookingId) return b;
        const updated: Booking = { ...b, status };
        if (status === 'confirmed') {
          updated.confirmedAt = new Date();
          if (meetLink !== undefined) updated.meetLink = meetLink ?? undefined;
        }
        if (status === 'declined') updated.declinedAt = new Date();
        if (status === 'cancelled') updated.cancelledAt = new Date();
        return updated;
      })
    );
  }

  const filtered = bookings.filter(b => {
    const displayStatus = getDisplayStatus(b);
    return filter === 'all' ? displayStatus !== 'expired' : displayStatus === filter;
  });

  const sorted = [...filtered].sort((a, b) => {
    const ai = STATUS_ORDER.indexOf(getDisplayStatus(a));
    const bi = STATUS_ORDER.indexOf(getDisplayStatus(b));
    if (ai !== bi) return ai - bi;
    // Within same status — newest first
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const pendingCount = bookings.filter(b => b.status === 'pending').length;

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        title="Bookings"
        subtitle="Manage your appointment requests"
        badge={
          pendingCount > 0 && (
            <span className="px-2.5 py-1 bg-amber-50 text-amber-600 border border-amber-200 rounded-full text-[11px] font-bold">
              {pendingCount} pending
            </span>
          )
        }
      />

      <div className="px-5 py-8 lg:pl-28 max-w-2xl lg:max-w-3xl mx-auto">
        {/* Filters */}
        <div className="mb-6">
          <BookingFilters selected={filter} onChange={setFilter} />
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-[#1A1A2E]/15 border-t-[#FF0064] rounded-full animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!loading && sorted.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-[#FF0064]" strokeWidth={2.5} />
            </div>
            <p className="font-clash font-bold text-[17px] text-[#1A1A2E] mb-1">
              {EMPTY_MESSAGES[filter]}
            </p>
            <p className="text-[12px] text-[#1A1A2E]/35 max-w-[200px]">
              {filter === 'all'
                ? 'Bookings from your public page will appear here.'
                : 'Try switching to a different filter.'}
            </p>
          </div>
        )}

        {/* Booking cards */}
        {!loading && sorted.length > 0 && (
          <div className="space-y-3">
            {sorted.map(booking => (
              <BookingCard
                key={booking.bookingId}
                booking={booking}
                displayStatus={getDisplayStatus(booking)}
                serviceName={serviceNames.get(booking.serviceId) ?? 'Service'}
                ownerUid={user!.uid}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
