"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/authz/server";
import { parseJobOpeningInput } from "@/lib/careers/validation";
import type { CareerActionState } from "@/lib/careers/action-state";
import { createClient } from "@/lib/supabase/server";

const hrRoles = ["super_admin", "administrator", "hr_manager"] as const;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const applicationStatuses = ["received", "reviewing", "interview", "offer", "rejected", "withdrawn"] as const;
type ApplicationStatus = (typeof applicationStatuses)[number];

function isApplicationStatus(value: string): value is ApplicationStatus {
  return applicationStatuses.some((status) => status === value);
}

function readText(formData: FormData, key: string, maxLength: number) {
  const raw = formData.get(key);
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  return value.length > 0 && value.length <= maxLength ? value : null;
}

function error(message: string): CareerActionState {
  return { message, success: false };
}

function success(message: string): CareerActionState {
  return { message, success: true };
}

function revalidateCareers() {
  revalidatePath("/careers");
  revalidatePath("/admin/careers");
  revalidatePath("/sitemap.xml");
}

export async function saveJobOpening(
  _previous: CareerActionState,
  formData: FormData,
): Promise<CareerActionState> {
  await requireStaffRole(hrRoles);
  const parsed = parseJobOpeningInput(formData);
  const rawId = formData.get("id");
  const id = rawId === null || rawId === "" ? null : typeof rawId === "string" && uuidPattern.test(rawId) ? rawId : false;
  if (!parsed.ok) return error(parsed.error);
  if (id === false) return error("Choose a valid job opening.");

  const supabase = await createClient();
  const result = id
    ? await supabase.from("job_openings").update(parsed.value).eq("id", id).select("id").maybeSingle()
    : await supabase.from("job_openings").insert(parsed.value).select("id").maybeSingle();
  if (result.error || !result.data) {
    console.error("Unable to save a job opening", { code: result.error?.code });
    return error("The job opening could not be saved. Check its slug and try again.");
  }
  revalidateCareers();
  return success("Job opening saved.");
}

export async function updateApplicationStatus(
  _previous: CareerActionState,
  formData: FormData,
): Promise<CareerActionState> {
  await requireStaffRole(hrRoles);
  const applicationId = readText(formData, "applicationId", 36);
  const status = formData.get("status");
  if (!applicationId || !uuidPattern.test(applicationId) || typeof status !== "string" || !isApplicationStatus(status)) {
    return error("Choose a valid application status.");
  }

  const supabase = await createClient();
  const { data, error: updateError } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", applicationId)
    .select("id")
    .maybeSingle();
  if (updateError || !data) {
    console.error("Unable to update application status", { code: updateError?.code });
    return error("The application status could not be updated.");
  }
  revalidatePath("/admin/careers");
  return success("Application status updated.");
}

export async function reviewApplicationCv(
  _previous: CareerActionState,
  formData: FormData,
): Promise<CareerActionState> {
  await requireStaffRole(hrRoles);
  const applicationId = readText(formData, "applicationId", 36);
  const status = formData.get("cvScanStatus");
  if (!applicationId || !uuidPattern.test(applicationId) || (status !== "clean" && status !== "rejected")) {
    return error("Choose a valid CV review outcome.");
  }

  const supabase = await createClient();
  const { data, error: updateError } = await supabase
    .from("applications")
    .update({ cv_scan_status: status })
    .eq("id", applicationId)
    .not("cv_path", "is", null)
    .select("id")
    .maybeSingle();
  if (updateError || !data) {
    console.error("Unable to update CV review status", { code: updateError?.code });
    return error("The CV review status could not be updated.");
  }
  revalidatePath("/admin/careers");
  return success("CV review recorded.");
}

export async function addInterviewNote(
  _previous: CareerActionState,
  formData: FormData,
): Promise<CareerActionState> {
  const authorization = await requireStaffRole(hrRoles);
  const applicationId = readText(formData, "applicationId", 36);
  const body = readText(formData, "body", 4000);
  if (!applicationId || !uuidPattern.test(applicationId) || !body) {
    return error("Enter an interview note up to 4,000 characters.");
  }

  const supabase = await createClient();
  const { error: insertError } = await supabase.from("interview_notes").insert({
    application_id: applicationId,
    author_id: authorization.userId,
    body,
  });
  if (insertError) {
    console.error("Unable to save an interview note", { code: insertError.code });
    return error("The interview note could not be saved.");
  }
  revalidatePath("/admin/careers");
  return success("Interview note added.");
}
