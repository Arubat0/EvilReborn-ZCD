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
  let session = null, me = null, isAdmin = false, isOwner = false, perms = [], banned = false;
  const PERMS = [
    ["builds_delete", "Supprimer des builds"],
    ["builds_edit", "Modifier des builds"],
    ["reports", "Gérer les signalements"],
    ["announce", "Modifier les annonces"],
    ["codes", "Gérer les codes"],
    ["feedback", "Lire les avis"],
    ["ban", "Bannir et avertir des joueurs"],
    ["words", "Gérer les mots interdits"],
    ["log", "Journal : actions des admins"],
    ["act_builds", "Journal : builds"],
    ["act_comments", "Journal : commentaires"],
    ["act_reports", "Journal : signalements et avis"],
    ["act_accounts", "Journal : comptes"],
    ["act_social", "Journal : abonnements et votes"],
  ];
  const ROLES = [
    ["mod", "Modérateur", ["reports", "builds_delete", "ban", "words", "feedback", "log", "act_builds", "act_comments", "act_reports"]],
    ["redac", "Rédacteur", ["announce", "codes"]],
    ["builds", "Gestion des builds", ["builds_edit", "builds_delete", "reports"]],
    ["all", "Tout", PERMS.map((p) => p[0])],
  ];
  const permLabel = (p) => PERMS.find((x) => x[0] === p)?.[1] || p;

  let recovery = /type=recovery/.test(location.hash);
  sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") { recovery = true; setTimeout(() => openAuth("reset"), 50); } });
  const ready = (async () => {
    try { const { data } = await sb.auth.getSession(); session = data.session; } catch (e) { session = null; }
    if (session) {
      const u = session.user, m = u.user_metadata || {};
      me = { id: u.id, name: m.custom_claims?.global_name || m.full_name || m.name || "Joueur", avatar: m.avatar_url || "" };
      try { isAdmin = !!(await sb.rpc("is_admin")).data; } catch (e) {}
      try { isOwner = !!(await sb.rpc("is_owner")).data; } catch (e) {}
      if (isAdmin) { try { perms = (await sb.rpc("my_perms")).data || []; } catch (e) { perms = []; } }
      try { banned = !!(await sb.rpc("is_banned")).data; } catch (e) {}
      try {
        let r = await sb.from("profiles").select("nick,roblox,bio,color,avatar_key").eq("id", u.id).maybeSingle();
        if (r.error) r = await sb.from("profiles").select("nick,roblox").eq("id", u.id).maybeSingle();
        const p = r.data;
        if (p) { me.discordName = me.name; me.nick = p.nick || ""; me.roblox = p.roblox || ""; me.bio = p.bio || ""; me.color = p.color || ""; me.avatarKey = p.avatar_key || ""; me.uid = me.id; if (p.nick) me.name = p.nick; }
      } catch (e) {}
    }
    applyPerms();
    renderAuth();
  })();

  function applyPerms() {
    document.documentElement.classList.toggle("is-owner", isOwner);
    document.documentElement.classList.toggle("is-admin", isAdmin);
    PERMS.forEach(([p]) => document.documentElement.classList.toggle("np-" + p, !perms.includes(p)));
    const el = $("admPerms");
    if (el && isAdmin) el.textContent = isOwner ? "Tu as toutes les permissions." : "Tes permissions : " + (perms.length ? perms.map(permLabel).join(", ") : "aucune") + ".";
  }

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
        b.textContent = "Connexion";
        b.onclick = () => openAuth("login");
      }
    }
    if (p) {
      p.hidden = false;
      p.innerHTML = me && banned
        ? `Ton compte est banni : tu ne peux plus publier de build.`
        : me
        ? `Connecté en tant que <b>${esc(me.name)}</b>. Tes builds publiés sont liés à ton compte Discord.`
        : `Pour publier un build, <button class="lnk" type="button" id="pubLogin" style="padding:0;min-height:0">connecte-toi</button> avec Discord ou ton e-mail. Tout le reste du site marche sans compte.`;
      const pl = $("pubLogin"); if (pl) pl.onclick = () => openAuth("login");
    }
    try { fire("auth"); } catch (e) {}
  }
  const HOME = location.origin + location.pathname;
  function loginDiscord() {
    sb.auth.signInWithOAuth({ provider: "discord", options: { redirectTo: HOME } });
  }
  function login() { openAuth("login"); }

  /* ---------- Fenêtre de connexion ---------- */
  let authMode = "login";
  function buildAuth() {
    if ($("authM")) return;
    const ov = document.createElement("div");
    ov.className = "ov"; ov.id = "authM"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "auT");
    ov.innerHTML = `<div class="modal" style="max-width:420px">
      <h2 id="auT" style="font-size:26px">Connexion</h2>
      <p class="note" id="auSub" style="margin:6px 0 16px">Connecte-toi pour publier tes builds, voter et donner ton avis.</p>
      <div id="auMain">
        <button class="btn auth dc" type="button" id="auDiscord" style="width:100%;margin:0;min-height:46px;justify-content:center;font-size:16px">Continuer avec Discord</button>
        <div class="or" style="display:flex!important"><span>ou avec ton e-mail</span></div>
        <div class="seg" id="auTabs" style="display:flex;margin-bottom:12px"><button type="button" data-au="login" style="flex:1">Se connecter</button><button type="button" data-au="signup" style="flex:1">Créer un compte</button></div>
        <form id="auForm" novalidate>
          <div id="auNameW" hidden style="margin-bottom:10px"><label for="auName">Pseudo</label><input id="auName" type="text" maxlength="24" autocomplete="nickname"></div>
          <div style="margin-bottom:10px"><label for="auEmail">E-mail</label><input id="auEmail" type="email" autocomplete="email" inputmode="email" style="width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:11px 12px;font-size:16px;min-height:44px"></div>
          <div id="auPassW" style="margin-bottom:6px"><label for="auPass">Mot de passe</label><input id="auPass" type="password" autocomplete="current-password" style="width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:11px 12px;font-size:16px;min-height:44px"></div>
          <p class="note" id="auHint" style="margin:0 0 10px"></p>
          <button class="btn gold" type="submit" id="auGo" style="width:100%">Se connecter</button>
        </form>
        <button class="lnk" type="button" id="auForgot" style="margin-top:6px;padding-left:0">Mot de passe oublié ?</button>
      </div>
      <form id="auReset" hidden novalidate>
        <label for="auNew">Nouveau mot de passe</label><input id="auNew" type="password" autocomplete="new-password" style="width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:11px 12px;font-size:16px;min-height:44px">
        <p class="note" style="margin:6px 0 12px">Au moins 8 caractères.</p>
        <button class="btn gold" type="submit" id="auResetGo" style="width:100%">Enregistrer le mot de passe</button>
      </form>
      <p id="auMsg" style="margin:12px 0 0;min-height:1.4em" aria-live="polite"></p>
      <div style="text-align:right;margin-top:6px"><button class="btn" type="button" id="auClose">Fermer</button></div>
    </div>`;
    document.body.append(ov);
    $("auDiscord").onclick = loginDiscord;
    $("auClose").onclick = closeAuth;
    ov.addEventListener("click", (e) => { if (e.target === ov) closeAuth(); });
    $("auTabs").addEventListener("click", (e) => { const b = e.target.closest("[data-au]"); if (b) setMode(b.dataset.au); });
    $("auForgot").onclick = () => setMode(authMode === "forgot" ? "login" : "forgot");
    $("auForm").addEventListener("submit", submitAuth);
    $("auReset").addEventListener("submit", submitReset);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ov.classList.contains("on")) closeAuth(); });
  }
  function setMode(m) {
    authMode = m;
    const su = m === "signup", fo = m === "forgot";
    $("auTabs").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.au === m));
    $("auNameW").hidden = !su; $("auPassW").hidden = fo;
    $("auPass").autocomplete = su ? "new-password" : "current-password";
    $("auGo").textContent = su ? "Créer mon compte" : fo ? "Recevoir le lien" : "Se connecter";
    $("auHint").textContent = su ? "Mot de passe : au moins 8 caractères. Un e-mail de confirmation va t'être envoyé." : fo ? "Entre ton e-mail : tu vas recevoir un lien pour choisir un nouveau mot de passe." : "";
    $("auForgot").textContent = fo ? "Retour à la connexion" : "Mot de passe oublié ?";
    $("auMsg").textContent = ""; $("auMsg").style.color = "";
  }
  function openAuth(m) {
    buildAuth();
    const reset = m === "reset";
    $("auMain").hidden = reset; $("auReset").hidden = !reset;
    $("auT").textContent = reset ? "Nouveau mot de passe" : "Connexion";
    $("auSub").textContent = reset ? "Choisis ton nouveau mot de passe." : "Connecte-toi pour publier tes builds, voter et donner ton avis.";
    if (!reset) setMode(m === "signup" ? "signup" : "login"); else { $("auMsg").textContent = ""; }
    $("authM").classList.add("on");
    setTimeout(() => (reset ? $("auNew") : $("auEmail")).focus(), 30);
  }
  function closeAuth() { $("authM")?.classList.remove("on"); }
  const say = (t, ok) => { const m = $("auMsg"); m.textContent = t; m.style.color = ok ? "var(--gold2)" : "var(--mark)"; };
  function errText(e) {
    const t = String(e?.message || e || "").toLowerCase();
    if (t.includes("invalid login")) return "E-mail ou mot de passe incorrect.";
    if (t.includes("not confirmed")) return "Confirme d'abord ton e-mail : clique sur le lien reçu par e-mail.";
    if (t.includes("already registered") || t.includes("already been registered")) return "Un compte existe déjà avec cet e-mail. Connecte-toi.";
    if (t.includes("rate limit") || t.includes("too many") || t.includes("security purposes")) return "Trop d'essais. Attends quelques minutes et réessaie.";
    if (t.includes("password") && (t.includes("least") || t.includes("weak") || t.includes("short"))) return "Mot de passe trop faible : au moins 8 caractères.";
    if (t.includes("signups not allowed") || t.includes("disabled")) return "La connexion par e-mail est désactivée pour le moment.";
    if (t.includes("valid email") || t.includes("invalid email")) return "Cette adresse e-mail n'est pas valide.";
    return "Ça n'a pas marché. Réessaie.";
  }
  async function submitAuth(e) {
    e.preventDefault();
    const email = $("auEmail").value.trim(), pass = $("auPass").value, name = $("auName").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say("Entre une adresse e-mail valide.");
    if (authMode !== "forgot" && pass.length < (authMode === "signup" ? 8 : 1)) return say(authMode === "signup" ? "Mot de passe : au moins 8 caractères." : "Entre ton mot de passe.");
    if (authMode === "signup" && (name.length < 3 || name.length > 24)) return say("Choisis un pseudo de 3 à 24 caractères.");
    const go = $("auGo"); go.disabled = true; say("…", true);
    try {
      if (authMode === "login") {
        const { error } = await sb.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
        say("Connecté !", true); location.reload();
      } else if (authMode === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name, full_name: name }, emailRedirectTo: HOME } });
        if (error) throw error;
        if (data.session) { say("Compte créé !", true); location.reload(); }
        else { say("Compte créé ! Ouvre l'e-mail de confirmation que tu viens de recevoir, puis reviens te connecter.", true); $("auPass").value = ""; }
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: HOME });
        if (error) throw error;
        say("Si un compte existe avec cet e-mail, un lien vient de t'être envoyé.", true);
      }
    } catch (err) { say(errText(err)); }
    go.disabled = false;
  }
  async function submitReset(e) {
    e.preventDefault();
    const p = $("auNew").value;
    if (p.length < 8) return say("Au moins 8 caractères.");
    $("auResetGo").disabled = true;
    try {
      const { error } = await sb.auth.updateUser({ password: p });
      if (error) throw error;
      say("Mot de passe changé. Tu es connecté.", true);
      setTimeout(() => { try { history.replaceState(null, "", HOME); } catch (e) {} location.reload(); }, 1200);
    } catch (err) { say(errText(err)); $("auResetGo").disabled = false; }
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
  let ebT = null;
  function emitBuildsSoon() { clearTimeout(ebT); ebT = setTimeout(emitBuilds, 300); }
  async function emitAnnounce() {
    const { data } = await sb.from("site").select("value").eq("key", "announce").maybeSingle();
    L.announce.forEach((f) => f.ok({ exists: !!data, data: () => data?.value || {} }));
  }
  async function emitLog() {
    if (!isAdmin || !perms.includes("log")) return;
    const { data } = await sb.from("adminlog").select("id,by,what,t").order("t", { ascending: false }).limit(60);
    const rows = (data || []).map((r) => ({ id: String(r.id), d: { by: r.by, what: r.what, t: Date.parse(r.t) } }));
    L.log.forEach((f) => f.ok(snap(rows)));
  }
  sb.channel("evr-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "builds" }, () => emitBuildsSoon())
    .on("postgres_changes", { event: "*", schema: "public", table: "site" }, () => emitAnnounce())
    .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, () => fire("votes"))
    .on("postgres_changes", { event: "*", schema: "public", table: "codes" }, () => fire("codes"))
    .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () => fire("comments"))
    .on("postgres_changes", { event: "*", schema: "public", table: "follows" }, () => fire("follows"))
    .on("postgres_changes", { event: "*", schema: "public", table: "weapon_votes" }, () => fire("tiers"))
    .on("postgres_changes", { event: "*", schema: "public", table: "comment_reports" }, () => fire("comreports"))
    .on("postgres_changes", { event: "*", schema: "public", table: "site" }, () => fire("site"))
    .on("postgres_changes", { event: "*", schema: "public", table: "admin_notes" }, () => fire("notes"))
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_log" }, () => fire("activity"))
    .on("postgres_changes", { event: "*", schema: "public", table: "bans" }, () => fire("bans"))
    .on("postgres_changes", { event: "*", schema: "public", table: "lfg" }, () => fire("lfg"))
    .on("postgres_changes", { event: "*", schema: "public", table: "polls" }, () => fire("polls"))
    .on("postgres_changes", { event: "*", schema: "public", table: "poll_votes" }, () => fire("polls"))
    .on("postgres_changes", { event: "*", schema: "public", table: "warnings" }, () => fire("warnings"))
    .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () => fire("notifs"))
    .on("postgres_changes", { event: "*", schema: "public", table: "mutes" }, () => fire("mutes"))
    .on("postgres_changes", { event: "*", schema: "public", table: "chat_messages" }, () => fire("chat"))
    .on("postgres_changes", { event: "*", schema: "public", table: "dm_messages" }, () => fire("dm"))
    .subscribe();

  /* ---------- Qui est en ligne (présence en temps réel, sans table) ---------- */
  let guestKey = "";
  try { guestKey = sessionStorage.getItem("evr.gk") || ("g" + Math.random().toString(36).slice(2, 10)); sessionStorage.setItem("evr.gk", guestKey); } catch (e) { guestKey = "g" + Math.random().toString(36).slice(2, 10); }
  let online = [], presOk = false;
  const pres = sb.channel("evr-online", { config: { presence: { key: guestKey } } });
  const presTrack = () => {
    if (!presOk) return;
    const pay = me ? { uid: me.id, name: me.name || "Joueur", avatar: me.avatar || "", avatarKey: me.avatarKey || "", color: me.color || "", admin: !!isAdmin, t: Date.now() } : { uid: null, t: Date.now() };
    try { pres.track(pay); } catch (e) {}
  };
  pres.on("presence", { event: "sync" }, () => {
    const st = pres.presenceState ? pres.presenceState() : {};
    const seen = new Map(); let guests = 0;
    Object.values(st).forEach((arr) => (arr || []).forEach((x) => { if (x.uid) { if (!seen.has(x.uid) || (x.t || 0) > (seen.get(x.uid).t || 0)) seen.set(x.uid, x); } else guests++; }));
    online = { users: [...seen.values()].sort((a, b) => String(a.name).localeCompare(String(b.name))), guests };
    fire("online");
  }).subscribe((status) => { if (status === "SUBSCRIBED") { presOk = true; ready.then(presTrack); } });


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
      let r = await sb.from("profiles").select("id,name,avatar,nick,roblox,created_at,bio,color,avatar_key").in("id", ids);
      if (r.error) r = await sb.from("profiles").select("id,name,avatar,nick,roblox,created_at").in("id", ids);
      (r.data || []).forEach((p) => (out[p.id] = { name: p.nick || p.name || "", roblox: p.roblox || "", since: p.created_at || "", avatar: /^https:\/\//.test(p.avatar || "") ? p.avatar : "", bio: p.bio || "", color: /^#[0-9a-fA-F]{6}$/.test(p.color || "") ? p.color : "", avatarKey: p.avatar_key || "", uid: p.id }));
      return out;
    },
  };

  window.claude = { use: async (n) => (n === "db" ? db : n === "user" ? user : null) };

  /* ---------- API des nouveautés ---------- */
  const subs = {};
  // Regroupe les événements très rapprochés (ex. plusieurs j'aime d'un coup) en un seul rafraîchissement
  const fireT = {};
  function fire(ev) { clearTimeout(fireT[ev]); fireT[ev] = setTimeout(() => (subs[ev] || []).forEach((f) => { try { f(); } catch (e) {} }), 120); }
  const ok = (r) => { if (r.error) throw r.error; return r.data; };
  const need = () => { if (!session) throw authErr(); };
  window.EVR_API = {
    ready,
    get me() { return me; }, get isAdmin() { return isAdmin; }, get isOwner() { return isOwner; },
    get banned() { return banned; }, perm: (p) => perms.includes(p), login,
    on(ev, f) { (subs[ev] = subs[ev] || []).push(f); },
    async names(ids) { return user.profiles([...new Set(ids.filter(Boolean))]); },
    /* votes */
    async votes() {
      const rows = ok(await sb.from("votes").select("build_id,user_id"));
      const counts = {}, mine = new Set();
      rows.forEach((r) => { counts[r.build_id] = (counts[r.build_id] || 0) + 1; if (me && r.user_id === me.id) mine.add(r.build_id); });
      return { counts, mine };
    },
    async vote(bid, on) {
      await ready; need();
      if (on) ok(await sb.from("votes").insert({ build_id: bid }));
      else ok(await sb.from("votes").delete().eq("build_id", bid).eq("user_id", me.id));
      fire("votes");
    },
    async deleteMyBuild(bid) { await ready; need(); ok(await sb.from("builds").delete().eq("id", bid)); emitBuilds(); },
    /* codes */
    async codes() { return ok(await sb.from("codes").select("id,code,reward,expired,t").order("expired").order("t", { ascending: false })); },
    async addCode(code, reward) { ok(await sb.from("codes").insert({ code, reward })); fire("codes"); logTeam(`a ajouté le code ${code}`); },
    async setExpired(id, expired, code) { ok(await sb.from("codes").update({ expired }).eq("id", id)); fire("codes"); logTeam(`a marqué le code ${code} ${expired ? "expiré" : "actif"}`); },
    async delCode(id, code) { ok(await sb.from("codes").delete().eq("id", id)); fire("codes"); logTeam(`a supprimé le code ${code}`); },
    /* avis */
    async sendFeedback(kind, message) { await ready; need(); ok(await sb.from("feedback").insert({ kind, message })); },
    async feedback() { return ok(await sb.from("feedback").select("id,user_id,kind,message,status,t").order("t", { ascending: false }).limit(200)); },
    async setFeedback(id, status) { ok(await sb.from("feedback").update({ status }).eq("id", id)); },
    async delFeedback(id) { ok(await sb.from("feedback").delete().eq("id", id)); },
    /* bannissements */
    async bans() {
      const r = await sb.from("bans").select("user_id,reason,by,t,until").order("t", { ascending: false });
      if (r.error && /until/.test(r.error.message || "")) return ok(await sb.from("bans").select("user_id,reason,by,t").order("t", { ascending: false }));
      return ok(r);
    },
    async members() { return ok(await sb.from("profiles").select("id,name,avatar,created_at").order("created_at", { ascending: false }).limit(500)); },
    async admins() { return ok(await sb.from("admins").select("user_id,role")); },
    async ban(uid, reason, name, until, label) {
      await sb.from("bans").delete().eq("user_id", uid);
      ok(await sb.from("bans").insert(until ? { user_id: uid, reason, until } : { user_id: uid, reason }));
      logTeam(`a banni ${name}${label ? " " + label : ""}${reason ? " (" + reason + ")" : ""}`);
    },
    async editBuild(id, data, label) { ok(await sb.from("builds").update({ data }).eq("id", id)); logTeam(`a modifié le build ${label}`); },
    /* notes internes */
    async activity(cats, before, limit) {
      let q = sb.from("activity_log").select("id,t,cat,act,user_id,who,detail").order("id", { ascending: false }).limit(limit || 60);
      if (cats && cats.length) q = q.in("cat", cats);
      if (before) q = q.lt("id", before);
      return ok(await q);
    },
    async clearActivity(cat) {
      await ready; need();
      ok(await (cat ? sb.from("activity_log").delete().eq("cat", cat) : sb.from("activity_log").delete().gte("id", 0)));
      logTeam(cat ? `a effacé le journal d'activité (${cat})` : "a effacé tout le journal d'activité");
    },
    async notes() { return ok(await sb.from("admin_notes").select("id,user_id,text,pinned,t").order("t", { ascending: false }).limit(200)); },
    async addNote(text) { ok(await sb.from("admin_notes").insert({ text })); fire("notes"); },
    async delNote(id) { ok(await sb.from("admin_notes").delete().eq("id", id)); fire("notes"); },
    async pinNote(id, v) { ok(await sb.from("admin_notes").update({ pinned: v }).eq("id", id)); fire("notes"); },
    /* alertes Discord de l'équipe */
    async adminWebhook() { const d = ok(await sb.from("secrets").select("key,value").in("key", ["discord_admin_webhook", "discord_admin_events"])); const o = Object.fromEntries(d.map((x) => [x.key, x.value])); return { url: o.discord_admin_webhook || "", events: o.discord_admin_events == null ? "reports,comments,feedback" : o.discord_admin_events }; },
    async setAdminWebhook(url, events) {
      if (url) ok(await sb.from("secrets").upsert([{ key: "discord_admin_webhook", value: url }, { key: "discord_admin_events", value: events }]));
      else ok(await sb.from("secrets").delete().in("key", ["discord_admin_webhook"]));
      logTeam(url ? "a réglé les alertes Discord de l'équipe" : "a coupé les alertes Discord de l'équipe");
    },
    async testAdminWebhook() { ok(await sb.rpc("discord_admin_test")); },
    async unban(uid, name) { ok(await sb.from("bans").delete().eq("user_id", uid)); logTeam(`a débanni ${name}`); },
    /* statistiques */
    async stats() { return ok(await sb.rpc("site_stats")); },
    /* Discord */
    async webhook() { const d = ok(await sb.from("secrets").select("key,value").in("key", ["discord_webhook"])); return d[0]?.value || ""; },
    async setWebhook(url) {
      if (url) ok(await sb.from("secrets").upsert([{ key: "discord_webhook", value: url }, { key: "site_url", value: location.origin + location.pathname }]));
      else ok(await sb.from("secrets").delete().eq("key", "discord_webhook"));
      logTeam(url ? "a relié le site à un salon Discord" : "a coupé les annonces Discord");
    },
    async testWebhook() { ok(await sb.rpc("discord_test")); },
    async webhooks() {
      const d = ok(await sb.from("secrets").select("key,value"));
      const o = Object.fromEntries(d.map((x) => [x.key, x.value])), evs = o.discord_admin_events == null ? ["reports", "comments", "feedback"] : o.discord_admin_events.split(",");
      const out = {};
      for (const k of ["builds", "announce", "codes", "reports", "comments", "feedback"]) {
        if (("discord_wh_" + k) in o) out[k] = o["discord_wh_" + k];
        else if (k === "builds" || k === "announce") out[k] = o.discord_webhook || "";
        else if (k === "codes") out[k] = "";
        else out[k] = evs.includes(k) ? o.discord_admin_webhook || "" : "";
      }
      return out;
    },
    async setWebhooks(map) {
      const rows = Object.entries(map).map(([k, v]) => ({ key: "discord_wh_" + k, value: v || "" }));
      rows.push({ key: "site_url", value: location.origin + location.pathname });
      ok(await sb.from("secrets").upsert(rows));
      const on = Object.values(map).filter(Boolean).length;
      logTeam(on ? `a réglé les salons Discord (${on} sur 6 actifs)` : "a coupé tous les messages Discord");
    },
    async testWebhookKind(kind) { ok(await sb.rpc("discord_test_kind", { kind })); },
    /* Mes builds dans le compte */
    async myBuildsPull() { await ready; if (!session) return null; return ok(await sb.from("my_builds").select("id,name,data,t")); },
    async myBuildPut(x) {
      await ready; if (!session) return;
      const { id, name, t, ...data } = x;
      ok(await sb.from("my_builds").upsert({ user_id: me.id, id, name: String(name || "").slice(0, 40), data, t: new Date(t || Date.now()).toISOString() }));
    },
    async myBuildDel(id) { await ready; if (!session) return; ok(await sb.from("my_builds").delete().eq("user_id", me.id).eq("id", id)); },
    /* commentaires */
    async saveProfile(nick, roblox, extra) {
      await ready; need();
      nick = String(nick || "").trim(); roblox = String(roblox || "").trim();
      const row = { nick: nick || null, roblox: roblox || null };
      if (extra) { row.bio = String(extra.bio || "").trim().slice(0, 160) || null; row.color = extra.color || null; row.avatar_key = extra.avatarKey || null; }
      ok(await sb.from("profiles").update(row).eq("id", me.id));
      me.nick = nick; me.roblox = roblox; me.name = nick || me.discordName || me.name;
      if (extra) { me.bio = row.bio || ""; me.color = row.color || ""; me.avatarKey = row.avatar_key || ""; }
      renderAuth();
    },
    /* avatar importé */
    avatarUrl(uid, key) { return `${CFG.url}/storage/v1/object/public/avatars/${uid}.webp?v=${String(key || "").slice(3)}`; },
    async uploadAvatar(blob) {
      await ready; need();
      const { error } = await sb.storage.from("avatars").upload(`${me.id}.webp`, blob, { upsert: true, contentType: blob.type || "image/webp", cacheControl: "3600" });
      if (error) throw error;
      return "up:" + Date.now();
    },
    async clearAvatar(uid, name) {
      ok(await sb.rpc("clear_avatar", { uid }));
      try { await sb.storage.from("avatars").remove([`${uid}.webp`]); } catch (e) {}
    },
    /* chat du site */
    async chat(limit) {
      const { data, error } = await sb.from("chat_messages").select("id,user_id,text,t").order("id", { ascending: false }).limit(limit || 80);
      if (error) throw error; return (data || []).reverse();
    },
    async sendChat(text) { await ready; need(); ok(await sb.from("chat_messages").insert({ text: String(text || "").trim().slice(0, 300) })); fire("chat"); },
    async delChat(id) { ok(await sb.from("chat_messages").delete().eq("id", id)); fire("chat"); },
    /* messages privés (seules les 2 personnes les voient) */
    async dms() {
      if (!me) return [];
      const { data, error } = await sb.from("dm_messages").select("id,from_id,to_id,text,t,seen").order("id", { ascending: false }).limit(400);
      if (error) throw error; return (data || []).slice().sort((x, y) => x.id - y.id);
    },
    async sendDm(to, text) { await ready; need(); ok(await sb.from("dm_messages").insert({ to_id: to, text: String(text || "").trim().slice(0, 500) })); fire("dm"); },
    async delDm(id) { ok(await sb.from("dm_messages").delete().eq("id", id)); fire("dm"); },
    async dmRead(other) { if (!me) return; const { error } = await sb.rpc("dm_read", { other }); if (!error) fire("dm"); },
    async blocks() { if (!me) return []; const { data, error } = await sb.from("dm_blocks").select("blocked"); if (error) throw error; return (data || []).map((r) => r.blocked); },
    async block(uid) { await ready; need(); ok(await sb.from("dm_blocks").insert({ blocked: uid })); fire("dm"); },
    async unblock(uid) { ok(await sb.from("dm_blocks").delete().eq("blocked", uid)); fire("dm"); },
    online() { return online && online.users ? online : { users: [], guests: 0 }; },
    retrack() { presTrack(); },
    /* recherche de groupe */
    async lfg() { const { data, error } = await sb.from("lfg").select("id,user_id,raid,msg,roblox,players,t,expires").gt("expires", new Date().toISOString()).order("t", { ascending: false }).limit(60); if (error) throw error; return data || []; },
    async addLfg(raid, msg, roblox, players) { await ready; need(); ok(await sb.from("lfg").insert({ raid, msg: String(msg || "").trim().slice(0, 160) || null, roblox: String(roblox || "").trim() || null, players })); fire("lfg"); },
    async delLfg(id) { ok(await sb.from("lfg").delete().eq("id", id)); fire("lfg"); },
    /* sondages */
    async polls() {
      const { data, error } = await sb.from("polls").select("id,question,options,t,closed").order("t", { ascending: false }).limit(5); if (error) throw error;
      const ids = (data || []).map((p) => p.id); let votes = [];
      if (ids.length) { const v = await sb.from("poll_votes").select("poll_id,user_id,choice").in("poll_id", ids).limit(10000); votes = v.data || []; }
      return (data || []).map((p) => { const counts = p.options.map(() => 0); let mine = null; votes.filter((v) => v.poll_id === p.id).forEach((v) => { if (counts[v.choice] != null) counts[v.choice]++; if (me && v.user_id === me.id) mine = v.choice; }); return { ...p, counts, mine }; });
    },
    async votePoll(id, choice) { await ready; need(); ok(await sb.from("poll_votes").upsert({ poll_id: id, user_id: me.id, choice })); fire("polls"); },
    async unvotePoll(id) { await ready; need(); ok(await sb.from("poll_votes").delete().eq("poll_id", id).eq("user_id", me.id)); fire("polls"); },
    async addPoll(question, options) { ok(await sb.from("polls").insert({ question, options })); logTeam(`a créé le sondage « ${question} »`); fire("polls"); },
    async closePoll(id, closed) { ok(await sb.from("polls").update({ closed }).eq("id", id)); fire("polls"); },
    async delPoll(id, q) { ok(await sb.from("polls").delete().eq("id", id)); logTeam(`a supprimé le sondage « ${q} »`); fire("polls"); },
    /* mots interdits */
    async words() { return ok(await sb.from("banned_words").select("word,t").order("word").limit(2000)); },
    async addWords(list) { const rows = [...new Set(list.map((w) => String(w).trim().toLowerCase()).filter((w) => w.length >= 2 && w.length <= 40))].map((word) => ({ word })); if (!rows.length) return 0; ok(await sb.from("banned_words").upsert(rows, { ignoreDuplicates: true })); logTeam(rows.length === 1 ? `a ajouté le mot interdit « ${rows[0].word} »` : `a ajouté ${rows.length} mots interdits`); return rows.length; },
    async delWord(word) { ok(await sb.from("banned_words").delete().eq("word", word)); logTeam(`a retiré le mot interdit « ${word} »`); },
    /* avertissements */
    async warnings(uid) { let q = sb.from("warnings").select("id,user_id,reason,author,t,seen").order("t", { ascending: false }).limit(200); if (uid) q = q.eq("user_id", uid); const { data, error } = await q; if (error) throw error; return data || []; },
    async myWarnings() { await ready; if (!me) return []; const { data } = await sb.from("warnings").select("id,reason,t,seen").eq("user_id", me.id).order("t", { ascending: false }).limit(50); return data || []; },
    async warn(uid, reason, name) { ok(await sb.from("warnings").insert({ user_id: uid, reason })); logTeam(`a averti ${name || "un joueur"} (${reason})`); fire("warnings"); },
    async delWarning(id, name) { ok(await sb.from("warnings").delete().eq("id", id)); logTeam(`a retiré un avertissement de ${name || "un joueur"}`); fire("warnings"); },
    async seeWarnings() { await ready; if (!me) return; await sb.from("warnings").update({ seen: true }).eq("user_id", me.id).eq("seen", false); },
    /* corbeille des builds */
    async trash() { return ok(await sb.from("builds_trash").select("id,data,user_id,created_at,deleted_at,deleted_by").order("deleted_at", { ascending: false }).limit(100)); },
    async restoreBuild(id) { ok(await sb.rpc("restore_build", { bid: id })); emitBuilds(); },
    async purgeTrash(id) { ok(await sb.from("builds_trash").delete().eq("id", id)); logTeam("a supprimé définitivement un build de la corbeille"); },
    /* mute */
    async mutes() { const { data, error } = await sb.from("mutes").select("user_id,until,reason,author,t").gt("until", new Date().toISOString()).order("until", { ascending: false }).limit(200); if (error) throw error; return data || []; },
    async mute(uid, hours, reason, name) { const until = new Date(Date.now() + hours * 3600e3).toISOString(); ok(await sb.from("mutes").upsert({ user_id: uid, until, reason: reason || null, author: me.id, t: new Date().toISOString() })); logTeam(`a rendu muet ${name || "un joueur"} pour ${hours >= 24 ? Math.round(hours / 24) + " jour" + (hours >= 48 ? "s" : "") : hours + " h"}${reason ? " (" + reason + ")" : ""}`); fire("mutes"); },
    async unmute(uid, name) { ok(await sb.from("mutes").delete().eq("user_id", uid)); logTeam(`a rendu la parole à ${name || "un joueur"}`); fire("mutes"); },
    async myMute() { await ready; if (!me) return null; const { data } = await sb.from("mutes").select("until,reason").eq("user_id", me.id).gt("until", new Date().toISOString()).maybeSingle(); return data || null; },
    /* build épinglé */
    async pinBuild(id) { ok(await sb.rpc("pin_build", { bid: id || "" })); fire("site"); },
    /* notifications */
    async notifs() { await ready; if (!me) return []; const { data, error } = await sb.from("notifications").select("id,kind,actor,data,t,read").eq("user_id", me.id).order("t", { ascending: false }).limit(50); if (error) throw error; return data || []; },
    async readNotifs(ids) { await ready; if (!me) return; let q = sb.from("notifications").update({ read: true }).eq("user_id", me.id).eq("read", false); if (ids) q = q.in("id", ids); await q; },
    async delNotif(id) { ok(await sb.from("notifications").delete().eq("id", id)); },
    async clearNotifs() { await ready; if (!me) return; ok(await sb.from("notifications").delete().eq("user_id", me.id)); },
    /* message de l'équipe */
    async teamMsg(uid, text) { ok(await sb.rpc("team_msg", { uid, msg: text })); },
    /* joueurs les plus actifs */
    async topActive(days) { return ok(await sb.rpc("top_active", { days })); },
    /* restauration d'une sauvegarde (propriétaire) */
    async restore(bk, parts) {
      if (!isOwner) throw new Error("owner only");
      const done = {};
      if (parts.includes("codes") && Array.isArray(bk.codes)) { const rows = bk.codes.filter((c) => c && typeof c.code === "string").map((c) => ({ code: c.code.slice(0, 60), reward: c.reward ? String(c.reward).slice(0, 120) : null, expired: !!c.expired })); const ex = ok(await sb.from("codes").select("code")).map((c) => c.code); const add = rows.filter((c) => !ex.includes(c.code)); if (add.length) ok(await sb.from("codes").insert(add)); done.codes = add.length; fire("codes"); }
      if (parts.includes("site") && Array.isArray(bk.annonces)) { const rows = bk.annonces.filter((r) => r && typeof r.key === "string" && !/^discord/.test(r.key)).map((r) => ({ key: r.key, value: r.value })); if (rows.length) ok(await sb.from("site").upsert(rows)); done.site = rows.length; emitAnnounce(); fire("site"); }
      logTeam(`a restauré une sauvegarde (${Object.entries(done).map(([k, n]) => `${n} ${k === "codes" ? "codes" : "réglages"}`).join(", ") || "rien"})`);
      return done;
    },
    async myCommentCount() {
      await ready; if (!me) return 0;
      const r = await sb.from("comments").select("id", { count: "exact", head: true }).eq("user_id", me.id);
      return r.count || 0;
    },
    async siteGet(key) { const { data } = await sb.from("site").select("value").eq("key", key).maybeSingle(); return data ? data.value : null; },
    async siteSet(key, value, logText) {
      await ready; need();
      ok(await sb.from("site").upsert({ key, value: value === null ? "" : value, updated_at: new Date().toISOString() }));
      logTeam(logText || (key === "discord_invite" ? (value ? "a changé le lien du serveur Discord" : "a retiré le lien du serveur Discord") : "a modifié un réglage du site"));
    },
    async siteDel(key, logText) { await ready; need(); ok(await sb.from("site").delete().eq("key", key)); if (logText) logTeam(logText); },
    async publishScheduled() { try { return !!(await sb.rpc("publish_scheduled")).data; } catch (e) { return false; } },
    /* favoris */
    async favs() { await ready; if (!me) return []; const { data } = await sb.from("favorites").select("build_id").eq("user_id", me.id).limit(1000); return (data || []).map((x) => x.build_id); },
    async favAdd(bid) { await ready; need(); ok(await sb.from("favorites").insert({ build_id: bid })); },
    async favDel(bid) { await ready; need(); ok(await sb.from("favorites").delete().eq("user_id", me.id).eq("build_id", bid)); },
    /* abonnements */
    async follows() { const { data } = await sb.from("follows").select("follower,followed").limit(5000); return data || []; },
    async follow(uid) { await ready; need(); ok(await sb.from("follows").insert({ followed: uid })); fire("follows"); },
    async unfollow(uid) { await ready; need(); ok(await sb.from("follows").delete().eq("follower", me.id).eq("followed", uid)); fire("follows"); },
    /* tier list */
    async tiers() { const { data, error } = await sb.rpc("weapon_tiers"); if (error) throw error; return data || []; },
    async myTiers() { await ready; if (!me) return {}; const { data } = await sb.from("weapon_votes").select("weapon,tier").eq("user_id", me.id); const o = {}; (data || []).forEach((x) => (o[x.weapon] = x.tier)); return o; },
    async setTier(weapon, tier) { await ready; need(); if (tier) ok(await sb.from("weapon_votes").upsert({ user_id: me.id, weapon, tier, t: new Date().toISOString() })); else ok(await sb.from("weapon_votes").delete().eq("user_id", me.id).eq("weapon", weapon)); fire("tiers"); },
    /* signalement de commentaires */
    async reportComment(cid) { await ready; need(); const r = await sb.from("comment_reports").insert({ comment_id: cid }); if (r.error && r.error.code !== "23505") throw r.error; },
    async commentReports() { return ok(await sb.from("comment_reports").select("comment_id,t,comments(id,text,user_id,build_id,t)").order("t", { ascending: false }).limit(500)); },
    async clearCommentReports(cid, text) { ok(await sb.from("comment_reports").delete().eq("comment_id", cid)); logTeam("a gardé un commentaire signalé : « " + String(text || "").slice(0, 60) + " »"); fire("comreports"); },
    async modDelComment(cid, text) { ok(await sb.from("comments").delete().eq("id", cid)); logTeam("a supprimé un commentaire signalé : « " + String(text || "").slice(0, 60) + " »"); fire("comments"); fire("comreports"); },
    /* recherche de joueurs */
    async searchProfiles(q) {
      q = String(q || "").replace(/[^\p{L}\p{N} _.-]/gu, "").trim().slice(0, 30); if (q.length < 2) return [];
      const { data } = await sb.from("profiles").select("id,name,avatar,nick").or(`name.ilike.%${q}%,nick.ilike.%${q}%`).limit(12);
      return (data || []).map((p) => ({ id: p.id, name: p.nick || p.name || "Joueur", avatar: /^https:\/\//.test(p.avatar || "") ? p.avatar : "" }));
    },
    async userComments(uid) { return ok(await sb.from("comments").select("id,build_id,text,t").eq("user_id", uid).order("t", { ascending: false }).limit(100)); },
    async comments(bid) {
      let r = await sb.from("comments").select("id,user_id,text,t,reply,reply_t").eq("build_id", bid).order("t", { ascending: true }).limit(200);
      if (r.error) r = await sb.from("comments").select("id,user_id,text,t").eq("build_id", bid).order("t", { ascending: true }).limit(200);
      return ok(r);
    },
    async replyComment(id, reply) { await ready; need(); reply = String(reply || "").trim().slice(0, 300); ok(await sb.from("comments").update({ reply: reply || null, reply_t: reply ? new Date().toISOString() : null }).eq("id", id)); fire("comments"); },
    async commentCounts(ids) { if (!ids.length) return {}; const { data } = await sb.rpc("comment_counts", { ids }); const o = {}; (data || []).forEach((x) => (o[x.user_id] = +x.n)); return o; },
    async addComment(bid, text) { await ready; need(); ok(await sb.from("comments").insert({ build_id: bid, text })); fire("comments"); },
    async delComment(id) { ok(await sb.from("comments").delete().eq("id", id)); fire("comments"); },
    /* visites */
    async trackVisit(vid) { try { await sb.rpc("track_visit", { v: vid }); } catch (e) {} },
    async visitsByDay(days) { return ok(await sb.rpc("visits_by_day", { days })); },
    /* sauvegarde (admin) */
    async backup() {
      const q = async (t, cols) => { try { const r = await sb.from(t).select(cols); return r.error ? null : r.data; } catch (e) { return null; } };
      return {
        site: "EvilReborn ZCD", date: new Date().toISOString(),
        builds: await q("builds", "id,data,reports,user_id,created_at"),
        codes: await q("codes", "*"), annonces: await q("site", "*"), commentaires: await q("comments", "*"),
        avis: perms.includes("feedback") ? await q("feedback", "*") : null,
        bannis: perms.includes("ban") ? await q("bans", "*") : null,
        membres: await q("profiles", "id,name,created_at"), admins: await q("admins", "user_id,role,perms,created_at"),
        journal: perms.includes("log") ? await q("adminlog", "*") : null,
      };
    },
  };

  /* ---------- Équipe (panel admin) ---------- */
  const DEF = PERMS.map((p) => p[0]);
  const chk = (uid, list, ro) => `${ro ? "" : `<div class="roles"><span class="note">Rôle tout prêt :</span>${ROLES.map((r) => `<button type="button" class="chip" data-role="${r[0]}" data-ruid="${esc(uid)}">${r[1]}</button>`).join("")}</div>`}<div class="pchk${ro ? " ro" : ""}">${PERMS.map(([p, l]) => `<label><input type="checkbox" data-perm="${p}" data-uid="${esc(uid)}"${list.includes(p) ? " checked" : ""}${ro ? " disabled" : ""}> ${l}</label>`).join("")}</div>`;
  async function renderTeam() {
    const box = $("admTeam"); if (!box || !isAdmin) return;
    const [a, p] = await Promise.all([
      sb.from("admins").select("user_id,role,perms,created_at"),
      sb.from("profiles").select("id,name,avatar,created_at").order("created_at", { ascending: false }).limit(200),
    ]);
    const admins = a.data || [], profs = p.data || [], byId = Object.fromEntries(profs.map((x) => [x.id, x]));
    const av = (x) => (x?.avatar && /^https:\/\//.test(x.avatar) ? `<img src="${esc(x.avatar)}" alt="">` : `<span class="av"></span>`);
    const adm = admins.sort((x) => (x.role === "owner" ? -1 : 1)).map((x) => {
      const pr = byId[x.user_id], own = x.role === "owner";
      return `<div class="tmw"><div class="tm">${av(pr)}<b>${esc(pr?.name || "Inconnu")}</b><span class="badge ok">${own ? "Propriétaire" : "Admin"}</span>${isOwner && !own ? `<button class="lnk d" data-rmadm="${esc(x.user_id)}">Retirer</button>` : ""}</div>
        ${own ? `<p class="note" style="margin:0 0 0 42px">Toutes les permissions.</p>` : chk(x.user_id, Array.isArray(x.perms) ? x.perms : [], !isOwner)}</div>`;
    }).join("");
    const ids = new Set(admins.map((x) => x.user_id));
    const mem = profs.filter((x) => !ids.has(x.id));
    box.innerHTML = `${adm}
      <p class="note" style="margin:14px 0 4px">${isOwner ? "Coche ou décoche une permission : elle s'applique tout de suite. Pour nommer un nouvel admin, choisis un membre qui s'est déjà connecté avec Discord :" : "Seul le propriétaire peut nommer des admins et changer leurs permissions."}</p>
      ${isOwner ? `<input type="search" id="memQ" placeholder="Chercher un pseudo Discord…" aria-label="Chercher un membre" style="margin:6px 0">` : ""}
      <div id="memList">${isOwner ? mem.map((x) => `<div class="tmw" data-name="${esc((x.name || "").toLowerCase())}"><div class="tm">${av(x)}<b>${esc(x.name || "Sans nom")}</b><button class="lnk" data-pick="${esc(x.id)}">Nommer admin</button></div>
        <div class="newperm" data-for="${esc(x.id)}" hidden><p class="note" style="margin:4px 0 0 42px">Choisis ses permissions :</p>${chk("new-" + x.id, DEF, false)}
        <div style="margin:6px 0 0 42px;display:flex;gap:8px"><button class="btn gold" data-addadm="${esc(x.id)}" style="min-height:38px;padding:6px 14px">Confirmer</button><button class="btn" data-cancel="${esc(x.id)}" style="min-height:38px;padding:6px 14px">Annuler</button></div></div></div>`).join("") || '<p class="note">Personne d\'autre ne s\'est encore connecté. Demande à ton futur admin de cliquer sur « Connexion Discord ».</p>' : ""}</div>`;
    const q = $("memQ");
    if (q) q.oninput = () => box.querySelectorAll("#memList .tmw").forEach((r) => (r.hidden = !r.dataset.name.includes(q.value.toLowerCase())));
  }
  async function logTeam(what) { try { await sb.from("adminlog").insert({ what }); emitLog(); } catch (e) {} }
  const nameOf = (el) => el.closest(".tmw")?.querySelector("b")?.textContent || "";
  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (!t.dataset?.perm || !t.dataset.uid || t.dataset.uid.startsWith("new-") || !isOwner) return;
    const wrap = t.closest(".pchk"), list = [...wrap.querySelectorAll("input:checked")].map((x) => x.dataset.perm);
    wrap.querySelectorAll("input").forEach((x) => (x.disabled = true));
    const { error } = await sb.from("admins").update({ perms: list }).eq("user_id", t.dataset.uid);
    wrap.querySelectorAll("input").forEach((x) => (x.disabled = false));
    if (error) { t.checked = !t.checked; return; }
    logTeam(`a ${t.checked ? "donné" : "retiré"} la permission « ${permLabel(t.dataset.perm)} » à ${nameOf(t)}`);
  });
  document.addEventListener("click", async (e) => {
    const t = e.target;
    if (t.dataset?.role && t.dataset.ruid) {
      const role = ROLES.find((r) => r[0] === t.dataset.role), wrap = t.closest(".roles")?.nextElementSibling;
      if (!role || !wrap) return;
      wrap.querySelectorAll("input").forEach((x) => (x.checked = role[2].includes(x.dataset.perm)));
      if (t.dataset.ruid.startsWith("new-") || !isOwner) return;
      wrap.querySelectorAll("input").forEach((x) => (x.disabled = true));
      const { error } = await sb.from("admins").update({ perms: role[2] }).eq("user_id", t.dataset.ruid);
      wrap.querySelectorAll("input").forEach((x) => (x.disabled = false));
      if (error) { renderTeam(); return; }
      logTeam(`a donné le rôle « ${role[1]} » à ${nameOf(t)}`);
      return;
    }
    if (t.dataset?.pick) { const f = document.querySelector(`.newperm[data-for="${CSS.escape(t.dataset.pick)}"]`); if (f) { f.hidden = false; t.hidden = true; } }
    if (t.dataset?.cancel) { const f = document.querySelector(`.newperm[data-for="${CSS.escape(t.dataset.cancel)}"]`); if (f) { f.hidden = true; f.closest(".tmw").querySelector("[data-pick]").hidden = false; } }
    if (t.dataset?.addadm) {
      const id = t.dataset.addadm, f = t.closest(".newperm");
      const list = [...f.querySelectorAll("input:checked")].map((x) => x.dataset.perm);
      t.disabled = true;
      const name = nameOf(t);
      const { error } = await sb.from("admins").insert({ user_id: id, role: "admin", perms: list, added_by: me?.id });
      if (error) { t.textContent = "Échec"; t.disabled = false; return; }
      logTeam(`a nommé ${name} admin (${list.length ? list.map(permLabel).join(", ") : "aucune permission"})`); renderTeam();
    }
    if (t.dataset?.rmadm) {
      if (t.dataset.c !== "1") { t.dataset.c = "1"; t.textContent = "Confirmer ?"; return; }
      t.disabled = true;
      const name = nameOf(t);
      const { error } = await sb.from("admins").delete().eq("user_id", t.dataset.rmadm);
      if (error) { t.textContent = "Échec"; return; }
      logTeam(`a retiré ${name} des admins`); renderTeam();
    }
  });
  ready.then(() => { if (isAdmin) renderTeam(); if (recovery && session) openAuth("reset"); });
})();
