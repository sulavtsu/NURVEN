import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choose a new password", description: "Set a new password for your NUVREN account." };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("Supabase password reset session verification failed", { code: error.code, status: error.status });
    redirect("/login?error=auth-unavailable");
  }
  if (!data.user) redirect("/forgot-password");

  return (
    <div className="container-shell py-16 md:py-24">
      <ResetPasswordForm />
    </div>
  );
}
