"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/authz/server";
import type { ContentActionState } from "@/lib/content/action-state";
import { parseLabProjectInput } from "@/lib/content/validation";
import { createClient } from "@/lib/supabase/server";

const contentRoles = ["super_admin", "administrator", "content_manager"] as const;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function readId(formData: FormData): string | null | false {
  const raw = formData.get("id");
  if (raw === null || raw === "") return null;
  return typeof raw === "string" && uuidPattern.test(raw) ? raw : false;
}

export async function saveLabProject(
  _previous: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  await requireStaffRole(contentRoles);
  const parsed = parseLabProjectInput(formData);
  const id = readId(formData);
  if (!parsed.ok) return { message: parsed.error, success: false };
  if (id === false) return { message: "Choose a valid Labs project.", success: false };

  const supabase = await createClient();
  const result = id
    ? await supabase.from("lab_projects").update(parsed.value).eq("id", id).select("id").maybeSingle()
    : await supabase.from("lab_projects").insert(parsed.value).select("id").maybeSingle();

  if (result.error || !result.data) {
    console.error("Unable to save a Labs project", { code: result.error?.code });
    return { message: "The Labs project could not be saved. Check its slug and try again.", success: false };
  }
  revalidatePath("/labs");
  revalidatePath(`/labs/${parsed.value.slug}`);
  revalidatePath("/sitemap.xml");
  return { message: "Labs project saved.", success: true };
}
