import { setGlobalDispatcher, Agent } from 'undici';
setGlobalDispatcher(new Agent({ connect: { family: 4 } }));

import type { Booking } from '@/types/booking.types';

const EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

interface GoogleConferenceEntry {
  entryPointType: string;
  uri: string;
}

interface GoogleEventResponse {
  conferenceData?: {
    entryPoints?: GoogleConferenceEntry[];
  };
}

export async function createGoogleCalendarEvent(
  accessToken: string,
  booking: Booking,
  serviceName: string,
): Promise<string | null> {
  const isVirtual = booking.meetingType === 'virtual';

  const body: Record<string, unknown> = {
    summary: `${serviceName} with ${booking.bookerName}`,
    description: `Booked via FindMeHere\n\nClient: ${booking.bookerName}\nEmail: ${booking.bookerEmail}\nPhone: ${booking.bookerPhone}`,
    start: { dateTime: `${booking.date}T${booking.startTime}:00`, timeZone: 'UTC' },
    end: { dateTime: `${booking.date}T${booking.endTime}:00`, timeZone: 'UTC' },
  };

  if (isVirtual) {
    body.conferenceData = {
      createRequest: {
        requestId: booking.bookingId,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    };
  }

  const url = isVirtual ? `${EVENTS_URL}?conferenceDataVersion=1` : EVENTS_URL;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Google Calendar API error ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as GoogleEventResponse;

  if (isVirtual) {
    const entries = data.conferenceData?.entryPoints ?? [];
    const video = entries.find(e => e.entryPointType === 'video');
    return video?.uri ?? entries[0]?.uri ?? null;
  }

  return null;
}
