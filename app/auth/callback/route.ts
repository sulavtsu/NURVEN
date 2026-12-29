import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (request.nextUrl.searchParams.has("error")) {
    return NextResponse.redirect(new URL("/login?error=oauth", request.url));
  }

  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.redirect(new URL("/login?error=configuration", request.url));
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/login?error=confirmation", request.url));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Supabase email confirmation failed", { code: error.code, status: error.status });
    return NextResponse.redirect(new URL("/login?error=confirmation", request.url));
  }

  const next = request.nextUrl.searchParams.get("next");
  const redirectPath = next === "/account/reset-password" ? next : "/account";
  return NextResponse.redirect(new URL(redirectPath, request.url));
}
