import assert from "node:assert/strict";
import test from "node:test";
import {
  isAccessRequestType,
  isRequestableStaffRole,
} from "../lib/access-requests/validation";

test("accepts only client and staff access request types", () => {
  assert.equal(isAccessRequestType("client"), true);
  assert.equal(isAccessRequestType("staff"), true);
  assert.equal(isAccessRequestType("administrator"), false);
  assert.equal(isAccessRequestType("super_admin"), false);
});

test("staff request review accepts configured staff roles but not client access", () => {
  assert.equal(isRequestableStaffRole("project_manager"), true);
  assert.equal(isRequestableStaffRole("content_manager"), true);
  assert.equal(isRequestableStaffRole("hr_manager"), true);
  assert.equal(isRequestableStaffRole("developer"), true);
  assert.equal(isRequestableStaffRole("client"), false);
});
