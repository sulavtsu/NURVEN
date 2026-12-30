export const ACCESS_REQUEST_TYPES = ["client", "staff"] as const;
export type AccessRequestType = (typeof ACCESS_REQUEST_TYPES)[number];

export const REQUESTABLE_STAFF_ROLES = [
  "project_manager",
  "content_manager",
  "hr_manager",
  "developer",
  "administrator",
  "super_admin",
] as const;
export type RequestableStaffRole = (typeof REQUESTABLE_STAFF_ROLES)[number];

export function isAccessRequestType(value: string): value is AccessRequestType {
  return ACCESS_REQUEST_TYPES.some((requestType) => requestType === value);
}

export function isRequestableStaffRole(value: string): value is RequestableStaffRole {
  return REQUESTABLE_STAFF_ROLES.some((role) => role === value);
}
