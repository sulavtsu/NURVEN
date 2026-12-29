import assert from "node:assert/strict";
import test from "node:test";
import { hasAnyRole, isStaffRole } from "../lib/authz/roles";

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
