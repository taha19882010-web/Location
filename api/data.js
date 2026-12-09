const crypto = require("crypto");
const { getSql, ensureSchema } = require("../lib/db");
const { hash, readCookie, setCookie, createSession, requireUser, sessionInfo, COOKIE } = require("../lib/auth");

const send = (res, status, body) => { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(body)); };
async function bodyJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}
function passwordHash(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

module.exports = async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const action = req.query?.action || "";
    if (req.method === "GET" && action === "session") return send(res, 200, await sessionInfo(req));

    if (req.method === "POST" && ["setup", "login", "logout"].includes(action)) {
      const body = await bodyJson(req);
      if (action === "logout") {
        const token = readCookie(req, COOKIE);
        if (token) await sql.query("DELETE FROM app_sessions WHERE token_hash=$1", [hash(token)]);
        setCookie(res, "", 0);
        return send(res, 200, { ok: true });
      }
      const username = String(body.username || "").trim();
      const password = String(body.password || "");
      if (username.length < 3 || username.length > 80 || password.length < 10 || password.length > 200) {
        return send(res, 400, { error: "اسم المستخدم 3 أحرف على الأقل وكلمة المرور 10 أحرف على الأقل." });
      }
      if (action === "setup") {
        const count = await sql.query("SELECT COUNT(*)::int AS count FROM app_users");
        if (Number(count[0]?.count || 0) !== 0) return send(res, 409, { error: "تم إنشاء حساب المدير بالفعل. سجّل الدخول." });
        const salt = crypto.randomBytes(16).toString("hex");
        const result = await sql.query(
          "INSERT INTO app_users(username,salt,password_hash) VALUES($1,$2,$3) ON CONFLICT(username) DO NOTHING RETURNING id,username",
          [username, salt, passwordHash(password, salt)]
        );
        if (!result[0]) return send(res, 409, { error: "تعذر إنشاء الحساب الأول. حدّث الصفحة وحاول تسجيل الدخول." });
        await createSession(sql, result[0].id, res);
        return send(res, 201, { ok: true, username: result[0].username });
      }
      const users = await sql.query("SELECT id,username,salt,password_hash FROM app_users WHERE lower(username)=lower($1) LIMIT 1", [username]);
      const user = users[0];
      const candidate = user ? Buffer.from(passwordHash(password, user.salt), "hex") : Buffer.alloc(64);
      const stored = user ? Buffer.from(user.password_hash, "hex") : Buffer.alloc(64);
      if (!user || candidate.length !== stored.length || !crypto.timingSafeEqual(candidate, stored)) {
        return send(res, 401, { error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
      }
      await createSession(sql, user.id, res);
      return send(res, 200, { ok: true, username: user.username });
    }

    const user = await requireUser(req);
    if (!user) return send(res, 401, { error: "يرجى تسجيل الدخول أولاً." });
    if (req.method === "GET") {
      const collection = req.query?.collection;
      if (!["employees", "records"].includes(collection)) return send(res, 400, { error: "مجموعة بيانات غير صحيحة." });
      if (collection === "employees") {
        const rows = await sql.query("SELECT id,data FROM employees ORDER BY COALESCE((data->>'order')::int,999999), id");
        return send(res, 200, { docs: rows.map(r => ({ id: r.id, data: r.data })) });
      }
      const from = req.query?.from || null, to = req.query?.to || null, exact = req.query?.date || null;
      let query = "SELECT id,date,data FROM records";
      const conditions = [], params = [];
      if (exact) { params.push(exact); conditions.push(`date=$${params.length}`); }
      if (from) { params.push(from); conditions.push(`date >= $${params.length}`); }
      if (to) { params.push(to); conditions.push(`date <= $${params.length}`); }
      if (conditions.length) query += " WHERE " + conditions.join(" AND ");
      query += " ORDER BY date DESC";
      const rows = await sql.query(query, params);
      return send(res, 200, { docs: rows.map(r => ({ id: r.id, data: r.data })) });
    }
    if (req.method === "POST") {
      const body = await bodyJson(req);
      const collection = body.collection, id = String(body.id || "");
      if (!["employees", "records"].includes(collection) || !id || id.length > 240) return send(res, 400, { error: "بيانات الطلب غير صحيحة." });
      if (body.operation === "delete") {
        await sql.query(`DELETE FROM ${collection} WHERE id=$1`, [id]);
        return send(res, 200, { ok: true });
      }
      let data = body.data || {};
      if (body.operation === "update") {
        const current = await sql.query(`SELECT data FROM ${collection} WHERE id=$1 LIMIT 1`, [id]);
        data = { ...(current[0]?.data || {}), ...(body.patch || {}) };
      }
      if (!data || typeof data !== "object" || Array.isArray(data)) return send(res, 400, { error: "محتوى السجل غير صحيح." });
      if (collection === "records") {
        const date = String(data.date || "");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return send(res, 400, { error: "تاريخ السجل غير صحيح." });
        await sql.query(
          "INSERT INTO records(id,date,data) VALUES($1,$2,$3::jsonb) ON CONFLICT(id) DO UPDATE SET date=EXCLUDED.date,data=EXCLUDED.data,updated_at=NOW()",
          [id, date, JSON.stringify(data)]
        );
      } else {
        await sql.query(
          "INSERT INTO employees(id,data) VALUES($1,$2::jsonb) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data,updated_at=NOW()",
          [id, JSON.stringify(data)]
        );
      }
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: "طريقة الطلب غير مدعومة." });
  } catch (error) {
    console.error("data_api_error", error);
    return send(res, 500, { error: "حدث خطأ في الخادم. راجع إعدادات قاعدة البيانات." });
  }
};
