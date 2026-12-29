"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePassword } from "@/app/actions/auth";
import type { AuthFormState } from "@/lib/auth";
import { PasswordField } from "@/components/password-field";
import { useState } from "react";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(updatePassword, {});
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <section className="mx-auto w-full max-w-xl border border-white/[0.09] bg-[#0b111b] p-6 shadow-[0_35px_110px_rgba(0,0,0,.32)] sm:p-10">
      <p className="eyebrow">Account recovery</p>
      <h1 className="mt-4 font-display text-4xl tracking-[-.05em]">Choose a new password.</h1>
      <p className="mt-3 text-sm leading-6 text-silver/65">Use a unique password with at least 8 characters.</p>
      {state.error && <p role="alert" className="mt-6 border border-red-300/25 bg-red-300/[0.06] p-4 text-sm leading-6 text-red-200">{state.error}</p>}
      <form action={formAction} className="mt-7 space-y-5">
        <PasswordField id="new-password" name="password" label="New password" autoComplete="new-password" showStrength onValueChange={setPassword} />
        <div>
          <PasswordField id="confirm-new-password" name="confirmPassword" label="Confirm new password" autoComplete="new-password" onValueChange={setConfirmPassword} />
          {confirmPassword && (
            <p className={`mt-2 text-xs ${confirmPassword === password ? "text-signal" : "text-red-200"}`} aria-live="polite">
              {confirmPassword === password ? "Passwords match." : "Passwords do not match."}
            </p>
          )}
        </div>
        <button type="submit" className="button-primary w-full" disabled={pending}>
          {pending ? "Updating..." : "Update password"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-silver/55">
        <Link href="/login" className="text-signal hover:underline">Back to sign in</Link>
      </p>
    </section>
  );
}
