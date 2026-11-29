import { NextResponse, type NextRequest } from "next/server";

// Redirects only (D-41): without the admin cookie, /admin/* goes to the login screen.
// The cookie is NOT verified here. The API checks its signature on every admin request.
const ADMIN_COOKIE = "bento_admin";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }
  if (!request.cookies.has(ADMIN_COOKIE)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  if (pathname === "/admin") {
    return NextResponse.redirect(new URL("/admin/orders", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
