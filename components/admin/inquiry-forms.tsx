"use client";

import { useActionState } from "react";
import {
  addInquiryFollowUp,
  addInquiryNote,
  assignInquiry,
  retryInquiryNotification,
  updateInquiryFollowUp,
  updateInquiryStatus,
} from "@/app/admin/inquiries/actions";
import { initialInquiryActionState } from "@/lib/inquiries/action-state";

type StaffMember = { user_id: string; display_name: string; role: string };
type InquiryStatus = "new" | "qualified" | "in_progress" | "won" | "lost" | "spam";
type FollowUpStatus = "open" | "done" | "cancelled";

function Feedback({ message, success }: { message: string; success: boolean }) {
  if (!message) return null;
  return <p role={success ? "status" : "alert"} className={`mt-3 text-xs ${success ? "text-signal" : "text-rose-300"}`}>{message}</p>;
}

export function InquiryStatusForm({ inquiryId, status }: { inquiryId: string; status: InquiryStatus }) {
  const [state, action, pending] = useActionState(updateInquiryStatus, initialInquiryActionState);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <label className="min-w-44 flex-1">
        <span className="field-label">Lead status</span>
        <select className="field" name="status" defaultValue={status}>
          <option value="new">New</option>
          <option value="qualified">Qualified</option>
          <option value="in_progress">In progress</option>
          <option value="won">Won</option>
          <option value="lost">Lost</option>
          <option value="spam">Spam</option>
        </select>
      </label>
      <button className="button-secondary min-h-11 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>
        {pending ? "Saving..." : "Update status"}
      </button>
      <div className="w-full"><Feedback {...state} /></div>
    </form>
  );
}

export function InquiryAssignmentForm({
  inquiryId,
  assignedTo,
  staff,
}: {
  inquiryId: string;
  assignedTo: string | null;
  staff: StaffMember[];
}) {
  const [state, action, pending] = useActionState(assignInquiry, initialInquiryActionState);
  return (
    <form action={action}>
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <label>
        <span className="field-label">Assigned team member</span>
        <select className="field" name="assignedTo" defaultValue={assignedTo ?? ""}>
          <option value="">Unassigned</option>
          {staff.map((member) => (
            <option key={member.user_id} value={member.user_id}>
              {member.display_name} · {member.role.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
      <button className="button-secondary mt-3 min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save assignment"}
      </button>
      {!staff.length && <p className="mt-2 text-xs text-silver/50">No assignable staff accounts are available.</p>}
      <Feedback {...state} />
    </form>
  );
}

export function InquiryNoteForm({ inquiryId }: { inquiryId: string }) {
  const [state, action, pending] = useActionState(addInquiryNote, initialInquiryActionState);
  return (
    <form action={action} className="mt-5">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <label>
        <span className="field-label">Add a private note</span>
        <textarea className="field min-h-28 resize-y" name="body" maxLength={4000} required placeholder="Visible only to authorized staff." />
      </label>
      <button className="button-secondary mt-3 min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>
        {pending ? "Saving..." : "Add private note"}
      </button>
      <Feedback {...state} />
    </form>
  );
}

export function InquiryFollowUpForm({ inquiryId }: { inquiryId: string }) {
  const [state, action, pending] = useActionState(addInquiryFollowUp, initialInquiryActionState);
  return (
    <form action={action} className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto]">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <label>
        <span className="field-label">Follow-up reminder</span>
        <input className="field" name="summary" maxLength={300} required placeholder="What needs to happen?" />
      </label>
      <label>
        <span className="field-label">Due date</span>
        <input className="field" name="dueDate" type="date" required />
      </label>
      <div className="sm:col-span-2">
        <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>
          {pending ? "Saving..." : "Schedule follow-up"}
        </button>
        <Feedback {...state} />
      </div>
    </form>
  );
}

export function FollowUpStatusForm({
  inquiryId,
  followUpId,
  status,
}: {
  inquiryId: string;
  followUpId: string;
  status: FollowUpStatus;
}) {
  const [state, action, pending] = useActionState(updateInquiryFollowUp, initialInquiryActionState);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <input type="hidden" name="followUpId" value={followUpId} />
      <select className="field min-h-9 py-1 text-xs" name="status" defaultValue={status} aria-label="Follow-up status">
        <option value="open">Open</option>
        <option value="done">Done</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <button className="button-secondary min-h-9 px-3 text-xs disabled:opacity-50" type="submit" disabled={pending}>
        Save
      </button>
      <Feedback {...state} />
    </form>
  );
}

export function NotificationRetryForm({ outboxId }: { outboxId: string }) {
  const [state, action, pending] = useActionState(retryInquiryNotification, initialInquiryActionState);
  return (
    <form action={action}>
      <input type="hidden" name="outboxId" value={outboxId} />
      <button className="button-secondary min-h-9 px-3 text-xs disabled:opacity-50" type="submit" disabled={pending}>
        {pending ? "Sending..." : "Retry notification"}
      </button>
      <Feedback {...state} />
    </form>
  );
}
