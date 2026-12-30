import assert from "node:assert/strict";
import test from "node:test";
import { getPortalDestination, getPortalModules, hasAnyRole, isStaffRole } from "../lib/authz/roles";

test("recognizes only the six configured staff roles", () => {
  for (const role of ["super_admin", "administrator", "project_manager", "content_manager", "hr_manager", "developer"]) {
    assert.equal(isStaffRole(role), true);
  }
  assert.equal(isStaffRole("client"), false);
  assert.equal(isStaffRole("owner"), false);
});

test("matches only explicitly allowed staff roles", () => {
  assert.equal(hasAnyRole(["administrator"], ["super_admin", "administrator"]), true);
  assert.equal(hasAnyRole(["administrator"], ["super_admin"]), false);
  assert.equal(hasAnyRole(["developer"], ["hr_manager"]), false);
  assert.equal(hasAnyRole([], ["super_admin"]), false);
});

test("sends users to the portal their assigned access allows", () => {
  assert.equal(getPortalDestination(["administrator"], false), "/admin");
  assert.equal(getPortalDestination(["content_manager"], false), "/staff");
  assert.equal(getPortalDestination([], true), "/client");
  assert.equal(getPortalDestination([], false), "/account");
});

test("shows only the staff tools granted by assigned roles", () => {
  assert.deepEqual(
    getPortalModules(["hr_manager"]).map(({ href }) => href),
    ["/staff/profile", "/staff/tasks", "/staff/reports", "/staff/inquiries", "/admin/careers"],
  );
  assert.deepEqual(
    getPortalModules(["content_manager"]).map(({ href }) => href),
    ["/staff/profile", "/staff/tasks", "/staff/reports", "/staff/inquiries", "/admin/portfolio", "/admin/labs"],
  );
  assert.deepEqual(
    getPortalModules(["developer"]).map(({ href }) => href),
    ["/staff/profile", "/staff/tasks", "/staff/reports", "/staff/inquiries"],
  );
});
