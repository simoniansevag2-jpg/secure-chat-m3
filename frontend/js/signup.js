/*
 * signup.js
 * ------------------------------------------------------------
 * MILESTONE 3: copy your finished Stage 2 version of this file here.
 *   Signup now answers 409 if the username is already taken: show that error.
 *
 * YOUR WORK:
 *
 * PART A: Frontend password strength checker (live, while typing)
 *   1. Listen for the "input" event on #password.
 *   2. Check the password against your rules (length, upper, lower,
 *      digit, special character ...).
 *   3. Update the meter:
 *        - strengthFill.style.width = percent + "%";
 *        - strengthMeter.className = "strength-meter weak";   (or medium / strong)
 *        - strengthText.textContent = "Strength: Weak";
 *        - fill #strength-feedback with one <li> per missing rule
 *          (create elements with document.createElement and set textContent).
 *   Use the SAME rules as backend/utils/passwordStrength.js so both sides agree.
 *
 * PART B: Submit the form
 *   1. On "submit": preventDefault(), read the values.
 *   2. Check password === confirm password.
 *   3. (Optional but good) ask the backend for the strength first:
 *        POST /api/auth/password-strength   body: { password }
 *   4. Send POST /api/auth/signup with { username, password }.
 *   5. On success: show a success message, then redirect to index.html.
 *      On failure: show data.error.
 *
 * Why check the password on BOTH sides?
 *   - Frontend check: fast feedback for the user (better UX).
 *   - Backend check: real security, because anyone can skip the browser
 *     and send requests directly (Postman, curl, a script ...).
 */

const signupForm = document.getElementById("signup-form");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm-password");
const strengthMeter = document.getElementById("strength-meter");
const strengthFill = document.getElementById("strength-bar-fill");
const strengthText = document.getElementById("strength-text");
const strengthFeedback = document.getElementById("strength-feedback");
const formMessage = document.getElementById("form-message");

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

// Check the password with the SAME 5 rules as backend/utils/passwordStrength.js.
// Returns { score, strength, feedback }.
function checkPasswordStrength(password) {
  let score = 0;
  const feedback = [];

  if (password.length >= 8) { score++; } else { feedback.push("Use at least 8 characters"); }
  if (/[a-z]/.test(password)) { score++; } else { feedback.push("Add a lowercase letter"); }
  if (/[A-Z]/.test(password)) { score++; } else { feedback.push("Add an uppercase letter"); }
  if (/[0-9]/.test(password)) { score++; } else { feedback.push("Add a number"); }
  if (/[^a-zA-Z0-9\s]/.test(password)) { score++; } else { feedback.push("Add a special character (for example ! @ #)"); }

  let strength = "weak";
  if (score === 5) {
    strength = "strong";
  } else if (score >= 3) {
    strength = "medium";
  }

  return { score, strength, feedback };
}

// PART A
passwordInput.addEventListener("input", () => {
  const password = passwordInput.value;

  // Empty field: reset the meter
  if (password === "") {
    strengthFill.style.width = "0%";
    strengthMeter.className = "strength-meter";
    strengthText.textContent = "Strength: -";
    strengthFeedback.replaceChildren();
    return;
  }

  const result = checkPasswordStrength(password);

  // 1. Bar width: 5 rules = 100%, so each rule is 20%
  strengthFill.style.width = (result.score * 20) + "%";

  // 2. One class on the meter: weak, medium or strong (sets the colour)
  strengthMeter.className = "strength-meter " + result.strength;

  // 3. The text, e.g. "Strength: medium"
  strengthText.textContent = "Strength: " + result.strength;

  // 4. The list of what is missing (textContent, never innerHTML)
  strengthFeedback.replaceChildren();
  result.feedback.forEach((tip) => {
    const item = document.createElement("li");
    item.textContent = tip;
    strengthFeedback.appendChild(item);
  });
});

// PART B
signupForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  // Read the values
  const username = document.getElementById("username").value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmInput.value;

  // Basic checks
  if (username === "" || password === "" || confirmPassword === "") {
    showMessage("Please fill in all the fields", "error");
    return;
  }
  if (password !== confirmPassword) {
    showMessage("The passwords do not match", "error");
    return;
  }

  // Send to the backend
  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (response.ok) {
      showMessage("Account created! Taking you to the login page...", "success");
      // Wait 1.5 seconds so the user can read the message, then go to login
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1500);
    } else {
      showMessage(data.error || "Signup failed", "error");
    }
  } catch (err) {
    showMessage("Could not reach the server", "error");
  }
});
