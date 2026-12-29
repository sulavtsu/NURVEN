import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { sendNotification } from "@/lib/submission";

type AdminClient = SupabaseClient<Database>;

export async function attemptInquiryNotification(admin: AdminClient, outboxId: string) {
  const { data: claims, error: claimError } = await admin.rpc("claim_inquiry_notification", {
    p_outbox_id: outboxId,
  });
  if (claimError) {
    console.error("Unable to claim inquiry notification", { code: claimError.code });
    return "tracking_error" as const;
  }

  const claim = claims[0];
  if (!claim) return "not_claimed" as const;

  const { data: inquiry, error: inquiryError } = await admin
    .from("inquiries")
    .select("reference_code, name, email, organization, interest, message")
    .eq("id", claim.inquiry_id)
    .maybeSingle();

  if (inquiryError || !inquiry) {
    console.error("Unable to load inquiry for its notification", { code: inquiryError?.code });
    await completeAttempt(admin, outboxId, false, "inquiry_unavailable");
    return "failed" as const;
  }

  let sent = false;
  let errorCode = "provider_unavailable";
  try {
    sent = await sendNotification(
      `Website enquiry ${inquiry.reference_code}: ${inquiry.interest}`,
      [
        `Reference: ${inquiry.reference_code}`,
        `Name: ${inquiry.name}`,
        `Email: ${inquiry.email}`,
        ...(inquiry.organization ? [`Organization: ${inquiry.organization}`] : []),
        `Topic: ${inquiry.interest}`,
        "",
        inquiry.message,
      ].join("\n"),
      inquiry.email,
    );
    if (!sent) errorCode = "provider_unavailable";
  } catch (error) {
    errorCode = "delivery_exception";
    console.error("Inquiry notification delivery failed", {
      error: error instanceof Error ? error.name : "UnknownError",
    });
  }

  await completeAttempt(admin, outboxId, sent, errorCode);
  return sent ? "sent" as const : "failed" as const;
}

async function completeAttempt(
  admin: AdminClient,
  outboxId: string,
  sent: boolean,
  errorCode: string,
) {
  const { data, error } = await admin.rpc("complete_inquiry_notification", {
    p_outbox_id: outboxId,
    p_sent: sent,
    p_error_code: sent ? null : errorCode,
  });

  if (error || !data) {
    console.error("Unable to record inquiry notification result", { code: error?.code });
  }
}
