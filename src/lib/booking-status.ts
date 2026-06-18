import type { Booking, BookingStatus } from '@/types/booking.types';

export type DisplayStatus = BookingStatus | 'completed';

function getEndDateTime(booking: Booking): Date {
  const [year, month, day] = booking.date.split('-').map(Number);
  const [hour, minute] = booking.endTime.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

// A confirmed booking becomes "completed" once its end time has passed.
// This is derived at render time rather than written to Firestore —
// whether a meeting has happened is purely a function of the clock, so
// computing it here avoids needing a scheduled job to flip statuses.
export function getDisplayStatus(booking: Booking): DisplayStatus {
  if (booking.status === 'confirmed' && getEndDateTime(booking).getTime() < Date.now()) {
    return 'completed';
  }
  return booking.status;
}
