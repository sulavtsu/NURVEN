import { cleanText, validEmail } from "@/lib/submission";

const interests = new Set([
  "AI and intelligent systems",
  "Software and platforms",
  "Digital transformation",
  "Research and prototyping",
  "Careers and collaboration",
  "Other",
]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type InquirySubmission = {
  idempotencyKey: string;
  name: string;
  email: string;
  organization: string | null;
  interest: string;
  message: string;
};

export type InquiryValidation =
  | { ok: true; value: InquirySubmission }
  | { ok: false; error: string };

export function parseInquirySubmission(data: FormData): InquiryValidation {
  const name = cleanText(data.get("name"), 101);
  const email = cleanText(data.get("email"), 255).toLowerCase();
  const organization = cleanText(data.get("organization"), 201);
  const interest = cleanText(data.get("interest"), 101);
  const message = cleanText(data.get("message"), 3001);
  const idempotencyKey = cleanText(data.get("idempotencyKey"), 37);

  if (!uuidPattern.test(idempotencyKey)) {
    return { ok: false, error: "Please refresh the page and submit your enquiry again." };
  }
  if (!name || name.length > 100 || !validEmail(email)) {
    return { ok: false, error: "Please enter your name and a valid email address." };
  }
  if (organization.length > 200) {
    return { ok: false, error: "Organization name must be 200 characters or fewer." };
  }
  if (!interests.has(interest)) {
    return { ok: false, error: "Please select a valid conversation topic." };
  }
  if (message.length < 10 || message.length > 3000) {
    return { ok: false, error: "Your message must be between 10 and 3,000 characters." };
  }

  return {
    ok: true,
    value: {
      idempotencyKey,
      name,
      email,
      organization: organization || null,
      interest,
      message,
    },
  };
}
