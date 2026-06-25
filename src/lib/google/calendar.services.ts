import { setGlobalDispatcher, Agent } from 'undici';
setGlobalDispatcher(new Agent({ connect: { family: 4 } }));

import type {
  CalendarEvent,
  GoogleEventsResponse,
  OAuthTokenResponse,
  TokenRefreshResult,
} from '@/types/calendar.types';
import { CalendarAuthError } from '@/types/calendar.types';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

export async function refreshGoogleToken(refreshToken: string): Promise<TokenRefreshResult> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: process.env.GOOGLE_CLIENT_ID ?? '',
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    }),
    cache: 'no-store',
  });

  const data = (await res.json()) as OAuthTokenResponse;

  if (!res.ok || data.error) {
    throw new CalendarAuthError(
      'Google refresh token is invalid or expired. Please reconnect your calendar.'
    );
  }

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

export async function fetchGoogleEvents(accessToken: string): Promise<CalendarEvent[]> {
  const now = new Date();
  const until = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000); // +60 days

  const params = new URLSearchParams({
    timeMin: now.toISOString(),
    timeMax: until.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
  });

  const res = await fetch(`${EVENTS_URL}?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });

  if (res.status === 401) {
    throw new CalendarAuthError('Google access token rejected. Reconnect your calendar.');
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as GoogleEventsResponse;
    throw new Error(
      `Google Calendar API error ${res.status}: ${body.error?.message ?? res.statusText}`
    );
  }

  const data = (await res.json()) as GoogleEventsResponse;

  return (data.items ?? []).map(item => ({
    id: item.id,
    title: item.summary ?? '(No title)',
    start: item.start.dateTime ?? item.start.date ?? '',
    end: item.end.dateTime ?? item.end.date ?? '',
    provider: 'google' as const,
  }));
}
