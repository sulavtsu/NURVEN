import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { redirect } from "next/navigation";
import { PortalHeading, PortalUnavailable } from "@/components/portal-ui";
import { getPortalSession } from "@/lib/authz/portal";
import { getPortalModules } from "@/lib/authz/roles";

export const metadata: Metadata = {
  title: "Staff workspace",
  description: "Role-based NUVREN staff workspace.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const roleLabels = {
  super_admin: "Super Admin",
  administrator: "Administrator",
  project_manager: "Project Manager",
  content_manager: "Content Manager",
  hr_manager: "HR Manager",
  developer: "Developer",
} as const;

export default async function StaffPage() {
  const portal = await getPortalSession();
  if (portal.status === "signed_out") redirect("/login");

  return (
    <section className="container-shell py-12 md:py-16">
      {portal.status === "unavailable" ? <PortalUnavailable /> : portal.status === "inactive" ? (
        <div role="alert" className="card-outline p-8">
          <p className="eyebrow">Staff workspace</p>
          <h1 className="mt-4 font-display text-3xl">Your account is not active.</h1>
          <p className="mt-3 text-sm text-silver/65">Contact a NUVREN administrator to restore access.</p>
        </div>
      ) : portal.roles.length === 0 ? (
        portal.workspaces.length > 0 ? redirect("/client") : redirect("/account")
      ) : (
        <>
          <PortalHeading
            eyebrow="Staff workspace"
            title="Your work, in one place."
            intro="Open the tools assigned to your staff role. Each tool enforces its own server-side permissions."
            email={portal.email}
          />
          <div className="mb-8 flex flex-wrap gap-2" aria-label="Assigned staff roles">
            {portal.roles.map((role) => (
              <span key={role} className="border border-signal/20 bg-signal/5 px-3 py-1.5 text-xs text-signal">{roleLabels[role]}</span>
            ))}
          </div>
          {getPortalModules(portal.roles).length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {getPortalModules(portal.roles).map((module) => (
                <Link key={module.href} href={module.href} className="interactive-card group card-outline flex min-h-44 flex-col justify-between p-6">
                  <div>
                    <p className="eyebrow">Role-enabled tool</p>
                    <h2 className="mt-3 font-display text-2xl">{module.title}</h2>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-silver/60">{module.description}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs text-signal">Open tool <ArrowUpRight size={14} /></span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card-outline flex gap-4 p-6">
              <LockKeyhole className="mt-1 shrink-0 text-signal" size={18} />
              <div>
                <h2 className="font-display text-xl">No staff tools are assigned to this role yet.</h2>
                <p className="mt-2 text-sm leading-6 text-silver/60">Your Developer role is recognized, but this workspace has no developer-only tools configured. Ask an administrator to confirm the intended access.</p>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}