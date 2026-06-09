export type WeekDay =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const WEEK_DAYS: WeekDay[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const DAY_LABELS: Record<WeekDay, string> = {
  monday: 'M',
  tuesday: 'T',
  wednesday: 'W',
  thursday: 'T',
  friday: 'F',
  saturday: 'S',
  sunday: 'S',
};

export const DAY_SHORT: Record<WeekDay, string> = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
};

export interface BreakSlot {
  start: string;
  end: string;
}

export interface DayConfig {
  enabled: boolean;
  start?: string;
  end?: string;
  breaks?: BreakSlot[];
  bufferTime?: number;
}

export type DaysConfig = Partial<Record<WeekDay, DayConfig>>;

export interface Availability {
  uid: string;
  isActive: boolean;
  days: DaysConfig;
  timezone: string;
  blockPublicHolidays: boolean;
  calendarSynced: boolean;
}
