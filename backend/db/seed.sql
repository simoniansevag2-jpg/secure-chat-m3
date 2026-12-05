-- ============================================================
-- seed.sql
-- ============================================================
-- YOUR WORK: fill the tables that must have data before the app can work.
-- Run it in the pgAdmin Query Tool AFTER schema.sql.
--
-- 1. Insert the three roles: 'user', 'moderator', 'admin'.
--
-- 2. Insert the four permissions:
--      'read_messages', 'send_message', 'delete_any_message', 'manage_users'
--
-- 3. Link roles to permissions (see the RBAC table in the instructions):
--      user       -> read_messages, send_message
--      moderator  -> read_messages, send_message, delete_any_message
--      admin      -> all four permissions
--
-- 4. Do NOT insert users here: their passwords must be hashed by the backend.
--    Sign up through the website, then make yourself admin with an UPDATE
--    query in pgAdmin, for example:
--
--      UPDATE <your users table>
--      SET    <role column> = (SELECT id FROM <your roles table> WHERE name = 'admin')
--      WHERE  username = 'your_username';

-- 1. The three roles (they get the ids 1, 2, 3)
INSERT INTO roles (name) VALUES
  ('user'),        -- id 1
  ('moderator'),   -- id 2
  ('admin');       -- id 3

-- 2. The four permissions (they get the ids 1, 2, 3, 4)
INSERT INTO permissions (name) VALUES
  ('read_messages'),        -- id 1
  ('send_message'),         -- id 2
  ('delete_any_message'),   -- id 3
  ('manage_users');         -- id 4

-- 3. Link roles to permissions: (role id, permission id)
INSERT INTO role_permissions (role_id, permission_id) VALUES
  (1, 1), (1, 2),                 -- user:      read, send
  (2, 1), (2, 2), (2, 3),         -- moderator: read, send, delete any message
  (3, 1), (3, 2), (3, 3), (3, 4); -- admin:     everything

-- 4. No users here. Sign up on the website, then make yourself admin:
--      UPDATE users SET role_id = 3 WHERE username = 'sevag';

