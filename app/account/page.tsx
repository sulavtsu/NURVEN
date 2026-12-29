import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your account", description: "Your NUVREN account." };

type AccountPageProps = {
  searchParams: Promise<{ error?: string; updated?: string }>;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("Supabase account verification failed", { code: error.code, status: error.status });
    redirect("/login?error=auth-unavailable");
  }
  if (!data.user) redirect("/login");

  const { error: pageError, updated } = await searchParams;

  return (
    <section className="container-shell py-16 md:py-24">
      <div className="card-outline mx-auto max-w-2xl p-6 sm:p-10">
        <p className="eyebrow">Your NUVREN account</p>
        <h1 className="mt-4 font-display text-4xl tracking-[-.05em]">You&apos;re signed in.</h1>
        <p className="mt-4 text-sm text-silver/65">Signed in as <span className="text-pearl">{data.user.email}</span></p>
        {updated === "1" && <p role="status" className="mt-5 text-sm text-signal">Your password has been updated.</p>}
        {pageError === "signout" && <p role="alert" className="mt-5 text-sm text-red-200">We couldn&apos;t sign you out. Please try again.</p>}
        <form action={signOut} className="mt-8">
          <button type="submit" className="button-secondary">Sign out</button>
        </form>
      </div>
    </section>
  );
}
