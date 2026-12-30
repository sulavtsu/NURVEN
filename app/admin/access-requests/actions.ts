"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/authz/server";
import type { AccessRequestActionState } from "@/lib/access-requests/action-state";
import { isRequestableStaffRole } from "@/lib/access-requests/validation";
import { createClient } from "@/lib/supabase/server";

const adminRoles = ["super_admin", "administrator"] as const;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function failure(message: string): AccessRequestActionState {
  return { message, success: false };
}

function readRequestId(formData: FormData) {
  const raw = formData.get("requestId");
  return typeof raw === "string" && uuidPattern.test(raw) ? raw : null;
}

function readReviewNote(formData: FormData) {
  const raw = formData.get("reviewNote");
  if (typeof raw !== "string") return null;
  const note = raw.trim();
  return note.length <= 500 ? note || null : undefined;
}

function supabaseErrorMessage(error: { code?: string; message?: string } | null) {
  if (!error) return "An unknown database error occurred.";
  const message = error.message?.trim();
  return message ? `${error.code ? `${error.code}: ` : ""}${message}` : "The database returned an unknown error.";
}

export async function approveStaffAccessRequest(
  _previous: AccessRequestActionState,
  formData: FormData,
): Promise<AccessRequestActionState> {
  const authorization = await requireStaffRole(adminRoles);
  const requestId = readRequestId(formData);
  const role = formData.get("role");
  const reviewNote = readReviewNote(formData);
  if (!requestId || typeof role !== "string" || !isRequestableStaffRole(role)) {
    return failure("Choose a valid request and staff role.");
  }
  if (reviewNote === undefined) return failure("Review note must be 500 characters or less.");

  const supabase = await createClient();
  const { data: request, error: requestError } = await supabase
    .from("portal_access_requests")
    .select("user_id, status")
    .eq("id", requestId)
    .eq("request_type", "staff")
    .maybeSingle();
  if (requestError) return failure("The access request could not be verified.");
  if (!request || request.status !== "pending") return failure("This request is no longer pending.");
  if (request.user_id === authorization.userId) {
    return failure("You cannot approve or decline your own access request. Another active administrator must review it.");
  }
  const { error } = await supabase.rpc("review_staff_access_request", {
    p_request_id: requestId,
    p_role: role,
    p_review_note: reviewNote,
  });
  if (error) {
    console.error("Unable to approve staff access request", {
      code: error.code,
      message: error.message,
    });
    return failure(`Staff access could not be approved. ${supabaseErrorMessage(error)}`);
  }

  revalidatePath("/admin/access-requests");
  revalidatePath("/admin");
  revalidatePath("/staff");
  revalidatePath("/account");
  return { message: "Staff role assigned and request approved.", success: true };
}

export async function approveClientAccessRequest(
  _previous: AccessRequestActionState,
  formData: FormData,
): Promise<AccessRequestActionState> {
  const authorization = await requireStaffRole(adminRoles);
  const requestId = readRequestId(formData);
  const rawClientId = formData.get("clientId");
  const reviewNote = readReviewNote(formData);
  if (!requestId || typeof rawClientId !== "string") return failure("Choose a valid client request.");
  const selectedClient = rawClientId.trim();
  if (!selectedClient) return failure("Choose an existing organization or create a new one.");
  const clientId = selectedClient === "new" ? "" : selectedClient;
  if (clientId && !uuidPattern.test(clientId)) return failure("Choose a valid existing organization.");
  if (reviewNote === undefined) return failure("Review note must be 500 characters or less.");

  const supabase = await createClient();
  const { data: request, error: requestError } = await supabase
    .from("portal_access_requests")
    .select("user_id, status")
    .eq("id", requestId)
    .eq("request_type", "client")
    .maybeSingle();
  if (requestError) return failure("The access request could not be verified.");
  if (!request || request.status !== "pending") return failure("This request is no longer pending.");
  if (request.user_id === authorization.userId) {
    return failure("You cannot approve or decline your own access request. Another active administrator must review it.");
  }
  const { error } = await supabase.rpc("review_client_access_request", {
    p_request_id: requestId,
    p_client_id: clientId || null,
    p_review_note: reviewNote,
  });
  if (error) {
    console.error("Unable to approve client access request", {
      code: error.code,
      message: error.message,
    });
    return failure(`Client access could not be approved. ${supabaseErrorMessage(error)}`);
  }

  revalidatePath("/admin/access-requests");
  revalidatePath("/admin");
  revalidatePath("/client");
  revalidatePath("/account");
  return { message: "Client organization membership created and request approved.", success: true };
}

export async function rejectPortalAccessRequest(
  _previous: AccessRequestActionState,
  formData: FormData,
): Promise<AccessRequestActionState> {
  const authorization = await requireStaffRole(adminRoles);
  const requestId = readRequestId(formData);
  const reviewNote = readReviewNote(formData);
  if (!requestId) return failure("Choose a valid access request.");
  if (reviewNote === undefined) return failure("Review note must be 500 characters or less.");

  const supabase = await createClient();
  const { data: request, error: requestError } = await supabase
    .from("portal_access_requests")
    .select("user_id, status")
    .eq("id", requestId)
    .maybeSingle();
  if (requestError) return failure("The access request could not be verified.");
  if (!request || request.status !== "pending") return failure("This request is no longer pending.");
  if (request.user_id === authorization.userId) {
    return failure("You cannot approve or decline your own access request. Another active administrator must review it.");
  }
  const { error } = await supabase.rpc("reject_portal_access_request", {
    p_request_id: requestId,
    p_review_note: reviewNote,
  });
  if (error) {
    console.error("Unable to reject portal access request", { code: error.code });
    return failure("The request could not be rejected. It may already be handled.");
  }

  revalidatePath("/admin/access-requests");
  revalidatePath("/account");
  return { message: "Access request declined.", success: true };
}
