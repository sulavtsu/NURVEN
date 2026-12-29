import { redirect } from "next/navigation";
import { hasAnyRole } from "@/lib/authz/roles";
import { getStaffAuthorization } from "@/lib/authz/server";

const crmRoles = ["super_admin", "administrator", "project_manager"] as const;
const contentRoles = ["super_admin", "administrator", "content_manager"] as const;
const hrRoles = ["super_admin", "administrator", "hr_manager"] as const;

export default async function AdminPage() {
  const authorization = await getStaffAuthorization();
  if (!authorization) redirect("/login");
  if (hasAnyRole(authorization.roles, crmRoles)) redirect("/admin/inquiries");
  if (hasAnyRole(authorization.roles, contentRoles)) redirect("/admin/portfolio");
  if (hasAnyRole(authorization.roles, hrRoles)) redirect("/admin/careers");
  redirect("/login");
}
