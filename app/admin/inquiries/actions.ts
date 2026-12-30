"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/authz/server";
import type { InquiryActionState } from "@/lib/inquiries/action-state";
import { attemptInquiryNotification } from "@/lib/inquiries/notifications";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const inquiryStatuses = ["new", "qualified", "in_progress", "won", "lost", "spam"] as const;
const followUpStatuses = ["open", "done", "cancelled"] as const;
type InquiryStatus = (typeof inquiryStatuses)[number];
type FollowUpStatus = (typeof followUpStatuses)[number];
const crmRoles = ["super_admin", "administrator", "project_manager"] as const;
const adminRoles = ["super_admin", "administrator"] as const;
const staffRoles = ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"] as const;

function isInquiryStatus(value: string): value is InquiryStatus {
  return inquiryStatuses.some((status) => status === value);
}

function isFollowUpStatus(value: string): value is FollowUpStatus {
  return followUpStatuses.some((status) => status === value);
}

function readText(formData: FormData, key: string, maxLength: number) {
  const raw = formData.get(key);
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  return value.length > 0 && value.length <= maxLength ? value : null;
}

function actionError(message: string): InquiryActionState {
  return { message, success: false };
}

function actionSuccess(message: string): InquiryActionState {
  return { message, success: true };
}

function logMutationFailure(message: string, code?: string) {
  console.error(message, { code });
}

export async function updateInquiryStatus(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  await requireStaffRole(crmRoles);
  const inquiryId = readText(formData, "inquiryId", 36);
  const status = readText(formData, "status", 20);
  if (!inquiryId || !uuidPattern.test(inquiryId) || !status || !isInquiryStatus(status)) {
    return actionError("Choose a valid inquiry status.");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_inquiry_status", {
    p_inquiry_id: inquiryId,
    p_status: status,
  });

  if (error) {
    logMutationFailure("Unable to update inquiry status", error?.code);
    return actionError("The inquiry status could not be updated. Check your access and try again.");
  }

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath("/staff/inquiries");
  revalidatePath(`/staff/inquiries/${inquiryId}`);
  return actionSuccess("Status updated.");
}

export async function assignInquiry(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  await requireStaffRole(adminRoles);
  const inquiryId = readText(formData, "inquiryId", 36);
  const assigneeId = formData.get("assignedTo");
  if (!inquiryId || !uuidPattern.test(inquiryId) || typeof assigneeId !== "string") {
    return actionError("Choose a valid inquiry and assignee.");
  }
  const assignedTo = assigneeId.trim() || null;
  if (assignedTo && !uuidPattern.test(assignedTo)) return actionError("Choose a valid team member.");

  const supabase = await createClient();
  if (assignedTo) {
    const { data: staff, error: staffError } = await supabase.rpc("list_assignable_staff");
    if (staffError) {
      logMutationFailure("Unable to load assignable staff", staffError.code);
      return actionError("Team assignments are temporarily unavailable.");
    }
    if (!staff.some((member) => member.user_id === assignedTo)) {
      return actionError("That team member cannot be assigned to this inquiry.");
    }
  }

  const { data, error } = await supabase
    .from("inquiries")
    .update({ assigned_to: assignedTo })
    .eq("id", inquiryId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    logMutationFailure("Unable to assign inquiry", error?.code);
    return actionError("The inquiry assignment could not be updated.");
  }

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath("/staff/inquiries");
  revalidatePath(`/staff/inquiries/${inquiryId}`);
  return actionSuccess("Assignment updated.");
}

export async function addInquiryNote(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  const authorization = await requireStaffRole(staffRoles);
  const inquiryId = readText(formData, "inquiryId", 36);
  const body = readText(formData, "body", 4000);
  if (!inquiryId || !uuidPattern.test(inquiryId) || !body) {
    return actionError("Enter a note of 1 to 4,000 characters.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("inquiry_notes").insert({
    inquiry_id: inquiryId,
    author_id: authorization.userId,
    body,
  });
  if (error) {
    logMutationFailure("Unable to add inquiry note", error.code);
    return actionError("The note could not be saved. Check your access and try again.");
  }

  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath(`/staff/inquiries/${inquiryId}`);
  return actionSuccess("Private note added.");
}

export async function addInquiryFollowUp(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  const authorization = await requireStaffRole(staffRoles);
  const inquiryId = readText(formData, "inquiryId", 36);
  const summary = readText(formData, "summary", 300);
  const dueDate = readText(formData, "dueDate", 10);
  if (!inquiryId || !uuidPattern.test(inquiryId) || !summary || !dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return actionError("Enter a follow-up summary and valid due date.");
  }
  const parsedDate = new Date(`${dueDate}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== dueDate) {
    return actionError("Enter a valid follow-up date.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("inquiry_follow_ups").insert({
    inquiry_id: inquiryId,
    owner_id: authorization.userId,
    due_at: `${dueDate}T00:00:00.000Z`,
    summary,
  });
  if (error) {
    logMutationFailure("Unable to add inquiry follow-up", error.code);
    return actionError("The follow-up could not be saved. Check your access and try again.");
  }

  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath(`/staff/inquiries/${inquiryId}`);
  return actionSuccess("Follow-up scheduled.");
}

export async function updateInquiryFollowUp(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  await requireStaffRole(staffRoles);
  const followUpId = readText(formData, "followUpId", 36);
  const inquiryId = readText(formData, "inquiryId", 36);
  const status = readText(formData, "status", 20);
  if (
    !followUpId || !uuidPattern.test(followUpId) ||
    !inquiryId || !uuidPattern.test(inquiryId) ||
    !status || !isFollowUpStatus(status)
  ) {
    return actionError("Choose a valid follow-up status.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_follow_ups")
    .update({
      status,
      completed_at: status === "done" ? new Date().toISOString() : null,
    })
    .eq("id", followUpId)
    .eq("inquiry_id", inquiryId)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    logMutationFailure("Unable to update inquiry follow-up", error?.code);
    return actionError("The follow-up could not be updated. Check your access and try again.");
  }

  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath(`/staff/inquiries/${inquiryId}`);
  return actionSuccess("Follow-up updated.");
}

export async function retryInquiryNotification(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  await requireStaffRole(adminRoles);
  const outboxId = readText(formData, "outboxId", 36);
  if (!outboxId || !uuidPattern.test(outboxId)) return actionError("Choose a valid notification.");

  const admin = createAdminClient();
  if (!admin) {
    console.error("Inquiry notification retry is not configured");
    return actionError("Notification retry is not configured on this deployment.");
  }

  let outcome: Awaited<ReturnType<typeof attemptInquiryNotification>>;
  try {
    outcome = await attemptInquiryNotification(admin, outboxId);
  } catch (error) {
    console.error("Manual inquiry notification retry failed", {
      error: error instanceof Error ? error.name : "UnknownError",
    });
    return actionError("Notification delivery failed. The inquiry remains saved for another retry.");
  }
  revalidatePath("/admin/inquiries");
  if (outcome === "sent") return actionSuccess("Notification sent.");
  if (outcome === "not_claimed") return actionError("This notification is already sent or currently being processed.");
  return actionError("Notification delivery failed. The inquiry remains saved for another retry.");
}
