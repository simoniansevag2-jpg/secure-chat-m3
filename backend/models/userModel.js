/*
 * models/userModel.js
 * ------------------------------------------------------------
 * YOUR WORK: every SQL query about users, roles and permissions.
 *
 * What is a "model"? A file that contains ONLY the database code for one
 * part of the app. Routes call these functions and never write SQL
 * themselves. This keeps the code organised and easier to test.
 *
 * Rules for every function:
 *   - Use db.query(sql, [values]) with $1, $2 ... placeholders.
 *   - Use async/await.
 *   - Return plain JavaScript values (objects, arrays, booleans).
 *   - Table and column names are YOURS (from your schema.sql), but the
 *     objects you RETURN must have the property names described below,
 *     because the given routes use them. Use "AS" in SQL to rename columns:
 *         SELECT u.user_id AS id, r.role_name AS role ...
 *
 * When you implement a function, delete its notImplemented(...) line.
 */

const db = require("../db/db");

/*
 * TODO: findUserByUsername(username)
 *   Return { id, username, passwordHash, role } or null if not found.
 *   "role" is the role NAME ('user', 'moderator' or 'admin'), so you need a JOIN.
 *   Used by: login and signup (to check the username is not taken).
 */
async function findUserByUsername(username) {
  const result = await db.query(
    `SELECT u.id, u.username, u.password_hash AS "passwordHash", r.name AS role
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.username = $1`,
    [username]
  );
  return result.rows[0] || null;   // null if no user has this name
}

/*
 * TODO: createUser(username, passwordHash)
 *   Insert a new user with the role 'user' and return { id, username, role }.
 *   Hint: INSERT ... VALUES ($1, $2, (SELECT id FROM roles WHERE name = 'user'))
 *         RETURNING ...
 *   The argument is the HASH from bcrypt, never the plain password.
 */
async function createUser(username, passwordHash) {
  const result = await db.query(
    `INSERT INTO users (username, password_hash, role_id)
     VALUES ($1, $2, (SELECT id FROM roles WHERE name = 'user'))
     RETURNING id, username`,
    [username, passwordHash]
  );
  const user = result.rows[0];
  return { id: user.id, username: user.username, role: "user" };   // every new user is a "user"
}

/*
 * TODO: getUserPermissions(userId)
 *   Return an array of permission names for this user, for example
 *     ["read_messages", "send_message"]
 *   Hint: JOIN users -> roles -> role_permissions -> permissions.
 *   Used by: requirePermission (RBAC) and GET /api/auth/me.
 */
async function getUserPermissions(userId) {
  const result = await db.query(
    `SELECT p.name
     FROM users u
     JOIN role_permissions rp ON rp.role_id = u.role_id
     JOIN permissions p ON p.id = rp.permission_id
     WHERE u.id = $1`,
    [userId]
  );
  return result.rows.map((row) => row.name);   // e.g. ["read_messages", "send_message"]
}

/*
 * TODO: listUsers()
 *   Return [{ id, username, role, createdAt }, ...] ordered by username.
 *   NEVER return the password hash.
 *   Used by: GET /api/admin/users
 */
async function listUsers() {
  const result = await db.query(
    `SELECT u.id, u.username, r.name AS role, u.created_at AS "createdAt"
     FROM users u
     JOIN roles r ON r.id = u.role_id
     ORDER BY u.username`
  );
  return result.rows;   // no password hash here
}

/*
 * TODO: updateUserRole(userId, roleName)
 *   Change the user's role. Return the updated { id, username, role },
 *   or null if the user or the role does not exist.
 *   Used by: PATCH /api/admin/users/:id/role
 */
async function updateUserRole(userId, roleName) {
  // 1. Find the id of the new role
  const roleResult = await db.query("SELECT id FROM roles WHERE name = $1", [roleName]);
  if (roleResult.rows.length === 0) return null;   // no such role
  const roleId = roleResult.rows[0].id;

  // 2. Give the user that role
  const result = await db.query(
    "UPDATE users SET role_id = $1 WHERE id = $2 RETURNING id, username",
    [roleId, userId]
  );
  if (result.rows.length === 0) return null;   // no such user
  const user = result.rows[0];
  return { id: user.id, username: user.username, role: roleName };
}

module.exports = {
  findUserByUsername,
  createUser,
  getUserPermissions,
  listUsers,
  updateUserRole
};
