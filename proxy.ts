import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_COOKIE, isValidSessionToken } from '@/lib/admin-auth';

const PUBLIC_ADMIN_PATHS = ['/studio-access-x7p9/login', '/api/admin/login'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_ADMIN_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (isValidSessionToken(token)) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/admin')) {
    return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  }

  const loginUrl = new URL('/studio-access-x7p9/login', request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/studio-access-x7p9/:path*', '/api/admin/:path*'],
};
