import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalHeading, PortalUnavailable } from "@/components/portal-ui";
import { getPortalSession } from "@/lib/authz/portal";
import { createClient } from "@/lib/supabase/server";
import { submitProjectFeedback } from "@/app/client/projects/actions";

export const metadata: Metadata = {
  title: "Project workspace",
  description: "Private NUVREN project updates and feedback.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function ClientProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const [portal, routeParams] = await Promise.all([getPortalSession(), params]);
  if (portal.status === "signed_out") redirect("/login");
  if (portal.status !== "ready") {
    return <section className="container-shell py-12">{portal.status === "unavailable" ? <PortalUnavailable /> : <p>Account access is inactive.</p>}</section>;
  }

  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("id, name, summary, status")
    .eq("id", routeParams.id)
    .maybeSingle();
  if (error || !project) redirect("/client");

  const [milestones, updates, feedback, files] = await Promise.all([
    supabase.from("project_milestones").select("id, title, description, due_at, status").eq("project_id", project.id).order("due_at"),
    supabase.from("project_updates").select("id, title, body, created_at").eq("project_id", project.id).order("created_at", { ascending: false }),
    supabase.from("project_feedback").select("id, body, status, created_at").eq("project_id", project.id).order("created_at", { ascending: false }),
    supabase.from("stored_files").select("id, name, mime_type, size_bytes, created_at").eq("project_id", project.id).eq("status", "active").order("created_at", { ascending: false }),
  ]);

  return (
    <section className="container-shell py-12 md:py-16">
      <PortalHeading eyebrow="Client project" title={project.name} intro={project.summary || "Project workspace"} email={portal.email} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-6">
          <article className="card-outline p-6">
            <p className="eyebrow">Milestones</p>
            {milestones.data?.length ? <div className="mt-5 grid gap-3">{milestones.data.map((milestone) => (
              <div key={milestone.id} className="border border-silver/10 p-4">
                <div className="flex justify-between gap-3"><h2 className="font-display text-lg">{milestone.title}</h2><span className="text-xs capitalize text-signal">{milestone.status.replaceAll("_", " ")}</span></div>
                {milestone.description && <p className="mt-2 text-sm leading-6 text-silver/60">{milestone.description}</p>}
              </div>
            ))}</div> : <p className="mt-4 text-sm text-silver/55">No milestones have been published.</p>}
          </article>
          <article className="card-outline p-6">
            <p className="eyebrow">Project updates</p>
            {updates.data?.length ? <div className="mt-5 grid gap-5">{updates.data.map((update) => (
              <div key={update.id} className="border-t rule pt-5 first:border-t-0 first:pt-0">
                <h2 className="font-display text-xl">{update.title}</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-silver/65">{update.body}</p>
              </div>
            ))}</div> : <p className="mt-4 text-sm text-silver/55">No updates have been published.</p>}
          </article>
        </div>
        <aside className="grid content-start gap-6">
          <article className="card-outline p-6">
            <p className="eyebrow">Shared files</p>
            {files.data?.length ? <div className="mt-4 grid gap-2">{files.data.map((file) => (
              <div key={file.id} className="border border-silver/10 p-3 text-sm"><p>{file.name}</p><p className="mt-1 text-xs text-silver/45">{Math.max(1, Math.round(file.size_bytes / 1024))} KB</p></div>
            ))}</div> : <p className="mt-4 text-sm text-silver/55">No approved files are available.</p>}
          </article>
          <article className="card-outline p-6">
            <p className="eyebrow">Feedback</p>
            <form action={submitProjectFeedback.bind(null, project.id)} className="mt-4">
              <label className="text-sm text-silver/70">Message<textarea className="mt-2 min-h-28 w-full border border-silver/10 bg-midnight px-4 py-3 text-pearl" name="body" required maxLength={4000} /></label>
              <button type="submit" className="button-primary mt-4 w-full">Send feedback</button>
            </form>
            {feedback.data?.length ? <div className="mt-5 grid gap-3">{feedback.data.slice(0, 5).map((item) => (
              <div key={item.id} className="border-t rule pt-3 text-sm text-silver/60"><p className="whitespace-pre-wrap">{item.body}</p><p className="mt-2 text-xs capitalize text-silver/40">{item.status}</p></div>
            ))}</div> : null}
          </article>
        </aside>
      </div>
    </section>
  );
}
