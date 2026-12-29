"use server";

import { revalidatePath } from "next/cache";
import { requireStaffRole } from "@/lib/authz/server";
import type { ContentActionState } from "@/lib/content/action-state";
import {
  parseCaseStudyInput,
  parsePortfolioInput,
} from "@/lib/content/validation";
import { createClient } from "@/lib/supabase/server";

const contentRoles = ["super_admin", "administrator", "content_manager"] as const;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function readId(formData: FormData): string | null | false {
  const raw = formData.get("id");
  if (raw === null || raw === "") return null;
  return typeof raw === "string" && uuidPattern.test(raw) ? raw : false;
}

function actionError(message: string): ContentActionState {
  return { message, success: false };
}

function actionSuccess(message: string): ContentActionState {
  return { message, success: true };
}

export async function savePortfolioItem(
  _previous: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  await requireStaffRole(contentRoles);
  const parsed = parsePortfolioInput(formData);
  const id = readId(formData);
  if (!parsed.ok) return actionError(parsed.error);
  if (id === false) return actionError("Choose a valid portfolio item.");

  const supabase = await createClient();
  const result = id
    ? await supabase.from("portfolio_items").update(parsed.value).eq("id", id).select("id").maybeSingle()
    : await supabase.from("portfolio_items").insert(parsed.value).select("id").maybeSingle();

  if (result.error || !result.data) {
    console.error("Unable to save portfolio item", { code: result.error?.code });
    return actionError("The portfolio item could not be saved. Check its slug and try again.");
  }
  revalidatePath("/projects");
  revalidatePath(`/projects/${parsed.value.slug}`);
  revalidatePath("/sitemap.xml");
  return actionSuccess("Portfolio item saved.");
}

export async function saveCaseStudy(
  _previous: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  await requireStaffRole(contentRoles);
  const parsed = parseCaseStudyInput(formData);
  const id = readId(formData);
  if (!parsed.ok) return actionError(parsed.error);
  if (id === false) return actionError("Choose a valid case study.");

  const supabase = await createClient();
  const result = id
    ? await supabase.from("case_studies").update(parsed.value).eq("id", id).select("id").maybeSingle()
    : await supabase.from("case_studies").insert(parsed.value).select("id").maybeSingle();

  if (result.error || !result.data) {
    console.error("Unable to save case study", { code: result.error?.code });
    return actionError("The case study could not be saved. Check its slug and try again.");
  }
  revalidatePath("/case-studies");
  revalidatePath(`/case-studies/${parsed.value.slug}`);
  revalidatePath("/sitemap.xml");
  return actionSuccess("Case study saved.");
}
