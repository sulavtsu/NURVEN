"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset } from "@/app/actions/auth";
import type { AuthFormState } from "@/lib/auth";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(requestPasswordReset, {});

  return (
    <section className="mx-auto w-full max-w-xl border border-white/[0.09] bg-[#0b111b] p-6 shadow-[0_35px_110px_rgba(0,0,0,.32)] sm:p-10">
      <p className="eyebrow">Account recovery</p>
      <h1 className="mt-4 font-display text-4xl tracking-[-.05em]">Reset your password.</h1>
      <p className="mt-3 text-sm leading-6 text-silver/65">Enter the email address on your account. We&apos;ll send a secure reset link if an account matches.</p>
      {state.error && <p role="alert" className="mt-6 border border-red-300/25 bg-red-300/[0.06] p-4 text-sm leading-6 text-red-200">{state.error}</p>}
      {state.message && <p role="status" className="mt-6 border border-signal/25 bg-signal/[0.06] p-4 text-sm leading-6 text-signal">{state.message}</p>}
      <form action={formAction} className="mt-7 space-y-5">
        <div>
          <label htmlFor="reset-email" className="field-label">Email address</label>
          <input id="reset-email" className="field" type="email" name="email" autoComplete="email" maxLength={254} required />
        </div>
        <button type="submit" className="button-primary w-full" disabled={pending}>
          {pending ? "Sending..." : "Send reset link"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-silver/55">
        Remember your password? <Link href="/login" className="text-signal hover:underline">Back to sign in</Link>
      </p>
    </section>
  );
}
