"use client";

import { useActionState } from "react";
import { ArrowRight, BriefcaseBusiness, UsersRound } from "lucide-react";
import { submitPortalAccessRequest } from "@/app/account/actions";
import {
  initialAccessRequestActionState,
} from "@/lib/access-requests/action-state";
import type { AccessRequestType } from "@/lib/access-requests/validation";

type Props = {
  requestType: AccessRequestType;
  pending: boolean;
  organizationName?: string;
};

function AccessRequestForm({ requestType, pending, organizationName }: Props) {
  const [state, action, isSubmitting] = useActionState(
    submitPortalAccessRequest,
    initialAccessRequestActionState,
  );
  const isClient = requestType === "client";

  return (
    <article className="card-outline flex min-h-full flex-col p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center border border-signal/20 bg-signal/5 text-signal">
          {isClient ? <BriefcaseBusiness size={18} /> : <UsersRound size={18} />}
        </span>
        <div>
          <p className="eyebrow">{isClient ? "Client access" : "Staff access"}</p>
          <h2 className="mt-1 font-display text-xl">
            {isClient ? "Request a client workspace" : "Request staff access"}
          </h2>
        </div>
      </div>
      <p className="mt-4 flex-1 text-sm leading-6 text-silver/60">
        {isClient
          ? "Tell us which organization you represent. An administrator will verify the request before linking your account."
          : "An administrator will review your request and choose an appropriate staff role. Requests never grant their own permissions."}
      </p>
      <form action={action} className="mt-5">
        <input type="hidden" name="requestType" value={requestType} />
        {isClient && (
          <label>
            <span className="field-label">Organization name *</span>
            <input
              className="field"
              name="organizationName"
              defaultValue={organizationName ?? ""}
              maxLength={200}
              required
              placeholder="Company or organization"
            />
          </label>
        )}
        {pending ? (
          <p role="status" className="mt-4 border border-signal/20 bg-signal/5 p-3 text-xs leading-5 text-signal">
            Your request is pending administrator review.
          </p>
        ) : (
          <button type="submit" disabled={isSubmitting} className="button-primary mt-4 w-full disabled:cursor-wait disabled:opacity-60">
            {isSubmitting ? "Sending request..." : isClient ? "Request client access" : "Request staff access"}
            <ArrowRight size={14} />
          </button>
        )}
        {state.message && (
          <p role={state.success ? "status" : "alert"} className={`mt-3 text-xs leading-5 ${state.success ? "text-signal" : "text-rose-300"}`}>
            {state.message}
          </p>
        )}
      </form>
    </article>
  );
}

export function AccessRequestOptions({
  requestsAvailable,
  requests,
}: {
  requestsAvailable: boolean;
  requests: { request_type: AccessRequestType; organization_name: string | null; status: string; review_note: string | null }[];
}) {
  if (!requestsAvailable) {
    return (
      <div role="status" className="card-outline p-5 text-sm leading-6 text-silver/65">
        Access requests are not connected to the database yet. Contact the site administrator to request client or staff access.
      </div>
    );
  }

  const pending = new Set(
    requests.filter((request) => request.status === "pending").map((request) => request.request_type),
  );
  const rejected = new Map(
    requests
      .filter((request) => request.status === "rejected")
      .map((request) => [request.request_type, request.review_note]),
  );

  return (
    <>
      {requests.some((request) => request.status === "approved") && (
        <p role="status" className="mb-5 border border-signal/20 bg-signal/5 p-4 text-sm text-signal">
          A request was approved. Sign out and sign in again to refresh your portal access.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <AccessRequestForm
            requestType="client"
            pending={pending.has("client")}
            organizationName={requests.find((request) => request.request_type === "client")?.organization_name ?? ""}
          />
          {rejected.has("client") && (
            <p className="mt-2 text-xs leading-5 text-silver/55">A previous client request was declined.{rejected.get("client") ? ` Note: ${rejected.get("client")}` : ""} You may send a new request if your details have changed.</p>
          )}
        </div>
        <div>
          <AccessRequestForm requestType="staff" pending={pending.has("staff")} />
          {rejected.has("staff") && (
            <p className="mt-2 text-xs leading-5 text-silver/55">A previous staff request was declined.{rejected.get("staff") ? ` Note: ${rejected.get("staff")}` : ""} You may send a new request if your details have changed.</p>
          )}
        </div>
      </div>
    </>
  );
}
