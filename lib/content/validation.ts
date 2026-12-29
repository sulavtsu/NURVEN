export type ContentStatus = "draft" | "published";
export type PortfolioKind = "concept" | "prototype" | "delivered";
export type LabStage = "question" | "experiment" | "prototype";

type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

type BaseContent = {
  slug: string;
  title: string;
  summary: string;
  status: ContentStatus;
  publication_approved: boolean;
};

export type PortfolioInput = BaseContent & {
  body: string;
  kind: PortfolioKind;
  image_path: string | null;
  permission_verified: boolean;
};

export type CaseStudyInput = BaseContent & {
  portfolio_item_id: string | null;
  challenge: string;
  approach: string;
  outcome: string | null;
  basis: PortfolioKind;
  permission_verified: boolean;
};

export type LabProjectInput = BaseContent & {
  body: string;
  stage: LabStage;
  image_path: string | null;
};

function text(formData: FormData, key: string, maxLength: number, minLength = 1): string | null {
  const raw = formData.get(key);
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  return value.length >= minLength && value.length <= maxLength ? value : null;
}

function slug(formData: FormData): string | null {
  const value = text(formData, "slug", 120);
  return value && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? value : null;
}

function status(formData: FormData): ContentStatus | null {
  const value = formData.get("status");
  return value === "draft" || value === "published" ? value : null;
}

function approved(formData: FormData) {
  const value = formData.get("publication_approved");
  return value === "on" || value === "true";
}

function imagePath(formData: FormData): string | null | undefined {
  const raw = formData.get("image_path");
  if (raw === null || raw === "") return null;
  if (typeof raw !== "string") return undefined;
  const value = raw.trim();
  if (value.length > 300 || !/^\/images\/[A-Za-z0-9._/-]+$/.test(value) || value.includes("..")) return undefined;
  return value;
}

function validPublication(value: ContentStatus, isApproved: boolean) {
  return value === "draft" || isApproved;
}

export function parsePortfolioInput(formData: FormData): ParseResult<PortfolioInput> {
  const slugValue = slug(formData);
  const title = text(formData, "title", 120, 3);
  const summary = text(formData, "summary", 500);
  const body = text(formData, "body", 12000);
  const statusValue = status(formData);
  const kind = formData.get("kind");
  const image = imagePath(formData);
  const publicationApproved = approved(formData);
  const permissionField = formData.get("permission_verified");
  const hasPermission = permissionField === "on" || permissionField === "true";

  if (!slugValue || !title || !summary || !body || !statusValue || image === undefined) {
    return { ok: false, error: "Enter a valid slug, title, summary, body, status, and local image path." };
  }
  if (kind !== "concept" && kind !== "prototype" && kind !== "delivered") {
    return { ok: false, error: "Choose a valid portfolio type." };
  }
  if (!validPublication(statusValue, publicationApproved)) {
    return { ok: false, error: "Confirm the content is reviewed before publishing." };
  }
  if (kind === "delivered" && statusValue === "published" && !hasPermission) {
    return { ok: false, error: "Verify publication permission before publishing delivered work." };
  }

  return {
    ok: true,
    value: {
      slug: slugValue,
      title,
      summary,
      body,
      kind,
      image_path: image,
      status: statusValue,
      publication_approved: publicationApproved,
      permission_verified: hasPermission,
    },
  };
}

export function parseCaseStudyInput(formData: FormData): ParseResult<CaseStudyInput> {
  const slugValue = slug(formData);
  const title = text(formData, "title", 120, 3);
  const summary = text(formData, "summary", 500);
  const challenge = text(formData, "challenge", 6000);
  const approach = text(formData, "approach", 6000);
  const outcome = text(formData, "outcome", 6000);
  const statusValue = status(formData);
  const basis = formData.get("basis");
  const publicationApproved = approved(formData);
  const permissionField = formData.get("permission_verified");
  const hasPermission = permissionField === "on" || permissionField === "true";

  if (!slugValue || !title || !summary || !challenge || !approach || !statusValue) {
    return { ok: false, error: "Enter a valid slug, title, summary, challenge, approach, and status." };
  }
  if (basis !== "concept" && basis !== "prototype" && basis !== "delivered") {
    return { ok: false, error: "Choose a valid case-study basis." };
  }
  if (!validPublication(statusValue, publicationApproved)) {
    return { ok: false, error: "Confirm the content is reviewed before publishing." };
  }
  if (basis === "delivered" && statusValue === "published" && !hasPermission) {
    return { ok: false, error: "Verify publication permission before publishing delivered work." };
  }
  if (formData.get("outcome") !== null && typeof formData.get("outcome") !== "string") {
    return { ok: false, error: "Enter a valid outcome." };
  }
  if (typeof formData.get("outcome") === "string" && formData.get("outcome") !== "" && outcome === null) {
    return { ok: false, error: "Keep the outcome within 6,000 characters." };
  }

  return {
    ok: true,
    value: {
      portfolio_item_id: null,
      slug: slugValue,
      title,
      summary,
      challenge,
      approach,
      outcome,
      basis,
      status: statusValue,
      publication_approved: publicationApproved,
      permission_verified: hasPermission,
    },
  };
}

export function parseLabProjectInput(formData: FormData): ParseResult<LabProjectInput> {
  const slugValue = slug(formData);
  const title = text(formData, "title", 120, 3);
  const summary = text(formData, "summary", 500);
  const body = text(formData, "body", 12000);
  const statusValue = status(formData);
  const stage = formData.get("stage");
  const image = imagePath(formData);
  const publicationApproved = approved(formData);

  if (!slugValue || !title || !summary || !body || !statusValue || image === undefined) {
    return { ok: false, error: "Enter a valid slug, title, summary, body, status, and local image path." };
  }
  if (stage !== "question" && stage !== "experiment" && stage !== "prototype") {
    return { ok: false, error: "Choose a valid Labs stage." };
  }
  if (!validPublication(statusValue, publicationApproved)) {
    return { ok: false, error: "Confirm the content is reviewed before publishing." };
  }

  return {
    ok: true,
    value: {
      slug: slugValue,
      title,
      summary,
      body,
      stage,
      image_path: image,
      status: statusValue,
      publication_approved: publicationApproved,
    },
  };
}
