import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, cleanText, deletePrivateCv, requestKey, sendNotification, uploadPrivateCv, validEmail } from "@/lib/submission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 64 * 1024;
const ALLOWED_TYPES = new Set(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(requestKey(request));
  if (limit === "limited") return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  if (limit === "unavailable") return NextResponse.json({ error: "Submissions are temporarily unavailable. Please try again later." }, { status: 503 });
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_SIZE) return NextResponse.json({ error: "The application is too large. CV files must be no larger than 4 MB." }, { status: 413 });
  let data: FormData;
  try { data = await request.formData(); } catch { return NextResponse.json({ error: "Please submit a valid application." }, { status: 400 }); }
  if (cleanText(data.get("website"), 200)) return NextResponse.json({ message: "Thanks. Your application has been received." });

  const name = cleanText(data.get("name"), 100);
  const email = cleanText(data.get("email"), 254).toLowerCase();
  const role = cleanText(data.get("role"), 100);
  const message = cleanText(data.get("message"), 3000);
  if (!name || !validEmail(email) || !role || message.length < 10) return NextResponse.json({ error: "Please complete all required fields with a valid email address and more detail." }, { status: 400 });

  const candidate = data.get("cv");
  let storedPath: string | null = null;
  if (candidate instanceof File && candidate.size > 0) {
    if (candidate.size > MAX_FILE_SIZE || !ALLOWED_TYPES.has(candidate.type)) return NextResponse.json({ error: "CV must be a PDF or DOCX file no larger than 4 MB." }, { status: 400 });
    const signature = new Uint8Array(await candidate.slice(0, 5).arrayBuffer());
    const isPdf = candidate.type === "application/pdf" && signature[0] === 0x25 && signature[1] === 0x50 && signature[2] === 0x44 && signature[3] === 0x46 && signature[4] === 0x2d;
    const isDocx = candidate.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" && signature[0] === 0x50 && signature[1] === 0x4b && signature[2] === 0x03 && signature[3] === 0x04;
    if (!isPdf && !isDocx) return NextResponse.json({ error: "The uploaded file does not match its declared PDF or DOCX format." }, { status: 400 });
    const stored = await uploadPrivateCv(candidate);
    if (stored === null) return NextResponse.json({ error: "CV upload is not configured. Please try again without a CV or contact the site operator." }, { status: 503 });
    if (stored === false) return NextResponse.json({ error: "We could not securely store your CV. Please try again later." }, { status: 502 });
    storedPath = stored;
  }

  try {
    const sent = await sendNotification(
      `Career interest: ${role}`,
      `Name: ${name}\nEmail: ${email}\nArea: ${role}\nCV: ${storedPath ? "Stored privately at " + storedPath : "Not provided"}\n\n${message}`,
      email,
    );
    if (!sent) {
      if (storedPath) await deletePrivateCv(storedPath);
      return NextResponse.json({ error: "We could not deliver your application right now. Please try again later." }, { status: 503 });
    }
    return NextResponse.json({ message: "Your application has been delivered. Thank you for your interest." });
  } catch (error) {
    if (storedPath) await deletePrivateCv(storedPath);
    console.error("Unable to deliver career application", error);
    return NextResponse.json({ error: "We could not deliver your application right now. Please try again later." }, { status: 502 });
  }
}
