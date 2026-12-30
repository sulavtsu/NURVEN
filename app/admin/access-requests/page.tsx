import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccessRequestManagement } from "@/components/admin/access-request-management";
import { PageHero } from "@/components/page-hero";
import { getStaffAuthorization } from "@/lib/authz/server";
import { hasAnyRole } from "@/lib/authz/roles";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Portal access requests",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const accessRoles = ["super_admin", "administrator"] as const;

export default async function AccessRequestsPage() {
  const authorization = await getStaffAuthorization();
  if (!authorization) redirect("/login");
  if (!hasAnyRole(authorization.roles, accessRoles)) notFound();

  const supabase = await createClient();
  const [requestsResult, clientsResult] = await Promise.all([
    supabase
      .from("portal_access_requests")
      .select("id, user_id, email, request_type, organization_name, status, created_at, reviewed_at, review_note")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("clients").select("id, name").eq("status", "active").order("name").limit(200),
  ]);
  if (requestsResult.error || clientsResult.error) {
    console.error("Unable to load portal access requests", {
      requests: requestsResult.error?.code,
      clients: clientsResult.error?.code,
    });
    throw new Error("Portal access requests are temporarily unavailable.");
  }

  return (
    <>
      <PageHero
        eyebrow="Private operations / Access"
        title="Review portal access."
        intro="Check each request before granting access. Client requests create or link an organization; staff requests require an explicit role assignment."
      />
      <AccessRequestManagement
        requests={requestsResult.data}
        organizations={clientsResult.data}
        currentUserId={authorization.userId}
      />
    </>
  );
}
