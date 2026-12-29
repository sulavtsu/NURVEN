import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { PortfolioManagement } from "@/components/admin/content-management";
import { hasAnyRole } from "@/lib/authz/roles";
import { getStaffAuthorization } from "@/lib/authz/server";
import { createClient } from "@/lib/supabase/server";

const contentRoles = ["super_admin", "administrator", "content_manager"] as const;

export default async function PortfolioAdminPage() {
  const authorization = await getStaffAuthorization();
  if (!authorization || !hasAnyRole(authorization.roles, contentRoles)) notFound();

  const supabase = await createClient();
  const [itemsResult, studiesResult] = await Promise.all([
    supabase.from("portfolio_items").select("*").order("updated_at", { ascending: false }).limit(100),
    supabase.from("case_studies").select("*").order("updated_at", { ascending: false }).limit(100),
  ]);
  if (itemsResult.error || studiesResult.error) {
    console.error("Unable to load public content administration", {
      portfolio: itemsResult.error?.code,
      caseStudies: studiesResult.error?.code,
    });
    throw new Error("Content administration is temporarily unavailable.");
  }

  return (
    <>
      <PageHero eyebrow="Private operations / Content" title="Portfolio and case studies." intro="Review drafts and publish only work with accurate status, evidence, and permission." />
      <PortfolioManagement items={itemsResult.data} studies={studiesResult.data} />
    </>
  );
}
