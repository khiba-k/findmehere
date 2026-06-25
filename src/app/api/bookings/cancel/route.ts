import type { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildAppointmentCancelledEmail } from '@/lib/microsoft/mail-templates/appointment-cancelled';
import type { Booking } from '@/types/booking.types';
import type { User } from '@/types/user.types';

const FROM = 'appointments@findmehere.co.za';

export async function POST(request: NextRequest) {
  try {
    const { bookingId } = (await request.json()) as { bookingId: string };

    if (!bookingId) {
      return Response.json({ error: 'bookingId is required' }, { status: 400 });
    }

    const bookingSnap = await adminDb.collection('bookings').doc(bookingId).get();
    if (!bookingSnap.exists) {
      return Response.json({ error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookingSnap.data() as Booking;

    await adminDb.collection('bookings').doc(bookingId).update({
      status: 'cancelled',
      cancelledAt: new Date(),
    });

    const ownerSnap = await adminDb.collection('users').doc(booking.ownerUid).get();
    const owner = ownerSnap.exists ? (ownerSnap.data() as User) : null;

    if (owner) {
      const bookUrl = `https://${owner.subdomain}.findmehere.co.za/book`;
      const email = buildAppointmentCancelledEmail({
        bookerName: booking.bookerName,
        ownerName: owner.displayName,
        bookUrl,
      });

      await sendEmail({
        to: booking.bookerEmail,
        subject: email.subject,
        html: email.html,
        from: FROM,
      }).catch(err => console.error('[bookings/cancel] Failed to send cancellation email:', err));
    }

    return Response.json({ success: true });
  } catch (err) {
    console.error('[bookings/cancel] Error:', err);
    return Response.json({ error: 'Failed to cancel booking' }, { status: 500 });
  }
}
