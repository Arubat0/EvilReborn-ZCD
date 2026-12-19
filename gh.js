/* EvilReborn ZCD — connexion à Supabase pour la version GitHub Pages.
   Ce fichier fournit au site : la connexion Discord, les builds partagés,
   les annonces, les admins et le journal des actions. */
(function () {
  "use strict";
  const CFG = window.EVR_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const configured = window.supabase && CFG.url && CFG.anonKey && !/TON-PROJET|TA-CLE/.test(CFG.url + CFG.anonKey);

  if (!configured) {
    console.warn("EvilReborn ZCD : config.js n'est pas rempli, les fonctions en ligne sont coupées.");
    window.claude = { use: async () => null };
    return;
  }

  const sb = window.supabase.createClient(CFG.url, CFG.anonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
  let session = null, me = null, isAdmin = false, isOwner = false;

  const ready = (async () => {
    try { const { data } = await sb.auth.getSession(); session = data.session; } catch (e) { session = null; }
    if (session) {
      const u = session.user, m = u.user_metadata || {};
      me = { id: u.id, name: m.custom_claims?.global_name || m.full_name || m.name || "Joueur", avatar: m.avatar_url || "" };
      try { isAdmin = !!(await sb.rpc("is_admin")).data; } catch (e) {}
      try { isOwner = !!(await sb.rpc("is_owner")).data; } catch (e) {}
    }
    renderAuth();
  })();

  /* ---------- Bouton de connexion ---------- */
  function renderAuth() {
    const b = $("authBtn"), p = $("pubAuth");
    if (b) {
      b.hidden = false;
      if (me) {
        b.className = "btn auth";
        b.innerHTML = (me.avatar && /^https:\/\//.test(me.avatar) ? `<img src="${esc(me.avatar)}" alt="">` : "") + `<span>${esc(me.name)}</span>`;
        b.title = "Se déconnecter";
        b.onclick = async () => { await sb.auth.signOut(); location.reload(); };
      } else {
        b.className = "btn auth dc";
        b.textContent = "Connexion Discord";
        b.onclick = login;
      }
    }
    if (p) {
      p.hidden = false;
      p.innerHTML = me
        ? `Connecté en tant que <b>${esc(me.name)}</b>. Tes builds publiés sont liés à ton compte Discord.`
        : `Pour publier un build, <button class="lnk" type="button" id="pubLogin" style="padding:0;min-height:0">connecte-toi avec Discord</button>. Tout le reste du site marche sans compte.`;
      const pl = $("pubLogin"); if (pl) pl.onclick = login;
    }
  }
  function login() {
    sb.auth.signInWithOAuth({ provider: "discord", options: { redirectTo: location.origin + location.pathname } });
  }

  /* ---------- Données partagées ---------- */
  const L = { builds: new Set(), announce: new Set(), log: new Set() };
  const snap = (rows) => ({ docs: rows.map((r) => ({ id: r.id, data: () => r.d })), metadata: { fromCache: false } });

  async function loadBuilds() {
    const { data, error } = await sb.from("builds").select("id,data,reports,user_id,created_at");
    if (error) throw error;
    return data.map((r) => ({ id: r.id, d: { ...(r.data || {}), reports: r.reports, by: r.user_id, t: Number(r.data?.t) || Date.parse(r.created_at) } }));
  }
  async function emitBuilds() { try { const rows = await loadBuilds(); L.builds.forEach((f) => f.ok(snap(rows))); } catch (e) { L.builds.forEach((f) => f.err?.(e)); } }
  async function emitAnnounce() {
    const { data } = await sb.from("site").select("value").eq("key", "announce").maybeSingle();
    L.announce.forEach((f) => f.ok({ exists: !!data, data: () => data?.value || {} }));
  }
  async function emitLog() {
    if (!isAdmin) return;
    const { data } = await sb.from("adminlog").select("id,by,what,t").order("t", { ascending: false }).limit(60);
    const rows = (data || []).map((r) => ({ id: String(r.id), d: { by: r.by, what: r.what, t: Date.parse(r.t) } }));
    L.log.forEach((f) => f.ok(snap(rows)));
  }
  sb.channel("evr-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "builds" }, () => emitBuilds())
    .on("postgres_changes", { event: "*", schema: "public", table: "site" }, () => emitAnnounce())
    .subscribe();

  const authErr = () => Object.assign(new Error("auth"), { code: "auth" });
  const fail = (error) => { if (error) throw error; };

  const db = {
    collection(name) {
      const q = {
        orderBy: () => q, limit: () => q, where: () => q,
        onSnapshot(ok, err) {
          const set = name === "builds" ? L.builds : name === "adminlog" ? L.log : null;
          if (!set) return () => {};
          const h = { ok, err }; set.add(h);
          ready.then(() => (name === "builds" ? emitBuilds() : emitLog()));
          return () => set.delete(h);
        },
      };
      return q;
    },
    doc(path) {
      const [col, id] = path.split("/");
      return {
        onSnapshot(ok, err) {
          if (path !== "site/announce") return () => {};
          const h = { ok, err }; L.announce.add(h); ready.then(emitAnnounce);
          return () => L.announce.delete(h);
        },
        async set(v) {
          await ready;
          if (col === "builds") {
            if (!session) throw authErr();
            const { reports, by, ...data } = v;
            fail((await sb.from("builds").insert({ id, data })).error); emitBuilds();
          } else if (path === "site/announce") {
            fail((await sb.from("site").upsert({ key: "announce", value: v, updated_at: new Date().toISOString() })).error); emitAnnounce();
          } else if (col === "adminlog") {
            fail((await sb.from("adminlog").insert({ what: String(v.what || "").slice(0, 160) })).error); emitLog();
          }
        },
        async update(v) {
          await ready;
          if (col !== "builds" || !("reports" in v)) return;
          if (v.reports > 0) fail((await sb.rpc("report_build", { bid: id })).error);
          else fail((await sb.from("builds").update({ reports: 0 }).eq("id", id)).error);
          emitBuilds();
        },
        async delete() {
          await ready;
          if (col === "builds") { fail((await sb.from("builds").delete().eq("id", id)).error); emitBuilds(); }
        },
      };
    },
  };

  const user = {
    canEdit: async () => { await ready; return isAdmin; },
    isOwner: async () => { await ready; return isOwner; },
    id: async () => { await ready; return me?.id || null; },
    me: async () => { await ready; return me || { name: "" }; },
    async profiles(ids) {
      await ready; const out = {};
      if (!ids.length) return out;
      const { data } = await sb.from("profiles").select("id,name").in("id", ids);
      (data || []).forEach((p) => (out[p.id] = { name: p.name || "" }));
      return out;
    },
  };

  window.claude = { use: async (n) => (n === "db" ? db : n === "user" ? user : null) };

  /* ---------- Équipe (panel admin) ---------- */
  async function renderTeam() {
    const box = $("admTeam"); if (!box || !isAdmin) return;
    const [a, p] = await Promise.all([
      sb.from("admins").select("user_id,role,created_at"),
      sb.from("profiles").select("id,name,avatar,created_at").order("created_at", { ascending: false }).limit(200),
    ]);
    const admins = a.data || [], profs = p.data || [], byId = Object.fromEntries(profs.map((x) => [x.id, x]));
    const av = (x) => (x?.avatar && /^https:\/\//.test(x.avatar) ? `<img src="${esc(x.avatar)}" alt="">` : `<span class="av"></span>`);
    const adm = admins.sort((x, y) => (x.role === "owner" ? -1 : 1)).map((x) => {
      const pr = byId[x.user_id];
      return `<div class="tm">${av(pr)}<b>${esc(pr?.name || "Inconnu")}</b><span class="badge ok">${x.role === "owner" ? "Propriétaire" : "Admin"}</span>${isOwner && x.role !== "owner" ? `<button class="lnk d" data-rmadm="${esc(x.user_id)}">Retirer</button>` : ""}</div>`;
    }).join("");
    const ids = new Set(admins.map((x) => x.user_id));
    const mem = profs.filter((x) => !ids.has(x.id));
    box.innerHTML = `${adm}
      <p class="note" style="margin:14px 0 4px">${isOwner ? "Membres qui se sont déjà connectés avec Discord. Nomme-les admin en un clic :" : "Seul le propriétaire peut nommer ou retirer des admins."}</p>
      ${isOwner ? `<input type="search" id="memQ" placeholder="Chercher un pseudo Discord…" aria-label="Chercher un membre" style="margin:6px 0">` : ""}
      <div id="memList">${isOwner ? mem.map((x) => `<div class="tm" data-name="${esc((x.name || "").toLowerCase())}">${av(x)}<b>${esc(x.name || "Sans nom")}</b><button class="lnk" data-addadm="${esc(x.id)}">Nommer admin</button></div>`).join("") || '<p class="note">Personne d\'autre ne s\'est encore connecté. Demande à ton futur admin de cliquer sur « Connexion Discord ».</p>' : ""}</div>`;
    const q = $("memQ");
    if (q) q.oninput = () => box.querySelectorAll("#memList .tm").forEach((r) => (r.hidden = !r.dataset.name.includes(q.value.toLowerCase())));
  }
  async function logTeam(what) { try { await sb.from("adminlog").insert({ what }); emitLog(); } catch (e) {} }
  document.addEventListener("click", async (e) => {
    const t = e.target;
    if (t.dataset?.addadm) {
      if (t.dataset.c !== "1") { t.dataset.c = "1"; t.textContent = "Confirmer ?"; return; }
      t.disabled = true;
      const name = t.closest(".tm")?.querySelector("b")?.textContent || "";
      const { error } = await sb.from("admins").insert({ user_id: t.dataset.addadm, role: "admin", added_by: me?.id });
      if (error) { t.textContent = "Échec"; return; }
      logTeam(`a nommé ${name} admin`); renderTeam();
    }
    if (t.dataset?.rmadm) {
      if (t.dataset.c !== "1") { t.dataset.c = "1"; t.textContent = "Confirmer ?"; return; }
      t.disabled = true;
      const name = t.closest(".tm")?.querySelector("b")?.textContent || "";
      const { error } = await sb.from("admins").delete().eq("user_id", t.dataset.rmadm);
      if (error) { t.textContent = "Échec"; return; }
      logTeam(`a retiré ${name} des admins`); renderTeam();
    }
  });
  ready.then(() => { if (isAdmin) renderTeam(); });
})();
