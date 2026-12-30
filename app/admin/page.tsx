import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, UsersRound } from "lucide-react";
import { redirect } from "next/navigation";
import { PortalHeading, PortalUnavailable } from "@/components/portal-ui";
import { getPortalSession } from "@/lib/authz/portal";
import { getPortalModules } from "@/lib/authz/roles";

export const metadata: Metadata = {
  title: "Operations portal",
  description: "Role-based NUVREN operations portal.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const portal = await getPortalSession();
  if (portal.status === "signed_out") redirect("/login");
  if (portal.status === "ready" && portal.roles.length === 0) {
    redirect(portal.workspaces.length > 0 ? "/client" : "/account");
  }

  return (
    <section className="container-shell py-12 md:py-16">
      {portal.status === "unavailable" ? <PortalUnavailable /> : portal.status === "inactive" ? (
        <div role="alert" className="card-outline p-8">
          <p className="eyebrow">Operations portal</p>
          <h1 className="mt-4 font-display text-3xl">Your account is not active.</h1>
          <p className="mt-3 text-sm text-silver/65">Contact a NUVREN administrator to restore access.</p>
        </div>
      ) : (
        <>
          <PortalHeading
            eyebrow="Operations portal"
            title="The right tools for the work."
            intro="Your assigned roles determine which private operations tools are available. Each area checks access again before showing records or allowing changes."
            email={portal.email}
          />
          <div className="grid gap-4 md:grid-cols-2">
            {getPortalModules(portal.roles).map((module) => (
              <Link key={module.href} href={module.href} className="interactive-card group card-outline flex min-h-44 flex-col justify-between p-6">
                <div>
                  <p className="eyebrow">Operations</p>
                  <h2 className="mt-3 font-display text-2xl">{module.title}</h2>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-silver/60">{module.description}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 text-xs text-signal">Open tool <ArrowUpRight size={14} /></span>
              </Link>
            ))}
          </div>
          {portal.roles.some((role) => role === "super_admin" || role === "administrator") && (
            <div className="mt-6 card-outline flex gap-4 p-6">
              <UsersRound className="mt-1 shrink-0 text-signal" size={18} />
              <div>
                <h2 className="font-display text-xl">Account and client access</h2>
                <p className="mt-2 text-sm leading-6 text-silver/60">
                  Public signup does not grant staff roles or client membership. Initial staff provisioning remains a controlled administrator task; client invitations need an active organization membership.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
