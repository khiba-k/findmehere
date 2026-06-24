'use client';

import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Calendar, X, Filter, CalendarDays, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/hooks/use-auth';
import { getBookingsByOwner } from '@/lib/firebase/bookings.services';
import { getDisplayStatus, type DisplayStatus } from '@/lib/booking-status';
import type { Booking } from '@/types/booking.types';
import type { Service } from '@/types/service.types';
import PageHeader from '@/components/layout/page-header';
import BookingFilters, { type FilterOption } from './booking-filters';
import BookingCard from './booking-card';

type SortOption = 'nearest' | 'oldest' | 'newest' | 'farthest';
type DateFilter = 'all' | 'today' | 'week' | 'month';
type ActiveTab = 'status' | 'date' | 'sort';

const TABS: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
  { id: 'status', label: 'Status', icon: Filter },
  { id: 'date', label: 'Date', icon: CalendarDays },
  { id: 'sort', label: 'Sort', icon: ArrowUpDown },
];

const DATE_FILTER_OPTIONS: { value: DateFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
];

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'nearest', label: 'Nearest Date' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'newest', label: 'Newest' },
  { id: 'farthest', label: 'Farthest Date' },
];

function getActiveDateRange(filter: DateFilter): { from: Date; to: Date } | null {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (filter === 'today') return { from: d, to: d };
  if (filter === 'week') {
    const dow = d.getDay();
    const mon = new Date(d);
    mon.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return { from: mon, to: sun };
  }
  if (filter === 'month') {
    return {
      from: new Date(d.getFullYear(), d.getMonth(), 1),
      to: new Date(d.getFullYear(), d.getMonth() + 1, 0),
    };
  }
  return null;
}

const STATUS_ORDER: DisplayStatus[] = ['pending', 'confirmed', 'cancelled', 'declined', 'completed'];

const EMPTY_MESSAGES: Partial<Record<FilterOption, string>> & { all: string } = {
  all: 'No bookings yet',
  pending: 'No pending bookings',
  confirmed: 'No confirmed bookings',
  declined: 'No declined bookings',
  cancelled: 'No cancelled bookings',
  completed: 'No completed bookings',
};

const PILL = 'px-4 py-2 rounded-full text-[13px] font-semibold transition-all';

// Top tab row — teal tint / dark selected
const PILL_ACTIVE = 'bg-[#1A1A2E] text-white';
const PILL_INACTIVE = 'bg-[#E0F2FE] text-[#1A1A2E]/60 hover:text-[#1A1A2E]';

// Bottom sub-option rows — pink tint / pink selected
const SUB_ACTIVE = 'bg-[#FF0064] text-white';
const SUB_INACTIVE = 'bg-[#FF0064]/10 text-[#FF0064]/70 hover:text-[#FF0064]';

export default function BookingsPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const emailFilter = searchParams.get('email');
  const serviceFilter = searchParams.get('service');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [serviceNames, setServiceNames] = useState<Map<string, string>>(new Map());
  const [filter, setFilter] = useState<FilterOption>('all');
  const [search, setSearch] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('nearest');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [activeTab, setActiveTab] = useState<ActiveTab>('status');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    getBookingsByOwner(user.uid)
      .then(async results => {
        setBookings(results);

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

  const q = search.trim().toLowerCase();
  const activeDateRange = getActiveDateRange(dateFilter);

  const filtered = bookings.filter(b => {
    const displayStatus = getDisplayStatus(b);
    const statusMatch = filter === 'all' ? displayStatus !== 'expired' : displayStatus === filter;
    const emailMatch = emailFilter ? b.bookerEmail === emailFilter : true;
    const serviceMatch = serviceFilter ? b.serviceId === serviceFilter : true;
    const searchMatch = q
      ? b.bookerName.toLowerCase().includes(q) ||
        b.bookerEmail.toLowerCase().includes(q) ||
        (b.bookerPhone ?? '').includes(q)
      : true;
    const dateMatch = activeDateRange
      ? (() => {
          const d = new Date(b.date + 'T00:00:00');
          return d >= activeDateRange.from && d <= activeDateRange.to;
        })()
      : true;
    return statusMatch && emailMatch && serviceMatch && searchMatch && dateMatch;
  });

  const sorted = [...filtered].sort((a, b) => {
    const ai = STATUS_ORDER.indexOf(getDisplayStatus(a));
    const bi = STATUS_ORDER.indexOf(getDisplayStatus(b));
    if (ai !== bi) return ai - bi;
    if (sortOption === 'nearest') return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sortOption === 'farthest') return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortOption === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const activeUrlFilter = emailFilter ?? serviceFilter;
  const filterLabel = emailFilter
    ? emailFilter
    : serviceFilter
      ? (serviceNames.get(serviceFilter) ?? 'this service')
      : null;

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
        {/* URL filter banner */}
        {activeUrlFilter && filterLabel && (
          <div className="flex items-center justify-between gap-3 mb-5 px-4 py-2.5 bg-[#E0F2FE] rounded-2xl">
            <p className="text-[13px] text-[#1A1A2E]/70 truncate">
              Showing appointments for <span className="font-medium text-[#1A1A2E]">{filterLabel}</span>
            </p>
            <Link
              href="/bookings"
              className="shrink-0 flex items-center gap-1 text-[12px] font-medium text-[#1A1A2E]/50 hover:text-[#FF0064] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </Link>
          </div>
        )}

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email or number…"
            className="w-full px-4 py-2.5 text-[14px] bg-gray-50 border border-gray-100 rounded-2xl text-[#1A1A2E] placeholder:text-[#1A1A2E]/30 focus:outline-none focus:border-[#1A1A2E]/20"
          />
        </div>

        {/* Tabs */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {TABS.map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-label={id}
                className={`flex items-center justify-center w-9 h-9 rounded-full transition-all ${activeTab === id ? PILL_ACTIVE : PILL_INACTIVE}`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setDateFilter('all');
              setSortOption('nearest');
            }}
            className="flex items-center gap-1 text-[12px] font-medium text-[#1A1A2E]/40 hover:text-[#FF0064] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Clear all
          </button>
        </div>

        {/* Tab content */}
        <div className="mb-6">
          {activeTab === 'status' && (
            <BookingFilters selected={filter} onChange={setFilter} />
          )}

          {activeTab === 'date' && (
            <div className="flex items-center gap-2 flex-wrap">
              {DATE_FILTER_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDateFilter(value)}
                  className={`${PILL} ${dateFilter === value ? SUB_ACTIVE : SUB_INACTIVE}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'sort' && (
            <div className="flex items-center gap-2 flex-wrap">
              {SORT_OPTIONS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSortOption(id)}
                  className={`${PILL} ${sortOption === id ? SUB_ACTIVE : SUB_INACTIVE}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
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
