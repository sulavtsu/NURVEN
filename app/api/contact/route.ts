import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, cleanText, requestKey, sendNotification, validEmail } from "@/lib/submission";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(requestKey(request));
  if (limit === "limited") return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  if (limit === "unavailable") return NextResponse.json({ error: "Submissions are temporarily unavailable. Please try again later." }, { status: 503 });
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 64 * 1024) return NextResponse.json({ error: "The submitted form is too large." }, { status: 413 });
  let data: FormData;
  try { data = await request.formData(); } catch { return NextResponse.json({ error: "Please submit a valid form." }, { status: 400 }); }
  if (cleanText(data.get("website"), 200)) return NextResponse.json({ message: "Thanks. Your message has been received." });

  const name = cleanText(data.get("name"), 100);
  const email = cleanText(data.get("email"), 254).toLowerCase();
  const interest = cleanText(data.get("interest"), 100);
  const message = cleanText(data.get("message"), 3000);
  if (!name || !validEmail(email) || !interest || !message) return NextResponse.json({ error: "Please complete all required fields with a valid email address." }, { status: 400 });
  if (message.length < 10) return NextResponse.json({ error: "Please add a little more detail to your message." }, { status: 400 });

  try {
    const sent = await sendNotification(`Website enquiry: ${interest}`, `Name: ${name}\nEmail: ${email}\nTopic: ${interest}\n\n${message}`, email);
    if (!sent) return NextResponse.json({ error: "We could not deliver your message right now. Please try again later or contact the site operator directly." }, { status: 503 });
    return NextResponse.json({ message: "Your message has been delivered. We will be in touch if we can be helpful." });
  } catch (error) {
    console.error("Unable to deliver contact enquiry", error);
    return NextResponse.json({ error: "We could not deliver your message right now. Please try again later." }, { status: 502 });
  }
}
