import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { getStaffAuthorization } from "@/lib/authz/server";
import { hasAnyRole } from "@/lib/authz/roles";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Staff inquiries",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const staffRoles = ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"] as const;

export default async function StaffInquiriesPage() {
  const authorization = await getStaffAuthorization();
  if (!authorization) redirect("/login");
  if (!hasAnyRole(authorization.roles, staffRoles)) redirect("/account");

  const supabase = await createClient();
  const { data: inquiries, error } = await supabase
    .from("inquiries")
    .select("id, reference_code, name, organization, interest, status, assigned_to, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Unable to load staff inquiries", { code: error.code });
    throw new Error("The staff inquiry desk is temporarily unavailable.");
  }

  return (
    <>
      <PageHero
        eyebrow="Staff workspace"
        title="Incoming inquiries."
        intro="New website requests appear here. Review the message, add private notes, and set follow-ups."
      />
      <section className="container-shell py-12 md:py-16">
        <div className="mb-6 flex items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Lead desk</p>
            <h2 className="mt-3 font-display text-2xl tracking-tight">Recent inquiries</h2>
          </div>
          <p className="text-xs text-silver/50">Latest 100</p>
        </div>
        {!inquiries.length ? (
          <div className="card-outline p-8 text-sm text-silver/60">No inquiries have been received yet.</div>
        ) : (
          <div className="overflow-x-auto border rule">
            <table className="w-full min-w-190 border-collapse text-left">
              <thead className="bg-midnight/70 text-[11px] uppercase tracking-[0.14em] text-silver/55">
                <tr>
                  <th scope="col" className="px-4 py-4 font-medium">Reference</th>
                  <th scope="col" className="px-4 py-4 font-medium">Contact</th>
                  <th scope="col" className="px-4 py-4 font-medium">Topic</th>
                  <th scope="col" className="px-4 py-4 font-medium">Status</th>
                  <th scope="col" className="px-4 py-4 font-medium">Owner</th>
                  <th scope="col" className="px-4 py-4 font-medium">Received</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inquiry) => (
                  <tr key={inquiry.id} className="border-t rule text-sm">
                    <td className="px-4 py-4">
                      <Link href={`/staff/inquiries/${inquiry.id}`} className="font-mono text-xs text-signal underline-offset-4 hover:underline">
                        {inquiry.reference_code}
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-pearl">{inquiry.name}</p>
                      {inquiry.organization && <p className="mt-1 text-xs text-silver/50">{inquiry.organization}</p>}
                    </td>
                    <td className="px-4 py-4 text-silver/65">{inquiry.interest}</td>
                    <td className="px-4 py-4 text-silver/65">{inquiry.status.replaceAll("_", " ")}</td>
                    <td className="px-4 py-4 text-xs text-silver/50">{inquiry.assigned_to ? "Assigned" : "Unassigned"}</td>
                    <td className="px-4 py-4 text-xs text-silver/50">{new Date(inquiry.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
