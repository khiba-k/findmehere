import type { NextRequest } from 'next/server';
import { buildGoogleAuthUrl } from '@/lib/google/oauth.services';

export async function GET(request: NextRequest) {
  const uid = request.nextUrl.searchParams.get('uid');

  if (!uid) {
    return Response.json({ error: 'uid is required' }, { status: 400 });
  }

  return Response.redirect(buildGoogleAuthUrl(uid));
}
