const Busboy = require("busboy");
const { put, del } = require("@vercel/blob");
const { requireUser } = require("../lib/auth");
const { getSql, ensureSchema } = require("../lib/db");

const send = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
};
function readUpload(req) {
  return new Promise((resolve, reject) => {
    let file = null, tooLarge = false;
    const bb = Busboy({ headers: req.headers, limits: { files: 1, fileSize: 15 * 1024 * 1024 } });
    bb.on("file", (field, stream, info) => {
      if (field !== "file") { stream.resume(); return; }
      const chunks = [];
      stream.on("data", chunk => chunks.push(chunk));
      stream.on("limit", () => { tooLarge = true; });
      stream.on("end", () => {
        file = { buffer: Buffer.concat(chunks), filename: info.filename || "document.docx", mimeType: info.mimeType || "application/octet-stream" };
      });
    });
    bb.on("error", reject);
    bb.on("close", () => {
      if (tooLarge) return reject(Object.assign(new Error("FILE_TOO_LARGE"), { status: 413 }));
      if (!file) return reject(Object.assign(new Error("NO_FILE"), { status: 400 }));
      resolve(file);
    });
    req.pipe(bb);
  });
}
async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

module.exports = async function handler(req, res) {
  try {
    const user = await requireUser(req);
    if (!user) return send(res, 401, { error: "يرجى تسجيل الدخول أولاً." });
    if (user.role !== "admin" && user.permissions?.dailyEdit !== true) return send(res, 403, { error: "ليس لديك صلاحية رفع أو حذف الملفات." });
    if (req.method === "POST") {
      const file = await readUpload(req);
      if (!/\.docx$/i.test(file.filename)) return send(res, 400, { error: "يسمح بملفات Word بصيغة DOCX فقط." });
      const safe = file.filename.replace(/[^\p{L}\p{N}._-]+/gu, "_").slice(-100);
      const blob = await put(`team-documents/${Date.now()}-${safe}`, file.buffer, {
        access: "public",
        addRandomSuffix: true,
        contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      });
      const sql = getSql(); await ensureSchema(sql);
      await sql.query("INSERT INTO app_audit_logs(actor_id,actor_username,actor_name,action,entity,entity_id,summary) VALUES($1,$2,$3,$4,$5,$6,$7)",
        [user.id,user.username,user.full_name||"","رفع ملف","files",blob.url,safe]);
      return send(res, 201, { id: blob.url, url: blob.url });
    }
    if (req.method === "DELETE") {
      const body = await readJson(req);
      const url = String(body.id || "");
      if (!url.startsWith("https://")) return send(res, 400, { error: "معرّف الملف غير صحيح." });
      await del(url);
      const sql = getSql(); await ensureSchema(sql);
      await sql.query("INSERT INTO app_audit_logs(actor_id,actor_username,actor_name,action,entity,entity_id,summary) VALUES($1,$2,$3,$4,$5,$6,$7)",
        [user.id,user.username,user.full_name||"","حذف ملف","files",url,"حذف ملف مرفق"]);

      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: "طريقة الطلب غير مدعومة." });
  } catch (error) {
    console.error("files_api_error", error);
    const status = error.status || 500;
    const message = status === 413 ? "حجم الملف يتجاوز 15 ميجابايت." :
      status === 400 ? "لم يتم اختيار ملف صالح." :
      "تعذر التعامل مع الملف. تأكد من ربط Vercel Blob.";
    return send(res, status, { error: message });
  }
};

module.exports.config = { api: { bodyParser: false } };
