-- Email/password admin accounts. Root is seeded and sets password on first setup.

CREATE TABLE admins (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  role TEXT NOT NULL CHECK (role IN ('root', 'admin')),
  must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0, 1)),
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO admins (id, email, password_hash, role, must_change_password)
VALUES (
  'admin-root',
  'publish.linux@gmail.com',
  NULL,
  'root',
  1
);
