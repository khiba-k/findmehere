import type { NextRequest } from 'next/server';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Booking } from '@/types/booking.types';
import type { User } from '@/types/user.types';
import type { Service } from '@/types/service.types';
import { refreshGoogleToken } from '@/lib/google/calendar.services';
import { refreshMicrosoftToken } from '@/lib/microsoft/calendar.services';
import { createGoogleCalendarEvent } from '@/lib/google/calendar-write.services';
import { createMicrosoftCalendarEvent } from '@/lib/microsoft/calendar-write.services';

const TOKEN_BUFFER_MS = 5 * 60 * 1000;

async function getValidAccessToken(user: User, ownerUid: string): Promise<string | null> {
  if (!user.calendarAccessToken || !user.calendarRefreshToken || !user.calendarProvider) {
    return null;
  }

  const isStale = !user.calendarTokenExpiresAt ||
    Date.now() > user.calendarTokenExpiresAt - TOKEN_BUFFER_MS;

  if (!isStale) return user.calendarAccessToken;

  const result = user.calendarProvider === 'google'
    ? await refreshGoogleToken(user.calendarRefreshToken)
    : await refreshMicrosoftToken(user.calendarRefreshToken);

  await updateDoc(doc(db, 'users', ownerUid), {
    calendarAccessToken: result.accessToken,
    calendarTokenExpiresAt: result.expiresAt,
  });

  return result.accessToken;
}

export async function POST(request: NextRequest) {
  try {
    const { bookingId, ownerUid } = (await request.json()) as { bookingId: string; ownerUid: string };

    if (!bookingId || !ownerUid) {
      return Response.json({ error: 'bookingId and ownerUid are required' }, { status: 400 });
    }

    // Fetch booking and user in parallel
    const [bookingSnap, userSnap] = await Promise.all([
      getDoc(doc(db, 'bookings', bookingId)),
      getDoc(doc(db, 'users', ownerUid)),
    ]);

    if (!bookingSnap.exists()) {
      return Response.json({ error: 'Booking not found' }, { status: 404 });
    }
    if (!userSnap.exists()) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const booking = bookingSnap.data() as Booking;
    const user = userSnap.data() as User;

    let meetLink: string | null = null;

    // Create calendar event if the owner has a connected calendar
    if (user.calendarProvider && user.calendarAccessToken && user.calendarRefreshToken) {
      try {
        const accessToken = await getValidAccessToken(user, ownerUid);

        if (accessToken) {
          // Fetch service name
          const serviceSnap = await getDoc(doc(db, 'services', booking.serviceId));
          const serviceName = serviceSnap.exists()
            ? (serviceSnap.data() as Service).name
            : 'Appointment';

          meetLink = user.calendarProvider === 'google'
            ? await createGoogleCalendarEvent(accessToken, booking, serviceName)
            : await createMicrosoftCalendarEvent(accessToken, booking, serviceName);
        }
      } catch (err) {
        // Calendar event creation is non-fatal — confirm the booking regardless
        console.error('[bookings/confirm] Calendar event creation failed:', err);
      }
    }

    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'confirmed',
      confirmedAt: new Date(),
      meetLink: meetLink ?? null,
    });

    return Response.json({ success: true, meetLink });
  } catch (err) {
    console.error('[bookings/confirm] Error:', err);
    return Response.json({ error: 'Failed to confirm booking' }, { status: 500 });
  }
}
