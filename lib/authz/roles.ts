export const STAFF_ROLES = [
  "super_admin",
  "administrator",
  "project_manager",
  "content_manager",
  "hr_manager",
  "developer",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(value: string): value is StaffRole {
  return STAFF_ROLES.some((role) => role === value);
}

export function hasAnyRole(userRoles: readonly StaffRole[], allowedRoles: readonly StaffRole[]) {
  return allowedRoles.some((role) => userRoles.includes(role));
}
