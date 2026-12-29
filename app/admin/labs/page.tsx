import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { LabManagement } from "@/components/admin/lab-management";
import { hasAnyRole } from "@/lib/authz/roles";
import { getStaffAuthorization } from "@/lib/authz/server";
import { createClient } from "@/lib/supabase/server";

const contentRoles = ["super_admin", "administrator", "content_manager"] as const;

export default async function LabsAdminPage() {
  const authorization = await getStaffAuthorization();
  if (!authorization || !hasAnyRole(authorization.roles, contentRoles)) notFound();

  const supabase = await createClient();
  const { data: projects, error } = await supabase
    .from("lab_projects")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) {
    console.error("Unable to load Labs administration", { code: error.code });
    throw new Error("Labs administration is temporarily unavailable.");
  }

  return (
    <>
      <PageHero eyebrow="Private operations / NUVREN Labs" title="Research with clear status." intro="Manage exploratory questions and prototypes without presenting unvalidated work as deployed results." />
      <LabManagement projects={projects} />
    </>
  );
}
