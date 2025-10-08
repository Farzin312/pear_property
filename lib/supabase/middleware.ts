import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/dashboard/",
  "/dashboard/profile",
  "/dashboard/favorites",
  "/dashboard/listings",
  "/dashboard/messages",
];

// Only treat explicit auth pages as "auth area"
const AUTH_PREFIXES = ["/auth/login", "/auth/sign-up", "/auth/forgot-password"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    }
  );

  // Use getUser() (more stable than getClaims() for SSR)
  const { data: auth } = await supabase.auth.getUser();
  const isLoggedIn = !!auth.user;

  const { pathname, searchParams } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthRoute = AUTH_PREFIXES.some((p) => pathname.startsWith(p));

  // 1) If hitting protected route without a session → send to login
  if (isProtected && !isLoggedIn) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.searchParams.set("redirectTo", pathname + (searchParams.size ? `?${searchParams}` : ""));
    return NextResponse.redirect(url);
  }

  // 2) If already logged in and on an auth page → push to dashboard
  if (isLoggedIn && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.searchParams.delete("redirectTo");
    return NextResponse.redirect(url);
  }

  // Default pass-through
  return supabaseResponse;
}
