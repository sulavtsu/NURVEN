import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalHeading, PortalUnavailable } from "@/components/portal-ui";
import { getPortalSession } from "@/lib/authz/portal";
import { createClient } from "@/lib/supabase/server";
import { updateOwnStaffProfile } from "@/app/staff/actions";

export const metadata: Metadata = {
  title: "Staff profile",
  description: "Manage your NUVREN staff profile.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function StaffProfilePage() {
  const portal = await getPortalSession();
  if (portal.status === "signed_out") redirect("/login");
  if (portal.status === "inactive") redirect("/account");
  if (portal.status === "unavailable") {
    return <section className="container-shell py-12"><PortalUnavailable /></section>;
  }
  if (portal.roles.length === 0) redirect("/account");

  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("display_name, position, department, phone, bio, joined_at")
    .eq("user_id", portal.userId)
    .maybeSingle();

  if (error) {
    console.error("Unable to load staff profile", { code: error.code });
    throw new Error("Your staff profile is temporarily unavailable.");
  }

  return (
    <section className="container-shell py-12 md:py-16">
      <PortalHeading
        eyebrow="Staff workspace"
        title="My profile"
        intro="Keep your public staff identity and contact details up to date."
        email={portal.email}
      />
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/staff" className="button-secondary px-4">Staff home</Link>
        <Link href="/staff/tasks" className="button-secondary px-4">My tasks</Link>
        <Link href="/staff/reports" className="button-secondary px-4">Work reports</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="card-outline h-fit p-6">
          <div className="grid h-20 w-20 place-items-center rounded-full border border-signal/25 bg-signal/10 font-display text-3xl text-signal">
            {(profile?.display_name || portal.email || "NU").slice(0, 2).toUpperCase()}
          </div>
          <p className="mt-5 font-display text-xl">{profile?.display_name || "NUVREN Staff"}</p>
          <p className="mt-2 text-sm text-signal">{profile?.position || portal.roles.map((role) => role.replaceAll("_", " ")).join(", ")}</p>
          {profile?.department && <p className="mt-2 text-xs text-silver/50">{profile.department}</p>}
          {profile?.joined_at && (
            <p className="mt-5 text-xs text-silver/45">Joined {new Date(profile.joined_at).toLocaleDateString()}</p>
          )}
        </aside>

        <form action={updateOwnStaffProfile} className="card-outline grid gap-5 p-6 md:grid-cols-2">
          <label className="md:col-span-2 text-sm text-silver/70">
            Display name
            <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="displayName" required maxLength={100} defaultValue={profile?.display_name || ""} />
          </label>
          <label className="text-sm text-silver/70">
            Position
            <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-silver/60" value={profile?.position || portal.roles.map((role) => role.replaceAll("_", " ")).join(", ")} readOnly />
          </label>
          <label className="text-sm text-silver/70">
            Department
            <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-silver/60" value={profile?.department || "Not assigned"} readOnly />
          </label>
          <label className="md:col-span-2 text-sm text-silver/70">
            Phone number
            <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="phone" maxLength={30} defaultValue={profile?.phone || ""} />
          </label>
          <label className="md:col-span-2 text-sm text-silver/70">
            Bio
            <textarea className="mt-2 min-h-36 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="bio" maxLength={2000} defaultValue={profile?.bio || ""} />
          </label>
          <div className="md:col-span-2">
            <button type="submit" className="button-primary min-h-12 px-5">Save profile</button>
          </div>
        </form>
      </div>
    </section>
  );
}
