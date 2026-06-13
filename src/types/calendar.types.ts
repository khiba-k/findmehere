import type { CalendarProvider } from '@/types/user.types';
import type { Booking } from '@/types/booking.types';

export type { CalendarProvider };

export interface CalendarEvent {
  id: string;
  title: string;
  start: string; // ISO 8601
  end: string;   // ISO 8601
  provider: CalendarProvider;
}

export type CalendarEventType = 'booking' | 'external' | 'break';

export interface CalendarViewEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  display?: 'auto' | 'block' | 'background';
  extendedProps: {
    type: CalendarEventType;
    booking?: Booking;
    serviceName?: string;
    provider?: CalendarProvider;
  };
}

export interface CalendarBusinessHour {
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
}

export interface TokenRefreshResult {
  accessToken: string;
  expiresAt: number; // Unix ms
}

export interface OAuthTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope?: string;
  refresh_token?: string;
  error?: string;
  error_description?: string;
}

// Raw shapes returned by the calendar APIs — used only inside service files
export interface GoogleEventRaw {
  id: string;
  summary?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
}

export interface GoogleEventsResponse {
  items?: GoogleEventRaw[];
  error?: { message: string; code: number };
}

export interface MicrosoftEventRaw {
  id: string;
  subject?: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
}

export interface MicrosoftEventsResponse {
  value?: MicrosoftEventRaw[];
  '@odata.nextLink'?: string;
  error?: { message: string; code: string };
}

export class CalendarAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalendarAuthError';
  }
}
