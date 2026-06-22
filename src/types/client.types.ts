export interface Client {
  clientId: string;
  ownerUid: string;
  name: string;
  email: string;
  phone?: string;
  firstBookingDate: Date;
  lastBookingDate: Date;
  totalBookings: number;
  createdAt: Date;
}
