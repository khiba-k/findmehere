import type { NextRequest } from 'next/server';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildAppointmentDeclinedEmail } from '@/lib/microsoft/mail-templates/appointment-declined';
import type { Booking } from '@/types/booking.types';
import type { User } from '@/types/user.types';

const FROM = 'appointments@findmehere.co.za';

async function declineBooking(bookingId: string): Promise<{
  ok: boolean;
  alreadyProcessed?: boolean;
  booking?: Booking;
  subdomain?: string;
  error?: string;
}> {
  const bookingSnap = await getDoc(doc(db, 'bookings', bookingId));

  if (!bookingSnap.exists()) return { ok: false, error: 'Booking not found' };

  const booking = bookingSnap.data() as Booking;

  if (booking.status !== 'pending') {
    const ownerSnap = await getDoc(doc(db, 'users', booking.ownerUid));
    const subdomain = ownerSnap.exists() ? (ownerSnap.data() as User).subdomain : '';
    return { ok: true, alreadyProcessed: true, booking, subdomain };
  }

  const ownerSnap = await getDoc(doc(db, 'users', booking.ownerUid));
  const subdomain = ownerSnap.exists() ? (ownerSnap.data() as User).subdomain : '';
  const ownerName = ownerSnap.exists() ? (ownerSnap.data() as User).displayName : '';

  await updateDoc(doc(db, 'bookings', bookingId), {
    status: 'declined',
    declinedAt: new Date(),
  });

  return { ok: true, booking: { ...booking, _ownerName: ownerName } as Booking & { _ownerName: string }, subdomain };
}

async function sendDeclinedEmail(booking: Booking & { _ownerName?: string }, subdomain: string) {
  const bookUrl = `https://${subdomain}.findmehere.co.za/book`;
  const email = buildAppointmentDeclinedEmail({
    bookerName: booking.bookerName,
    ownerName: booking._ownerName ?? '',
    bookUrl,
  });
  await sendEmail({ to: booking.bookerEmail, subject: email.subject, html: email.html, from: FROM });
}

export async function POST(request: NextRequest) {
  try {
    const { bookingId } = (await request.json()) as { bookingId: string };

    if (!bookingId) {
      return Response.json({ error: 'bookingId is required' }, { status: 400 });
    }

    const result = await declineBooking(bookingId);

    if (!result.ok) {
      return Response.json({ error: result.error }, { status: 404 });
    }

    if (!result.alreadyProcessed && result.booking && result.subdomain !== undefined) {
      try {
        await sendDeclinedEmail(result.booking as Booking & { _ownerName?: string }, result.subdomain);
      } catch (err) {
        console.error('[bookings/decline] Failed to send declined email:', err);
      }
    }

    return Response.json({ success: true });
  } catch (err) {
    console.error('[bookings/decline] Error:', err);
    return Response.json({ error: 'Failed to decline booking' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const bookingId = searchParams.get('bookingId');

  if (!bookingId) {
    return new Response(htmlPage('Missing parameters', 'The decline link is invalid.'), {
      status: 400,
      headers: { 'Content-Type': 'text/html' },
    });
  }

  try {
    const result = await declineBooking(bookingId);

    if (!result.ok) {
      return new Response(htmlPage('Not found', result.error ?? 'Booking could not be found.'), {
        status: 404,
        headers: { 'Content-Type': 'text/html' },
      });
    }

    if (!result.alreadyProcessed && result.booking && result.subdomain !== undefined) {
      try {
        await sendDeclinedEmail(result.booking as Booking & { _ownerName?: string }, result.subdomain);
      } catch (err) {
        console.error('[bookings/decline GET] Failed to send declined email:', err);
      }
    }

    return new Response(htmlPage('Appointment declined.', 'You have declined the appointment. The client has been notified.'), {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });
  } catch (err) {
    console.error('[bookings/decline GET] Error:', err);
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
