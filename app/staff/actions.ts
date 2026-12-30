"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/authz/server";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const managerRoles = ["super_admin", "administrator", "project_manager"] as const;

function textField(formData: FormData, key: string, maxLength: number) {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength ? trimmed : null;
}

export async function createStaffTask(formData: FormData) {
  await requireStaffRole(managerRoles);
  const title = textField(formData, "title", 200);
  const description = textField(formData, "description", 4000);
  const assignedTo = textField(formData, "assignedTo", 36);
  const priority = textField(formData, "priority", 10);
  const dueAt = textField(formData, "dueAt", 20);

  if (!title || !description || !assignedTo || !uuidPattern.test(assignedTo)) throw new Error("Enter valid task details and choose a staff member.");
  if (!priority || !["low", "normal", "high", "urgent"].includes(priority)) throw new Error("Choose a valid priority.");

  let dueAtIso: string | null = null;
  if (dueAt) {
    const parsed = new Date(dueAt);
    if (Number.isNaN(parsed.getTime())) throw new Error("Enter a valid deadline.");
    dueAtIso = parsed.toISOString();
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_staff_task", {
    p_title: title,
    p_description: description,
    p_assigned_to: assignedTo,
    p_priority: priority as "low" | "normal" | "high" | "urgent",
    p_due_at: dueAtIso,
  });
  if (error) throw new Error("The task could not be assigned. Check the staff member and try again.");

  revalidatePath("/staff/tasks");
}

export async function startStaffTask(formData: FormData) {
  await requireStaffRole(["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"]);
  const taskId = textField(formData, "taskId", 36);
  if (!taskId || !uuidPattern.test(taskId)) throw new Error("Choose a valid task.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("start_staff_task", { p_task_id: taskId });
  if (error) throw new Error("The task could not be started.");
  revalidatePath("/staff/tasks");
}

export async function submitStaffTask(formData: FormData) {
  await requireStaffRole(["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"]);
  const taskId = textField(formData, "taskId", 36);
  const summary = textField(formData, "summary", 4000);
  const deliverableUrl = textField(formData, "deliverableUrl", 2000);
  if (!taskId || !uuidPattern.test(taskId) || !summary) throw new Error("Enter a valid task submission.");
  if (deliverableUrl && !/^https?:\/\//i.test(deliverableUrl)) throw new Error("Use a valid http(s) deliverable link.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_staff_task", {
    p_task_id: taskId,
    p_summary: summary,
    p_deliverable_url: deliverableUrl,
  });
  if (error) throw new Error("The task could not be submitted.");
  revalidatePath("/staff/tasks");
}

export async function reviewStaffTask(formData: FormData) {
  await requireStaffRole(managerRoles);
  const submissionId = textField(formData, "submissionId", 36);
  const decision = textField(formData, "decision", 20);
  const reviewNote = textField(formData, "reviewNote", 4000);
  if (!submissionId || !uuidPattern.test(submissionId) || !decision) throw new Error("Choose a valid submission.");
  if (!["approved", "revision_required"].includes(decision)) throw new Error("Choose a valid review decision.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("review_staff_task", {
    p_submission_id: submissionId,
    p_decision: decision as "approved" | "revision_required",
    p_review_note: reviewNote,
  });
  if (error) throw new Error("The submission could not be reviewed.");
  revalidatePath("/staff/tasks");
}

export async function submitWorkReport(formData: FormData) {
  await requireStaffRole(["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"]);
  const periodStart = textField(formData, "periodStart", 10);
  const periodEnd = textField(formData, "periodEnd", 10);
  const summary = textField(formData, "summary", 4000);
  const achievements = textField(formData, "achievements", 4000);
  const blockers = textField(formData, "blockers", 4000);
  const nextSteps = textField(formData, "nextSteps", 4000);

  if (!periodStart || !periodEnd || !summary || !achievements) throw new Error("Enter the report period, summary, and achievements.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(periodStart) || !/^\d{4}-\d{2}-\d{2}$/.test(periodEnd)) throw new Error("Enter valid report dates.");
  if (periodEnd < periodStart) throw new Error("The report end date must follow the start date.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_work_report", {
    p_period_start: periodStart,
    p_period_end: periodEnd,
    p_summary: summary,
    p_achievements: achievements,
    p_blockers: blockers ?? "",
    p_next_steps: nextSteps ?? "",
  });
  if (error) throw new Error("The work report could not be submitted.");
  revalidatePath("/staff/reports");
}

export async function reviewWorkReport(formData: FormData) {
  await requireStaffRole(managerRoles);
  const reportId = textField(formData, "reportId", 36);
  const decision = textField(formData, "decision", 20);
  const reviewNote = textField(formData, "reviewNote", 4000);
  if (!reportId || !uuidPattern.test(reportId) || !decision) throw new Error("Choose a valid report.");
  if (!["approved", "revision_required"].includes(decision)) throw new Error("Choose a valid review decision.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("review_work_report", {
    p_report_id: reportId,
    p_decision: decision as "approved" | "revision_required",
    p_review_note: reviewNote,
  });
  if (error) throw new Error("The report could not be reviewed.");
  revalidatePath("/staff/reports");
}

export async function updateOwnStaffProfile(formData: FormData) {
  await requireStaffRole(["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"]);
  const displayName = textField(formData, "displayName", 100);
  const phone = textField(formData, "phone", 30);
  const bio = textField(formData, "bio", 2000);
  if (!displayName) throw new Error("Enter a valid display name.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_own_staff_profile", {
    p_display_name: displayName,
    p_phone: phone,
    p_bio: bio,
  });
  if (error) throw new Error("Your staff profile could not be updated.");
  revalidatePath("/staff");
  revalidatePath("/staff/profile");
  revalidatePath("/admin/staff");
}

export async function updateStaffProfile(formData: FormData) {
  await requireStaffRole(["super_admin", "administrator"]);
  const userId = textField(formData, "userId", 36);
  const displayName = textField(formData, "displayName", 100);
  const position = textField(formData, "position", 100);
  const department = textField(formData, "department", 100);
  const phone = textField(formData, "phone", 30);
  const bio = textField(formData, "bio", 2000);
  if (!userId || !uuidPattern.test(userId) || !displayName) throw new Error("Choose a valid staff member and enter a display name.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_staff_profile", {
    p_user_id: userId,
    p_display_name: displayName,
    p_position: position,
    p_department: department,
    p_phone: phone,
    p_bio: bio,
  });
  if (error) throw new Error("The staff profile could not be updated.");
  revalidatePath("/staff");
  revalidatePath("/staff/profile");
  revalidatePath("/admin/staff");
}
