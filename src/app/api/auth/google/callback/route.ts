import type { NextRequest } from 'next/server';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { exchangeGoogleCode } from '@/lib/google/oauth.services';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // uid
  const error = searchParams.get('error');

  if (error || !code || !state) {
    return Response.redirect(`${origin}/availability?error=calendar_denied`);
  }

  try {
    const tokens = await exchangeGoogleCode(code);

    await updateDoc(doc(db, 'users', state), {
      calendarAccessToken: tokens.accessToken,
      calendarRefreshToken: tokens.refreshToken,
      calendarTokenExpiresAt: tokens.expiresAt,
      calendarProvider: 'google',
      calendarConnected: true,
    });

    await setDoc(
      doc(db, 'availability', state),
      { calendarSynced: true },
      { merge: true }
    );

    return Response.redirect(`${origin}/calendar`);
  } catch (err) {
    console.error('[google/callback]', err);
    return Response.redirect(`${origin}/availability?error=calendar_failed`);
  }
}
