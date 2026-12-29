import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  deletePrivateCv,
  requestKey,
  sendNotification,
  uploadPrivateCv,
} from "@/lib/submission";
import { parseCareerSubmission } from "@/lib/careers/validation";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 64 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(requestKey(request));
  if (limit === "limited") return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  if (limit === "unavailable") return NextResponse.json({ error: "Applications are temporarily unavailable. Please try again later." }, { status: 503 });

  const rawLength = request.headers.get("content-length");
  if (!rawLength || !/^\d+$/.test(rawLength)) {
    return NextResponse.json({ error: "The application request size could not be verified." }, { status: 411 });
  }
  const contentLength = Number(rawLength);
  if (contentLength > MAX_REQUEST_SIZE) {
    return NextResponse.json({ error: "The application is too large. CV files must be no larger than 4 MB." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Please submit a valid application." }, { status: 400 });
  }
  if (typeof formData.get("website") === "string" && formData.get("website")) {
    return NextResponse.json({ message: "Thanks. Your application has been received." });
  }

  const parsed = parseCareerSubmission(formData);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const admin = createAdminClient();
  if (!admin) {
    console.error("Career application persistence is not configured");
    return NextResponse.json({ error: "Applications are temporarily unavailable. Please try again later." }, { status: 503 });
  }

  const candidate = formData.get("cv");
  if (typeof candidate === "string" && candidate.length > 0) {
    return NextResponse.json({ error: "Please upload a PDF or DOCX file." }, { status: 400 });
  }
  let storedPath: string | null = null;
  if (candidate instanceof File && candidate.size > 0) {
    if (candidate.size > MAX_FILE_SIZE || !ALLOWED_TYPES.has(candidate.type)) {
      return NextResponse.json({ error: "CV must be a PDF or DOCX file no larger than 4 MB." }, { status: 400 });
    }
    const signature = new Uint8Array(await candidate.slice(0, 5).arrayBuffer());
    const isPdf = candidate.type === "application/pdf"
      && signature[0] === 0x25 && signature[1] === 0x50 && signature[2] === 0x44
      && signature[3] === 0x46 && signature[4] === 0x2d;
    const isDocx = candidate.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      && signature[0] === 0x50 && signature[1] === 0x4b && signature[2] === 0x03 && signature[3] === 0x04;
    if (!isPdf && !isDocx) {
      return NextResponse.json({ error: "The uploaded file does not match its declared PDF or DOCX format." }, { status: 400 });
    }

    let stored: string | false | null;
    try {
      stored = await uploadPrivateCv(candidate);
    } catch (error) {
      console.error("Private CV storage request failed", {
        error: error instanceof Error ? error.name : "UnknownError",
      });
      return NextResponse.json({ error: "We could not securely store your CV. Please try again later." }, { status: 502 });
    }
    if (stored === null) {
      return NextResponse.json({ error: "Private CV storage is not configured. Please try again without a CV or contact the site operator." }, { status: 503 });
    }
    if (stored === false) {
      return NextResponse.json({ error: "We could not securely store your CV. Please try again later." }, { status: 502 });
    }
    storedPath = stored;
  }

  let result;
  try {
    result = await admin.rpc("submit_career_application", {
      p_idempotency_key: parsed.value.idempotencyKey,
      p_opening_id: parsed.value.openingId,
      p_name: parsed.value.name,
      p_email: parsed.value.email,
      p_area_of_interest: parsed.value.areaOfInterest,
      p_message: parsed.value.message,
      p_cv_path: storedPath,
    });
  } catch (error) {
    if (storedPath && !(await deletePrivateCv(storedPath))) {
      console.error("Unable to clean up an unlinked career CV after a persistence failure");
    }
    console.error("Career application persistence request failed", {
      error: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json({ error: "We could not save your application. Please try again later." }, { status: 503 });
  }
  const { data, error } = result;

  if (error || !data?.length) {
    if (storedPath && !(await deletePrivateCv(storedPath))) {
      console.error("Unable to clean up an unlinked career CV after a failed submission");
    }
    if (error?.code === "22023") {
      return NextResponse.json({ error: "The application details or selected opening are no longer valid. Please review and try again." }, { status: 400 });
    }
    console.error("Unable to persist career application", { code: error?.code });
    return NextResponse.json({ error: "We could not save your application. Please try again later." }, { status: 503 });
  }

  const application = data[0];
  if (!application.inserted && storedPath && !(await deletePrivateCv(storedPath))) {
    console.error("Unable to clean up a duplicate career CV upload");
  }

  if (application.inserted) {
    try {
      const sent = await sendNotification(
        `Career application received: ${application.reference_code}`,
        `A new application is available for HR review. Reference: ${application.reference_code}.`,
      );
      if (!sent) console.error("Career application notification could not be delivered", { referenceCode: application.reference_code });
    } catch (error) {
      console.error("Career application notification failed", {
        error: error instanceof Error ? error.name : "UnknownError",
      });
    }
  }

  return NextResponse.json({
    message: "Your application has been securely received. Thank you for your interest.",
    referenceCode: application.reference_code,
  }, { status: application.inserted ? 201 : 200 });
}
