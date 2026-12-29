"use client";

import { useActionState } from "react";
import {
  addInterviewNote,
  reviewApplicationCv,
  saveJobOpening,
  updateApplicationStatus,
} from "@/app/admin/careers/actions";
import { initialCareerActionState } from "@/lib/careers/action-state";
import type { Database } from "@/lib/supabase/database.types";

type JobOpening = Database["public"]["Tables"]["job_openings"]["Row"];
type Application = Pick<
  Database["public"]["Tables"]["applications"]["Row"],
  | "id"
  | "reference_code"
  | "opening_id"
  | "name"
  | "email"
  | "area_of_interest"
  | "message"
  | "cv_path"
  | "cv_scan_status"
  | "status"
  | "created_at"
  | "updated_at"
>;
type ApplicationEvent = Database["public"]["Tables"]["application_events"]["Row"];
type InterviewNote = Database["public"]["Tables"]["interview_notes"]["Row"];

function ActionMessage({ message, success }: { message: string; success: boolean }) {
  if (!message) return null;
  return <p role={success ? "status" : "alert"} className={`text-xs ${success ? "text-signal" : "text-rose-300"}`}>{message}</p>;
}

function JobOpeningForm({ opening }: { opening?: JobOpening }) {
  const [state, action, pending] = useActionState(saveJobOpening, initialCareerActionState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={opening?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="field-label">Slug *</span><input className="field" name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={opening?.slug ?? ""} /></label>
        <label><span className="field-label">Title *</span><input className="field" name="title" required minLength={3} maxLength={120} defaultValue={opening?.title ?? ""} /></label>
        <label><span className="field-label">Department</span><input className="field" name="department" maxLength={100} defaultValue={opening?.department ?? ""} /></label>
        <label><span className="field-label">Location</span><input className="field" name="location" maxLength={120} defaultValue={opening?.location ?? ""} /></label>
        <label><span className="field-label">Employment type</span>
          <select className="field" name="employment_type" defaultValue={opening?.employment_type ?? "full_time"}>
            <option value="full_time">Full-time</option><option value="part_time">Part-time</option><option value="contract">Contract</option><option value="internship">Internship</option>
          </select>
        </label>
        <label><span className="field-label">Status</span>
          <select className="field" name="status" defaultValue={opening?.status ?? "draft"}>
            <option value="draft">Draft</option><option value="open">Open</option><option value="closed">Closed</option>
          </select>
        </label>
        <label><span className="field-label">Closing date (UTC, optional)</span><input className="field" type="date" name="closes_at" defaultValue={opening?.closes_at?.slice(0, 10) ?? ""} /></label>
      </div>
      <label><span className="field-label">Description *</span><textarea className="field min-h-32 resize-y" name="description" required maxLength={12000} defaultValue={opening?.description ?? ""} /></label>
      <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>{pending ? "Saving..." : opening ? "Save opening" : "Create opening"}</button>
      <ActionMessage message={state.message} success={state.success} />
    </form>
  );
}

function ApplicationStatusForm({ application }: { application: Application }) {
  const [state, action, pending] = useActionState(updateApplicationStatus, initialCareerActionState);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="applicationId" value={application.id} />
      <label className="min-w-44 flex-1"><span className="field-label">Application status</span>
        <select className="field" name="status" defaultValue={application.status}>
          <option value="received">Received</option><option value="reviewing">Reviewing</option><option value="interview">Interview</option><option value="offer">Offer</option><option value="rejected">Rejected</option><option value="withdrawn">Withdrawn</option>
        </select>
      </label>
      <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>{pending ? "Saving..." : "Update status"}</button>
      <ActionMessage message={state.message} success={state.success} />
    </form>
  );
}

function CvReviewForm({ application }: { application: Application }) {
  const [state, action, pending] = useActionState(reviewApplicationCv, initialCareerActionState);
  if (!application.cv_path) return <p className="text-xs text-silver/50">No CV was uploaded.</p>;
  return (
    <div className="space-y-3">
      <p className="text-xs text-silver/55">CV review: <span className="text-pearl">{application.cv_scan_status.replaceAll("_", " ")}</span></p>
      <a className="text-xs text-signal underline underline-offset-4" href={`/api/admin/careers/${application.id}/cv`}>Download CV as attachment</a>
      <p className="text-xs leading-5 text-amber-100/70">This file has not been automatically scanned. Download it only to an approved isolated malware-scanning environment. Do not open it before scanning.</p>
      <form action={action} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="applicationId" value={application.id} />
        <label className="min-w-44 flex-1"><span className="field-label">Manual review result</span>
          <select className="field" name="cvScanStatus" required defaultValue={application.cv_scan_status === "pending" ? "" : application.cv_scan_status}>
            {application.cv_scan_status === "pending" && <option value="" disabled>Choose after scanning</option>}
            <option value="clean">Scanned and clean</option><option value="rejected">Rejected / quarantine</option>
          </select>
        </label>
        <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>{pending ? "Saving..." : "Record review"}</button>
        <ActionMessage message={state.message} success={state.success} />
      </form>
    </div>
  );
}

function InterviewNoteForm({ applicationId }: { applicationId: string }) {
  const [state, action, pending] = useActionState(addInterviewNote, initialCareerActionState);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="applicationId" value={applicationId} />
      <label><span className="field-label">Private interview note</span><textarea className="field min-h-20 resize-y" name="body" maxLength={4000} required /></label>
      <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>{pending ? "Saving..." : "Add private note"}</button>
      <ActionMessage message={state.message} success={state.success} />
    </form>
  );
}

export function CareerManagement({
  openings,
  applications,
  events,
  notes,
}: {
  openings: JobOpening[];
  applications: Application[];
  events: ApplicationEvent[];
  notes: InterviewNote[];
}) {
  return (
    <section className="container-shell space-y-14 py-12 md:py-16">
      <div>
        <div className="mb-6"><p className="eyebrow">Hiring pipeline</p><h2 className="mt-3 font-display text-2xl">Job openings</h2></div>
        <div className="space-y-5">
          <article className="card-outline p-5 md:p-7"><h3 className="mb-5 font-display text-lg">Add an opening</h3><JobOpeningForm /></article>
          {openings.map((opening) => <article key={opening.id} className="card-outline p-5 md:p-7">
            <h3 className="mb-5 font-display text-lg">{opening.title} <span className="ml-2 font-mono text-[10px] text-silver/45">{opening.status}</span></h3>
            <JobOpeningForm opening={opening} />
          </article>)}
        </div>
      </div>

      <div>
        <div className="mb-6 flex items-end justify-between gap-5">
          <div><p className="eyebrow">Applicant records</p><h2 className="mt-3 font-display text-2xl">Recent applications</h2></div>
          <p className="text-xs text-silver/50">Latest 100</p>
        </div>
        {!applications.length ? <div className="card-outline p-8 text-sm text-silver/60">No applications have been received yet.</div> : (
          <div className="space-y-5">
            {applications.map((application) => {
              const opening = openings.find((item) => item.id === application.opening_id);
              const applicationEvents = events.filter((event) => event.application_id === application.id);
              const applicationNotes = notes.filter((note) => note.application_id === application.id);
              return <article key={application.id} className="card-outline space-y-6 p-5 md:p-7">
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="font-mono text-xs text-signal">{application.reference_code}</p><h3 className="mt-2 font-display text-xl">{application.name}</h3><a className="mt-1 inline-block text-sm text-silver/65 underline underline-offset-4" href={`mailto:${application.email}`}>{application.email}</a></div>
                  <p className="text-xs text-silver/50">{new Date(application.created_at).toLocaleString()}</p>
                </header>
                <div className="grid gap-4 text-sm sm:grid-cols-2">
                  <p><span className="field-label">Area of interest</span><span className="text-silver/70">{application.area_of_interest}</span></p>
                  <p><span className="field-label">Opening</span><span className="text-silver/70">{opening?.title ?? "General interest"}</span></p>
                  <p className="sm:col-span-2"><span className="field-label">Message</span><span className="whitespace-pre-wrap text-silver/70">{application.message}</span></p>
                </div>
                <ApplicationStatusForm application={application} />
                <CvReviewForm application={application} />
                <div className="grid gap-6 border-t rule pt-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase tracking-[0.14em] text-silver/55">Private notes</h4>
                    {applicationNotes.map((note) => <p key={note.id} className="border-l border-silver/20 pl-3 text-xs leading-5 text-silver/65"><span className="mb-1 block text-[10px] text-silver/40">{new Date(note.created_at).toLocaleString()}</span>{note.body}</p>)}
                    <InterviewNoteForm applicationId={application.id} />
                  </div>
                  <div>
                    <h4 className="mb-3 text-xs uppercase tracking-[0.14em] text-silver/55">Activity</h4>
                    {applicationEvents.map((event) => <p key={event.id} className="mb-2 text-xs text-silver/60">{event.event_type.replaceAll("_", " ")}{event.from_value ? `: ${event.from_value} → ${event.to_value}` : event.to_value ? `: ${event.to_value}` : ""} <span className="text-silver/35">· {new Date(event.created_at).toLocaleString()}</span></p>)}
                  </div>
                </div>
              </article>;
            })}
          </div>
        )}
      </div>
    </section>
  );
}
