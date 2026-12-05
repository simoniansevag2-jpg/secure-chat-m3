/*
 * login.js
 * ------------------------------------------------------------
 * YOUR WORK: make the login form talk to the backend.
 *
 * Steps:
 *   1. Listen for the "submit" event of #login-form and call
 *      event.preventDefault() so the page does not reload.
 *   2. Read and trim the values of #username and #password.
 *   3. Basic checks (empty fields). Show errors in #form-message
 *      using showMessage(text, "error").
 *   4. Send the data with fetch():
 *
 *        const response = await fetch("/api/auth/login", {
 *          method: "POST",
 *          headers: { "Content-Type": "application/json" },
 *          body: JSON.stringify({ username, password })
 *        });
 *        const data = await response.json();
 *
 *   5. If response.ok is true:
 *        window.location.href = "chat.html";
 *      Otherwise show data.error in #form-message.
 *
 * MILESTONE 3: copy your finished Stage 2 version of this file here, then
 * REMOVE any localStorage code. The server now remembers who you are with a
 * session cookie that the browser sends automatically.
 *
 * Look at js/chat.js to see a complete working example of fetch().
 */

const loginForm = document.getElementById("login-form");
const formMessage = document.getElementById("form-message");

// Helper: show a message under the form. type is "error" or "success".
function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  // Step 2: read the values
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  // Step 3: basic check
  if (username === "" || password === "") {
    showMessage("Please enter your username and password", "error");
    return;
  }

  // Step 4: send the data to the backend
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    // Step 5: success -> open the chat (the browser keeps the session cookie)
    if (response.ok) {
      window.location.href = "chat.html";
    } else {
      showMessage(data.error || "Login failed", "error");
    }
  } catch (err) {
    showMessage("Could not reach the server", "error");
  }
});
