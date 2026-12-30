export const STAFF_ROLES = [
  "super_admin",
  "administrator",
  "project_manager",
  "content_manager",
  "hr_manager",
  "developer",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export type PortalModule = {
  href: string;
  title: string;
  description: string;
  roles: readonly StaffRole[];
};

export const PORTAL_MODULES: readonly PortalModule[] = [
  {
    href: "/admin/staff",
    title: "Staff directory",
    description: "View staff profiles and manage names, positions, departments, and contact details.",
    roles: ["super_admin", "administrator"],
  },
  {
    href: "/staff/profile",
    title: "My profile",
    description: "Manage your staff identity, position details, phone number, and bio.",
    roles: ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"],
  },
  {
    href: "/staff/tasks",
    title: "My tasks",
    description: "Start assigned work, submit deliverables, and track manager feedback.",
    roles: ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"],
  },
  {
    href: "/staff/reports",
    title: "Work reports",
    description: "Submit daily or weekly progress reports and view manager reviews.",
    roles: ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"],
  },
  {
    href: "/staff/inquiries",
    title: "Inquiry desk",
    description: "Review incoming enquiries, add internal notes, and organize follow-ups.",
    roles: ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"],
  },
  {
    href: "/admin/portfolio",
    title: "Portfolio and case studies",
    description: "Review content, verify permissions, and publish approved work.",
    roles: ["super_admin", "administrator", "content_manager"],
  },
  {
    href: "/admin/labs",
    title: "NUVREN Labs",
    description: "Manage experiments and approved public research projects.",
    roles: ["super_admin", "administrator", "content_manager"],
  },
  {
    href: "/admin/careers",
    title: "Careers and applications",
    description: "Manage openings and review applications with HR-only access.",
    roles: ["super_admin", "administrator", "hr_manager"],
  },
  {
    href: "/admin/access-requests",
    title: "Portal access requests",
    description: "Review client workspace and staff access requests before granting permissions.",
    roles: ["super_admin", "administrator"],
  },
];

export function isStaffRole(value: string): value is StaffRole {
  return STAFF_ROLES.some((role) => role === value);
}

export function hasAnyRole(userRoles: readonly StaffRole[], allowedRoles: readonly StaffRole[]) {
  return allowedRoles.some((role) => userRoles.includes(role));
}

export function getPortalModules(userRoles: readonly StaffRole[]) {
  return PORTAL_MODULES.filter((module) => hasAnyRole(userRoles, module.roles));
}

export function getPortalDestination(
  userRoles: readonly StaffRole[],
  hasClientWorkspace: boolean,
): "/admin" | "/staff" | "/client" | "/account" {
  if (hasAnyRole(userRoles, ["super_admin", "administrator"])) return "/admin";
  if (userRoles.length > 0) return "/staff";
  if (hasClientWorkspace) return "/client";
  return "/account";
}
