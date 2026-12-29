import { NextRequest, NextResponse } from "next/server";
import { attemptInquiryNotification } from "@/lib/inquiries/notifications";
import { parseInquirySubmission } from "@/lib/inquiries/validation";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, cleanText, requestKey } from "@/lib/submission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_REQUEST_SIZE = 64 * 1024;

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(requestKey(request));
  if (limit === "limited") return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  if (limit === "unavailable") return NextResponse.json({ error: "Submissions are temporarily unavailable. Please try again later." }, { status: 503 });
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_SIZE) return NextResponse.json({ error: "The submitted form is too large." }, { status: 413 });
  let data: FormData;
  try { data = await request.formData(); } catch { return NextResponse.json({ error: "Please submit a valid form." }, { status: 400 }); }
  if (cleanText(data.get("website"), 200)) {
    return NextResponse.json({ message: "Thanks. Your enquiry has been received." });
  }

  const parsed = parseInquirySubmission(data);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const admin = createAdminClient();
  if (!admin) {
    console.error("Inquiry persistence is not configured");
    return NextResponse.json({ error: "Enquiries are temporarily unavailable. Please try again later." }, { status: 503 });
  }

  let submissions: { inquiry_id: string; reference_code: string; inserted: boolean }[] | null;
  try {
    const result = await admin.rpc("submit_website_inquiry", {
      p_idempotency_key: parsed.value.idempotencyKey,
      p_name: parsed.value.name,
      p_email: parsed.value.email,
      p_organization: parsed.value.organization,
      p_interest: parsed.value.interest,
      p_message: parsed.value.message,
    });
    if (result.error) {
      console.error("Unable to save website enquiry", { code: result.error.code });
      return NextResponse.json({ error: "We could not save your enquiry. Please try again later." }, { status: 503 });
    }
    submissions = result.data;
  } catch (error) {
    console.error("Inquiry persistence request failed", {
      error: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json({ error: "We could not save your enquiry. Please try again later." }, { status: 503 });
  }

  const submission = submissions?.[0];
  if (!submission) {
    console.error("Inquiry submission returned no record");
    return NextResponse.json({ error: "We could not save your enquiry. Please try again later." }, { status: 503 });
  }

  if (submission.inserted) {
    try {
      const { data: outbox, error: outboxError } = await admin
        .from("notification_outbox")
        .select("id")
        .eq("inquiry_id", submission.inquiry_id)
        .maybeSingle();

      if (outboxError || !outbox) {
        console.error("Inquiry was saved but its notification could not be loaded", { code: outboxError?.code });
      } else {
        await attemptInquiryNotification(admin, outbox.id);
      }
    } catch (error) {
      console.error("Inquiry was saved but notification processing failed", {
        error: error instanceof Error ? error.name : "UnknownError",
      });
    }
  }

  return NextResponse.json({
    message: "Thank you. Your enquiry has been received.",
    referenceCode: submission.reference_code,
  });
}
