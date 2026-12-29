"use client";

import { useActionState } from "react";
import { saveLabProject } from "@/app/admin/labs/actions";
import { initialContentActionState } from "@/lib/content/action-state";
import type { Database } from "@/lib/supabase/database.types";

type LabProject = Database["public"]["Tables"]["lab_projects"]["Row"];

function LabProjectForm({ project }: { project?: LabProject }) {
  const [state, action, pending] = useActionState(saveLabProject, initialContentActionState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="field-label">Slug *</span><input className="field" name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={project?.slug ?? ""} /></label>
        <label><span className="field-label">Title *</span><input className="field" name="title" required minLength={3} maxLength={120} defaultValue={project?.title ?? ""} /></label>
      </div>
      <label><span className="field-label">Summary *</span><textarea className="field min-h-20 resize-y" name="summary" required maxLength={500} defaultValue={project?.summary ?? ""} /></label>
      <label><span className="field-label">Exploration notes *</span><textarea className="field min-h-36 resize-y" name="body" required maxLength={12000} defaultValue={project?.body ?? ""} /></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label><span className="field-label">Stage</span><select className="field" name="stage" defaultValue={project?.stage ?? "question"}><option value="question">Question</option><option value="experiment">Experiment</option><option value="prototype">Prototype</option></select></label>
        <label><span className="field-label">Publication status</span><select className="field" name="status" defaultValue={project?.status ?? "draft"}><option value="draft">Draft</option><option value="published">Published</option></select></label>
        <label><span className="field-label">Local image path (optional)</span><input className="field" name="image_path" maxLength={300} defaultValue={project?.image_path ?? ""} placeholder="/images/example.svg" /></label>
      </div>
      <label className="flex items-start gap-3 text-xs leading-5 text-silver/65"><input className="mt-1 accent-signal" type="checkbox" name="publication_approved" defaultChecked={project?.publication_approved ?? false} /><span>Public copy is reviewed and clearly distinguishes questions, experiments, and prototypes from validated results.</span></label>
      <button className="button-secondary min-h-10 px-4 text-xs disabled:opacity-50" type="submit" disabled={pending}>{pending ? "Saving..." : project ? "Save Labs project" : "Add Labs project"}</button>
      {state.message && <p role={state.success ? "status" : "alert"} className={`mt-3 text-xs ${state.success ? "text-signal" : "text-rose-300"}`}>{state.message}</p>}
    </form>
  );
}

export function LabManagement({ projects }: { projects: LabProject[] }) {
  return (
    <section className="container-shell py-12 md:py-16">
      <div className="mb-6"><p className="eyebrow">Labs projects</p><h2 className="mt-3 font-display text-2xl">Experiments and prototypes</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-silver/55">Publish only reviewed work. Keep exploratory questions distinct from tested or deployed outcomes.</p></div>
      <div className="space-y-5">
        <article className="card-outline p-5 md:p-7"><h3 className="mb-5 font-display text-lg">Add a project</h3><LabProjectForm /></article>
        {projects.map((project) => <article key={project.id} className="card-outline p-5 md:p-7"><h3 className="mb-5 font-display text-lg">{project.title} <span className="ml-2 font-mono text-[10px] text-silver/45">{project.status}</span></h3><LabProjectForm project={project} /></article>)}
      </div>
    </section>
  );
}
