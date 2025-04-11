import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  
  const sessionId = request.cookies.get('sessionId')?.value;
  const oauthSession = request.cookies.get('session')?.value;

  const isAuthPage = request.nextUrl.pathname.startsWith('/login');
  const isHomePage = request.nextUrl.pathname === '/';
  const isPricingPage = request.nextUrl.pathname === '/pricing';
    
  if (!sessionId && !oauthSession && !isHomePage && !isAuthPage && !isPricingPage) {
    return NextResponse.redirect(new URL('/login', request.url)); 
  }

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
    "/((?!api|_next/static|_next/image|.*\\.png$|.*\\.jpg$).*)"
  ],
};