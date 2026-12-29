import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasAnyRole, isStaffRole, type StaffRole } from "@/lib/authz/roles";

export type StaffAuthorization = {
  userId: string;
  roles: StaffRole[];
};

export async function getStaffAuthorization(): Promise<StaffAuthorization | null> {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    console.error("Unable to verify the current user for authorization", {
      code: userError.code,
      status: userError.status,
    });
    throw new Error("Unable to verify authorization.");
  }
  if (!userData.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("status")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Unable to load the current profile for authorization", {
      code: profileError.code,
    });
    throw new Error("Unable to verify authorization.");
  }
  if (!profile || profile.status !== "active") return null;

  const { data: assignments, error: assignmentError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id)
    .eq("active", true);

  if (assignmentError) {
    console.error("Unable to load staff roles for authorization", {
      code: assignmentError.code,
    });
    throw new Error("Unable to verify authorization.");
  }

  const roles: StaffRole[] = [];
  for (const assignment of assignments) {
    if (!isStaffRole(assignment.role)) {
      console.error("An unsupported staff role was returned during authorization");
      throw new Error("Unable to verify authorization.");
    }
    roles.push(assignment.role);
  }

  return { userId: userData.user.id, roles };
}

export async function requireStaffRole(allowedRoles: readonly StaffRole[]): Promise<StaffAuthorization> {
  if (allowedRoles.length === 0) throw new Error("At least one staff role is required.");

  const authorization = await getStaffAuthorization();
  if (!authorization) throw new Error("Authentication is required.");
  if (!hasAnyRole(authorization.roles, allowedRoles)) throw new Error("Staff authorization is required.");

  return authorization;
}
