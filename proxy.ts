import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const isAccountRoute = request.nextUrl.pathname === "/account" || request.nextUrl.pathname.startsWith("/account/");
  const config = getSupabaseConfig();

  if (!config) {
    if (isAccountRoute) {
      return NextResponse.redirect(new URL("/login?error=configuration", request.url));
    }
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => supabaseResponse.headers.set(name, value));
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  if (error) {
    console.error("Supabase session verification failed", { code: error.code, status: error.status });
    if (isAccountRoute) {
      const response = NextResponse.redirect(new URL("/login?error=auth-unavailable", request.url));
      supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
      return response;
    }
    return supabaseResponse;
  }

  if (isAccountRoute && !data?.claims) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
    return response;
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/account/:path*", "/login", "/signup", "/auth/callback"],
};
