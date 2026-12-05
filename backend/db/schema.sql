-- ============================================================
-- schema.sql
-- ============================================================
-- YOUR WORK: design and implement the database FROM SCRATCH.
--
-- Run this file in pgAdmin 4:
--   1. Create a database called secure_chat (right click Databases -> Create).
--   2. Select it, open Tools -> Query Tool.
--   3. Open this file (folder icon) or paste it, then press Execute (F5).
--   4. Refresh "Schemas -> public -> Tables" to see your tables.
--
-- Your schema MUST be able to store (Milestone 3 requirements):
--
--   [ ] Users, with a HASHED password (never the plain password).
--   [ ] Roles: exactly three privilege levels: 'user', 'moderator', 'admin'.
--   [ ] Permissions, and which role has which permission.
--       Required permission names (the given code uses these exact names):
--         'read_messages', 'send_message', 'delete_any_message', 'manage_users'
--   [ ] Chat sessions: one row every time a user starts chatting, holding that
--       session's ONE-TIME key in WRAPPED (encrypted) form.
--   [ ] The complete chat history: every message, stored ENCRYPTED.
--   [ ] The date and time of every message.
--
-- Design tips:
--   - Give every table a primary key (SERIAL or GENERATED ALWAYS AS IDENTITY).
--   - Link tables with FOREIGN KEYs (for example a message belongs to a user
--     and to a chat session).
--   - Use UNIQUE where duplicates make no sense (usernames, role names).
--   - Use NOT NULL for columns that must always have a value.
--   - Use TIMESTAMPTZ DEFAULT NOW() for date and time columns.
--   - A role-permission link needs its own table (a "junction" table),
--     because one role has many permissions and one permission belongs to
--     many roles (many-to-many).
--   - Draw an ER diagram first and put it in your report.
--
-- Example of the SQL style only (this is NOT one of your tables):
--
--   CREATE TABLE example_books (
--     id         SERIAL PRIMARY KEY,
--     title      VARCHAR(200) NOT NULL,
--     author_id  INTEGER NOT NULL REFERENCES example_authors(id),
--     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
--   );

-- ============================================================
-- MY TABLES
-- ============================================================
-- 6 tables:
--   roles             the 3 privilege levels (user, moderator, admin)
--   permissions       the 4 things a role can be allowed to do
--   role_permissions  which role has which permission (junction table)
--   users             every account, with a HASHED password and a role
--   chat_sessions     one row per chat session, with its WRAPPED one-time key
--   messages          the full chat history, ENCRYPTED, with date and time

-- Delete the old tables first, so this file can be run again.
-- (The order matters: tables that point to others are dropped first.)
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS chat_sessions;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS role_permissions;
DROP TABLE IF EXISTS permissions;
DROP TABLE IF EXISTS roles;

-- The three privilege levels
CREATE TABLE roles (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(20) NOT NULL UNIQUE          -- 'user', 'moderator' or 'admin'
);

-- The things a role can be allowed to do
CREATE TABLE permissions (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(50) NOT NULL UNIQUE          -- e.g. 'send_message'
);

-- Which role has which permission (one role has many permissions,
-- one permission belongs to many roles, so we need this extra table)
CREATE TABLE role_permissions (
  role_id        INTEGER NOT NULL REFERENCES roles(id),
  permission_id  INTEGER NOT NULL REFERENCES permissions(id),
  PRIMARY KEY (role_id, permission_id)       -- the same link cannot be added twice
);

-- Every account
CREATE TABLE users (
  id             SERIAL PRIMARY KEY,
  username       VARCHAR(20) NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,              -- the bcrypt HASH, never the real password
  role_id        INTEGER NOT NULL REFERENCES roles(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One row every time a user starts chatting after logging in
CREATE TABLE chat_sessions (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id),
  wrapped_key  TEXT NOT NULL,                -- the one-time key, encrypted with MASTER_KEY
  started_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at     TIMESTAMPTZ                   -- empty until the user logs out
);

-- The complete chat history
CREATE TABLE messages (
  id               SERIAL PRIMARY KEY,
  chat_session_id  INTEGER NOT NULL REFERENCES chat_sessions(id),
  sender_id        INTEGER NOT NULL REFERENCES users(id),
  encrypted_text   TEXT NOT NULL,            -- "iv:tag:ciphertext", never the plain text
  sent_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()   -- set by the database
);

