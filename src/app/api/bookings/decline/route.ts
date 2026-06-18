import type { NextRequest } from 'next/server';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export async function POST(request: NextRequest) {
  try {
    const { bookingId } = (await request.json()) as { bookingId: string };

    if (!bookingId) {
      return Response.json({ error: 'bookingId is required' }, { status: 400 });
    }

    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'declined',
      declinedAt: new Date(),
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error('[bookings/decline] Error:', err);
    return Response.json({ error: 'Failed to decline booking' }, { status: 500 });
  }
}
