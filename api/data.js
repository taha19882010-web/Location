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
function passwordHash(password, salt) { return crypto.scryptSync(password, salt, 64).toString("hex"); }
const DEFAULT_PERMS = { dashboardView:true, dailyView:true, dailyEdit:true, employeesView:true, employeesEdit:true, employeesDelete:true, reportsView:true, reportsExport:true, passwordChange:false };
const allowedPerms = new Set(Object.keys(DEFAULT_PERMS));
const can = (user, key) => user?.role === "admin" || user?.permissions?.[key] === true || (key === "dailyView" && user?.permissions?.dailyEdit === true) || (key === "employeesView" && (user?.permissions?.employeesEdit === true || user?.permissions?.employeesDelete === true)) || (key === "reportsView" && user?.permissions?.reportsExport === true);
const isAdmin = user => user?.role === "admin";

async function recordAudit(sql, user, action, entityType, entityId, details = {}) {
  try {
    const actorName = String(user?.full_name || user?.username || "مستخدم");
    await sql.query(
      "INSERT INTO app_audit_events(actor_id,action,entity_type,entity_id,details) VALUES($1,$2,$3,$4,$5::jsonb)",
      [user?.id || null, action, entityType, String(entityId || ""), JSON.stringify(details || {})]
    );
    const recipients = await sql.query("SELECT id FROM app_users WHERE active=TRUE AND (role='admin' OR id=$1)", [user?.id || null]);
    const title = entityType === "record" ? "تحديث في التسجيل اليومي" : entityType === "employee" ? "تحديث بيانات موظف" : entityType === "session" ? "نشاط تسجيل الدخول" : "نشاط إداري";
    const body = (actorName + " — " + String(details?.label || action)).slice(0, 240);
    for (const recipient of recipients) {
      await sql.query(
        "INSERT INTO app_notifications(user_id,title,body,entity_type,entity_id) VALUES($1,$2,$3,$4,$5)",
        [recipient.id, title, body, entityType, String(entityId || "")]
      );
    }
  } catch (error) {
    console.warn("audit_write_warning", error?.message || error);
  }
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
        if (token) {
          const sessions = await sql.query("SELECT login_event_id,user_id,created_at FROM app_sessions WHERE token_hash=$1 LIMIT 1", [hash(token)]);
          if (sessions[0]) {
            let eventId = sessions[0].login_event_id;
            if (!eventId) {
              const events = await sql.query("INSERT INTO app_login_events(user_id,login_at,last_seen_at) VALUES($1,$2,NOW()) RETURNING id", [sessions[0].user_id, sessions[0].created_at]);
              eventId = events[0].id;
            }
            await sql.query("UPDATE app_login_events SET logout_at=COALESCE(logout_at,NOW()),last_seen_at=NOW() WHERE id=$1", [eventId]);
            const actorRows = await sql.query("SELECT id,username,full_name FROM app_users WHERE id=$1 LIMIT 1", [sessions[0].user_id]);
            if (actorRows[0]) await recordAudit(sql,actorRows[0],"logout","session",actorRows[0].id,{label:"تسجيل خروج"});
          }
          await sql.query("DELETE FROM app_sessions WHERE token_hash=$1", [hash(token)]);
        }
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
          "INSERT INTO app_users(username,full_name,salt,password_hash,role,permissions) VALUES($1,$2,$3,$4,'admin',$5::jsonb) ON CONFLICT(username) DO NOTHING RETURNING id,username",
          [username, String(body.fullName || username).trim(), salt, passwordHash(password, salt), JSON.stringify(DEFAULT_PERMS)]
        );
        if (!result[0]) return send(res, 409, { error: "تعذر إنشاء الحساب الأول. حدّث الصفحة وحاول تسجيل الدخول." });
        await createSession(sql, result[0].id, res);
        return send(res, 201, { ok: true, username: result[0].username });
      }
      const users = await sql.query("SELECT id,username,salt,password_hash,active FROM app_users WHERE lower(username)=lower($1) LIMIT 1", [username]);
      const user = users[0];
      const candidate = user ? Buffer.from(passwordHash(password, user.salt), "hex") : Buffer.alloc(64);
      const stored = user ? Buffer.from(user.password_hash, "hex") : Buffer.alloc(64);
      if (!user || !user.active || candidate.length !== stored.length || !crypto.timingSafeEqual(candidate, stored)) {
        return send(res, 401, { error: "اسم المستخدم أو كلمة المرور غير صحيحة أو الحساب موقوف." });
      }
      await createSession(sql, user.id, res);
      await recordAudit(sql,user,"login","session",user.id,{label:"تسجيل دخول"});
      return send(res, 200, { ok: true, username: user.username });
    }

    const user = await requireUser(req);
    if (!user) return send(res, 401, { error: "يرجى تسجيل الدخول أولاً." });

    if (req.method === "POST" && action === "change-password") {
      const body = await bodyJson(req);
      if (!isAdmin(user) && user?.permissions?.passwordChange !== true)
        return send(res, 403, { error: "ليس لديك صلاحية تغيير كلمة المرور." });
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (newPassword.length < 10 || newPassword.length > 200)
        return send(res, 400, { error: "كلمة المرور الجديدة يجب ألا تقل عن 10 أحرف." });
      const rows = await sql.query("SELECT id,salt,password_hash,username,full_name FROM app_users WHERE id=$1 LIMIT 1", [user.id]);
      const account = rows[0];
      if (!account) return send(res, 404, { error: "الحساب غير موجود." });
      const candidate = Buffer.from(passwordHash(currentPassword, account.salt), "hex");
      const stored = Buffer.from(account.password_hash, "hex");
      if (!currentPassword || candidate.length !== stored.length || !crypto.timingSafeEqual(candidate, stored))
        return send(res, 401, { error: "كلمة المرور الحالية غير صحيحة." });
      const salt = crypto.randomBytes(16).toString("hex");
      await sql.query("UPDATE app_users SET salt=$2,password_hash=$3 WHERE id=$1", [user.id, salt, passwordHash(newPassword, salt)]);
      await recordAudit(sql,user,"password_change","user",user.id,{label:"تغيير كلمة المرور"});
      return send(res, 200, { ok: true });
    }

    if (req.method === "GET" && action === "activity") {
      if (!isAdmin(user)) return send(res, 403, { error: "ليس لديك صلاحية متابعة دخول المستخدمين." });
      const rows = await sql.query(`
        SELECT
          u.id,u.username,u.full_name,u.role,u.active,
          COUNT(e.id) FILTER (
            WHERE (e.login_at AT TIME ZONE 'Africa/Cairo')::date =
                  (NOW() AT TIME ZONE 'Africa/Cairo')::date
          )::int AS today_logins,
          MAX(e.login_at) FILTER (
            WHERE (e.login_at AT TIME ZONE 'Africa/Cairo')::date =
                  (NOW() AT TIME ZONE 'Africa/Cairo')::date
          ) AS today_last_login,
          MAX(e.last_seen_at) FILTER (WHERE e.logout_at IS NULL) AS last_seen_at,
          COALESCE(BOOL_OR(
            e.logout_at IS NULL AND e.last_seen_at > NOW() - INTERVAL '2 minutes'
          ),FALSE) AS online
        FROM app_users u
        LEFT JOIN app_login_events e ON e.user_id=u.id
        GROUP BY u.id,u.username,u.full_name,u.role,u.active
        ORDER BY online DESC,today_last_login DESC NULLS LAST,u.full_name,u.username
      `);
      return send(res, 200, { users: rows, checkedAt: new Date().toISOString() });
    }

    if (req.method === "GET" && action === "insights") {
      const notifications = await sql.query(
        "SELECT id,title,body,entity_type,entity_id,created_at,read_at FROM app_notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20",
        [user.id]
      );
      let audit = [];
      if (isAdmin(user)) {
        audit = await sql.query(`
          SELECT e.id,e.action,e.entity_type,e.entity_id,e.details,e.created_at,
                 COALESCE(u.full_name,u.username,'مستخدم محذوف') AS actor_name,
                 u.username
          FROM app_audit_events e
          LEFT JOIN app_users u ON u.id=e.actor_id
          ORDER BY e.created_at DESC LIMIT 40
        `);
      }
      return send(res, 200, { notifications, audit, unread: notifications.filter(n => !n.read_at).length });
    }
    if (req.method === "POST" && action === "notification-read-all") {
      const result = await sql.query(
        "UPDATE app_notifications SET read_at=COALESCE(read_at,NOW()) WHERE user_id=$1 AND read_at IS NULL",
        [user.id]
      );
      return send(res, 200, { ok: true, updated: result?.count ?? null });
    }
    if (req.method === "POST" && action === "notification-read") {
      const body = await bodyJson(req);
      const id = String(body.id || "");
      if (!id) return send(res, 400, { error: "معرّف الإشعار غير صحيح." });
      await sql.query("UPDATE app_notifications SET read_at=COALESCE(read_at,NOW()) WHERE id=$1 AND user_id=$2", [id,user.id]);
      return send(res, 200, { ok: true });
    }
    if (req.method === "POST" && action === "audit-delete") {
      if (!isAdmin(user)) return send(res, 403, { error: "حذف سجل التدقيق متاح لمدير النظام فقط." });
      const body = await bodyJson(req);
      if (body.all === true) {
        const result = await sql.query("DELETE FROM app_audit_events");
        return send(res, 200, { ok: true, deleted: result?.count ?? null });
      }
      const id = String(body.id || "").trim();
      if (!id) return send(res, 400, { error: "معرّف سجل التدقيق غير صحيح." });
      const result = await sql.query("DELETE FROM app_audit_events WHERE id=$1", [id]);
      return send(res, 200, { ok: true, deleted: result?.count ?? null });
    }

    if (req.method === "GET" && action === "users") {
      if (!isAdmin(user)) return send(res, 403, { error: "ليس لديك صلاحية إدارة المستخدمين." });
      const rows = await sql.query("SELECT id,username,full_name,role,permissions,employee_id,active,created_at FROM app_users ORDER BY created_at,id");
      return send(res, 200, { users: rows });
    }
    if (req.method === "POST" && ["user-create", "user-update", "user-delete"].includes(action)) {
      if (!isAdmin(user)) return send(res, 403, { error: "ليس لديك صلاحية إدارة المستخدمين." });
      const body = await bodyJson(req);
      if (action === "user-create") {
        const username = String(body.username || "").trim();
        const fullName = String(body.fullName || "").trim();
        const password = String(body.password || "");
        const employeeId = String(body.employeeId || "").trim();
        if (username.length < 3 || username.length > 80 || !fullName || fullName.length > 120 || password.length < 10 || password.length > 200 || !employeeId)
          return send(res, 400, { error: "أدخل الاسم واسم المستخدم واربط الحساب بموظف موجود." });
        const linkedEmployee = await sql.query("SELECT id FROM employees WHERE id=$1 LIMIT 1", [employeeId]);
        if (!linkedEmployee[0]) return send(res, 400, { error: "الموظف المحدد غير موجود." });
        const salt = crypto.randomBytes(16).toString("hex");
        const permissions = {};
        for (const key of allowedPerms) permissions[key] = body.permissions?.[key] === true;
        try {
          const rows = await sql.query("INSERT INTO app_users(username,full_name,salt,password_hash,role,permissions,employee_id) VALUES($1,$2,$3,$4,'user',$5::jsonb,$6) RETURNING id,username,full_name,role,permissions,employee_id,active,created_at",
            [username, fullName, salt, passwordHash(password, salt), JSON.stringify(permissions), employeeId]);
          await recordAudit(sql,user,"create","user",rows[0].id,{label:"إنشاء حساب "+fullName});
          return send(res, 201, { ok: true, user: rows[0] });
        } catch (e) {
          if (e.code === "23505") return send(res, 409, { error: "اسم المستخدم مستخدم بالفعل." });
          throw e;
        }
      }
      const id = String(body.id || "");
      if (!id) return send(res, 400, { error: "معرّف المستخدم غير صحيح." });
      if (action === "user-delete") {
        if (id === user.id) return send(res, 400, { error: "لا يمكنك حذف حسابك الحالي." });
        const target = (await sql.query("SELECT id,role FROM app_users WHERE id=$1 LIMIT 1", [id]))[0];
        if (!target) return send(res, 404, { error: "المستخدم غير موجود." });
        if (target.role === "admin") {
          const count = await sql.query("SELECT COUNT(*)::int AS count FROM app_users WHERE role='admin' AND active=TRUE");
          if (Number(count[0]?.count || 0) <= 1) return send(res, 400, { error: "لا يمكن حذف آخر مدير نشط." });
        }
        await recordAudit(sql,user,"delete","user",id,{label:"حذف حساب مستخدم"});
        await sql.query("DELETE FROM app_users WHERE id=$1", [id]);
        return send(res, 200, { ok: true });
      }
      const fields = [], params = [id];
      if (body.fullName !== undefined) { params.push(String(body.fullName).trim().slice(0,120)); fields.push("full_name=$"+params.length); }
      if (body.employeeId !== undefined) {
        const employeeId = String(body.employeeId || "").trim();
        const linked = employeeId ? await sql.query("SELECT id FROM employees WHERE id=$1 LIMIT 1", [employeeId]) : [];
        if (!linked[0]) return send(res, 400, { error: "اختر موظفًا موجودًا لربط الحساب به." });
        params.push(employeeId); fields.push("employee_id=$"+params.length);
      }
      if (body.permissions && typeof body.permissions === "object") {
        const permissions = {}; for (const key of allowedPerms) permissions[key] = body.permissions[key] === true;
        params.push(JSON.stringify(permissions)); fields.push("permissions=$"+params.length+"::jsonb");
      }
      if (body.active === false) {
        if (id === user.id) return send(res, 400, { error: "لا يمكنك إيقاف حسابك الحالي." });
        const target = (await sql.query("SELECT id,role FROM app_users WHERE id=$1 LIMIT 1", [id]))[0];
        if (target?.role === "admin") {
          const count = await sql.query("SELECT COUNT(*)::int AS count FROM app_users WHERE role='admin' AND active=TRUE");
          if (Number(count[0]?.count || 0) <= 1) return send(res, 400, { error: "لا يمكن إيقاف آخر مدير نشط." });
        }
      }
      if (body.active !== undefined) { params.push(body.active === true); fields.push("active=$"+params.length); }
      if (body.password) {
        const password = String(body.password);
        if (password.length < 10 || password.length > 200) return send(res, 400, { error: "كلمة المرور يجب ألا تقل عن 10 أحرف." });
        const salt = crypto.randomBytes(16).toString("hex");
        params.push(salt); fields.push("salt=$"+params.length);
        params.push(passwordHash(password, salt)); fields.push("password_hash=$"+params.length);
      }
      if (!fields.length) return send(res, 400, { error: "لا توجد تغييرات للحفظ." });
      const rows = await sql.query("UPDATE app_users SET "+fields.join(",")+" WHERE id=$1 RETURNING id,username,full_name,role,permissions,employee_id,active,created_at", params);
      if (!rows[0]) return send(res, 404, { error: "المستخدم غير موجود." });
      await recordAudit(sql,user,"update","user",id,{label:"تعديل حساب "+(rows[0].full_name||rows[0].username)});
      if (body.active === false) {
        await sql.query("UPDATE app_login_events SET logout_at=COALESCE(logout_at,NOW()) WHERE user_id=$1 AND logout_at IS NULL", [id]);
        await sql.query("DELETE FROM app_sessions WHERE user_id=$1", [id]);
      }
      return send(res, 200, { ok: true, user: rows[0] });
    }

    if (req.method === "GET" && action === "faculties") {
      if (!can(user,"employeesView")) return send(res,403,{error:"ليس لديك صلاحية عرض قائمة الكليات."});
      const rows = await sql.query("SELECT id,name FROM app_faculties ORDER BY name");
      return send(res,200,{faculties:rows});
    }
    if (req.method === "GET") {
      const collection = req.query?.collection;
      if (!["employees", "records"].includes(collection)) return send(res, 400, { error: "مجموعة بيانات غير صحيحة." });
      if (collection === "employees") {
        if (!can(user, "employeesView") && !can(user, "dailyView") && !can(user, "dashboardView") && !can(user, "reportsView")) return send(res, 403, { error: "ليس لديك صلاحية عرض بيانات الموظفين." });
        if (!isAdmin(user) && !user.employee_id) return send(res, 403, { error: "هذا الحساب غير مرتبط بموظف. راجع مدير النظام." });
        const rows = isAdmin(user) ? await sql.query("SELECT id,data FROM employees ORDER BY COALESCE((data->>'order')::int,999999), id") : await sql.query("SELECT id,data FROM employees WHERE id=$1", [user.employee_id]);
        return send(res, 200, { docs: rows.map(r => ({ id: r.id, data: r.data })) });
      }
      if (!isAdmin(user) && !user.employee_id) return send(res, 403, { error: "هذا الحساب غير مرتبط بموظف. راجع مدير النظام." });
      const exact = req.query?.date || null;
      if (exact && !can(user, "dailyView")) return send(res, 403, { error: "ليس لديك صلاحية عرض التسجيل اليومي." });
      if (!exact && req.query?.purpose === "dashboard" && !can(user, "dashboardView")) return send(res, 403, { error: "ليس لديك صلاحية عرض لوحة القيادة." });
      if (!exact && req.query?.purpose !== "dashboard" && !can(user, "reportsView")) return send(res, 403, { error: "ليس لديك صلاحية عرض التقارير." });
      const from = req.query?.from || null, to = req.query?.to || null;
      let query = "SELECT id,date,data FROM records";
      const conditions = [], params = [];
      if (exact) { params.push(exact); conditions.push(`date=$${params.length}`); }
      if (from) { params.push(from); conditions.push(`date >= $${params.length}`); }
      if (to) { params.push(to); conditions.push(`date <= $${params.length}`); }
      if (!isAdmin(user)) { params.push(user.employee_id); conditions.push("data->>'emp' = $"+params.length); }
      if (conditions.length) query += " WHERE " + conditions.join(" AND ");
      query += " ORDER BY date DESC";
      const rows = await sql.query(query, params);
      return send(res, 200, { docs: rows.map(r => ({ id: r.id, data: r.data })) });
    }
    if (req.method === "POST" && ["faculty-import","faculty-delete"].includes(action)) {
      if (!can(user,"employeesEdit")) return send(res,403,{error:"ليس لديك صلاحية إدارة الكليات."});
      const body=await bodyJson(req);
      let added=0;
      if(action==="faculty-delete"){
        const name=String(body.name||"").trim();
        if(!name)return send(res,400,{error:"اسم الكلية غير صحيح."});
        const linked=await sql.query("SELECT id FROM employees WHERE COALESCE(data->'fixed','[]'::jsonb) ? $1 LIMIT 1",[name]);
        if(linked[0])return send(res,409,{error:"لا يمكن حذف الكلية لأنها مرتبطة بموظف. أزل ارتباطها من بيانات الموظف أولًا."});
        await sql.query("DELETE FROM app_faculties WHERE lower(name)=lower($1)",[name]);
        await recordAudit(sql,user,"delete","faculty",name,{label:"حذف كلية "+name});
      } else {
        const names=Array.isArray(body.names)?body.names:[];
        if(names.length>5000)return send(res,400,{error:"الملف يحتوي على عدد كبير جدًا من الكليات."});
        for(const raw of names){
          const name=String(raw||"").trim().replace(/\\s+/g," ").slice(0,180);
          if(!name)continue;
          const existing=await sql.query("SELECT id FROM app_faculties WHERE lower(name)=lower($1) LIMIT 1",[name]);
          if(existing[0])continue;
          await sql.query("INSERT INTO app_faculties(id,name) VALUES($1,$2) ON CONFLICT DO NOTHING",[crypto.randomUUID(),name]);
          const check=await sql.query("SELECT id FROM app_faculties WHERE lower(name)=lower($1) LIMIT 1",[name]);
          if(check[0])added++;
        }
        if(added)await recordAudit(sql,user,"import","faculty",null,{label:"استيراد "+added+" كلية"});
      }
      const faculties=await sql.query("SELECT id,name FROM app_faculties ORDER BY name");
      return send(res,200,{ok:true,added,faculties});
    }
    if (req.method === "POST") {
      const body = await bodyJson(req);
      const collection = body.collection, id = String(body.id || "");
      if (!["employees", "records"].includes(collection) || !id || id.length > 240) return send(res, 400, { error: "بيانات الطلب غير صحيحة." });
      if (!isAdmin(user) && !user.employee_id) return send(res, 403, { error: "هذا الحساب غير مرتبط بموظف." });
      if (!isAdmin(user) && collection === "employees" && id !== user.employee_id) return send(res, 403, { error: "يمكنك الوصول إلى بيانات الموظف المرتبط بحسابك فقط." });
      if (!isAdmin(user) && collection === "employees" && body.operation === "delete") return send(res, 403, { error: "لا يمكنك حذف ملف الموظف." });
      if (!isAdmin(user) && collection === "records" && body.operation !== "delete" && String((body.data || body.patch || {}).emp || user.employee_id) !== user.employee_id) return send(res, 403, { error: "لا يمكنك تعديل تسجيل موظف آخر." });
      if (collection === "employees" && body.operation === "delete" && !can(user, "employeesDelete")) return send(res, 403, { error: "ليس لديك صلاحية حذف الموظفين." });
      if (collection === "employees" && body.operation !== "delete" && !can(user, "employeesEdit")) return send(res, 403, { error: "ليس لديك صلاحية تعديل الموظفين." });
      if (collection === "records" && !can(user, "dailyEdit")) return send(res, 403, { error: "ليس لديك صلاحية تعديل التسجيل اليومي." });
      if (body.operation === "delete" && !isAdmin(user) && collection === "records") {
        const owned = await sql.query("SELECT id FROM records WHERE id=$1 AND data->>$3=$2 LIMIT 1", [id, user.employee_id, "emp"]);
        if (!owned[0]) return send(res, 403, { error: "لا يمكنك حذف تسجيل لا يخصك." });
      }
      if (body.operation === "delete") {
        let label = id;
        if (collection === "employees") {
          const old = await sql.query("SELECT data FROM employees WHERE id=$1 LIMIT 1",[id]);
          label = old[0]?.data?.name || id;
          const linked = await sql.query("SELECT id FROM app_users WHERE employee_id=$1 LIMIT 1",[id]);
          if (linked[0]) return send(res,409,{error:"لا يمكن أرشفة الموظف قبل فك ربط جميع حسابات المستخدمين المرتبطة به."});
          await sql.query("UPDATE employees SET data=jsonb_set(COALESCE(data,'{}'::jsonb),'{archivedAt}',to_jsonb(NOW()::text),true),updated_at=NOW() WHERE id=$1",[id]);
          await recordAudit(sql,user,"archive","employee",id,{label:"أرشفة الموظف "+label+" مع الاحتفاظ بسجلاته"});
          return send(res,200,{ok:true,archived:true});
        } else {
          const old = await sql.query("SELECT data FROM records WHERE id=$1 LIMIT 1",[id]);
          label = old[0]?.data?.emp || id;
        }
        await sql.query(`DELETE FROM ${collection} WHERE id=$1`, [id]);
        await recordAudit(sql,user,"delete",collection === "employees" ? "employee" : "record",id,{label:"حذف "+label});
        return send(res, 200, { ok: true });
      }
      let data = body.data || {};
      if (body.operation === "update") {
        const current = await sql.query(`SELECT data FROM ${collection} WHERE id=$1 LIMIT 1`, [id]);
        data = { ...(current[0]?.data || {}), ...(body.patch || {}) };
      }
      if (!data || typeof data !== "object" || Array.isArray(data)) return send(res, 400, { error: "محتوى السجل غير صحيح." });
      if (collection === "employees" && data.name) {
        const duplicate = await sql.query(
          "SELECT id FROM employees WHERE id<>$2 AND COALESCE(data->>'archivedAt','')='' AND regexp_replace(lower(trim(COALESCE(data->>'name',''))),'\\s+',' ','g')=regexp_replace(lower(trim($1)),'\\s+',' ','g') LIMIT 1",
          [String(data.name).trim(),id]
        );
        if (duplicate[0]) return send(res,409,{error:"يوجد موظف مسجل بهذا الاسم بالفعل. راجع قائمة الموظفين قبل الإضافة."});
      }
      if (collection === "records") {
        if (!isAdmin(user) && String(data.emp || "") !== user.employee_id) return send(res, 403, { error: "لا يمكنك حفظ تسجيل لموظف آخر." });
        const date = String(data.date || "");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return send(res, 400, { error: "تاريخ السجل غير صحيح." });
        await sql.query("INSERT INTO records(id,date,data) VALUES($1,$2,$3::jsonb) ON CONFLICT(id) DO UPDATE SET date=EXCLUDED.date,data=EXCLUDED.data,updated_at=NOW()", [id, date, JSON.stringify(data)]);
      } else {
        await sql.query("INSERT INTO employees(id,data) VALUES($1,$2::jsonb) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data,updated_at=NOW()", [id, JSON.stringify(data)]);
      }
      const label = collection === "employees" ? (data.name || id) : ((data.emp || id) + " · " + (data.date || ""));
      await recordAudit(sql,user,body.operation === "update" ? "update" : "save",collection === "employees" ? "employee" : "record",id,{label:(collection === "employees" ? "حفظ بيانات " : "حفظ تسجيل ")+label});
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: "طريقة الطلب غير مدعومة." });
  } catch (error) {
    console.error("data_api_error", error);
    return send(res, 500, { error: "حدث خطأ في الخادم. راجع إعدادات قاعدة البيانات." });
  }
};
