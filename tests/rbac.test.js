/*
 * tests/rbac.test.js
 * ------------------------------------------------------------
 * YOUR WORK: unit tests for hasPermission (middleware/auth.js).
 * One example is done. Add the others, then run:  npm test
 *
 * Ideas (one test each):
 *   - a moderator HAS delete_any_message
 *   - a normal user does NOT have delete_any_message
 *   - a normal user does NOT have manage_users
 *   - an admin has manage_users
 *   - an empty list returns false
 *   - undefined or a string instead of an array returns false (no crash)
 *
 * To test the full 401 / 403 behaviour of the endpoints, use Postman or curl
 * while logged in as each role, and record the results in your report.
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const { hasPermission } = require("../backend/middleware/auth");

const USER = ["read_messages", "send_message"];
const MODERATOR = ["read_messages", "send_message", "delete_any_message"];
const ADMIN = ["read_messages", "send_message", "delete_any_message", "manage_users"];

test("a normal user can send messages", () => {
  assert.equal(hasPermission(USER, "send_message"), true);
});

test("a moderator can delete any message", () => {
  assert.equal(hasPermission(MODERATOR, "delete_any_message"), true);
});

test("a normal user cannot delete any message", () => {
  assert.equal(hasPermission(USER, "delete_any_message"), false);
});

test("a normal user cannot manage users", () => {
  assert.equal(hasPermission(USER, "manage_users"), false);
});

test("a moderator cannot manage users", () => {
  assert.equal(hasPermission(MODERATOR, "manage_users"), false);
});

test("an admin can manage users", () => {
  assert.equal(hasPermission(ADMIN, "manage_users"), true);
});

test("an empty list returns false", () => {
  assert.equal(hasPermission([], "read_messages"), false);
});

test("undefined instead of a list returns false (no crash)", () => {
  assert.equal(hasPermission(undefined, "read_messages"), false);
});

test("a string instead of a list returns false (no crash)", () => {
  assert.equal(hasPermission("manage_users", "manage_users"), false);
});
