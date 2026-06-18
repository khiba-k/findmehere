import type { NextRequest } from 'next/server';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import Holidays from 'date-holidays';
import { db } from '@/lib/firebase/config';
import type { Availability, WeekDay } from '@/types/availability.types';
import type { Booking } from '@/types/booking.types';

const WEEK_DAY_MAP: WeekDay[] = [
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
];

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  return `${Math.floor(minutes / 60).toString().padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}`;
}

function overlaps(s1: number, e1: number, s2: number, e2: number): boolean {
  return s1 < e2 && e1 > s2;
}

function isoToLocalTime(iso: string): string {
  const d = new Date(iso);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

// FindMeHere is currently South Africa-focused — default holiday lookups to ZA.
// availability.timezone is reserved here for future multi-country support.
function countryFromTimezone(timezone?: string): string {
  if (timezone?.startsWith('Africa/')) return 'ZA';
  return 'ZA';
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const uid = searchParams.get('uid');
  const date = searchParams.get('date');
  const durationParam = searchParams.get('serviceDuration');

  if (!uid || !date || !durationParam) {
    return Response.json({ error: 'uid, date, and serviceDuration are required' }, { status: 400 });
  }

  const serviceDuration = parseInt(durationParam, 10);
  if (isNaN(serviceDuration) || serviceDuration <= 0) {
    return Response.json({ error: 'Invalid serviceDuration' }, { status: 400 });
  }

  // Parse date as UTC so the day-of-week is consistent with the stored date string
  const [year, month, day] = date.split('-').map(Number);
  const weekDay = WEEK_DAY_MAP[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];

  // Fetch availability document
  const availSnap = await getDoc(doc(db, 'availability', uid));
  if (!availSnap.exists()) {
    return Response.json({ slots: [], unavailable: true });
  }
  const availability = availSnap.data() as Availability;

  if (!availability.isActive) {
    return Response.json({ slots: [], unavailable: true, reason: 'not_accepting' });
  }

  if (availability.blockPublicHolidays) {
    try {
      const country = countryFromTimezone(availability.timezone);
      const hd = new Holidays(country);
      const checkDate = new Date(Date.UTC(year, month - 1, day));
      if (hd.isHoliday(checkDate)) {
        return Response.json({ slots: [], unavailable: true, reason: 'public_holiday' });
      }
    } catch {
      // Holiday lookup failure is non-fatal — fail open and continue
    }
  }

  const dayConfig = availability.days?.[weekDay];
  if (!dayConfig?.enabled || !dayConfig.start || !dayConfig.end) {
    return Response.json({ slots: [], unavailable: true });
  }

  const startMin = timeToMinutes(dayConfig.start);
  const endMin = timeToMinutes(dayConfig.end);
  const buffer = dayConfig.bufferTime ?? 0;
  const breakRanges = (dayConfig.breaks ?? []).map(b => ({
    start: timeToMinutes(b.start),
    end: timeToMinutes(b.end),
  }));

  // Generate candidate slots
  const candidates: string[] = [];
  let cursor = startMin;
  while (cursor + serviceDuration <= endMin) {
    const slotEnd = cursor + serviceDuration;
    const blockedByBreak = breakRanges.some(b => overlaps(cursor, slotEnd, b.start, b.end));
    if (!blockedByBreak) {
      candidates.push(minutesToTime(cursor));
    }
    cursor += serviceDuration + buffer;
  }

  // Remove slots overlapping with existing bookings for this owner + date
  const bookingsSnap = await getDocs(
    query(collection(db, 'bookings'), where('ownerUid', '==', uid), where('date', '==', date))
  );
  const bookedRanges = bookingsSnap.docs
    .map(d => d.data() as Booking)
    .filter(b => b.status === 'pending' || b.status === 'confirmed')
    .map(b => ({ start: timeToMinutes(b.startTime), end: timeToMinutes(b.endTime) }));

  let slots = candidates.filter(slot => {
    const s = timeToMinutes(slot);
    const e = s + serviceDuration;
    return !bookedRanges.some(r => overlaps(s, e, r.start, r.end));
  });

  // Remove slots overlapping with external calendar events (best-effort)
  if (availability.calendarSynced) {
    try {
      const syncUrl = new URL(`/api/calendar/sync?uid=${uid}`, request.nextUrl.origin);
      const syncRes = await fetch(syncUrl.toString(), { signal: AbortSignal.timeout(5000) });
      if (syncRes.ok) {
        const { events } = await syncRes.json() as { events?: Array<{ start: string; end: string }> };
        console.log('Fetched calendar events:', events);
        const dayEvents = (events ?? []).filter(e => {
          const localDate = new Date(e.start).toLocaleDateString('en-CA'); // YYYY-MM-DD
          return localDate === date;
        });
        const externalRanges = dayEvents.map(e => ({
          start: timeToMinutes(isoToLocalTime(e.start)),
          end: timeToMinutes(isoToLocalTime(e.end)),
        }));
        slots = slots.filter(slot => {
          const s = timeToMinutes(slot);
          const e = s + serviceDuration;
          return !externalRanges.some(r => overlaps(s, e, r.start, r.end));
        });
      }
    } catch {
      // Calendar sync failure is non-fatal — serve slots without external events
    }
  }

  return Response.json({ slots, unavailable: false });
}
