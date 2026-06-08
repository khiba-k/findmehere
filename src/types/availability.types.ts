export type WeekDay =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface Availability {
  uid: string;
  workingDays: WeekDay[];
  startTime: string;
  endTime: string;
  bufferTime: number;
  timezone: string;
}
