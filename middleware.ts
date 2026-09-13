import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protect /admin pages (except /admin/login). Checks for the admin session cookie.
// The actual token verification happens in the admin layout (server component),
// but middleware provides a fast first line of defense.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const adminCookie = request.cookies.get('denolion_admin')?.value;
  if (!adminCookie) {
    const loginUrl = new URL('/admin/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
