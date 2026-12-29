import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { createClient } from "@/lib/supabase/server";

export default async function InquiriesPage() {
  const supabase = await createClient();
  const { data: inquiries, error } = await supabase
    .from("inquiries")
    .select("id, reference_code, name, organization, interest, status, assigned_to, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Unable to load inquiry list", { code: error.code });
    throw new Error("The inquiry list is temporarily unavailable.");
  }

  return (
    <>
      <PageHero eyebrow="Private operations" title="Inquiry management." intro="Review new business enquiries, track progress, and follow up with care." />
      <section className="container-shell py-12 md:py-16">
        <div className="mb-6 flex items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Lead desk</p>
            <h2 className="mt-3 font-display text-2xl tracking-tight">Recent enquiries</h2>
          </div>
          <p className="text-xs text-silver/50">Latest 100</p>
        </div>
        {!inquiries.length ? (
          <div className="card-outline p-8 text-sm text-silver/60">No enquiries have been received yet.</div>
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
                      <Link href={`/admin/inquiries/${inquiry.id}`} className="font-mono text-xs text-signal underline-offset-4 hover:underline">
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
