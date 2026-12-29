import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { hasAnyRole } from "@/lib/authz/roles";
import { getStaffAuthorization } from "@/lib/authz/server";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const adminRoles = ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager"] as const;
const crmRoles = ["super_admin", "administrator", "project_manager"] as const;
const contentRoles = ["super_admin", "administrator", "content_manager"] as const;
const hrRoles = ["super_admin", "administrator", "hr_manager"] as const;

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const authorization = await getStaffAuthorization();
  if (!authorization) redirect("/login");
  if (!hasAnyRole(authorization.roles, adminRoles)) notFound();

  return (
    <div className="min-h-[70vh] border-b rule">
      <header className="border-b rule bg-midnight/60">
        <div className="container-shell flex min-h-16 items-center justify-between gap-5">
          <Link href="/admin/inquiries" className="font-display text-sm tracking-wide text-pearl">
            NUVREN <span className="text-silver/50">/ Operations</span>
          </Link>
          <nav aria-label="Admin navigation" className="flex items-center gap-5 text-xs text-silver/65">
            {hasAnyRole(authorization.roles, crmRoles) && <Link href="/admin/inquiries" className="transition hover:text-pearl">Inquiries</Link>}
            {hasAnyRole(authorization.roles, contentRoles) && <>
              <Link href="/admin/portfolio" className="transition hover:text-pearl">Portfolio</Link>
              <Link href="/admin/labs" className="transition hover:text-pearl">Labs</Link>
            </>}
            {hasAnyRole(authorization.roles, hrRoles) && <Link href="/admin/careers" className="transition hover:text-pearl">Careers</Link>}
            <Link href="/account" className="transition hover:text-pearl">Account</Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
