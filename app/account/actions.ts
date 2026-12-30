"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AccessRequestActionState } from "@/lib/access-requests/action-state";
import { isAccessRequestType } from "@/lib/access-requests/validation";

function failure(message: string): AccessRequestActionState {
  return { message, success: false };
}

export async function submitPortalAccessRequest(
  _previous: AccessRequestActionState,
  formData: FormData,
): Promise<AccessRequestActionState> {
  const rawType = formData.get("requestType");
  if (typeof rawType !== "string" || !isAccessRequestType(rawType)) {
    return failure("Choose either client or staff access.");
  }

  const rawOrganization = formData.get("organizationName");
  if (rawType === "client" && typeof rawOrganization !== "string") {
    return failure("Enter the organization name.");
  }
  const organizationName = typeof rawOrganization === "string" ? rawOrganization.trim() : "";
  if (rawType === "client" && (organizationName.length < 1 || organizationName.length > 200)) {
    return failure("Organization name must be between 1 and 200 characters.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_portal_access_request", {
    p_request_type: rawType,
    p_organization_name: rawType === "client" ? organizationName : null,
  });
  if (error) {
    console.error("Unable to submit portal access request", { code: error.code });
    if (error.code === "42883" || error.code === "42P01") {
      return failure("Portal access requests are not enabled on this database yet. Please contact the administrator.");
    }
    return failure("Your access request could not be sent. Please try again or contact the administrator.");
  }

  const result = data[0];
  if (!result?.request_id) {
    console.error("Portal access request returned no request record");
    return failure("Your access request could not be confirmed. Please try again.");
  }

  revalidatePath("/account");
  revalidatePath("/admin/access-requests");
  return {
    message: result.created
      ? "Your request was sent to the NUVREN administrator for review."
      : "Your request is already pending review.",
    success: true,
  };
}
