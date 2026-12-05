import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Next.js 16 renamed middleware.ts to proxy.ts; behavior is the same.

export const PROTECTED_PREFIXES = ["/intake", "/orders"] as const;
export const SIGNED_IN_HOME = "/intake";
export const SIGN_IN_PATH = "/";

export function isProtectedPath(pathname: string) {
  return PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function proxy(request: NextRequest) {
  const { response, isSignedIn } = await updateSession(request);
  const { pathname } = request.nextUrl;

  let target: string | null = null;
  if (!isSignedIn && isProtectedPath(pathname)) target = SIGN_IN_PATH;
  if (isSignedIn && pathname === SIGN_IN_PATH) target = SIGNED_IN_HOME;

  if (target) {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    // Keep any refreshed session cookies.
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/", "/intake/:path*", "/orders/:path*"],
};
