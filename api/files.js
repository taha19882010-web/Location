const { put, del } = require("@vercel/blob");
const { requireUser } = require("../lib/auth");
const send = (res, status, body) => { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(body)); };

module.exports = async function handler(req, res) {
  try {
    const user = await requireUser(req);
    if (!user) return send(res, 401, { error: "يرجى تسجيل الدخول أولاً." });
    if (req.method === "POST") {
      const form = await req.formData();
      const file = form.get("file");
      if (!file || typeof file.arrayBuffer !== "function") return send(res, 400, { error: "لم يتم اختيار ملف." });
      const original = String(file.name || "document.docx");
      if (!/\.docx$/i.test(original)) return send(res, 400, { error: "يسمح بملفات Word بصيغة DOCX فقط." });
      if (file.size > 15 * 1024 * 1024) return send(res, 413, { error: "حجم الملف يتجاوز 15 ميجابايت." });
      const safe = original.replace(/[^\p{L}\p{N}._-]+/gu, "_").slice(-100);
      const blob = await put(`team-documents/${Date.now()}-${safe}`, file, { access: "public", addRandomSuffix: true, contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
      return send(res, 201, { id: blob.url, url: blob.url });
    }
    if (req.method === "DELETE") {
      let body = req.body || {};
      if (typeof body !== "object") body = {};
      const url = String(body.id || "");
      if (!url.startsWith("https://")) return send(res, 400, { error: "معرّف الملف غير صحيح." });
      await del(url);
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: "طريقة الطلب غير مدعومة." });
  } catch (error) {
    console.error("files_api_error", error);
    return send(res, 500, { error: "تعذر التعامل مع الملف. تأكد من ربط Vercel Blob." });
  }
};
