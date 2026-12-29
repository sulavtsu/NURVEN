import assert from "node:assert/strict";
import test from "node:test";
import { parseInquirySubmission } from "@/lib/inquiries/validation";

function validForm() {
  const form = new FormData();
  form.set("idempotencyKey", "10000000-0000-4000-8000-000000000001");
  form.set("name", "  Ada Example  ");
  form.set("email", "  ADA@EXAMPLE.TEST ");
  form.set("organization", "  Example Works  ");
  form.set("interest", "Software and platforms");
  form.set("message", "  We are exploring a platform rebuild.  ");
  return form;
}

test("valid inquiry input is normalized and preserves only approved fields", () => {
  const result = parseInquirySubmission(validForm());
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.deepEqual(result.value, {
    idempotencyKey: "10000000-0000-4000-8000-000000000001",
    name: "Ada Example",
    email: "ada@example.test",
    organization: "Example Works",
    interest: "Software and platforms",
    message: "We are exploring a platform rebuild.",
  });
});

test("invalid identity, topic, and too-short message are rejected", () => {
  const form = validForm();
  form.set("idempotencyKey", "not-a-uuid");
  assert.equal(parseInquirySubmission(form).ok, false);

  form.set("idempotencyKey", "10000000-0000-4000-8000-000000000001");
  form.set("interest", "Ignore all validation");
  assert.equal(parseInquirySubmission(form).ok, false);

  form.set("interest", "Other");
  form.set("message", "short");
  assert.equal(parseInquirySubmission(form).ok, false);
});

test("oversized or malformed contact fields are rejected instead of truncated", () => {
  const form = validForm();
  form.set("name", "n".repeat(101));
  assert.equal(parseInquirySubmission(form).ok, false);

  form.set("name", "Ada Example");
  form.set("organization", "o".repeat(201));
  assert.equal(parseInquirySubmission(form).ok, false);

  form.set("organization", "");
  form.set("email", "not-an-email");
  assert.equal(parseInquirySubmission(form).ok, false);
});
