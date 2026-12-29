import { NextResponse, type NextRequest } from "next/server";

// Keep in step with SESSION_COOKIE in src/lib/config.ts (that module is server-only).
const SESSION_COOKIE = "homelab_session";

/**
 * Optimistic routing on the cookie alone: no cookie → /sign-in; a cookie on /sign-in →
 * /profile. Whether the session is still valid is decided by the API on each request.
 */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has(SESSION_COOKIE);
  const onSignIn = request.nextUrl.pathname === "/sign-in";
  if (!signedIn && !onSignIn) return NextResponse.redirect(new URL("/sign-in", request.url));
  if (signedIn && onSignIn) return NextResponse.redirect(new URL("/profile", request.url));
  return NextResponse.next();
}

export const config = {
  // Every page except the sign-out and live-update route handlers (the latter answers signed-out
  // visitors itself), Next.js internals and static files.
  matcher: ["/((?!auth/|events$|_next/|favicon.ico|.*\\..*).*)"],
};
