const { neon } = require("@neondatabase/serverless");

function getSql() {
  const url = process.env.LOCATIN_AZHAR_POSTGRES_URL ||
    process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("Neon database connection is not configured.");
  return neon(url);
}

let schemaReady;
async function ensureSchema(sql) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql.query(`CREATE TABLE IF NOT EXISTS app_faculties (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL
      )`);
      await sql.query("CREATE UNIQUE INDEX IF NOT EXISTS app_faculties_name_lower_idx ON app_faculties(lower(name))");
      await sql.query(`CREATE TABLE IF NOT EXISTS employees (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await sql.query(`CREATE TABLE IF NOT EXISTS records (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        data JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await sql.query("CREATE INDEX IF NOT EXISTS records_date_idx ON records(date)");
      await sql.query(`CREATE TABLE IF NOT EXISTS app_users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username TEXT NOT NULL UNIQUE,
        salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await sql.query(`CREATE TABLE IF NOT EXISTS app_sessions (
        token_hash TEXT PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await sql.query("ALTER TABLE app_users ADD COLUMN IF NOT EXISTS full_name TEXT NOT NULL DEFAULT ''");
      await sql.query("ALTER TABLE app_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin'");
      await sql.query("ALTER TABLE app_users ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '{}'::jsonb");
      await sql.query("ALTER TABLE app_users ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE");
      await sql.query("ALTER TABLE app_users ADD COLUMN IF NOT EXISTS employee_id TEXT");
      await sql.query("ALTER TABLE app_sessions ADD COLUMN IF NOT EXISTS login_event_id UUID");
      await sql.query(`CREATE TABLE IF NOT EXISTS app_login_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
        login_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        logout_at TIMESTAMPTZ,
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await sql.query("CREATE INDEX IF NOT EXISTS app_sessions_expiry_idx ON app_sessions(expires_at)");
      await sql.query("CREATE INDEX IF NOT EXISTS app_login_events_user_login_idx ON app_login_events(user_id,login_at DESC)");
      await sql.query("CREATE INDEX IF NOT EXISTS app_login_events_last_seen_idx ON app_login_events(last_seen_at DESC)");
      await sql.query(`CREATE TABLE IF NOT EXISTS app_audit_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        actor_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT,
        details JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await sql.query("CREATE INDEX IF NOT EXISTS app_audit_events_created_idx ON app_audit_events(created_at DESC)");
      await sql.query("CREATE INDEX IF NOT EXISTS app_audit_events_actor_idx ON app_audit_events(actor_id,created_at DESC)");
      await sql.query(`CREATE TABLE IF NOT EXISTS app_notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        entity_type TEXT,
        entity_id TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        read_at TIMESTAMPTZ
      )`);
      await sql.query("CREATE INDEX IF NOT EXISTS app_notifications_user_created_idx ON app_notifications(user_id,created_at DESC)");

    })().catch(err => { schemaReady = null; throw err; });
  }
  return schemaReady;
}

module.exports = { getSql, ensureSchema };
