import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalHeading, PortalUnavailable } from "@/components/portal-ui";
import { hasAnyRole } from "@/lib/authz/roles";
import { getPortalSession } from "@/lib/authz/portal";
import { createClient } from "@/lib/supabase/server";
import { submitWorkReport, reviewWorkReport } from "@/app/staff/actions";

export const metadata: Metadata = {
  title: "Work reports",
  description: "Staff work reports and management reviews.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const managerRoles = ["super_admin", "administrator", "project_manager"] as const;

export default async function StaffReportsPage() {
  const portal = await getPortalSession();
  if (portal.status === "signed_out") redirect("/login");
  if (portal.status === "inactive") redirect("/account");
  if (portal.status === "unavailable") {
    return <section className="container-shell py-12"><PortalUnavailable /></section>;
  }
  if (portal.roles.length === 0) redirect("/account");

  const supabase = await createClient();
  const isManager = hasAnyRole(portal.roles, managerRoles);
  const today = new Date();
  const defaultEnd = today.toISOString().slice(0, 10);
  const defaultStart = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { data: reports, error } = await supabase
    .from("work_reports")
    .select("id, author_id, period_start, period_end, summary, achievements, blockers, next_steps, status, review_note, reviewed_by, reviewed_at, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error("Unable to load work reports", { code: error.code });
    throw new Error("The work report workspace is temporarily unavailable.");
  }

  return (
    <section className="container-shell py-12 md:py-16">
      <PortalHeading
        eyebrow="Staff workspace"
        title="Work reports"
        intro="Submit progress, challenges, achievements, and next steps for manager review."
        email={portal.email}
      />
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/staff" className="button-secondary px-4">Staff home</Link>
        <Link href="/staff/tasks" className="button-secondary px-4">My tasks</Link>
      </div>

      <details className="card-outline mb-8 p-6" open>
        <summary className="cursor-pointer font-display text-xl">Submit work report</summary>
        <form action={submitWorkReport} className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="text-sm text-silver/70">
            Period start
            <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="periodStart" type="date" required defaultValue={defaultStart} />
          </label>
          <label className="text-sm text-silver/70">
            Period end
            <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="periodEnd" type="date" required defaultValue={defaultEnd} />
          </label>
          <label className="md:col-span-2 text-sm text-silver/70">
            Summary
            <textarea className="mt-2 min-h-24 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="summary" required maxLength={4000} />
          </label>
          <label className="md:col-span-2 text-sm text-silver/70">
            Achievements
            <textarea className="mt-2 min-h-24 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="achievements" required maxLength={4000} />
          </label>
          <label className="text-sm text-silver/70">
            Blockers
            <textarea className="mt-2 min-h-24 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="blockers" maxLength={4000} />
          </label>
          <label className="text-sm text-silver/70">
            Next steps
            <textarea className="mt-2 min-h-24 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="nextSteps" maxLength={4000} />
          </label>
          <div>
            <button type="submit" className="button-primary min-h-12 px-5">Submit report</button>
          </div>
        </form>
      </details>

      {reports.length === 0 ? (
        <div className="card-outline p-8 text-sm text-silver/60">No work reports have been submitted.</div>
      ) : (
        <div className="grid gap-5">
          {reports.map((report) => (
            <article key={report.id} className="card-outline p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">Report period</p>
                  <h2 className="mt-2 font-display text-xl">{report.period_start} — {report.period_end}</h2>
                </div>
                <span className="border border-signal/20 bg-signal/5 px-3 py-1.5 text-xs text-signal">{report.status.replaceAll("_", " ")}</span>
              </div>
              <dl className="mt-6 grid gap-5 md:grid-cols-2">
                <div><dt className="text-xs uppercase tracking-wider text-silver/45">Summary</dt><dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-silver/65">{report.summary}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-silver/45">Achievements</dt><dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-silver/65">{report.achievements}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-silver/45">Blockers</dt><dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-silver/65">{report.blockers || "None reported"}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-silver/45">Next steps</dt><dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-silver/65">{report.next_steps || "None reported"}</dd></div>
              </dl>
              {report.review_note && (
                <p className="mt-5 border-l border-signal/30 pl-3 text-sm text-silver/55">Manager review: {report.review_note}</p>
              )}
              {isManager && report.status === "submitted" && (
                <form action={reviewWorkReport} className="mt-6 grid gap-3 border-t rule pt-5 md:grid-cols-[180px_1fr_auto] md:items-end">
                  <input type="hidden" name="reportId" value={report.id} />
                  <label className="text-xs text-silver/60">
                    Decision
                    <select className="mt-2 w-full border border-white/10 bg-midnight px-3 py-2.5 text-sm text-pearl" name="decision" defaultValue="approved">
                      <option value="approved">Approve</option>
                      <option value="revision_required">Request revision</option>
                    </select>
                  </label>
                  <label className="text-xs text-silver/60">
                    Review note
                    <input className="mt-2 w-full border border-white/10 bg-midnight px-3 py-2.5 text-sm text-pearl" name="reviewNote" maxLength={4000} />
                  </label>
                  <button type="submit" className="button-secondary min-h-11 px-4">Save review</button>
                </form>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
