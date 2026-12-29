export const CAREER_AREAS = [
  "Artificial intelligence",
  "Software engineering",
  "Digital strategy",
  "Research and prototyping",
  "Internship",
  "Other",
] as const;

export type CareerArea = (typeof CAREER_AREAS)[number];
export type CareerSubmission = {
  idempotencyKey: string;
  openingId: string | null;
  name: string;
  email: string;
  areaOfInterest: CareerArea;
  message: string;
};
export type JobOpeningInput = {
  slug: string;
  title: string;
  department: string | null;
  location: string | null;
  employment_type: "full_time" | "part_time" | "contract" | "internship";
  description: string;
  status: "draft" | "open" | "closed";
  closes_at: string | null;
};

type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const controlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function readText(formData: FormData, key: string, maxLength: number, minLength = 1) {
  const raw = formData.get(key);
  if (typeof raw !== "string") return null;
  const value = raw.trim().replace(controlCharacters, "");
  return value.length >= minLength && value.length <= maxLength ? value : null;
}

export function parseCareerSubmission(formData: FormData): ParseResult<CareerSubmission> {
  const idempotencyKey = readText(formData, "idempotencyKey", 36);
  const rawOpeningId = formData.get("openingId");
  const openingId = rawOpeningId === null || rawOpeningId === "" ? null : rawOpeningId;
  const name = readText(formData, "name", 100);
  const email = readText(formData, "email", 254)?.toLowerCase() ?? null;
  const areaOfInterest = formData.get("areaOfInterest");
  const message = readText(formData, "message", 3000, 10);
  const validArea = typeof areaOfInterest === "string"
    ? CAREER_AREAS.find((area) => area === areaOfInterest)
    : undefined;

  if (!idempotencyKey || !uuidPattern.test(idempotencyKey)) {
    return { ok: false, error: "Please submit the application again." };
  }
  if (openingId !== null && (typeof openingId !== "string" || !uuidPattern.test(openingId))) {
    return { ok: false, error: "Choose an available opening or select general interest." };
  }
  if (!name || !email || !emailPattern.test(email) || !message) {
    return { ok: false, error: "Enter your name, a valid email address, and a message of at least 10 characters." };
  }
  if (!validArea) {
    return { ok: false, error: "Choose a valid area of interest." };
  }

  return {
    ok: true,
    value: {
      idempotencyKey,
      openingId,
      name,
      email,
      areaOfInterest: validArea,
      message,
    },
  };
}

export function parseJobOpeningInput(formData: FormData): ParseResult<JobOpeningInput> {
  const slug = readText(formData, "slug", 120);
  const title = readText(formData, "title", 120);
  const department = optionalText(formData, "department", 100);
  const location = optionalText(formData, "location", 120);
  const description = readText(formData, "description", 12000);
  const employmentType = formData.get("employment_type");
  const status = formData.get("status");
  const closesAtRaw = formData.get("closes_at");

  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title || title.length < 3 || !description) {
    return { ok: false, error: "Enter a valid slug, title, and job description." };
  }
  if (department === undefined || location === undefined) {
    return { ok: false, error: "Keep department and location within their character limits." };
  }
  if (employmentType !== "full_time" && employmentType !== "part_time" && employmentType !== "contract" && employmentType !== "internship") {
    return { ok: false, error: "Choose a valid employment type." };
  }
  if (status !== "draft" && status !== "open" && status !== "closed") {
    return { ok: false, error: "Choose a valid job status." };
  }
  if (closesAtRaw !== null && typeof closesAtRaw !== "string") {
    return { ok: false, error: "Enter a valid closing date." };
  }
  const closesAt = closesAtRaw ? parseDateOnly(closesAtRaw) : null;
  if (closesAtRaw && !closesAt) return { ok: false, error: "Enter a valid closing date." };

  return {
    ok: true,
    value: {
      slug,
      title,
      department,
      location,
      employment_type: employmentType,
      description,
      status,
      closes_at: closesAt,
    },
  };
}

function optionalText(formData: FormData, key: string, maxLength: number): string | null | undefined {
  const raw = formData.get(key);
  if (raw === null || raw === "") return null;
  if (typeof raw !== "string") return undefined;
  const value = raw.trim().replace(controlCharacters, "");
  return value.length <= maxLength ? value || null : undefined;
}

function parseDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T23:59:59.999Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
    ? date.toISOString()
    : null;
}
