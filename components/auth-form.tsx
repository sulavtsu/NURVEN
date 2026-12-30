"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import Image from "next/image";
import { signIn, signInWithGoogle, signUp, resendVerification } from "@/app/actions/auth";
import type { AuthFormState } from "@/lib/auth";
import { PasswordField } from "@/components/password-field";

type AuthFormProps = {
  mode: "login" | "signup";
  notice?: string;
};

export function AuthForm({ mode, notice }: AuthFormProps) {
  const isSignup = mode === "signup";
  const action = isSignup ? signUp : signIn;
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(action, {});
  const [googleState, googleAction, googlePending] = useActionState<AuthFormState, FormData>(signInWithGoogle, {});
  const [resendState, resendAction, resendPending] = useActionState<AuthFormState, FormData>(resendVerification, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <section className="mx-auto grid w-full max-w-6xl overflow-hidden border border-white/9 bg-[#0b111b] shadow-[0_35px_110px_rgba(0,0,0,.32)] lg:grid-cols-[.9fr_1.1fr]">
      <aside className="relative hidden min-h-170 overflow-hidden border-r border-white/8 bg-[#0d1724] p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="grid-surface pointer-events-none absolute inset-0 opacity-50" />
        <div className="hero-atmosphere pointer-events-none absolute inset-0 opacity-80" />
        <div className="relative">
          <Link href="/" aria-label="NUVREN home">
            <Image src="/nuvren-logo-horizontal.png" alt="NUVREN" width={641} height={154} className="h-12 w-auto max-w-56 object-contain object-left" priority />
          </Link>
          <div className="mt-24 max-w-md">
            <p className="eyebrow text-signal/70">A considered place to begin</p>
            <h2 className="mt-6 font-display text-5xl leading-[1.03] tracking-[-.06em] xl:text-6xl">
              Build what comes next.
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-7 text-silver/65">
              Sign in to your NUVREN account with a secure email or Google sign-in.
            </p>
          </div>
        </div>
        <div className="relative flex items-center gap-3 border-t border-white/10 pt-6 text-xs text-silver/50">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-signal/25 text-signal">N</span>
          <span>Thoughtful technology. A longer view.</span>
        </div>
      </aside>

      <div className="p-6 sm:p-10 lg:p-12 xl:p-16">
        <div className="mx-auto max-w-md">
          <p className="eyebrow">{isSignup ? "Create your account" : "Secure account access"}</p>
          <h1 className="mt-4 font-display text-4xl tracking-tighter">
            {isSignup ? "Join NUVREN." : "Welcome back."}
          </h1>
          <p className="mt-3 text-sm leading-6 text-silver/65">
            {isSignup
              ? "Create an account with your email and a strong password. Client and staff access is granted separately."
              : "Sign in to continue to your NUVREN account."}
          </p>
          {isSignup && (
            <p className="mt-4 border-l border-signal/25 pl-4 text-xs leading-5 text-silver/55">
              Creating an account does not automatically grant a client workspace or staff role. Your NUVREN contact or administrator must invite and authorize access.
            </p>
          )}

          {notice && <p role="status" className="mt-6 border border-signal/25 bg-signal/6 p-4 text-sm leading-6 text-signal">{notice}</p>}
          {state.message && <p role="status" className="mt-6 border border-signal/25 bg-signal/6 p-4 text-sm leading-6 text-signal">{state.message}</p>}
          {state.error && <p role="alert" className="mt-6 border border-red-300/25 bg-red-300/6 p-4 text-sm leading-6 text-red-200">{state.error}</p>}

          {state.message && isSignup && (
            <form action={resendAction} className="mt-4">
              <input type="hidden" name="email" value={email} />
              {resendState.error && <p role="alert" className="mb-3 text-sm text-red-200">{resendState.error}</p>}
              {resendState.message && <p role="status" className="mb-3 text-sm text-signal">{resendState.message}</p>}
              <button type="submit" className="text-sm text-signal underline decoration-signal/35 underline-offset-4" disabled={resendPending || !email}>
                {resendPending ? "Sending..." : "Resend verification email"}
              </button>
            </form>
          )}

          <form action={googleAction} className="mt-8">
            {googleState.error && <p role="alert" className="mb-3 text-sm text-red-200">{googleState.error}</p>}
            <button type="submit" className="button-secondary w-full" disabled={googlePending}>
              <GoogleMark />
              {googlePending ? "Connecting..." : "Continue with Google"}
            </button>
          </form>

          <div className="my-7 flex items-center gap-4 text-[10px] uppercase tracking-[.18em] text-silver/35">
            <span className="h-px flex-1 bg-white/9" />
            <span>or with email</span>
            <span className="h-px flex-1 bg-white/9" />
          </div>

          <form action={formAction} className="space-y-5">
            <div>
              <label htmlFor="auth-email" className="field-label">Email address</label>
              <input
                id="auth-email"
                className="field"
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <PasswordField
              id="auth-password"
              name="password"
              label="Password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              showStrength={isSignup}
              onValueChange={setPassword}
            />
            {isSignup && (
              <div>
                <PasswordField
                  id="auth-confirm-password"
                  name="confirmPassword"
                  label="Confirm password"
                  autoComplete="new-password"
                  onValueChange={setConfirmPassword}
                />
                {confirmPassword && (
                  <p className={`mt-2 text-xs ${confirmPassword === password ? "text-signal" : "text-red-200"}`} aria-live="polite">
                    {confirmPassword === password ? "Passwords match." : "Passwords do not match."}
                  </p>
                )}
              </div>
            )}
            {!isSignup && (
              <div className="-mt-2 text-right">
                <Link href="/forgot-password" className="text-xs text-signal/80 transition hover:text-signal">
                  Forgot password?
                </Link>
              </div>
            )}
            <button type="submit" className="button-primary w-full" disabled={pending}>
              {pending ? "Please wait..." : isSignup ? "Create account" : "Sign in with email"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-silver/55">
            {isSignup ? "Already have an account? " : "New to NUVREN? "}
            <Link href={isSignup ? "/login" : "/signup"} className="text-signal hover:underline">
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
          <p className="mt-8 text-center text-[11px] leading-5 text-silver/35">
            By continuing, you agree to our <Link className="underline underline-offset-2 hover:text-silver" href="/terms">Terms</Link> and <Link className="underline underline-offset-2 hover:text-silver" href="/privacy">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-4 w-4">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.65 5.94c4.46-4.13 7.12-10.2 7.12-17.59Z" transform="translate(0 0)" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 4)" />
      <path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.86-5.86l-7.65-5.94c-2.13 1.43-4.85 2.28-8.21 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -4)" />
    </svg>
  );
}
