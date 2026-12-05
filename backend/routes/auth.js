/*
 * routes/auth.js
 * ------------------------------------------------------------
 * Signup, login, logout and "who am I".
 *
 *   POST /api/auth/password-strength   my Stage 2 code
 *   POST /api/auth/signup              my Stage 2 code, UPGRADED
 *   POST /api/auth/login               my Stage 2 code, UPGRADED
 *   POST /api/auth/logout              GIVEN
 *   GET  /api/auth/me                  GIVEN
 *
 * Milestone 3 upgrades:
 *   - Users are read from and saved to the DATABASE (models/userModel.js).
 *   - Passwords are HASHED with bcrypt.
 *   - A successful login creates a LOGIN SESSION (a cookie), so the server
 *     knows who is sending each request.
 *
 * Words you need:
 *   - Hash: a one-way "fingerprint" of the password. You cannot turn it back
 *     into the password. At login you hash what the user typed and compare.
 *   - Salt: random data mixed into the password before hashing, so two users
 *     with the same password get different hashes. bcrypt adds it for you
 *     and stores it inside the hash.
 *   - Cost (salt rounds): how slow bcrypt is on purpose. Slow = hard to
 *     brute force. Use 12.
 */

const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const userModel = require("../models/userModel");
const chatSessionModel = require("../models/chatSessionModel");
const { requireLogin } = require("../middleware/auth");
const { checkPasswordStrength } = require("../utils/passwordStrength");

const BCRYPT_COST = 12;

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// POST /api/auth/password-strength   (my Stage 2 code)
// Body: { "password": "..." }
// 200 -> { score, strength, feedback }     400 -> password missing or not text
router.post("/password-strength", (req, res) => {
  const { password } = req.body || {};

  if (typeof password !== "string") {
    return res.status(400).json({ error: "password is required" });
  }

  const result = checkPasswordStrength(password);
  res.status(200).json(result);
});

// POST /api/auth/signup   (my Stage 2 code, upgraded with the database and bcrypt)
// Body: { "username": "...", "password": "..." }
// 201 -> { id, username, role }   (no password, no hash)
// 400 -> bad username or weak password     409 -> username already taken
router.post("/signup", wrap(async (req, res) => {
  const { username, password } = req.body || {};

  // 1) Check the username: text, 3-20 characters, only letters, numbers and _
  if (typeof username !== "string" || username.trim() === "") {
    return res.status(400).json({ error: "username is required" });
  }
  const cleanUsername = username.trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
    return res.status(400).json({
      error: "username must be 3-20 characters: letters, numbers and _ only"
    });
  }

  // 2) Check the password: text, not empty, not too long
  if (typeof password !== "string" || password === "") {
    return res.status(400).json({ error: "password is required" });
  }
  if (password.length > 64) {
    return res.status(400).json({ error: "password must be at most 64 characters" });
  }

  // 3) Reject weak passwords
  const check = checkPasswordStrength(password);
  if (check.strength === "weak") {
    return res.status(400).json({ error: "password is too weak", feedback: check.feedback });
  }

  // 4) The username must not be taken
  const existing = await userModel.findUserByUsername(cleanUsername);
  if (existing) {
    return res.status(409).json({ error: "username is already taken" });
  }

  // 5) Hash the password (bcrypt adds a random salt) and save the user
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const user = await userModel.createUser(cleanUsername, passwordHash);

  // 6) Answer 201 with the user, WITHOUT the password or the hash
  res.status(201).json({ id: user.id, username: user.username, role: user.role });
}));

// POST /api/auth/login   (my Stage 2 code, upgraded with bcrypt and sessions)
// Body: { "username": "...", "password": "..." }
// 200 -> { id, username, role }     400 -> empty fields
// 401 -> wrong username or password (same message for both)
router.post("/login", wrap(async (req, res, next) => {
  const { username, password } = req.body || {};

  // 1) Check the input
  if (typeof username !== "string" || username.trim() === "" ||
      typeof password !== "string" || password === "") {
    return res.status(400).json({ error: "username and password are required" });
  }

  // 2) Find the user and compare the password with the saved hash
  const user = await userModel.findUserByUsername(username.trim());
  const ok = user && await bcrypt.compare(password, user.passwordHash);

  // 3) Wrong username OR wrong password -> the same message
  if (!ok) {
    return res.status(401).json({ error: "invalid username or password" });
  }

  // 4) Start a NEW session (stops session fixation) and save the user in it
  req.session.regenerate((err) => {
    if (err) return next(err);
    const { id, username, role } = user;
    req.session.user = { id, username, role };
    res.status(200).json({ id, username, role });
  });
}));

/*
 * GIVEN: POST /api/auth/logout
 * Ends the chat session (its one-time key is never used again) and
 * destroys the login session.
 */
router.post("/logout", requireLogin, wrap(async (req, res) => {
  if (req.session.chatSessionId) {
    await chatSessionModel.endChatSession(req.session.chatSessionId);
  }
  req.session.destroy(() => {
    res.clearCookie("sid");
    res.status(200).json({ message: "logged out" });
  });
}));

/*
 * GIVEN: GET /api/auth/me
 * Tells the frontend who is logged in and what they are allowed to do, so
 * it can show or hide buttons. The SERVER still checks every request:
 * hiding a button is NOT security.
 * 200 -> { id, username, role, permissions: [...] }     401 -> not logged in
 */
router.get("/me", requireLogin, wrap(async (req, res) => {
  const user = req.session.user;
  const permissions = await userModel.getUserPermissions(user.id);
  res.status(200).json({ ...user, permissions });
}));

module.exports = router;
