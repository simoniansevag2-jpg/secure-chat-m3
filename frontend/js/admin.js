/*
 * admin.js
 * ------------------------------------------------------------
 * YOUR WORK: the admin panel.
 *
 * Steps:
 *   1. On page load call GET /api/admin/users.
 *        401 -> go to index.html     403 -> show "Admins only" in #admin-message
 *   2. For every user, create one <tr> in #users-body (see the example row
 *      in admin.html). Build the elements with document.createElement and
 *      set text with textContent (NEVER innerHTML).
 *   3. In the last cell, add a <select> with the three roles (select the
 *      user's current role) and a "Save" button.
 *   4. On "Save": send
 *        PATCH /api/admin/users/<id>/role   body: { "role": "<chosen role>" }
 *      Then show success or the error message from the server.
 *
 * Look at the api() helper in chat.js: you can copy it here.
 */

const usersBody = document.getElementById("users-body");
const adminMessage = document.getElementById("admin-message");

function showMessage(text, type) {
  adminMessage.textContent = text;
  adminMessage.className = "form-message " + type;
}

const ROLES = ["user", "moderator", "admin"];

// Step 1: load the users from the server
async function loadUsers() {
  const response = await fetch("/api/admin/users");

  if (response.status === 401) {          // not logged in
    window.location.href = "index.html";
    return;
  }
  if (response.status === 403) {          // logged in, but not an admin
    showMessage("Admins only", "error");
    return;
  }

  const data = await response.json();
  usersBody.replaceChildren();            // empty the table
  data.users.forEach((user) => {
    usersBody.appendChild(makeRow(user));
  });
}

// Step 2 and 3: build one table row for a user (textContent only, never innerHTML)
function makeRow(user) {
  const row = document.createElement("tr");

  // Username
  const nameCell = document.createElement("td");
  nameCell.textContent = user.username;

  // Role badge
  const roleCell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "role-badge role-" + user.role;
  badge.textContent = user.role;
  roleCell.appendChild(badge);

  // Date joined
  const dateCell = document.createElement("td");
  dateCell.textContent = new Date(user.createdAt).toLocaleDateString();

  // Change role: a select with the 3 roles + a Save button
  const changeCell = document.createElement("td");
  const select = document.createElement("select");
  ROLES.forEach((role) => {
    const option = document.createElement("option");
    option.value = role;
    option.textContent = role;
    if (role === user.role) option.selected = true;   // the current role
    select.appendChild(option);
  });

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn btn-small";
  saveBtn.textContent = "Save";
  saveBtn.addEventListener("click", () => saveRole(user, select.value));

  changeCell.append(select, saveBtn);
  row.append(nameCell, roleCell, dateCell, changeCell);
  return row;
}

// Step 4: send the new role to the server
async function saveRole(user, newRole) {
  const response = await fetch("/api/admin/users/" + user.id + "/role", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role: newRole })
  });
  const data = await response.json();

  if (response.ok) {
    showMessage(user.username + " is now " + newRole, "success");
    loadUsers();                            // reload the table to show the new badge
  } else {
    showMessage(data.error, "error");       // the server's message
  }
}

loadUsers();
