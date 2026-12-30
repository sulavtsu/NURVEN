"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function submitProjectFeedback(projectId: string, formData: FormData) {
  const body = formData.get("body");
  if (!projectId || typeof body !== "string" || body.trim().length < 1 || body.trim().length > 4000) {
    throw new Error("Enter a valid feedback message.");
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_project_feedback", {
    p_project_id: projectId,
    p_body: body.trim(),
  });
  if (error) throw new Error("Feedback could not be submitted. Confirm that this project is linked to your account.");
  revalidatePath(`/client/projects/${projectId}`);
}
