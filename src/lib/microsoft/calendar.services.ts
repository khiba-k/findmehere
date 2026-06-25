import { setGlobalDispatcher, Agent } from 'undici';
setGlobalDispatcher(new Agent({ connect: { family: 4 } }));

import type {
  CalendarEvent,
  MicrosoftEventsResponse,
  OAuthTokenResponse,
  TokenRefreshResult,
} from '@/types/calendar.types';
import { CalendarAuthError } from '@/types/calendar.types';

const TOKEN_URL = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';
const EVENTS_URL = 'https://graph.microsoft.com/v1.0/me/calendarView';

export async function refreshMicrosoftToken(refreshToken: string): Promise<TokenRefreshResult> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: process.env.MICROSOFT_CLIENT_ID ?? '',
      client_secret: process.env.MICROSOFT_CLIENT_SECRET ?? '',
      scope: 'Calendars.Read offline_access',
    }),
    cache: 'no-store',
  });

  const data = (await res.json()) as OAuthTokenResponse;

  if (!res.ok || data.error) {
    throw new CalendarAuthError(
      'Microsoft refresh token is invalid or expired. Please reconnect your calendar.'
    );
  }

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

export async function fetchMicrosoftEvents(accessToken: string): Promise<CalendarEvent[]> {
  const now = new Date();
  const until = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

  const params = new URLSearchParams({
    startDateTime: now.toISOString(),
    endDateTime: until.toISOString(),
  });

  const allEvents: CalendarEvent[] = [];
  let url: string | null = `${EVENTS_URL}?${params}`;

  while (url) {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Prefer: 'outlook.timezone="UTC"',
      },
      cache: 'no-store',
    });

    if (res.status === 401) {
      throw new CalendarAuthError('Microsoft access token rejected. Reconnect your calendar.');
    }

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as MicrosoftEventsResponse;
      throw new Error(`Microsoft Graph API error ${res.status}: ${body.error?.message ?? res.statusText}`);
    }

    const data = (await res.json()) as MicrosoftEventsResponse;

    const events = (data.value ?? []).map(item => ({
      id: item.id,
      title: item.subject ?? '(No title)',
      start: item.start.dateTime.endsWith('Z') ? item.start.dateTime : `${item.start.dateTime}Z`,
      end: item.end.dateTime.endsWith('Z') ? item.end.dateTime : `${item.end.dateTime}Z`,
      provider: 'microsoft' as const,
    }));

    allEvents.push(...events);
    url = data['@odata.nextLink'] ?? null;
  }

  return allEvents;
}
