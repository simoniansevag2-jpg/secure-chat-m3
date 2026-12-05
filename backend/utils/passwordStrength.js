/*
 * utils/passwordStrength.js
 * ------------------------------------------------------------
 * YOUR WORK: the BACKEND password strength checker.
 *
 * The frontend has its own checker (frontend/js/signup.js) to give instant
 * feedback while typing. This one is the one that really matters, because
 * the backend cannot trust anything the browser sends.
 *
 * Ideas for rules (decide your own and explain them in your report):
 *   - minimum length (e.g. 8 or more)
 *   - at least one lowercase letter, one uppercase letter, one digit
 *   - at least one special character  (!@#$%^&* ...)
 *   - not equal to / not containing the username
 *   - not in a small list of very common passwords ("123456", "password", ...)
 *
 * Suggested return value:
 *   {
 *     score: 0..5,                          // number of rules passed
 *     strength: "weak" | "medium" | "strong",
 *     feedback: ["Add a digit", ...]        // what the user should fix
 *   }
 *
 * Remember the coursework asks you to TEST this function: write unit tests
 * for weak, medium and strong passwords and for edge cases (empty string,
 * very long string, only spaces ...).
 */

/*
 * MY RULES (5 rules, 1 point each):
 *   1. at least 8 characters
 *   2. at least one lowercase letter   (a-z)
 *   3. at least one uppercase letter   (A-Z)
 *   4. at least one digit              (0-9)
 *   5. at least one special character  (anything that is not a letter or digit, e.g. ! @ #)
 *
 * Score -> strength:
 *   0, 1 or 2 points -> "weak"
 *   3 or 4 points    -> "medium"
 *   5 points         -> "strong"
 *
 * The SAME rules are used in frontend/js/signup.js so both sides agree.
 */
function checkPasswordStrength(password) {
  // If the password is not text (for example a number or missing), treat it as empty
  if (typeof password !== "string") {
    password = "";
  }

  let score = 0;        // how many rules passed
  const feedback = [];  // what the user still needs to add

  // Rule 1: length
  if (password.length >= 8) {
    score++;
  } else {
    feedback.push("Use at least 8 characters");
  }

  // Rule 2: lowercase letter
  if (/[a-z]/.test(password)) {
    score++;
  } else {
    feedback.push("Add a lowercase letter");
  }

  // Rule 3: uppercase letter
  if (/[A-Z]/.test(password)) {
    score++;
  } else {
    feedback.push("Add an uppercase letter");
  }

  // Rule 4: digit
  if (/[0-9]/.test(password)) {
    score++;
  } else {
    feedback.push("Add a number");
  }

  // Rule 5: special character (not a letter, not a digit, not a space)
  if (/[^a-zA-Z0-9\s]/.test(password)) {
    score++;
  } else {
    feedback.push("Add a special character (for example ! @ #)");
  }

  // Turn the score into a word
  let strength = "weak";
  if (score === 5) {
    strength = "strong";
  } else if (score >= 3) {
    strength = "medium";
  }

  return { score, strength, feedback };
}

module.exports = { checkPasswordStrength };
