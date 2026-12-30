import "server-only";
import { isStaffRole, type StaffRole } from "@/lib/authz/roles";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type PortalWorkspace = {
  id: string;
  name: string;
};

export type PortalSession =
  | { status: "unavailable" }
  | { status: "signed_out" }
  | { status: "inactive"; email: string | null }
  | {
      status: "ready";
      userId: string;
      email: string | null;
      roles: StaffRole[];
      workspaces: PortalWorkspace[];
    };

export async function getPortalSession(): Promise<PortalSession> {
  if (!getSupabaseConfig()) return { status: "unavailable" };

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) {
    console.error("Unable to verify the current user for portal access", {
      code: userError.code,
      status: userError.status,
    });
    return { status: "unavailable" };
  }
  if (!userData.user) return { status: "signed_out" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("status")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Unable to load the current profile for portal access", { code: profileError.code });
    return { status: "unavailable" };
  }
  if (!profile || profile.status !== "active") {
    return { status: "inactive", email: userData.user.email ?? null };
  }

  const [rolesResult, membershipsResult] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userData.user.id).eq("active", true),
    supabase
      .from("client_memberships")
      .select("client_id")
      .eq("user_id", userData.user.id)
      .eq("status", "active"),
  ]);
  if (rolesResult.error || membershipsResult.error) {
    console.error("Unable to load role assignments for portal access", {
      roles: rolesResult.error?.code,
      memberships: membershipsResult.error?.code,
    });
    return { status: "unavailable" };
  }

  const roles: StaffRole[] = [];
  for (const assignment of rolesResult.data) {
    if (!isStaffRole(assignment.role)) {
      console.error("An unsupported staff role was returned during portal access");
      return { status: "unavailable" };
    }
    roles.push(assignment.role);
  }

  const clientIds = membershipsResult.data.map((membership) => membership.client_id);
  let workspaces: PortalWorkspace[] = [];
  if (clientIds.length > 0) {
    const { data: clients, error: clientsError } = await supabase
      .from("clients")
      .select("id, name")
      .in("id", clientIds)
      .eq("status", "active")
      .order("name");
    if (clientsError) {
      console.error("Unable to load client workspaces for portal access", { code: clientsError.code });
      return { status: "unavailable" };
    }
    workspaces = clients;
  }

  return {
    status: "ready",
    userId: userData.user.id,
    email: userData.user.email ?? null,
    roles,
    workspaces,
  };
}
