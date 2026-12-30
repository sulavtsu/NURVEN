import Link from "next/link";
import { redirect } from "next/navigation";
import { hasAnyRole } from "@/lib/authz/roles";
import { getPortalSession } from "@/lib/authz/portal";
import { PortalUnavailable } from "@/components/portal-ui";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const adminRoles = ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager"] as const;
const crmRoles = ["super_admin", "administrator", "project_manager"] as const;
const contentRoles = ["super_admin", "administrator", "content_manager"] as const;
const hrRoles = ["super_admin", "administrator", "hr_manager"] as const;
const accessRoles = ["super_admin", "administrator"] as const;

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const portal = await getPortalSession();
  if (portal.status === "signed_out") redirect("/login");
  if (portal.status === "unavailable") {
    return <div className="container-shell py-12"><PortalUnavailable /></div>;
  }
  if (portal.status !== "ready") {
    return (
      <div className="container-shell py-12">
        <div role="alert" className="card-outline p-8">
          <p className="eyebrow">Operations portal</p>
          <h1 className="mt-4 font-display text-3xl">Your account is not active.</h1>
          <p className="mt-3 text-sm text-silver/65">Contact a NUVREN administrator to restore access.</p>
        </div>
      </div>
    );
  }
  if (!hasAnyRole(portal.roles, adminRoles)) {
    if (portal.roles.length > 0) redirect("/staff");
    if (portal.workspaces.length > 0) redirect("/client");
    redirect("/account");
  }

  return (
    <div className="min-h-[70vh] border-b rule">
      <header className="border-b rule bg-midnight/60">
        <div className="container-shell flex min-h-16 items-center justify-between gap-5">
          <Link href="/admin/inquiries" className="font-display text-sm tracking-wide text-pearl">
            NUVREN <span className="text-silver/50">/ Operations</span>
          </Link>
          <nav aria-label="Admin navigation" className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-xs text-silver/65">
            <Link href="/admin" className="transition hover:text-pearl">Overview</Link>
            {hasAnyRole(portal.roles, crmRoles) && <Link href="/staff/inquiries" className="transition hover:text-pearl">Inquiries</Link>}
            {hasAnyRole(portal.roles, contentRoles) && <>
              <Link href="/admin/portfolio" className="transition hover:text-pearl">Portfolio</Link>
              <Link href="/admin/labs" className="transition hover:text-pearl">Labs</Link>
            </>}
            {hasAnyRole(portal.roles, hrRoles) && <Link href="/admin/careers" className="transition hover:text-pearl">Careers</Link>}
            {hasAnyRole(portal.roles, accessRoles) && <Link href="/admin/access-requests" className="transition hover:text-pearl">Access requests</Link>}
            {hasAnyRole(portal.roles, accessRoles) && <Link href="/admin/staff" className="transition hover:text-pearl">Staff</Link>}
            <Link href="/staff" className="transition hover:text-pearl">Staff home</Link>
            <Link href="/account" className="transition hover:text-pearl">Account</Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
