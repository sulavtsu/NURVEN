import assert from "node:assert/strict";
import test from "node:test";
import {
  parseCaseStudyInput,
  parseLabProjectInput,
  parsePortfolioInput,
} from "@/lib/content/validation";

function portfolioForm(overrides: Record<string, string> = {}) {
  const form = new FormData();
  form.set("slug", "workflow-exploration");
  form.set("title", "Workflow exploration");
  form.set("summary", "A clearly labeled concept study.");
  form.set("body", "This is an illustrative concept, not a deployed product.");
  form.set("kind", "concept");
  form.set("status", "published");
  form.set("publication_approved", "on");
  for (const [key, value] of Object.entries(overrides)) form.set(key, value);
  return form;
}

test("portfolio content accepts an approved concept and limits images to local assets", () => {
  const form = portfolioForm({ image_path: "/images/capability-research.svg" });
  const result = parsePortfolioInput(form);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.image_path, "/images/capability-research.svg");
  assert.equal(result.value.kind, "concept");
});

test("delivered portfolio work cannot be published without verified permission", () => {
  const form = portfolioForm({ kind: "delivered" });
  assert.equal(parsePortfolioInput(form).ok, false);

  form.set("permission_verified", "on");
  assert.equal(parsePortfolioInput(form).ok, true);
});

test("draft content can remain unpublished and unsafe paths are rejected", () => {
  const draft = portfolioForm({ status: "draft" });
  draft.delete("publication_approved");
  assert.equal(parsePortfolioInput(draft).ok, true);

  const unsafeImage = portfolioForm({ image_path: "/images/../private.svg" });
  assert.equal(parsePortfolioInput(unsafeImage).ok, false);
});

test("delivered case studies require explicit permission before publication", () => {
  const form = new FormData();
  form.set("slug", "verified-case");
  form.set("title", "Verified case");
  form.set("summary", "A verified case study.");
  form.set("challenge", "The challenge was documented.");
  form.set("approach", "The approach was documented.");
  form.set("outcome", "");
  form.set("basis", "delivered");
  form.set("status", "published");
  form.set("publication_approved", "on");
  assert.equal(parseCaseStudyInput(form).ok, false);

  form.set("permission_verified", "on");
  assert.equal(parseCaseStudyInput(form).ok, true);
});

test("Labs publication requires approval and a known stage", () => {
  const form = new FormData();
  form.set("slug", "systems-question");
  form.set("title", "Systems question");
  form.set("summary", "An exploratory question.");
  form.set("body", "This work is exploratory and has no deployment claim.");
  form.set("stage", "question");
  form.set("status", "published");
  assert.equal(parseLabProjectInput(form).ok, false);

  form.set("publication_approved", "on");
  assert.equal(parseLabProjectInput(form).ok, true);
});
