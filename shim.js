// واجهة توافق مع وظائف المنظومة، باستخدام Neon PostgreSQL وVercel Blob.
(function () {
  const api = async (url, options = {}) => {
    const response = await fetch(url, { credentials: "same-origin", ...options });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload.error || "تعذر تنفيذ الطلب.");
      error.status = response.status;
      throw error;
    }
    return payload;
  };

  function overlay(html) {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:999;background:rgba(2,6,23,.76);display:flex;align-items:center;justify-content:center;padding:16px";
    d.innerHTML = html;
    document.body.append(d);
    return d;
  }
  const box = "background:var(--card,#fff);color:var(--tx,#111);border-radius:16px;padding:24px;width:min(400px,100%);display:grid;gap:12px;box-shadow:0 18px 60px rgba(0,0,0,.3)";
  let auth = null;

  async function authenticate() {
    auth = await api("/api/data?action=session");
    if (auth.authenticated) { addLogout(); return true; }
    if (auth.setupRequired) showAuth(true);
    else showAuth(false);
    return false;
  }
  function showAuth(first) {
    const title = first ? "إنشاء حساب مدير المنظومة" : "تسجيل الدخول";
    const note = first
      ? "أنشئ الحساب الأول للمدير. استخدم اسم مستخدم وكلمة مرور لا تقل عن 10 أحرف."
      : "أدخل بيانات حساب المنظومة للمتابعة من أي جهاز.";
    const d = overlay('<form id="lf" style="' + box + '"><h2 style="margin:0">' + title + '</h2><div style="font-size:.9rem;color:var(--mu)">' + note + '</div><input id="lu" autocomplete="username" placeholder="اسم المستخدم" required style="width:100%"><input id="lp" type="password" autocomplete="' + (first ? "new-password" : "current-password") + '" placeholder="كلمة المرور (10 أحرف على الأقل)" minlength="10" required style="width:100%"><div id="lm" style="color:#dc2626;font-size:.85rem;min-height:1.2em"></div><button class="p" type="submit">' + (first ? "إنشاء الحساب والدخول" : "دخول") + '</button></form>');
    d.querySelector("#lf").onsubmit = async ev => {
      ev.preventDefault();
      const button = d.querySelector("button");
      const username = d.querySelector("#lu").value.trim();
      const password = d.querySelector("#lp").value;
      button.disabled = true;
      d.querySelector("#lm").textContent = "جاري التحقق…";
      try {
        await api("/api/data?action=" + (first ? "setup" : "login"), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password })
        });
        location.reload();
      } catch (e) {
        d.querySelector("#lm").textContent = e.message || "تعذر تسجيل الدخول.";
        button.disabled = false;
      }
    };
  }
  function addLogout() {
    if (document.getElementById("appLogout")) return;
    const b = document.createElement("button");
    b.id = "appLogout";
    b.textContent = "تسجيل الخروج";
    b.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:50;font-size:.8rem";
    b.onclick = async () => {
      try { await api("/api/data?action=logout", { method: "POST" }); }
      finally { location.reload(); }
    };
    document.body.append(b);
  }

  const ready = authenticate().catch(error => {
    console.error("authentication_error", error);
    const d = overlay('<div style="' + box + '"><h2 style="margin:0">تعذر الاتصال</h2><div>لم نتمكن من الاتصال بقاعدة البيانات. تأكد من إعدادات Neon ثم أعد تحميل الصفحة.</div></div>');
    return false;
  });

  const snapOf = rows => ({ docs: rows.map(r => ({ id: r.id, exists: true, data: () => r.data })) });
  function coll(name) {
    const filters = [];
    const query = async () => {
      const params = new URLSearchParams({ collection: name });
      filters.forEach(([op, value]) => params.set(op, value));
      const result = await api("/api/data?" + params.toString());
      return snapOf(result.docs || []);
    };
    const apiCollection = {
      where(field, op, value) {
        if (name !== "records" || field !== "date" || !["==", ">=", "<="].includes(op)) throw new Error("استعلام غير مدعوم.");
        filters.push([op === "==" ? "date" : op === ">=" ? "from" : "to", value]);
        return apiCollection;
      },
      get: query,
      onSnapshot(callback, onError) {
        let active = true, busy = false, previous = "";
        const tick = async () => {
          if (!active || busy) return;
          busy = true;
          try {
            const snapshot = await query();
            const signature = JSON.stringify(snapshot.docs.map(d => [d.id, d.data()]));
            if (signature !== previous) { previous = signature; if (active) callback(snapshot); }
          } catch (error) { if (active && onError) onError(error); }
          finally { busy = false; }
        };
        tick();
        const timer = setInterval(tick, 8000);
        return () => { active = false; clearInterval(timer); };
      },
      doc(id) {
        return {
          async set(data) {
            await api("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ collection: name, id, operation: "set", data }) });
          },
          async update(patch) {
            await api("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ collection: name, id, operation: "update", patch }) });
          },
          async delete() {
            await api("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ collection: name, id, operation: "delete" }) });
          },
          async get() {
            const all = await query();
            const found = all.docs.find(d => d.id === id);
            return { id, exists: !!found, data: () => found ? found.data() : undefined };
          }
        };
      }
    };
    return apiCollection;
  }

  const db = { collection: coll };
  const assets = {
    async upload(file) {
      const form = new FormData();
      form.append("file", file, file.name || "document.docx");
      return api("/api/files", { method: "POST", body: form });
    },
    async delete(id) {
      await api("/api/files", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    }
  };
  const downloads = {
    save({ filename, data }) {
      return new Promise(resolve => {
        const blob = data instanceof Blob ? data : new Blob([data]);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve({ saved: true });
      });
    }
  };

  window.claude = {
    async use(name) {
      if (name === "downloads") return downloads;
      if (!(await ready)) return null;
      if (name === "db") return db;
      if (name === "assets") return assets;
      return null;
    }
  };
})();
