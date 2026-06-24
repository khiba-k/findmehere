import type { NextRequest } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase/admin';
import type { Booking } from '@/types/booking.types';
import type { User } from '@/types/user.types';
import type { Service } from '@/types/service.types';
import { refreshGoogleToken } from '@/lib/google/calendar.services';
import { refreshMicrosoftToken } from '@/lib/microsoft/calendar.services';
import { createGoogleCalendarEvent } from '@/lib/google/calendar-write.services';
import { createMicrosoftCalendarEvent } from '@/lib/microsoft/calendar-write.services';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildAppointmentConfirmedEmail } from '@/lib/microsoft/mail-templates/appointment-confirmed';

const FROM = 'appointments@findmehere.co.za';
const TOKEN_BUFFER_MS = 5 * 60 * 1000;

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-ZA', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h < 12 ? 'AM' : 'PM';
  const hour = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
}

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

  await adminDb.collection('users').doc(ownerUid).update({
    calendarAccessToken: result.accessToken,
    calendarTokenExpiresAt: result.expiresAt,
  });

  return result.accessToken;
}

async function confirmBooking(bookingId: string, ownerUid: string): Promise<{
  ok: boolean;
  alreadyProcessed?: boolean;
  meetLink: string | null;
  booking?: Booking;
  user?: User;
  serviceName?: string;
  error?: string;
}> {
  const [bookingSnap, userSnap] = await Promise.all([
    adminDb.collection('bookings').doc(bookingId).get(),
    adminDb.collection('users').doc(ownerUid).get(),
  ]);

  if (!bookingSnap.exists) return { ok: false, error: 'Booking not found', meetLink: null };
  if (!userSnap.exists) return { ok: false, error: 'User not found', meetLink: null };

  const booking = bookingSnap.data() as Booking;
  const user = userSnap.data() as User;

  if (booking.status !== 'pending') {
    return { ok: true, alreadyProcessed: true, meetLink: booking.meetLink ?? null, booking, user };
  }

  let meetLink: string | null = null;
  let serviceName = 'Appointment';

  if (user.calendarProvider && user.calendarAccessToken && user.calendarRefreshToken) {
    try {
      const accessToken = await getValidAccessToken(user, ownerUid);
      if (accessToken) {
        const serviceSnap = await adminDb.collection('services').doc(booking.serviceId).get();
        if (serviceSnap.exists) serviceName = (serviceSnap.data() as Service).name;

        meetLink = user.calendarProvider === 'google'
          ? await createGoogleCalendarEvent(accessToken, booking, serviceName)
          : await createMicrosoftCalendarEvent(accessToken, booking, serviceName);
      }
    } catch (err) {
      console.error('[bookings/confirm] Calendar event creation failed:', err);
    }
  }

  if (!serviceName || serviceName === 'Appointment') {
    try {
      const serviceSnap = await adminDb.collection('services').doc(booking.serviceId).get();
      if (serviceSnap.exists) serviceName = (serviceSnap.data() as Service).name;
    } catch { /* non-fatal */ }
  }

  await adminDb.collection('bookings').doc(bookingId).update({
    status: 'confirmed',
    confirmedAt: new Date(),
    meetLink: meetLink ?? null,
  });

  return { ok: true, meetLink, booking, user, serviceName };
}

async function upsertClient(booking: Booking, ownerUid: string) {
  const snap = await adminDb.collection('clients')
    .where('ownerUid', '==', ownerUid)
    .where('email', '==', booking.bookerEmail)
    .get();

  const today = new Date();

  if (!snap.empty) {
    await adminDb.collection('clients').doc(snap.docs[0].id).update({
      lastBookingDate: today,
      totalBookings: FieldValue.increment(1),
    });
  } else {
    await adminDb.collection('clients').add({
      ownerUid,
      name: booking.bookerName,
      email: booking.bookerEmail,
      phone: booking.bookerPhone ?? null,
      firstBookingDate: today,
      lastBookingDate: today,
      totalBookings: 1,
      createdAt: today,
    });
  }
}

async function sendConfirmedEmail(booking: Booking, user: User, serviceName: string, meetLink: string | null) {
  const email = buildAppointmentConfirmedEmail({
    bookerName: booking.bookerName,
    ownerName: user.displayName,
    serviceName,
    date: formatDate(booking.date),
    time: `${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}`,
    meetingType: booking.meetingType,
    location: user.address ?? undefined,
    meetLink: meetLink ?? undefined,
  });

  await sendEmail({ to: booking.bookerEmail, subject: email.subject, html: email.html, from: FROM });
}

export async function POST(request: NextRequest) {
  try {
    const { bookingId, ownerUid } = (await request.json()) as { bookingId: string; ownerUid: string };

    if (!bookingId || !ownerUid) {
      return Response.json({ error: 'bookingId and ownerUid are required' }, { status: 400 });
    }

    const result = await confirmBooking(bookingId, ownerUid);

    if (!result.ok) {
      return Response.json({ error: result.error }, { status: result.error === 'Booking not found' ? 404 : 404 });
    }

    if (!result.alreadyProcessed && result.booking && result.user) {
      try {
        console.log('[bookings/confirm POST] Sending confirmed email to:', result.booking.bookerEmail);
        await sendConfirmedEmail(result.booking, result.user, result.serviceName ?? 'Appointment', result.meetLink);
        console.log('[bookings/confirm POST] Confirmed email sent successfully to:', result.booking.bookerEmail);
      } catch (err) {
        console.error('[bookings/confirm POST] Failed to send confirmed email to:', result.booking.bookerEmail, '— error:', err);
      }
      try {
        await upsertClient(result.booking, ownerUid);
      } catch (err) {
        console.error('[bookings/confirm POST] Failed to upsert client:', err);
      }
    }

    return Response.json({ success: true, meetLink: result.meetLink });
  } catch (err) {
    console.error('[bookings/confirm] Error:', err);
    return Response.json({ error: 'Failed to confirm booking' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const bookingId = searchParams.get('bookingId');
  const ownerUid = searchParams.get('ownerUid');

  if (!bookingId || !ownerUid) {
    return new Response(htmlPage('Missing parameters', 'The confirmation link is invalid.'), {
      status: 400,
      headers: { 'Content-Type': 'text/html' },
    });
  }

  try {
    const result = await confirmBooking(bookingId, ownerUid);

    if (!result.ok) {
      return new Response(htmlPage('Not found', result.error ?? 'Booking could not be found.'), {
        status: 404,
        headers: { 'Content-Type': 'text/html' },
      });
    }

    if (!result.alreadyProcessed && result.booking && result.user) {
      try {
        console.log('[bookings/confirm GET] Sending confirmed email to:', result.booking.bookerEmail);
        await sendConfirmedEmail(result.booking, result.user, result.serviceName ?? 'Appointment', result.meetLink);
        console.log('[bookings/confirm GET] Confirmed email sent successfully to:', result.booking.bookerEmail);
      } catch (err) {
        console.error('[bookings/confirm GET] Failed to send confirmed email to:', result.booking.bookerEmail, '— error:', err);
      }
      try {
        await upsertClient(result.booking, ownerUid);
      } catch (err) {
        console.error('[bookings/confirm GET] Failed to upsert client:', err);
      }
    }

    return new Response(htmlPage('Appointment confirmed!', `You've confirmed the appointment. The client has been notified.`), {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });
  } catch (err) {
    console.error('[bookings/confirm GET] Error:', err);
    return new Response(htmlPage('Something went wrong', 'Please try again or log in to your dashboard.'), {
      status: 500,
      headers: { 'Content-Type': 'text/html' },
    });
  }
}

function htmlPage(heading: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${heading} · FindMeHere</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background: #f5f5f5; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { background: #fff; border-radius: 16px; padding: 40px 32px; max-width: 420px; width: 100%; text-align: center; box-shadow: 0 8px 40px rgba(26,26,46,0.10); }
    .brand { font-size: 18px; font-weight: 700; color: #1A1A2E; margin-bottom: 24px; }
    .brand span { color: #FF0064; }
    h1 { font-size: 22px; font-weight: 700; color: #1A1A2E; margin: 0 0 12px; }
    p { font-size: 15px; color: #6b7280; margin: 0; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">Find<span>Me</span>Here</div>
    <h1>${heading}</h1>
    <p>${body}</p>
  </div>
</body>
</html>`;
}
