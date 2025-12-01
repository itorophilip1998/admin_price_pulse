import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Public admin routes
const publicAdminRoutes = ['/admin/auth/signin', '/admin/auth/forgot-password'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('adminAccessToken')?.value;
  const userRole = request.cookies.get('adminUserRole')?.value;

  // Allow public admin routes
  if (publicAdminRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Redirect to admin signin if no token or not admin
  if (pathname.startsWith('/admin')) {
    if (!token || userRole !== 'ADMIN') {
      const signinUrl = new URL('/admin/auth/signin', request.url);
      signinUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(signinUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

