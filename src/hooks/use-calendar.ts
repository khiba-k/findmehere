'use client';

import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { getAvailabilityByUid } from '@/lib/firebase/availability.services';
import { getBookingsByOwner } from '@/lib/firebase/bookings.services';
import { getServicesByOwner } from '@/lib/firebase/services.services';
import type { User } from '@/types/user.types';
import type { DaysConfig, WeekDay } from '@/types/availability.types';
import type { Booking } from '@/types/booking.types';
import type { CalendarEvent, CalendarViewEvent, CalendarBusinessHour } from '@/types/calendar.types';

const DAY_NUMBER: Record<WeekDay, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function buildBusinessHours(days: DaysConfig): CalendarBusinessHour[] {
  return Object.entries(days)
    .filter(([, cfg]) => cfg?.enabled && cfg.start && cfg.end)
    .map(([day, cfg]) => ({
      daysOfWeek: [DAY_NUMBER[day as WeekDay]],
      startTime: cfg!.start!,
      endTime: cfg!.end!,
    }));
}

function buildBreakEvents(days: DaysConfig): CalendarViewEvent[] {
  const events: CalendarViewEvent[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 60; i++) {
    const date = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
    const jsDay = date.getDay();
    const dateStr = date.toISOString().split('T')[0];

    for (const [day, cfg] of Object.entries(days)) {
      if (!cfg?.enabled || !cfg.breaks?.length) continue;
      if (DAY_NUMBER[day as WeekDay] !== jsDay) continue;

      for (const brk of cfg.breaks) {
        events.push({
          id: `break-${dateStr}-${brk.start}`,
          title: '',
          start: `${dateStr}T${brk.start}`,
          end: `${dateStr}T${brk.end}`,
          backgroundColor: 'rgba(26,26,46,0.06)',
          borderColor: 'transparent',
          display: 'background',
          extendedProps: { type: 'break' },
        });
      }
    }
  }

  return events;
}

function bookingToEvent(booking: Booking, serviceName: string): CalendarViewEvent {
  return {
    id: booking.bookingId,
    title: `${serviceName} · ${booking.bookerName}`,
    start: `${booking.date}T${booking.startTime}`,
    end: `${booking.date}T${booking.endTime}`,
    backgroundColor: '#FF0064',
    borderColor: '#FF0064',
    textColor: '#FFFFFF',
    display: 'auto',
    extendedProps: { type: 'booking', booking, serviceName },
  };
}

function externalToEvent(ev: CalendarEvent): CalendarViewEvent {
  return {
    id: `ext-${ev.id}`,
    title: ev.title,
    start: ev.start,
    end: ev.end,
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
    textColor: '#FFFFFF',
    display: 'auto',
    extendedProps: { type: 'external', provider: ev.provider },
  };
}

export interface UseCalendarReturn {
  events: CalendarViewEvent[];
  businessHours: CalendarBusinessHour[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCalendar(uid: string | null): UseCalendarReturn {
  const [events, setEvents] = useState<CalendarViewEvent[]>([]);
  const [businessHours, setBusinessHours] = useState<CalendarBusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refetch = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [userSnap, availability, bookings, serviceList] = await Promise.all([
          getDoc(doc(db, 'users', uid!)),
          getAvailabilityByUid(uid!),
          getBookingsByOwner(uid!),
          getServicesByOwner(uid!),
        ]);

        if (cancelled) return;

        const user = userSnap.exists() ? (userSnap.data() as User) : null;

        if (availability?.days) {
          setBusinessHours(buildBusinessHours(availability.days));
        }

        const serviceMap = new Map(serviceList.map(s => [s.serviceId, s.name]));

        const bookingEvents = bookings
          .filter(b => b.status === 'confirmed')
          .map(b => bookingToEvent(b, serviceMap.get(b.serviceId) ?? 'Appointment'));

        const breakEvents = availability?.days ? buildBreakEvents(availability.days) : [];

        let externalEvents: CalendarViewEvent[] = [];
        if (availability?.calendarSynced && user?.calendarProvider) {
          try {
            const res = await fetch(`/api/calendar/sync?uid=${uid}`);
            if (res.ok) {
              const data = (await res.json()) as { events: CalendarEvent[] };
              externalEvents = (data.events ?? []).map(externalToEvent);
            }
          } catch {
            // External sync failures are non-fatal
          }
        }

        if (!cancelled) {
          setEvents([...bookingEvents, ...externalEvents, ...breakEvents]);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Failed to load calendar data. Please try again.');
          console.error('[useCalendar]', err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [uid, tick]);

  return { events, businessHours, loading, error, refetch };
}
