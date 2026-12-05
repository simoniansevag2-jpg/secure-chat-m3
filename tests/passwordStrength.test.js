/*
 * tests/passwordStrength.test.js
 * ------------------------------------------------------------
 * YOUR WORK: unit tests for your checkPasswordStrength function.
 * Follow the style of tests/crypto.test.js.
 *
 * Ideas (one test each):
 *   - a weak password ("abc") is "weak"
 *   - a medium password is "medium"
 *   - a strong password ("Str0ng!Pass#2026") is "strong"
 *   - feedback lists what is missing
 *   - empty string, only spaces, very long text do not crash
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const { checkPasswordStrength } = require("../backend/utils/passwordStrength");

test("weak: only small letters", () => {
  const result = checkPasswordStrength("abc");
  assert.equal(result.strength, "weak");
});

test("weak: long but only small letters", () => {
  const result = checkPasswordStrength("password");
  assert.equal(result.strength, "weak");
  assert.equal(result.score, 2);
});

test("medium: no special character", () => {
  const result = checkPasswordStrength("Password1");
  assert.equal(result.strength, "medium");
  assert.equal(result.score, 4);
});

test("strong: follows all 5 rules", () => {
  const result = checkPasswordStrength("Str0ng!Pass#2026");
  assert.equal(result.strength, "strong");
  assert.equal(result.score, 5);
});

test("feedback lists what is missing", () => {
  const result = checkPasswordStrength("Password1");
  assert.deepEqual(result.feedback, ["Add a special character (for example ! @ #)"]);
});

test("empty password: weak, does not crash", () => {
  const result = checkPasswordStrength("");
  assert.equal(result.strength, "weak");
  assert.equal(result.score, 0);
});

test("only spaces: weak (spaces are not special characters)", () => {
  const result = checkPasswordStrength("          ");
  assert.equal(result.strength, "weak");
});

test("very long password: does not crash", () => {
  const result = checkPasswordStrength("Aa1!".repeat(250));
  assert.equal(result.strength, "strong");
});

test("not text (a number): weak, does not crash", () => {
  const result = checkPasswordStrength(12345);
  assert.equal(result.strength, "weak");
});
