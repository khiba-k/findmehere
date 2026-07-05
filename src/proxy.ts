import { NextRequest, NextResponse } from 'next/server';

const MAIN_DOMAIN = process.env.NEXT_PUBLIC_MAIN_DOMAIN ?? 'localhost:3000';
const RESERVED_SUBDOMAINS = ['www', 'app', 'api'];

export default function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const hostname = request.headers.get('host') ?? '';
  const url = request.nextUrl.clone();

  // Skip middleware for ngrok URLs
  if (hostname.includes('ngrok')) {
    return NextResponse.next();
  }

  // Extract subdomain
  // localhost:3000 → no subdomain
  // drmokoena.localhost:3000 → drmokoena
  // drmokoena.findmehere.co.za → drmokoena
  const mainDomain = MAIN_DOMAIN.replace(/^www\./, '');
  const subdomain = hostname
    .replace(`.${mainDomain}`, '')
    .replace(mainDomain, '');


  // No subdomain or reserved — serve main app as normal
  if (!subdomain || RESERVED_SUBDOMAINS.includes(subdomain)) {
    return NextResponse.next();
  }

  // Rewrite subdomain requests to /[subdomain] internally
  url.pathname = `/${subdomain}${url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    // Exclude Next.js internals, API routes, and any request for a static
    // file (anything with an extension, e.g. /images/*.png, /fonts/*.woff2)
    // — these live in /public and must never get the subdomain prefix.
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\..*).*)',
  ],
};
