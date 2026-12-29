import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to your NUVREN account." };

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  const notice = error === "confirmation"
    ? "That verification link could not be confirmed. Request a new signup email or contact the site owner."
    : error === "configuration"
      ? "Supabase Auth is not configured yet. Please contact the site owner."
      : error === "auth-unavailable"
        ? "We couldn't verify your session right now. Please try again."
        : error === "oauth"
          ? "Google sign-in did not complete. Try again or use your email and password."
        : undefined;

  return (
    <div className="container-shell py-16 md:py-24">
      <AuthForm mode="login" notice={notice} />
    </div>
  );
}
