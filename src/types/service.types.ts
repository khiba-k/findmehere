import type { Timestamp } from 'firebase/firestore';

export type MeetingType = 'inperson' | 'virtual' | 'both';

export interface Service {
  serviceId: string;
  uid: string;
  name: string;
  duration: number;
  price: number | null;
  isFree: boolean;
  meetingType: MeetingType;
  createdAt?: Timestamp;
}

export interface ServiceFormData {
  name: string;
  duration: number;
  price: number | null;
  isFree: boolean;
  meetingType: MeetingType;
}
