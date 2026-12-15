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
    d.id = "authScreen";
    d.style.cssText = "position:fixed;inset:0;z-index:999;background:#eef2f7;display:flex;align-items:stretch;justify-content:center;overflow:auto";
    d.innerHTML = '<style>      #authScreen{font-family:Cairo,Segoe UI,sans-serif;color:#14213d}      #authScreen .auth-shell{width:100%;min-height:100dvh;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(420px,.95fr);background:#fff}      #authScreen .auth-art{position:relative;overflow:hidden;background:linear-gradient(145deg,#0b1d38,#163d69 60%,#24608a);color:white;padding:clamp(28px,5vw,72px);display:flex;flex-direction:column;justify-content:space-between;isolation:isolate}      #authScreen .auth-art:before{content:"";position:absolute;inset:0;z-index:-1;opacity:.28;background:repeating-linear-gradient(90deg,transparent 0 58px,rgba(255,255,255,.13) 59px 60px),linear-gradient(0deg,transparent 65%,rgba(255,255,255,.12))}      #authScreen .auth-art:after{content:"";position:absolute;z-index:-1;bottom:-14%;left:-8%;width:75%;height:70%;border:1px solid rgba(255,255,255,.25);transform:skewY(-18deg);box-shadow:0 -28px 0 rgba(255,255,255,.035),0 -56px 0 rgba(255,255,255,.025)}      #authScreen .auth-brand{font-size:1.05rem;font-weight:800;letter-spacing:.3px}      #authScreen .auth-brand span{display:inline-grid;place-items:center;width:42px;height:42px;margin-inline-end:12px;border-radius:13px;background:#d6ad45;color:#14213d;font-size:1.25rem;vertical-align:middle}      #authScreen .auth-art h2{font-size:clamp(2rem,4vw,3.5rem);line-height:1.35;margin:0 0 16px;color:#fff}      #authScreen .auth-art p{max-width:520px;color:#dbeafe;font-size:1.05rem;line-height:2;margin:0}      #authScreen .auth-gold{width:76px;height:5px;background:#d6ad45;border-radius:9px;margin-bottom:24px}      #authScreen .auth-foot{font-size:.82rem;color:#b9c9dc}      #authScreen .auth-panel{display:flex;align-items:center;justify-content:center;padding:clamp(24px,5vw,72px);background:#fff}      #authScreen .auth-form{width:min(430px,100%);display:grid;gap:16px}      #authScreen .auth-form h1{font-size:2rem;color:#14213d;margin:0;font-weight:800}      #authScreen .auth-note{color:#718096;margin-top:-8px;line-height:1.8}      #authScreen .auth-form label{font-weight:700;font-size:.9rem;color:#334155;margin-bottom:-10px}      #authScreen .auth-form input{width:100%;height:52px;border:1px solid #dbe2ea;border-radius:12px;padding:10px 14px;background:#f8fafc;color:#14213d;outline:none}      #authScreen .auth-form input:focus{border-color:#315d91;box-shadow:0 0 0 3px rgba(49,93,145,.12)}      #authScreen .auth-form button{height:52px;border:0;border-radius:12px;background:#163d69;color:white;font-weight:800;box-shadow:0 8px 18px rgba(22,61,105,.2)}      #authScreen .auth-form button:hover{background:#214f80}      #authScreen .auth-error{color:#b42318;font-size:.88rem;min-height:1.3em}      @media(max-width:760px){#authScreen .auth-shell{grid-template-columns:1fr}#authScreen .auth-art{min-height:230px;padding:24px 28px}#authScreen .auth-art h2{font-size:1.8rem}#authScreen .auth-art p{font-size:.9rem}#authScreen .auth-foot{display:none}#authScreen .auth-panel{padding:30px 24px 44px}}    </style>' + html;
    document.body.append(d);
    return d;
  }
  const box = "background:#fff;color:#14213d;border-radius:0;padding:0;width:100%;min-height:100dvh;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(420px,.95fr);gap:0;box-shadow:none";
  let auth = null;

  async function authenticate() {
    auth = await api("/api/data?action=session");
    if (auth.authenticated) { addLogout(); return true; }
    if (auth.setupRequired) showAuth(true);
    else showAuth(false);
    return false;
  }
  function showAuth(first) {
    const title = first ? "إنشاء حساب المدير" : "مرحباً بعودتك";
    const note = first
      ? "أنشئ الحساب الأول لتأمين منظومة متابعة الفريق."
      : "سجّل الدخول للوصول إلى لوحة التحكم ومتابعة حركة الفريق.";
    const d = overlay('<div class="auth-shell"><section class="auth-art"><div class="auth-brand"><span>◈</span> منظومة متابعة الفريق</div><div><div class="auth-gold"></div><h2>إدارة أكثر وضوحاً،<br>ومتابعة أكثر كفاءة.</h2><p>منصة موحدة لمتابعة تواجد الموظفين وزيارات الكليات، وتنظيم العمل اليومي وإصدار التقارير.</p></div><div class="auth-foot">نظام متابعة الفريق · دخول آمن ومخصص للمستخدمين</div></section><section class="auth-panel"><form id="lf" class="auth-form"><div style="color:#c49a36;font-weight:800">أهلاً بك</div><h1>' + title + '</h1><div class="auth-note">' + note + '</div><label for="lu">اسم المستخدم</label><input id="lu" autocomplete="username" placeholder="أدخل اسم المستخدم" required><label for="lp">كلمة المرور</label><input id="lp" type="password" autocomplete="' + (first ? "new-password" : "current-password") + '" placeholder="أدخل كلمة المرور" minlength="10" required><div id="lm" class="auth-error"></div><button type="submit">' + (first ? "إنشاء الحساب والدخول" : "تسجيل الدخول") + '</button><div style="text-align:center;color:#94a3b8;font-size:.8rem">بيانات الدخول محمية ومشفرة</div></form></section></div>');
    d.querySelector("#lf").onsubmit = async ev => {
      ev.preventDefault();
      const button = d.querySelector("button");
      const username = d.querySelector("#lu").value.trim();
      const password = d.querySelector("#lp").value;
      button.disabled = true;
      button.textContent = "جارٍ التحقق...";
      d.querySelector("#lm").textContent = "";
      try {
        await api("/api/data?action=" + (first ? "setup" : "login"), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password })
        });
        location.reload();
      } catch (e) {
        d.querySelector("#lm").textContent = e.message || "تعذر تسجيل الدخول.";
        button.disabled = false;
        button.textContent = first ? "إنشاء الحساب والدخول" : "تسجيل الدخول";
      }
    };
  }
  function addLogout() {
    const badge = document.getElementById("userBadge");
    const name = document.getElementById("currentUserName");
    const logout = document.getElementById("appLogout");
    if (badge && name) {
      name.textContent = auth?.fullName || auth?.username || "مستخدم";
      badge.style.display = "flex";
    }
    if (logout) {
      logout.style.display = "inline-flex";
      logout.onclick = async () => {
        if (!confirm("هل تريد تسجيل الخروج من النظام؟")) return;
        logout.disabled = true;
        try { await api("/api/data?action=logout", { method: "POST" }); }
        finally { location.reload(); }
      };
    }
  }

  const ready = authenticate().catch(error => {
    console.error("authentication_error", error);
    const d = overlay('<div style="' + box + '"><h2 style="margin:0">تعذر الاتصال</h2><div>لم نتمكن من الاتصال بقاعدة البيانات. تأكد من إعدادات Neon ثم أعد تحميل الصفحة.</div></div>');
    return false;
  });

  const snapOf = rows => ({ docs: rows.map(r => ({ id: r.id, exists: true, data: () => r.data })) });
  function coll(name) {
    const filters = [];
    let purpose = null;
    const query = async () => {
      const params = new URLSearchParams({ collection: name });
      if (purpose) params.set("purpose", purpose);
      filters.forEach(([op, value]) => params.set(op, value));
      const result = await api("/api/data?" + params.toString());
      return snapOf(result.docs || []);
    };
    const apiCollection = {
      purpose(value) { purpose = value; return apiCollection; },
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
