"use client";

import { useActionState } from "react";
import {
  saveCaseStudy,
  savePortfolioItem,
} from "@/app/admin/portfolio/actions";
import { initialContentActionState } from "@/lib/content/action-state";
import type { Database } from "@/lib/supabase/database.types";

type PortfolioItem = Database["public"]["Tables"]["portfolio_items"]["Row"];
type CaseStudy = Database["public"]["Tables"]["case_studies"]["Row"];

function Feedback({ message, success }: { message: string; success: boolean }) {
  if (!message) return null;
  return <p role={success ? "status" : "alert"} className={`mt-3 text-xs ${success ? "text-signal" : "text-rose-300"}`}>{message}</p>;
}

function PortfolioItemForm({ item }: { item?: PortfolioItem }) {
  const [state, action, pending] = useActionState(savePortfolioItem, initialContentActionState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="field-label">Slug *</span><input className="field" name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={item?.slug ?? ""} placeholder="human-centered-workflow" /></label>
        <label><span className="field-label">Title *</span><input className="field" name="title" required minLength={3} maxLength={120} defaultValue={item?.title ?? ""} /></label>
      </div>
      <label><span className="field-label">Summary *</span><textarea className="field min-h-20 resize-y" name="summary" required maxLength={500} defaultValue={item?.summary ?? ""} /></label>
      <label><span className="field-label">Public description *</span><textarea className="field min-h-36 resize-y" name="body" required maxLength={12000} defaultValue={item?.body ?? ""} /></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label><span className="field-label">Work type</span><select className="field" name="kind" defaultValue={item?.kind ?? "concept"}><option value="concept">Concept</option><option value="prototype">Prototype</option><option value="delivered">Delivered work</option></select></label>
        <label><span className="field-label">Publication status</span><select className="field" name="status" defaultValue={item?.status ?? "draft"}><option value="draft">Draft</option><option value="published">Published</option></select></label>
        <label><span className="field-label">Local image path (optional)</span><input className="field" name="image_path" maxLength={300} defaultValue={item?.image_path ?? ""} placeholder="/images/example.svg" /></label>
      </div>
      <label className="flex items-start gap-3 text-xs leading-5 text-silver/65"><input className="mt-1 accent-signal" type="checkbox" name="publication_approved" defaultChecked={item?.publication_approved ?? false} /><span>Public copy is reviewed and contains no unverified claims.</span></label>
      <label className="flex items-start gap-3 text-xs leading-5 text-silver/65"><input className="mt-1 accent-signal" type="checkbox" name="permission_verified" defaultChecked={item?.permission_verified ?? false} /><span>Publication permission is verified for any delivered/client work.</span></label>
      <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>{pending ? "Saving..." : item ? "Save portfolio item" : "Add portfolio item"}</button>
      <Feedback {...state} />
    </form>
  );
}

function CaseStudyForm({ item }: { item?: CaseStudy }) {
  const [state, action, pending] = useActionState(saveCaseStudy, initialContentActionState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="field-label">Slug *</span><input className="field" name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={item?.slug ?? ""} /></label>
        <label><span className="field-label">Title *</span><input className="field" name="title" required minLength={3} maxLength={120} defaultValue={item?.title ?? ""} /></label>
      </div>
      <label><span className="field-label">Summary *</span><textarea className="field min-h-20 resize-y" name="summary" required maxLength={500} defaultValue={item?.summary ?? ""} /></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label><span className="field-label">Challenge *</span><textarea className="field min-h-32 resize-y" name="challenge" required maxLength={6000} defaultValue={item?.challenge ?? ""} /></label>
        <label><span className="field-label">Approach *</span><textarea className="field min-h-32 resize-y" name="approach" required maxLength={6000} defaultValue={item?.approach ?? ""} /></label>
      </div>
      <label><span className="field-label">Outcome (optional, evidence-based)</span><textarea className="field min-h-24 resize-y" name="outcome" maxLength={6000} defaultValue={item?.outcome ?? ""} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="field-label">Basis</span><select className="field" name="basis" defaultValue={item?.basis ?? "concept"}><option value="concept">Concept only</option><option value="prototype">Prototype</option><option value="delivered">Delivered work</option></select></label>
        <label><span className="field-label">Publication status</span><select className="field" name="status" defaultValue={item?.status ?? "draft"}><option value="draft">Draft</option><option value="published">Published</option></select></label>
      </div>
      <label className="flex items-start gap-3 text-xs leading-5 text-silver/65"><input className="mt-1 accent-signal" type="checkbox" name="publication_approved" defaultChecked={item?.publication_approved ?? false} /><span>All public claims are reviewed and supported by verifiable evidence.</span></label>
      <label className="flex items-start gap-3 text-xs leading-5 text-silver/65"><input className="mt-1 accent-signal" type="checkbox" name="permission_verified" defaultChecked={item?.permission_verified ?? false} /><span>Publication permission is verified for delivered/client work.</span></label>
      <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>{pending ? "Saving..." : item ? "Save case study" : "Add case study"}</button>
      <Feedback {...state} />
    </form>
  );
}

export function PortfolioManagement({ items, studies }: { items: PortfolioItem[]; studies: CaseStudy[] }) {
  return (
    <div className="container-shell space-y-12 py-12 md:py-16">
      <section>
        <div className="mb-6"><p className="eyebrow">Portfolio</p><h2 className="mt-3 font-display text-2xl">Work and concepts</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-silver/55">Drafts stay private. Label concepts and prototypes accurately; only publish delivered work when permission has been verified.</p></div>
        <div className="space-y-5">
          <article className="card-outline p-5 md:p-7"><h3 className="mb-5 font-display text-lg">Add an item</h3><PortfolioItemForm /></article>
          {items.map((item) => <article key={item.id} className="card-outline p-5 md:p-7"><h3 className="mb-5 font-display text-lg">{item.title} <span className="ml-2 font-mono text-[10px] text-silver/45">{item.status}</span></h3><PortfolioItemForm item={item} /></article>)}
        </div>
      </section>
      <section>
        <div className="mb-6"><p className="eyebrow">Case studies</p><h2 className="mt-3 font-display text-2xl">Evidence before publication</h2></div>
        <div className="space-y-5">
          <article className="card-outline p-5 md:p-7"><h3 className="mb-5 font-display text-lg">Add a case study</h3><CaseStudyForm /></article>
          {studies.map((study) => <article key={study.id} className="card-outline p-5 md:p-7"><h3 className="mb-5 font-display text-lg">{study.title} <span className="ml-2 font-mono text-[10px] text-silver/45">{study.status}</span></h3><CaseStudyForm item={study} /></article>)}
        </div>
      </section>
    </div>
  );
}
