import { setGlobalDispatcher, Agent } from 'undici';
setGlobalDispatcher(new Agent({ connect: { family: 4 } }));

import type { Booking } from '@/types/booking.types';

const EVENTS_URL = 'https://graph.microsoft.com/v1.0/me/events';

interface MicrosoftEventResponse {
  onlineMeeting?: {
    joinUrl?: string;
  };
}

export async function createMicrosoftCalendarEvent(
  accessToken: string,
  booking: Booking,
  serviceName: string,
): Promise<string | null> {
  const isVirtual = booking.meetingType === 'virtual';

  const body: Record<string, unknown> = {
    subject: `${serviceName} with ${booking.bookerName}`,
    body: {
      contentType: 'text',
      content: `Booked via FindMeHere\n\nClient: ${booking.bookerName}\nEmail: ${booking.bookerEmail}\nPhone: ${booking.bookerPhone}`,
    },
    start: { dateTime: `${booking.date}T${booking.startTime}:00`, timeZone: 'UTC' },
    end: { dateTime: `${booking.date}T${booking.endTime}:00`, timeZone: 'UTC' },
  };

  if (isVirtual) {
    body.isOnlineMeeting = true;
    body.onlineMeetingProvider = 'teamsForBusiness';
  }

  const res = await fetch(EVENTS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Microsoft Graph API error ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as MicrosoftEventResponse;

  return isVirtual ? (data.onlineMeeting?.joinUrl ?? null) : null;
}
