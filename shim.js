// طبقة ربط: بتخلي الصفحة تشتغل على Supabase بدل منصة Claude (تخزين + ملفات + تنزيل + تسجيل دخول)
(function () {
  const C = window.APP_CONFIG || {};
  const ok = C.SUPABASE_URL && C.SUPABASE_ANON_KEY && !/YOUR-/.test(C.SUPABASE_URL + C.SUPABASE_ANON_KEY);
  const sb = ok && window.supabase ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
  const BUCKET = C.BUCKET || "files";

  function overlay(html) {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:999;background:rgba(2,6,23,.7);display:flex;align-items:center;justify-content:center;padding:16px";
    d.innerHTML = html; document.body.append(d); return d;
  }
  const box = "background:var(--card,#fff);color:var(--tx,#111);border-radius:16px;padding:24px;width:min(380px,100%);display:grid;gap:10px";
  function showSetup() {
    overlay('<div style="' + box + '"><h2 style="margin:0">الإعداد مطلوب</h2><div>عدّل ملف config.js وحط رابط Supabase والمفتاح العام (anon key)، وبعدها اعمل نشر جديد.</div></div>');
  }
  function showLogin() {
    const d = overlay('<form id="lf" style="' + box + '"><h2 style="margin:0">تسجيل الدخول</h2><input id="le" type="email" placeholder="البريد الإلكتروني" required style="width:100%"><input id="lp" type="password" placeholder="كلمة المرور" required style="width:100%"><div id="lm" style="color:#dc2626;font-size:.85rem;min-height:1.1em"></div><button class="p" type="submit">دخول</button></form>');
    d.querySelector("#lf").onsubmit = async ev => {
      ev.preventDefault();
      const { error } = await sb.auth.signInWithPassword({ email: d.querySelector("#le").value.trim(), password: d.querySelector("#lp").value });
      if (error) { d.querySelector("#lm").textContent = "بيانات الدخول غير صحيحة"; return; }
      location.reload();
    };
  }
  function addLogout() {
    const b = document.createElement("button");
    b.textContent = "تسجيل الخروج";
    b.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:50;font-size:.8rem";
    b.onclick = () => sb.auth.signOut().then(() => location.reload());
    document.body.append(b);
  }

  const ready = (async () => {
    if (!sb) { showSetup(); return null; }
    const { data } = await sb.auth.getSession();
    if (!data.session) { showLogin(); return null; }
    addLogout(); return data.session;
  })();

  const snapOf = rows => ({ docs: rows.map(r => ({ id: r.id, exists: true, data: () => r.data })) });

  function coll(name) {
    const f = [];
    const run = async () => {
      let q = sb.from(name).select("id,data");
      f.forEach(([op, v]) => { q = q[op]("date", v); });
      const { data, error } = await q;
      if (error) throw error;
      return snapOf(data || []);
    };
    const api = {
      where(field, op, val) {
        const m = { "==": "eq", ">=": "gte", "<=": "lte" }[op];
        if (field !== "date" || !m) throw new Error("unsupported query");
        f.push([m, val]); return api;
      },
      get: run,
      onSnapshot(cb, err) {
        let on = true;
        const tick = () => run().then(s => on && cb(s)).catch(e => err && err(e));
        tick();
        const ch = sb.channel("c_" + name + Math.random().toString(36).slice(2))
          .on("postgres_changes", { event: "*", schema: "public", table: name }, tick).subscribe();
        return () => { on = false; sb.removeChannel(ch); };
      },
      doc(id) {
        const d = {
          async set(data) {
            const row = { id, data };
            if (name === "records") row.date = data.date;
            const { error } = await sb.from(name).upsert(row);
            if (error) throw error;
          },
          async update(patch) {
            const { data } = await sb.from(name).select("data").eq("id", id).maybeSingle();
            await d.set({ ...((data && data.data) || {}), ...patch });
          },
          async delete() {
            const { error } = await sb.from(name).delete().eq("id", id);
            if (error) throw error;
          },
          async get() {
            const { data } = await sb.from(name).select("id,data").eq("id", id).maybeSingle();
            return { id, exists: !!data, data: () => (data ? data.data : undefined) };
          }
        };
        return d;
      }
    };
    return api;
  }

  const db = { collection: coll };

  const assets = {
    async upload(blob) {
      const id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "" + Math.random().toString(36).slice(2)) + ".bin";
      const { error } = await sb.storage.from(BUCKET).upload(id, blob, { contentType: "application/zip" });
      if (error) throw error;
      return { id, url: sb.storage.from(BUCKET).getPublicUrl(id).data.publicUrl };
    },
    async delete(id) {
      const { error } = await sb.storage.from(BUCKET).remove([id]);
      if (error) throw error;
    }
  };

  const downloads = {
    save({ filename, data }) {
      return new Promise(res => {
        const b = data instanceof Blob ? data : new Blob([data]);
        const u = URL.createObjectURL(b);
        const a = document.createElement("a");
        a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 4000);
        res({ saved: true });
      });
    }
  };

  window.claude = {
    async use(name) {
      if (name === "downloads") return downloads;
      if (!sb) return null;
      if (!(await ready)) return null;
      if (name === "db") return db;
      if (name === "assets") return assets;
      return null;
    }
  };
})();
