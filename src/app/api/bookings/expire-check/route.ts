import { collection, getDocs, query, where, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildAppointmentExpiredEmail } from '@/lib/microsoft/mail-templates/appointment-expired';
import type { Booking } from '@/types/booking.types';
import type { User } from '@/types/user.types';

const FROM = 'appointments@findmehere.co.za';

export async function GET() {
  try {
    const now = new Date();

    const snap = await getDocs(
      query(collection(db, 'bookings'), where('status', '==', 'pending'))
    );

    const expired: Booking[] = [];

    for (const docSnap of snap.docs) {
      const booking = docSnap.data() as Booking;
      const appointmentStart = new Date(`${booking.date}T${booking.startTime}`);
      if (appointmentStart < now) {
        expired.push(booking);
      }
    }

    let count = 0;

    await Promise.all(
      expired.map(async (booking) => {
        try {
          await updateDoc(doc(db, 'bookings', booking.bookingId), {
            status: 'expired',
            expiredAt: now,
          });

          const ownerSnap = await getDoc(doc(db, 'users', booking.ownerUid));
          if (!ownerSnap.exists()) return;

          const owner = ownerSnap.data() as User;
          const bookUrl = `https://${owner.subdomain}.findmehere.co.za/book`;

          const email = buildAppointmentExpiredEmail({
            bookerName: booking.bookerName,
            ownerName: owner.displayName,
            bookUrl,
          });

          await sendEmail({
            to: booking.bookerEmail,
            subject: email.subject,
            html: email.html,
            from: FROM,
          });

          count++;
        } catch (err) {
          console.error(`[expire-check] Failed for booking ${booking.bookingId}:`, err);
        }
      })
    );

    return Response.json({ expired: count });
  } catch (err) {
    console.error('[expire-check] Error:', err);
    return Response.json({ error: 'Expire check failed' }, { status: 500 });
  }
}
