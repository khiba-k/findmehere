import type { NextRequest } from 'next/server';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { exchangeMicrosoftCode } from '@/lib/microsoft/oauth.services';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // uid
  const error = searchParams.get('error');

  if (error || !code || !state) {
    return Response.redirect(`${origin}/availability?error=calendar_denied`);
  }

  try {
    const tokens = await exchangeMicrosoftCode(code);

    await updateDoc(doc(db, 'users', state), {
      calendarAccessToken: tokens.accessToken,
      calendarRefreshToken: tokens.refreshToken,
      calendarTokenExpiresAt: tokens.expiresAt,
      calendarProvider: 'microsoft',
      calendarConnected: true,
    });

    await setDoc(
      doc(db, 'availability', state),
      { calendarSynced: true },
      { merge: true }
    );

    return Response.redirect(`${origin}/calendar`);
  } catch (err) {
    console.error('[microsoft/callback]', err);
    return Response.redirect(`${origin}/availability?error=calendar_failed`);
  }
}
