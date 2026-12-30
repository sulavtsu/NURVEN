import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import {
  FollowUpStatusForm,
  InquiryAssignmentForm,
  InquiryFollowUpForm,
  InquiryNoteForm,
  InquiryStatusForm,
  NotificationRetryForm,
} from "@/components/admin/inquiry-forms";
import { hasAnyRole } from "@/lib/authz/roles";
import { getStaffAuthorization } from "@/lib/authz/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const staffRoles = ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"] as const;
const managerRoles = ["super_admin", "administrator", "project_manager"] as const;
const adminRoles = ["super_admin", "administrator"] as const;

export default async function StaffInquiryDetailPage({ params }: PageProps<"/staff/inquiries/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();

  const authorization = await getStaffAuthorization();
  if (!authorization) redirect("/login");
  if (!hasAnyRole(authorization.roles, staffRoles)) notFound();
  const isManager = hasAnyRole(authorization.roles, managerRoles);
  const isAdministrator = hasAnyRole(authorization.roles, adminRoles);
  const supabase = await createClient();

  const [inquiryResult, notesResult, followUpsResult, outboxResult, staffResult] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id, reference_code, name, email, organization, interest, message, status, assigned_to, created_at")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("inquiry_notes")
      .select("id, body, created_at")
      .eq("inquiry_id", id)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("inquiry_follow_ups")
      .select("id, owner_id, due_at, status, summary, created_at")
      .eq("inquiry_id", id)
      .order("due_at", { ascending: true })
      .limit(100),
    isAdministrator
      ? supabase
          .from("notification_outbox")
          .select("id, status, attempt_count, last_attempt_at, last_error_code, sent_at")
          .eq("inquiry_id", id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    isAdministrator
      ? supabase.rpc("list_assignable_staff")
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (inquiryResult.error || notesResult.error || followUpsResult.error || outboxResult.error || staffResult.error) {
    console.error("Unable to load staff inquiry details", {
      inquiry: inquiryResult.error?.code,
      notes: notesResult.error?.code,
      followUps: followUpsResult.error?.code,
      outbox: outboxResult.error?.code,
      staff: staffResult.error?.code,
    });
    throw new Error("Inquiry details are temporarily unavailable.");
  }
  const inquiry = inquiryResult.data;
  if (!inquiry) notFound();

  return (
    <>
      <PageHero
        eyebrow="Staff workspace / Inquiry"
        title={inquiry.reference_code}
        intro={`${inquiry.name}${inquiry.organization ? ` · ${inquiry.organization}` : ""} · Received ${new Date(inquiry.created_at).toLocaleString()}`}
      />
      <section className="container-shell py-10 md:py-14">
        <Link href="/staff/inquiries" className="text-xs text-silver/55 underline underline-offset-4 hover:text-pearl">Back to inquiries</Link>
        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,.8fr)]">
          <div className="space-y-6">
            <section className="card-outline p-6 md:p-8">
              <p className="eyebrow">Inquiry</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div><p className="field-label">Email</p><a className="break-all text-sm text-pearl underline underline-offset-4" href={`mailto:${inquiry.email}`}>{inquiry.email}</a></div>
                <div><p className="field-label">Topic</p><p className="text-sm text-pearl">{inquiry.interest}</p></div>
              </div>
              <div className="mt-6 border-t rule pt-6">
                <p className="field-label">Message</p>
                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-silver/75">{inquiry.message}</p>
              </div>
            </section>

            <section className="card-outline p-6 md:p-8">
              <p className="eyebrow">Private staff notes</p>
              <InquiryNoteForm inquiryId={inquiry.id} />
              <div className="mt-7 space-y-4">
                {notesResult.data.map((note) => (
                  <article key={note.id} className="border-t rule pt-4">
                    <p className="text-xs leading-6 text-silver/80">{note.body}</p>
                    <p className="mt-2 text-[10px] text-silver/40">{new Date(note.created_at).toLocaleString()} · Staff note</p>
                  </article>
                ))}
                {!notesResult.data.length && <p className="border-t rule pt-4 text-xs text-silver/45">No private notes yet.</p>}
              </div>
            </section>

            <section className="card-outline p-6 md:p-8">
              <p className="eyebrow">Follow-up</p>
              <InquiryFollowUpForm inquiryId={inquiry.id} />
              <div className="mt-7 space-y-4">
                {followUpsResult.data.map((followUp) => (
                  <article key={followUp.id} className="flex flex-col gap-3 border-t rule pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-pearl">{followUp.summary}</p>
                      <p className="mt-1 text-xs text-silver/50">Due {new Date(followUp.due_at).toLocaleDateString()} · {followUp.status}</p>
                    </div>
                    {(followUp.owner_id === authorization.userId || isAdministrator) && (
                      <FollowUpStatusForm inquiryId={inquiry.id} followUpId={followUp.id} status={followUp.status} />
                    )}
                  </article>
                ))}
                {!followUpsResult.data.length && <p className="border-t rule pt-4 text-xs text-silver/45">No follow-ups scheduled.</p>}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="card-outline p-6">
              <p className="eyebrow">Lead controls</p>
              <div className="mt-5">
                {isManager
                  ? <InquiryStatusForm inquiryId={inquiry.id} status={inquiry.status} />
                  : <p className="text-sm text-silver/60">Status: {inquiry.status.replaceAll("_", " ")}. Project Managers and administrators can update it.</p>}
              </div>
              {isAdministrator && (
                <div className="mt-7 border-t rule pt-6">
                  <InquiryAssignmentForm inquiryId={inquiry.id} assignedTo={inquiry.assigned_to} staff={staffResult.data} />
                </div>
              )}
            </section>

            {isAdministrator && outboxResult.data && (
              <section className="card-outline p-6">
                <p className="eyebrow">Notification</p>
                <p className="mt-4 text-sm text-pearl">Status: {outboxResult.data.status}</p>
                <p className="mt-1 text-xs text-silver/50">Attempts: {outboxResult.data.attempt_count}</p>
                {outboxResult.data.last_attempt_at && <p className="mt-1 text-xs text-silver/50">Last attempt: {new Date(outboxResult.data.last_attempt_at).toLocaleString()}</p>}
                {outboxResult.data.last_error_code && <p className="mt-2 text-xs text-rose-300">Delivery issue: {outboxResult.data.last_error_code}</p>}
                {outboxResult.data.status !== "sent" && (
                  <div className="mt-4"><NotificationRetryForm outboxId={outboxResult.data.id} /></div>
                )}
              </section>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
