import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = { title: "Reset password", description: "Request a secure NUVREN password reset email." };

export default function ForgotPasswordPage() {
  return (
    <div className="container-shell py-16 md:py-24">
      <ForgotPasswordForm />
    </div>
  );
}
