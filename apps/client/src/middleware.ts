import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { Database } from '@shared-types/database';

const protectedUserRoutes = [
  '/user-portal',
  '/dashboard',
  '/training',
  '/competitive',
  '/leaderboards',
  '/profile',
];

const publicAdminRoutes = ['/admin/login', '/admin-portal'];

export async function middleware(request: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient<Database>({ req: request, res });
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { pathname } = request.nextUrl;

  const isProtectedUserRoute = protectedUserRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtectedUserRoute && !session) {
    const redirectUrl = new URL('/', request.url);
    redirectUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  const isAdminRoute =
    pathname.startsWith('/admin') && !publicAdminRoutes.includes(pathname);

  if (isAdminRoute) {
    if (!session) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    const { data: userData } = await supabase
      .from('users')
      .select('is_admin')
      .eq('id', session.user.id)
      .single();

    if (!(userData as { is_admin?: boolean } | null | undefined)?.is_admin) {
      return NextResponse.redirect(new URL('/admin/login?error=unauthorized', request.url));
    }
  }

  return res;
}

export const config = {
  matcher: [
    '/user-portal/:path*',
    '/dashboard/:path*',
    '/training/:path*',
    '/competitive/:path*',
    '/leaderboards/:path*',
    '/profile/:path*',
    '/admin/:path*',
  ],
};
