import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create an account", description: "Create a NUVREN account using your email." };

export default function SignupPage() {
  return (
    <div className="container-shell py-16 md:py-24">
      <AuthForm mode="signup" />
    </div>
  );
}
