const crypto = require("crypto");
const { getSql, ensureSchema } = require("./db");

const COOKIE = "location_session";
const hash = value => crypto.createHash("sha256").update(value).digest("hex");
function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  const part = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : "";
}
function setCookie(res, token, maxAge) {
  res.setHeader("Set-Cookie", `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${maxAge}`);
}
async function createSession(sql, userId, res) {
  const token = crypto.randomBytes(32).toString("hex");
  await sql.query(
    "INSERT INTO app_sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+INTERVAL '7 days')",
    [hash(token), userId]
  );
  setCookie(res, token, 60 * 60 * 24 * 7);
}
async function requireUser(req) {
  const token = readCookie(req, COOKIE);
  if (!token) return null;
  const sql = getSql();
  await ensureSchema(sql);
  const rows = await sql.query(
    "SELECT u.id,u.username,u.full_name,u.role,u.permissions,u.employee_id,u.active FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.active=TRUE LIMIT 1",
    [hash(token)]
  );
  return rows[0] || null;
}
async function sessionInfo(req) {
  const sql = getSql();
  await ensureSchema(sql);
  const users = await sql.query("SELECT COUNT(*)::int AS count FROM app_users");
  const user = await requireUser(req);
  return { setupRequired: Number(users[0]?.count || 0) === 0, authenticated: !!user, username: user?.username || null, fullName: user?.full_name || null, role: user?.role || null, permissions: user?.permissions || {}, employeeId: user?.employee_id || null };
}
module.exports = { COOKIE, hash, readCookie, setCookie, createSession, requireUser, sessionInfo };
