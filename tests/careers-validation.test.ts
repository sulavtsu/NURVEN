import assert from "node:assert/strict";
import test from "node:test";
import { parseCareerSubmission, parseJobOpeningInput } from "@/lib/careers/validation";

function validForm() {
  const form = new FormData();
  form.set("idempotencyKey", "10000000-0000-4000-8000-000000000001");
  form.set("openingId", "20000000-0000-4000-8000-000000000002");
  form.set("name", " Ada Candidate ");
  form.set("email", " ADA@EXAMPLE.TEST ");
  form.set("areaOfInterest", "Software engineering");
  form.set("message", " I would like to contribute to the team. ");
  return form;
}

test("valid career submissions are normalized and limited to approved fields", () => {
  const result = parseCareerSubmission(validForm());
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.value, {
    idempotencyKey: "10000000-0000-4000-8000-000000000001",
    openingId: "20000000-0000-4000-8000-000000000002",
    name: "Ada Candidate",
    email: "ada@example.test",
    areaOfInterest: "Software engineering",
    message: "I would like to contribute to the team.",
  });
});

test("career submissions reject invalid references, areas, and short messages", () => {
  const form = validForm();
  form.set("openingId", "not-a-uuid");
  assert.equal(parseCareerSubmission(form).ok, false);

  form.delete("openingId");
  form.set("areaOfInterest", "Unauthorized role");
  assert.equal(parseCareerSubmission(form).ok, false);

  form.set("areaOfInterest", "Other");
  form.set("message", "short");
  assert.equal(parseCareerSubmission(form).ok, false);
});

test("general-interest submissions may omit the opening, but non-text opening values are rejected", () => {
  const form = validForm();
  form.delete("openingId");
  const result = parseCareerSubmission(form);
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.openingId, null);

  form.set("openingId", new File(["invalid"], "bad.txt"));
  assert.equal(parseCareerSubmission(form).ok, false);
});

test("job opening input validates publication status, slug, and UTC closing date", () => {
  const form = new FormData();
  form.set("slug", "platform-engineer");
  form.set("title", "Platform Engineer");
  form.set("department", "Engineering");
  form.set("location", "Remote");
  form.set("employment_type", "full_time");
  form.set("description", "Build dependable systems with our team.");
  form.set("status", "open");
  form.set("closes_at", "2030-05-14");
  const result = parseJobOpeningInput(form);
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.closes_at, "2030-05-14T23:59:59.999Z");

  form.set("slug", "../unsafe");
  assert.equal(parseJobOpeningInput(form).ok, false);
  form.set("slug", "platform-engineer");
  form.set("closes_at", "2030-02-31");
  assert.equal(parseJobOpeningInput(form).ok, false);
});
