CREATE TABLE IF NOT EXISTS registrations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind        TEXT NOT NULL CHECK (kind IN ('solo', 'team')),
  team_name   TEXT,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  amount_azn  INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at     TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS students (
  id              SERIAL PRIMARY KEY,
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  position        INTEGER NOT NULL,
  full_name       TEXT NOT NULL,
  gender          CHAR(1) NOT NULL,
  birth_date      DATE NOT NULL,
  citizenship     TEXT NOT NULL,
  fin             TEXT NOT NULL,
  email           TEXT NOT NULL,
  school          TEXT NOT NULL,
  grade           INTEGER NOT NULL,
  id_file         TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS students_fin_idx ON students (fin);

CREATE TABLE IF NOT EXISTS payments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  provider        TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed')),
  amount_azn      INTEGER NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  topic       TEXT NOT NULL,
  message     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admins (
  id              SERIAL PRIMARY KEY,
  username        TEXT NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  totp_secret     TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('owner', 'viewer')),
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until    TIMESTAMPTZ,
  last_totp_step  BIGINT NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash  TEXT PRIMARY KEY,
  admin_id    INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  csrf_token  TEXT NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id          SERIAL PRIMARY KEY,
  admin_id    INTEGER,
  action      TEXT NOT NULL,
  detail      TEXT,
  ip          TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ticket number: the person's place in the order of confirmed (paid) registrations
ALTER TABLE students ADD COLUMN IF NOT EXISTS ticket_no INTEGER UNIQUE;

-- uploaded ID photos when FILE_STORAGE=db (online hosts whose disk is wiped on restart)
CREATE TABLE IF NOT EXISTS stored_files (
  name       TEXT PRIMARY KEY,
  data       BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- personal page: each student gets a secret link in the confirmation email; only its hash is stored
ALTER TABLE students ADD COLUMN IF NOT EXISTS page_token_hash TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS students_page_token_idx ON students (page_token_hash);

-- demo inbox: a copy of each confirmation email, shown on the site when real email can't be sent
CREATE TABLE IF NOT EXISTS demo_mails (
  id              SERIAL PRIMARY KEY,
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  to_email        TEXT NOT NULL,
  subject         TEXT NOT NULL,
  html            TEXT NOT NULL,
  sent            BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- student sign-in: a password made at payment and sent in the confirmation email (only its hash is kept)
ALTER TABLE students ADD COLUMN IF NOT EXISTS password_hash TEXT;
CREATE INDEX IF NOT EXISTS students_email_idx ON students (lower(email));
CREATE TABLE IF NOT EXISTS student_sessions (
  token_hash  TEXT PRIMARY KEY,
  student_id  INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL
);

-- every ticket carries a unique code that staff check at the door (admin > Bilet yoxla)
ALTER TABLE students ADD COLUMN IF NOT EXISTS ticket_code TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS students_ticket_code_idx ON students (ticket_code);
-- tickets that no longer let anyone in: a team member who was replaced by the team leader
CREATE TABLE IF NOT EXISTS cancelled_tickets (
  id              SERIAL PRIMARY KEY,
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  ticket_no       INTEGER,
  ticket_code     TEXT,
  full_name       TEXT NOT NULL,
  email           TEXT NOT NULL,
  reason          TEXT NOT NULL,
  cancelled_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cancelled_tickets_code_idx ON cancelled_tickets (ticket_code);
