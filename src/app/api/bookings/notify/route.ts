import type { NextRequest } from 'next/server';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildAppointmentRequestEmail } from '@/lib/microsoft/mail-templates/appointment-request';
import { buildAppointmentReceivedEmail } from '@/lib/microsoft/mail-templates/appointment-received';
import type { Booking } from '@/types/booking.types';
import type { User } from '@/types/user.types';
import type { Service } from '@/types/service.types';

const FROM = 'appointments@findmehere.co.za';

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

export async function POST(request: NextRequest) {
  try {
    const { bookingId } = (await request.json()) as { bookingId: string };

    if (!bookingId) {
      return Response.json({ error: 'bookingId is required' }, { status: 400 });
    }

    const bookingSnap = await getDoc(doc(db, 'bookings', bookingId));
    if (!bookingSnap.exists()) {
      return Response.json({ error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookingSnap.data() as Booking;

    const [ownerSnap, serviceSnap] = await Promise.all([
      getDoc(doc(db, 'users', booking.ownerUid)),
      getDoc(doc(db, 'services', booking.serviceId)),
    ]);

    const owner = ownerSnap.exists() ? (ownerSnap.data() as User) : null;
    const service = serviceSnap.exists() ? (serviceSnap.data() as Service) : null;

    if (!owner) {
      return Response.json({ error: 'Owner not found' }, { status: 404 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://findmehere.co.za';
    const confirmUrl = `${baseUrl}/api/bookings/confirm?bookingId=${bookingId}&ownerUid=${booking.ownerUid}`;
    const declineUrl = `${baseUrl}/api/bookings/decline?bookingId=${bookingId}`;

    const requestEmail = buildAppointmentRequestEmail({
      ownerName: owner.displayName,
      bookerName: booking.bookerName,
      bookerEmail: booking.bookerEmail,
      bookerPhone: booking.bookerPhone || undefined,
      serviceName: service?.name ?? 'Appointment',
      date: formatDate(booking.date),
      time: `${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}`,
      confirmUrl,
      declineUrl,
    });

    const receivedEmail = buildAppointmentReceivedEmail({
      bookerName: booking.bookerName,
      ownerName: owner.displayName,
    });

    await Promise.allSettled([
      sendEmail({ to: owner.email, subject: requestEmail.subject, html: requestEmail.html, from: FROM })
        .catch(err => console.error('[notify] failed to send request email to owner:', err)),
      sendEmail({ to: booking.bookerEmail, subject: receivedEmail.subject, html: receivedEmail.html, from: FROM })
        .catch(err => console.error('[notify] failed to send received email to booker:', err)),
    ]);

    return Response.json({ success: true });
  } catch (err) {
    console.error('[bookings/notify] Error:', err);
    return Response.json({ error: 'Failed to send notifications' }, { status: 500 });
  }
}
