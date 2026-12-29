"use server";

import { redirect } from "next/navigation";
import type { AuthFormState } from "@/lib/auth";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

type Credentials = { email: string; password: string };
type CredentialResult = { credentials: Credentials } | { error: string };
type EmailResult = { email: string } | { error: string };

function readEmail(formData: FormData): EmailResult {
  const emailValue = formData.get("email");
  if (typeof emailValue !== "string") return { error: "Enter a valid email address." };

  const email = emailValue.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  return { email };
}

function readCredentials(formData: FormData, confirmPassword = false): CredentialResult {
  const emailResult = readEmail(formData);
  if ("error" in emailResult) return emailResult;

  const passwordValue = formData.get("password");
  if (typeof passwordValue !== "string") return { error: "Enter your password." };
  if (passwordValue.length < 8) {
    return { error: "Your password must be at least 8 characters." };
  }
  if (confirmPassword && formData.get("confirmPassword") !== passwordValue) {
    return { error: "The passwords do not match." };
  }

  return { credentials: { email: emailResult.email, password: passwordValue } };
}

function getEmailRedirectTo(next = "/account") {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const siteUrl = configuredUrl || (process.env.NODE_ENV === "development" ? "http://localhost:3000" : null);
  if (!siteUrl) return null;

  try {
    const url = new URL(siteUrl);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost")) return null;
    const callback = new URL("/auth/callback", url);
    callback.searchParams.set("next", next);
    return callback.toString();
  } catch {
    return null;
  }
}

export async function signIn(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const config = getSupabaseConfig();
  if (!config) return { error: "Supabase Auth is not configured. Please contact the site owner." };

  const result = readCredentials(formData);
  if ("error" in result) return result;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(result.credentials);
  if (error) {
    console.error("Supabase sign-in failed", { code: error.code, status: error.status });
    return { error: "Sign-in failed. Check your email and password, then try again." };
  }

  redirect("/account");
}

export async function signUp(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const config = getSupabaseConfig();
  if (!config) return { error: "Supabase Auth is not configured. Please contact the site owner." };

  const result = readCredentials(formData, true);
  if ("error" in result) return result;
  const emailRedirectTo = getEmailRedirectTo();
  if (!emailRedirectTo) {
    return { error: "The site's email verification address is not configured. Please contact the site owner." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...result.credentials,
    options: { emailRedirectTo },
  });
  if (error) {
    const details = error.message.toLowerCase();
    console.error("Supabase sign-up failed", {
      name: error.name,
      code: error.code ?? null,
      status: error.status ?? null,
    });

    if (error.status === 429 || details.includes("rate limit") || details.includes("too many")) {
      return { error: "Supabase is rate-limiting signup emails. Wait a few minutes, then try again." };
    }
    if (details.includes("redirect") || details.includes("url not allowed")) {
      return { error: "Supabase rejected the signup redirect. Allow your site's /auth/callback URL in Authentication → URL Configuration." };
    }
    if (details.includes("already registered") || details.includes("already exists")) {
      return { error: "This account may already exist. Try signing in or use Forgot password." };
    }
    if (details.includes("password") || details.includes("weak")) {
      return { error: "Supabase rejected this password. Choose a stronger password and try again." };
    }
    if (details.includes("smtp") || details.includes("mailer")
      || (details.includes("email")
        && (details.includes("send") || details.includes("deliver") || details.includes("confirm")))) {
      return { error: "Supabase could not send the confirmation email. Check SMTP settings, the sender address, and email templates." };
    }
    return { error: "We couldn't create your account. Check your details or try signing in." };
  }

  if (data.session) redirect("/account");

  return { message: "Check your inbox for a verification link to finish creating your account." };
}

export async function signInWithGoogle(_state: AuthFormState, _formData: FormData): Promise<AuthFormState> {
  void _state;
  void _formData;
  const config = getSupabaseConfig();
  if (!config) return { error: "Supabase Auth is not configured. Please contact the site owner." };

  const redirectTo = getEmailRedirectTo();
  if (!redirectTo) {
    return { error: "The site's sign-in redirect address is not configured. Please contact the site owner." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error || !data.url) {
    if (error) console.error("Supabase Google sign-in failed", { code: error.code, status: error.status });
    return { error: "Google sign-in is unavailable. The site owner may need to enable Google in Supabase." };
  }

  redirect(data.url);
}

export async function resendVerification(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const config = getSupabaseConfig();
  if (!config) return { error: "Supabase Auth is not configured. Please contact the site owner." };

  const emailResult = readEmail(formData);
  if ("error" in emailResult) return emailResult;

  const redirectTo = getEmailRedirectTo();
  if (!redirectTo) {
    return { error: "The site's email verification address is not configured. Please contact the site owner." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: emailResult.email,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) {
    console.error("Supabase verification email resend failed", { code: error.code, status: error.status });
    return { error: "We couldn't resend the email right now. Please wait a moment and try again." };
  }

  return { message: "If this address needs verification, a new link will arrive shortly." };
}

export async function requestPasswordReset(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const config = getSupabaseConfig();
  if (!config) return { error: "Supabase Auth is not configured. Please contact the site owner." };

  const emailResult = readEmail(formData);
  if ("error" in emailResult) return emailResult;

  const redirectTo = getEmailRedirectTo("/account/reset-password");
  if (!redirectTo) {
    return { error: "The site's password reset address is not configured. Please contact the site owner." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(emailResult.email, { redirectTo });
  if (error) {
    const details = error.message.toLowerCase();
    console.error("Supabase password reset request failed", {
      name: error.name,
      code: error.code ?? null,
      status: error.status ?? null,
    });

    if (error.status === 429 || details.includes("rate limit") || details.includes("too many")) {
      return { error: "Supabase is rate-limiting reset emails. Wait a few minutes, then try again." };
    }
    if (details.includes("redirect") || details.includes("url not allowed")) {
      return { error: "Supabase rejected the reset redirect. Allow http://localhost:3000/auth/callback in Authentication → URL Configuration." };
    }
    if (details.includes("smtp") || details.includes("email") || details.includes("mail") || details.includes("sender")) {
      return { error: "Supabase could not deliver the reset email. Check SMTP host, port, username, app password, and the authorized sender address." };
    }
    return { error: "Supabase rejected the reset request. Confirm this email has an account and check the Supabase Auth logs." };
  }

  return { message: "If an account exists for that email, a password reset link is on its way." };
}

export async function updatePassword(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = formData.get("password");
  const confirmPassword = formData.get("confirmPassword");
  if (typeof password !== "string" || password.length < 8) {
    return { error: "Your password must be at least 8 characters." };
  }
  if (confirmPassword !== password) return { error: "The passwords do not match." };

  const config = getSupabaseConfig();
  if (!config) return { error: "Supabase Auth is not configured. Please contact the site owner." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("Supabase password update failed", { code: error.code, status: error.status });
    return { error: "We couldn't update your password. Please request a new reset link and try again." };
  }

  redirect("/account?updated=1");
}

export async function signOut() {
  const config = getSupabaseConfig();
  if (!config) redirect("/login?error=configuration");

  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Supabase sign-out failed", { code: error.code, status: error.status });
    redirect("/account?error=signout");
  }

  redirect("/");
}
