import type { NextRequest } from 'next/server';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { CalendarEvent, CalendarProvider, TokenRefreshResult } from '@/types/calendar.types';
import { CalendarAuthError } from '@/types/calendar.types';
import { refreshGoogleToken, fetchGoogleEvents } from '@/lib/google/calendar.services';
import { refreshMicrosoftToken, fetchMicrosoftEvents } from '@/lib/microsoft/calendar.services';

// Refresh the OAuth token for the given provider and persist it to Firestore.
async function refreshAndSave(
  uid: string,
  refreshToken: string,
  provider: CalendarProvider
): Promise<string> {
  let result: TokenRefreshResult;

  if (provider === 'google') {
    result = await refreshGoogleToken(refreshToken);
  } else {
    result = await refreshMicrosoftToken(refreshToken);
  }

  await updateDoc(doc(db, 'users', uid), {
    calendarAccessToken: result.accessToken,
    calendarTokenExpiresAt: result.expiresAt,
  });

  return result.accessToken;
}

async function fetchEvents(
  provider: CalendarProvider,
  accessToken: string
): Promise<CalendarEvent[]> {
  return provider === 'google'
    ? fetchGoogleEvents(accessToken)
    : fetchMicrosoftEvents(accessToken);
}

export async function GET(request: NextRequest) {
  const uid = request.nextUrl.searchParams.get('uid');

  if (!uid) {
    return Response.json({ error: 'uid is required' }, { status: 400 });
  }

  try {
    // ── 1. Load user and availability documents ────────────────────────────
    const [userSnap, availabilitySnap] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDoc(doc(db, 'availability', uid)),
    ]);

    if (!userSnap.exists()) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const user = userSnap.data() as User;
    const availability = availabilitySnap.exists()
      ? (availabilitySnap.data() as Availability)
      : null;

    if (!availability?.calendarSynced || !user.calendarProvider) {
      return Response.json({ error: 'Calendar not connected' }, { status: 400 });
    }

    const provider = user.calendarProvider;
    let accessToken = user.calendarAccessToken ?? '';

    // ── 2. Proactive token refresh (5-minute buffer) ────────────────────────
    const tokenIsStale =
      !user.calendarTokenExpiresAt ||
      user.calendarTokenExpiresAt < Date.now() + 5 * 60 * 1000;

    if (tokenIsStale && user.calendarRefreshToken) {
      console.log(`[calendar/sync] Refreshing ${provider} token for uid=${uid}`);
      accessToken = await refreshAndSave(uid, user.calendarRefreshToken, provider);
    }

    // ── 3. Fetch events (retry once on unexpected 401) ──────────────────────
    try {
      const events = await fetchEvents(provider, accessToken);
      return Response.json({ events });
    } catch (err) {
      // Token was valid at check time but rejected by the API — refresh once
      if (err instanceof CalendarAuthError && !tokenIsStale && user.calendarRefreshToken) {
        console.log(`[calendar/sync] Unexpected 401 for uid=${uid}; retrying after refresh`);
        accessToken = await refreshAndSave(uid, user.calendarRefreshToken, provider);
        const events = await fetchEvents(provider, accessToken);
        return Response.json({ events });
      }
      throw err;
    }
  } catch (err) {
    console.error('[calendar/sync] Error:', err);

    if (err instanceof CalendarAuthError) {
      return Response.json({ error: err.message }, { status: 401 });
    }

    return Response.json(
      { error: 'Failed to fetch calendar events. Please try again.' },
      { status: 500 }
    );
  }
}
