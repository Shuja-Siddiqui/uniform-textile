import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  readAdminSessionValue,
} from "./lib/admin-session";

const PROTECTED_PATHS = new Set(["/dashbord", "/dashboard"]);

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const username = await readAdminSessionValue(
    request.cookies.get(ADMIN_COOKIE)?.value,
  );

  if (pathname.startsWith("/api/admin")) {
    if (!username) {
      return NextResponse.json(
        { success: false, message: "Not authenticated." },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  if (!PROTECTED_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  if (!username) {
    return NextResponse.redirect(new URL("/03034367866", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashbord", "/dashboard", "/api/admin/:path*"],
};
