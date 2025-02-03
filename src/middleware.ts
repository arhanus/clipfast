import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Tüm cookie'leri kontrol et
  console.log('All cookies:', request.cookies.getAll());
  
  const sessionId = request.cookies.get('sessionId')?.value;
  const oauthSession = request.cookies.get('session')?.value; // OAuth2 session cookie adı değiştirildi

  const isAuthPage = request.nextUrl.pathname.startsWith('/login');
  const isHomePage = request.nextUrl.pathname === '/';
  
  // Debug için log
  console.log('Sessions:', { sessionId, oauthSession });
  
  // Eğer HERHANGİ BİR session yoksa ve auth page'de değilse, login'e yönlendir
  if (!sessionId && !oauthSession && !isHomePage && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Eğer HERHANGİ BİR session varsa ve auth page'deyse, dashboard'a yönlendir
  if ((sessionId || oauthSession) && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};