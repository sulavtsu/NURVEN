import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { redirect } from "next/navigation";
import { PortalHeading, PortalUnavailable } from "@/components/portal-ui";
import { getPortalSession } from "@/lib/authz/portal";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Client workspace",
  description: "Your NUVREN client workspace.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function ClientPage() {
  const portal = await getPortalSession();
  if (portal.status === "signed_out") redirect("/login");
  let projects: { id: string; client_id: string; name: string; summary: string; status: string }[] = [];
  if (portal.status === "ready" && portal.workspaces.length > 0) {
    const supabase = await createClient();
    const workspaceIds = portal.workspaces.map((workspace) => workspace.id);
    const { data } = await supabase
      .from("projects")
      .select("id, client_id, name, summary, status")
      .in("client_id", workspaceIds)
      .in("status", ["planning", "active", "on_hold"])
      .order("name");
    projects = data ?? [];
  }

  return (
    <section className="container-shell py-12 md:py-16">
      {portal.status === "unavailable" ? <PortalUnavailable /> : portal.status === "inactive" ? (
        <div role="alert" className="card-outline p-8">
          <p className="eyebrow">Client workspace</p>
          <h1 className="mt-4 font-display text-3xl">Your account is not active.</h1>
          <p className="mt-3 text-sm text-silver/65">Contact your NUVREN project contact for help with access.</p>
        </div>
      ) : portal.roles.length > 0 ? redirect("/staff") : portal.workspaces.length === 0 ? (
        <div className="card-outline mx-auto max-w-2xl p-8 md:p-10">
          <p className="eyebrow">Client workspace</p>
          <h1 className="mt-4 font-display text-4xl tracking-tighter">No client workspace is linked yet.</h1>
          <p className="mt-4 text-sm leading-7 text-silver/65">
            Sign-up creates an account only. Your NUVREN project contact must invite this email to an organization before client workspace access is available.
          </p>
          <Link href="/contact" className="button-primary mt-7 w-fit">Contact NUVREN <ArrowRight size={15} /></Link>
        </div>
      ) : (
        <>
          <PortalHeading
            eyebrow="Client workspace"
            title="Your NUVREN workspaces."
            intro="You can see the organizations explicitly linked to your account."
            email={portal.email}
          />
          <div className="grid gap-4 md:grid-cols-2">
            {portal.workspaces.map((workspace) => (
              <article key={workspace.id} className="card-outline p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center border border-signal/20 bg-signal/5 text-signal"><BriefcaseBusiness size={19} /></span>
                  <div>
                    <p className="eyebrow">Active organization</p>
                    <h2 className="mt-2 font-display text-2xl">{workspace.name}</h2>
                  </div>
                </div>
                <div className="mt-6 border-t rule pt-5">
                  {projects.filter((project) => project.client_id === workspace.id).length > 0 ? (
                    <div className="grid gap-3">
                      {projects.filter((project) => project.client_id === workspace.id).map((project) => (
                        <Link key={project.id} href={`/client/projects/${project.id}`} className="border border-silver/10 p-4 transition hover:border-signal/35">
                          <p className="text-sm text-pearl">{project.name}</p>
                          <p className="mt-1 text-xs capitalize text-silver/50">{project.status.replaceAll("_", " ")}</p>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm leading-6 text-silver/60">No active project workspace is available for this organization yet.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
