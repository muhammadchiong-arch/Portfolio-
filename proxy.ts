import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Sends visitors without a session cookie to the sign-in page early.
 * This is only for speed. The real check is requireAdmin(), in every admin page and action.
 */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/sign-in" || getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/sign-in", request.url));
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
