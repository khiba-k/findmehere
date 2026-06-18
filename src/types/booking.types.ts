export type BookingMeetingType = 'inperson' | 'virtual';
export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled' | 'expired';

export interface Booking {
  bookingId: string;
  ownerUid: string;
  serviceId: string;
  bookerName: string;
  bookerEmail: string;
  bookerPhone: string;
  date: string;
  startTime: string;
  endTime: string;
  meetingType: BookingMeetingType;
  meetLink?: string;
  status: BookingStatus;
  expiresAt: Date;
  createdAt: Date;
  confirmedAt?: Date;
  declinedAt?: Date;
  cancelledAt?: Date;
}
