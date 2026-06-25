import type { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildAppointmentRequestEmail } from '@/lib/microsoft/mail-templates/appointment-request';
import { buildAppointmentReceivedEmail } from '@/lib/microsoft/mail-templates/appointment-received';
import type { BookingMeetingType } from '@/types/booking.types';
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

interface BookingPayload {
  bookingId: string;
  ownerUid: string;
  serviceId: string;
  bookerName: string;
  bookerEmail: string;
  bookerPhone?: string;
  date: string;
  startTime: string;
  endTime: string;
  meetingType: BookingMeetingType;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as BookingPayload;

    const {
      bookingId, ownerUid, serviceId, bookerName, bookerEmail, bookerPhone,
      date, startTime, endTime, meetingType, status, expiresAt, createdAt,
    } = body;

    if (!bookingId || !ownerUid || !serviceId || !bookerName || !bookerEmail || !date) {
      return Response.json({ error: 'Missing required booking fields' }, { status: 400 });
    }

    await adminDb.collection('bookings').doc(bookingId).set({
      bookingId,
      ownerUid,
      serviceId,
      bookerName,
      bookerEmail,
      bookerPhone: bookerPhone ?? '',
      date,
      startTime,
      endTime,
      meetingType,
      status,
      expiresAt: new Date(expiresAt),
      createdAt: new Date(createdAt),
    });

    const [ownerSnap, serviceSnap] = await Promise.all([
      adminDb.collection('users').doc(ownerUid).get(),
      adminDb.collection('services').doc(serviceId).get(),
    ]);

    const owner = ownerSnap.exists ? (ownerSnap.data() as User) : null;
    const service = serviceSnap.exists ? (serviceSnap.data() as Service) : null;

    if (!owner) {
      return Response.json({ error: 'Owner not found' }, { status: 404 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://findmehere.co.za';
    const confirmUrl = `${baseUrl}/api/bookings/confirm?bookingId=${bookingId}&ownerUid=${ownerUid}`;
    const declineUrl = `${baseUrl}/api/bookings/decline?bookingId=${bookingId}`;

    const requestEmail = buildAppointmentRequestEmail({
      ownerName: owner.displayName,
      bookerName,
      bookerEmail,
      bookerPhone: bookerPhone || undefined,
      serviceName: service?.name ?? 'Appointment',
      date: formatDate(date),
      time: `${formatTime(startTime)} – ${formatTime(endTime)}`,
      confirmUrl,
      declineUrl,
    });

    const receivedEmail = buildAppointmentReceivedEmail({
      bookerName,
      ownerName: owner.displayName,
    });

    await Promise.allSettled([
      sendEmail({ to: owner.email, subject: requestEmail.subject, html: requestEmail.html, from: FROM })
        .catch(err => console.error('[notify] failed to send request email to owner:', err)),
      sendEmail({ to: bookerEmail, subject: receivedEmail.subject, html: receivedEmail.html, from: FROM })
        .catch(err => console.error('[notify] failed to send received email to booker:', err)),
    ]);

    return Response.json({ success: true });
  } catch (err) {
    console.error('[bookings/notify] Error:', err);
    return Response.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
