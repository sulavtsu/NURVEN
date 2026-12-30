"use client";

import { useActionState } from "react";
import {
  approveClientAccessRequest,
  approveStaffAccessRequest,
  rejectPortalAccessRequest,
} from "@/app/admin/access-requests/actions";
import type { AccessRequestActionState } from "@/lib/access-requests/action-state";
import { initialAccessRequestActionState } from "@/lib/access-requests/action-state";

export type AdminAccessRequest = {
  id: string;
  user_id: string;
  email: string;
  request_type: "client" | "staff";
  organization_name: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  reviewed_at: string | null;
  review_note: string | null;
};

type ClientOrganization = { id: string; name: string };

function Feedback({ state }: { state: AccessRequestActionState }) {
  if (!state.message) return null;
  return <p role={state.success ? "status" : "alert"} className={`mt-3 text-xs leading-5 ${state.success ? "text-signal" : "text-rose-300"}`}>{state.message}</p>;
}

function StaffApprovalForm({ requestId, ownRequest }: { requestId: string; ownRequest: boolean }) {
  const [state, action, pending] = useActionState(approveStaffAccessRequest, initialAccessRequestActionState);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_auto]">
      <input type="hidden" name="requestId" value={requestId} />
      <label>
        <span className="field-label">Assign staff role</span>
        <select className="field" name="role" defaultValue="" required>
          <option value="" disabled>Choose an appropriate role</option>
          <option value="project_manager">Project Manager</option>
          <option value="content_manager">Content Manager</option>
          <option value="hr_manager">HR Manager</option>
          <option value="developer">Developer</option>
        </select>
      </label>
      <button className="button-primary self-end min-h-11 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending || ownRequest}>
        {pending ? "Approving..." : "Approve & assign"}
      </button>
      <div className="sm:col-span-2"><Feedback state={state} /></div>
    </form>
  );
}

function ClientApprovalForm({
  requestId,
  organizations,
  ownRequest,
}: {
  requestId: string;
  organizations: ClientOrganization[];
  ownRequest: boolean;
}) {
  const [state, action, pending] = useActionState(approveClientAccessRequest, initialAccessRequestActionState);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_auto]">
      <input type="hidden" name="requestId" value={requestId} />
      <label>
        <span className="field-label">Link to organization</span>
        <select className="field" name="clientId" defaultValue="new" required>
          <option value="new">Create new organization from request</option>
          {organizations.map((organization) => (
            <option key={organization.id} value={organization.id}>{organization.name}</option>
          ))}
        </select>
      </label>
      <button className="button-primary self-end min-h-11 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending || ownRequest}>
        {pending ? "Approving..." : "Approve & link"}
      </button>
      <div className="sm:col-span-2"><Feedback state={state} /></div>
    </form>
  );
}

function RejectForm({ requestId, ownRequest }: { requestId: string; ownRequest: boolean }) {
  const [state, action, pending] = useActionState(rejectPortalAccessRequest, initialAccessRequestActionState);
  return (
    <form action={action} className="mt-4 border-t rule pt-4">
      <input type="hidden" name="requestId" value={requestId} />
      <label>
        <span className="field-label">Decline note (optional)</span>
        <input className="field" name="reviewNote" maxLength={500} placeholder="Brief reason for the requester" />
      </label>
      <button className="button-secondary mt-3 min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending || ownRequest}>
        {pending ? "Saving..." : "Decline request"}
      </button>
      <Feedback state={state} />
    </form>
  );
}

export function AccessRequestManagement({
  requests,
  organizations,
  currentUserId,
}: {
  requests: AdminAccessRequest[];
  organizations: ClientOrganization[];
  currentUserId: string;
}) {
  const pendingRequests = requests.filter((request) => request.status === "pending");
  const reviewedRequests = requests.filter((request) => request.status !== "pending");

  return (
    <section className="container-shell pb-16 md:pb-24">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Administrator queue</p>
          <h2 className="mt-2 font-display text-2xl">Pending requests</h2>
        </div>
        <p className="text-xs text-silver/50">{pendingRequests.length} awaiting review</p>
      </div>
      {pendingRequests.length === 0 ? (
        <div className="card-outline p-6 text-sm text-silver/60">There are no pending access requests.</div>
      ) : (
        <div className="space-y-4">
          {pendingRequests.map((request) => (
            <article key={request.id} className="card-outline p-5 md:p-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">{request.request_type === "client" ? "Client access request" : "Staff access request"}</p>
                  <h3 className="mt-2 font-display text-xl">{request.email}</h3>
                  {request.organization_name && <p className="mt-1 text-sm text-silver/65">Organization: {request.organization_name}</p>}
                </div>
                <time className="text-xs text-silver/45" dateTime={request.created_at}>{new Date(request.created_at).toLocaleString()}</time>
              </div>
              {request.request_type === "staff"
                ? <StaffApprovalForm requestId={request.id} ownRequest={request.user_id === currentUserId} />
                : <ClientApprovalForm requestId={request.id} organizations={organizations} ownRequest={request.user_id === currentUserId} />}
              {request.user_id === currentUserId && (
                <p role="alert" className="mt-3 text-xs leading-5 text-amber-300">
                  You cannot approve or decline your own access request. Another active administrator must review it.
                </p>
              )}
              <RejectForm requestId={request.id} ownRequest={request.user_id === currentUserId} />
            </article>
          ))}
        </div>
      )}
      {reviewedRequests.length > 0 && (
        <div className="mt-12">
          <p className="eyebrow">History</p>
          <h2 className="mt-2 font-display text-2xl">Recently reviewed</h2>
          <div className="mt-5 divide-y divide-white/10 border-y rule">
            {reviewedRequests.map((request) => (
              <article key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="text-sm text-pearl">{request.email}</p>
                  <p className="mt-1 text-xs text-silver/50">
                    {request.request_type === "client" ? "Client" : "Staff"} request
                    {request.organization_name ? ` · ${request.organization_name}` : ""}
                  </p>
                </div>
                <span className={`text-xs ${request.status === "approved" ? "text-signal" : "text-silver/50"}`}>
                  {request.status === "approved" ? "Approved" : "Declined"}
                </span>
                {request.review_note && <p className="w-full text-xs leading-5 text-silver/50">Review note: {request.review_note}</p>}
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
