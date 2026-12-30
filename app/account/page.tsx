import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalUnavailable, PortalSignOut } from "@/components/portal-ui";
import { AccessRequestOptions } from "@/components/access-request-options";
import { getPortalDestination } from "@/lib/authz/roles";
import { getPortalSession } from "@/lib/authz/portal";
import type { AccessRequestType } from "@/lib/access-requests/validation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your account", description: "Your NUVREN account and workspace access." };

type AccountPageProps = {
  searchParams: Promise<{ error?: string; updated?: string }>;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const [portal, query] = await Promise.all([getPortalSession(), searchParams]);
  if (portal.status === "signed_out") redirect("/login");

  if (portal.status === "ready") {
    const destination = getPortalDestination(portal.roles, portal.workspaces.length > 0);
    if (destination !== "/account" && query.updated !== "1") redirect(destination);
  }
  const destination = portal.status === "ready"
    ? getPortalDestination(portal.roles, portal.workspaces.length > 0)
    : "/account";
  let requestsAvailable = false;
  let requests: {
    request_type: AccessRequestType;
    organization_name: string | null;
    status: string;
    review_note: string | null;
  }[] = [];

  if (portal.status === "ready" && destination === "/account") {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("portal_access_requests")
      .select("request_type, organization_name, status, review_note")
      .eq("user_id", portal.userId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Unable to load the user's portal access requests", { code: error.code });
    } else {
      requestsAvailable = true;
      requests = data;
    }
  }

  return (
    <section className="container-shell py-16 md:py-24">
      <div className="card-outline mx-auto max-w-3xl p-6 sm:p-10">
        {portal.status === "unavailable" ? (
          <PortalUnavailable />
        ) : portal.status === "inactive" ? (
          <>
            <p className="eyebrow">Account access</p>
            <h1 className="mt-4 font-display text-4xl tracking-tighter">Your account needs attention.</h1>
            <p className="mt-4 text-sm leading-6 text-silver/65">
              {portal.email ? `Signed in as ${portal.email}. ` : ""}Your account is not active for portal access. Contact the NUVREN administrator for help.
            </p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/contact" className="button-primary">Contact NUVREN</Link><PortalSignOut /></div>
          </>
        ) : (
          <>
            <p className="eyebrow">Your NUVREN account</p>
            <h1 className="mt-4 font-display text-4xl tracking-tighter">
              {query.updated === "1" ? "Password updated." : "Your account is ready."}
            </h1>
            <p className="mt-4 text-sm leading-6 text-silver/65">
              Signed in as <span className="text-pearl">{portal.email}</span>.{" "}
              {destination === "/account"
                ? "Your account does not currently have a client workspace or staff tools assigned."
                : "Your assigned portal access is ready."}
            </p>
            {destination === "/account" && (
              <div className="mt-8">
                <AccessRequestOptions requestsAvailable={requestsAvailable} requests={requests} />
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {destination !== "/account" && <Link href={destination} className="button-primary">Continue to your portal</Link>}
              <PortalSignOut />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
