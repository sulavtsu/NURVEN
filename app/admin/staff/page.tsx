import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { getStaffAuthorization } from "@/lib/authz/server";
import { hasAnyRole } from "@/lib/authz/roles";
import { createClient } from "@/lib/supabase/server";
import { updateStaffProfile } from "@/app/staff/actions";

export const metadata: Metadata = {
  title: "Staff directory",
  description: "Manage NUVREN staff profiles and positions.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const authorization = await getStaffAuthorization();
  if (!authorization) redirect("/login");
  if (!hasAnyRole(authorization.roles, ["super_admin", "administrator"])) redirect("/staff");

  const supabase = await createClient();
  const { data: staff, error } = await supabase.rpc("list_staff_profiles");
  if (error) {
    console.error("Unable to load staff profiles", { code: error.code });
    throw new Error("The staff directory is temporarily unavailable.");
  }

  return (
    <>
      <PageHero
        eyebrow="Private operations / People"
        title="Staff directory."
        intro="Review staff accounts and maintain official names, positions, departments, and contact details."
      />
      <section className="container-shell pb-16 md:pb-24">
        {staff.length === 0 ? (
          <div className="card-outline p-6 text-sm text-silver/60">No active staff profiles are available.</div>
        ) : (
          <div className="grid gap-5">
            {staff.map((member) => (
              <details key={`${member.user_id}-${member.role}`} className="card-outline p-6">
                <summary className="cursor-pointer">
                  <div className="inline-flex max-w-[calc(100%-2rem)] flex-col align-top">
                    <span className="font-display text-xl text-pearl">{member.display_name || "Unnamed staff"}</span>
                    <span className="mt-1 text-xs text-signal">
                      {member.position || member.role.replaceAll("_", " ")}
                      {member.department ? ` · ${member.department}` : ""}
                    </span>
                  </div>
                </summary>
                <form action={updateStaffProfile} className="mt-6 grid gap-5 border-t rule pt-6 md:grid-cols-2">
                  <input type="hidden" name="userId" value={member.user_id} />
                  <label className="text-sm text-silver/70">
                    Display name
                    <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="displayName" required maxLength={100} defaultValue={member.display_name || ""} />
                  </label>
                  <label className="text-sm text-silver/70">
                    Position
                    <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="position" maxLength={100} defaultValue={member.position || ""} placeholder="e.g. Cybersecurity Analyst" />
                  </label>
                  <label className="text-sm text-silver/70">
                    Department
                    <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="department" maxLength={100} defaultValue={member.department || ""} placeholder="e.g. Engineering" />
                  </label>
                  <label className="text-sm text-silver/70">
                    Phone number
                    <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="phone" maxLength={30} defaultValue={member.phone || ""} />
                  </label>
                  <label className="md:col-span-2 text-sm text-silver/70">
                    Bio
                    <textarea className="mt-2 min-h-28 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="bio" maxLength={2000} defaultValue={member.bio || ""} />
                  </label>
                  <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-silver/45">Role: {member.role.replaceAll("_", " ")} · Joined {new Date(member.joined_at).toLocaleDateString()}</p>
                    <button type="submit" className="button-primary min-h-11 px-5">Save profile</button>
                  </div>
                </form>
              </details>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
