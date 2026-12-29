import { notFound } from "next/navigation";
import { CareerManagement } from "@/components/admin/career-management";
import { PageHero } from "@/components/page-hero";
import { hasAnyRole } from "@/lib/authz/roles";
import { getStaffAuthorization } from "@/lib/authz/server";
import { createClient } from "@/lib/supabase/server";

const hrRoles = ["super_admin", "administrator", "hr_manager"] as const;
export const dynamic = "force-dynamic";

export default async function CareersAdminPage() {
  const authorization = await getStaffAuthorization();
  if (!authorization || !hasAnyRole(authorization.roles, hrRoles)) notFound();

  const supabase = await createClient();
  const { data: openings, error: openingsError } = await supabase
    .from("job_openings")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(100);
  const { data: applications, error: applicationsError } = await supabase
    .from("applications")
    .select("id, reference_code, opening_id, name, email, area_of_interest, message, cv_path, cv_scan_status, status, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (openingsError || applicationsError) {
    console.error("Unable to load Careers administration", { code: openingsError?.code ?? applicationsError?.code });
    throw new Error("Careers administration is temporarily unavailable.");
  }

  let events: { id: string; application_id: string; actor_id: string | null; event_type: "submitted" | "status_changed" | "cv_reviewed" | "note_added"; from_value: string | null; to_value: string | null; created_at: string }[] = [];
  let notes: { id: string; application_id: string; author_id: string; body: string; created_at: string }[] = [];
  if (applications.length) {
    const applicationIds = applications.map((application) => application.id);
    const [eventsResult, notesResult] = await Promise.all([
      supabase.from("application_events").select("*").in("application_id", applicationIds).order("created_at", { ascending: false }).limit(500),
      supabase.from("interview_notes").select("*").in("application_id", applicationIds).order("created_at", { ascending: false }).limit(500),
    ]);
    if (eventsResult.error || notesResult.error) {
      console.error("Unable to load Careers activity", { code: eventsResult.error?.code ?? notesResult.error?.code });
      throw new Error("Careers activity is temporarily unavailable.");
    }
    events = eventsResult.data;
    notes = notesResult.data;
  }

  return (
    <>
      <PageHero eyebrow="Private operations / Careers" title="Hiring with care." intro="Manage approved openings, review applications, record private interview notes, and track CV screening status." />
      <CareerManagement openings={openings} applications={applications} events={events} notes={notes} />
    </>
  );
}
