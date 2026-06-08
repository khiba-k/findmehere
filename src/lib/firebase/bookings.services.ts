import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from './config';
import type { Booking } from '@/types/booking.types';

const COLLECTION = 'bookings';

export async function createBooking(booking: Booking): Promise<void> {
  await setDoc(doc(db, COLLECTION, booking.bookingId), booking);
}

export async function getBookingById(bookingId: string): Promise<Booking | null> {
  const snap = await getDoc(doc(db, COLLECTION, bookingId));
  return snap.exists() ? (snap.data() as Booking) : null;
}

export async function getBookingsByOwner(ownerUid: string): Promise<Booking[]> {
  const q = query(collection(db, COLLECTION), where('ownerUid', '==', ownerUid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Booking);
}

export async function getBookingsByBookerEmail(bookerEmail: string): Promise<Booking[]> {
  const q = query(collection(db, COLLECTION), where('bookerEmail', '==', bookerEmail));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Booking);
}

export async function updateBooking(bookingId: string, data: Partial<Booking>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, bookingId), data as Record<string, unknown>);
}

export async function deleteBooking(bookingId: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, bookingId));
}
