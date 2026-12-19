/* EvilReborn ZCD — lecture des captures de carte d'arme, directement dans le navigateur.
   Utilise Tesseract.js (gratuit, sans serveur). Le moteur se télécharge au premier usage (quelques Mo). */
(function () {
  "use strict";
  const LIB = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js";
  const WEAP = ["Pistol", "Deagle", "SCAR", "AK47", "M16", "P90", "LMG", "Barrett", "Pumpgun", "SPAS-12"];
  const RAR = ["Legendary", "Mythic", "Ancient", "Celestial", "Immortal", "Suprême", "Éternel", "Divin", "Cosmic", "Transcendant", "Ethereal", "Primordial", "Sacred", "Omega"];
  // Libellés possibles de chaque stat (anglais et français), du plus précis au plus court
  const LABELS = [
    ["cd", ["critical damage", "crit damage", "crit dmg", "degats critiques", "degat critique"]],
    ["cc", ["critical chance", "crit chance", "chance de critique", "chance critique", "chance de crit"]],
    ["gs", ["giant slayer", "tueur de geants", "tueur de geant"]],
    ["dbl", ["double shot", "double tir"]],
    ["rate", ["fire rate", "firerate", "cadence de tir", "cadence"]],
    ["mag", ["magazine size", "mag size", "taille du chargeur", "chargeur"]],
    ["rel", ["reload speed", "reload time", "vitesse de rechargement", "rechargement", "reload"]],
    ["drop", ["drop chance", "chance de drop", "chance de largage"]],
    ["gold", ["gold gain", "gain d'or", "gain dor", "gain d or", "or gagne"]],
    ["acc", ["accuracy", "precision"]],
    ["bnc", ["bounce", "rebond"]],
    ["prc", ["pierce", "perforation", "penetration"]],
    ["dmg", ["damage", "degats", "degat", "dmg"]],
  ];
  // Emplacements d'accessoires (anglais et français)
  const SLOTS = [
    ["rear", ["rear grip", "adherence arriere", "poignee arriere"]],
    ["grip", ["foregrip", "front grip", "poignee avant"]],
    ["sil", ["suppressor", "silencer", "silencieux"]],
    ["vue", ["sight", "scope", "viseur", "lunette", "vue"]],
    ["laser", ["laser"]],
    ["stock", ["stock", "crosse"]],
    ["mag", ["magazine", "chargeur"]],
  ];
  // Cores : nom affiché en jeu (français) et en anglais
  const CORES = [
    ["Vol de vie lors de l'élimination", ["vol de vie", "lifesteal", "life steal"]],
    ["Vitesse lors de l'élimination", ["vitesse lors de", "speed on kill", "kill speed"]],
    ["Économiseur de munitions", ["economiseur de munitions", "economiseur", "ammo saver"]],
    ["Explosion à la mort", ["explosion a la mort", "death explosion", "explode on death"]],
    ["Chance de largage", ["chance de largage", "drop chance core"]],
    ["Combat rapproché", ["combat rapproche", "close combat", "close range"]],
    ["Meilleur lancer", ["meilleur lancer", "better roll"]],
    ["Tir lointain", ["tir lointain", "long shot", "long range"]],
    ["Exécuter", ["executer", "execute"]],
    ["Vitalité", ["vitalite", "vitality"]],
    ["Esquive", ["esquive", "dodge"]],
    ["Brûler", ["bruler", "burn"]],
    ["Poison", ["poison"]],
    ["Givre", ["givre", "frost"]],
    ["Combo", ["combo"]],
    ["Chance", ["chance", "luck"]],
  ];
  const ALL = LABELS.flatMap(([k, ls]) => ls.map((l) => [k, l])).sort((a, b) => b[1].length - a[1].length);
  const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’`]/g, "'");

  let libP = null;
  function loadLib() {
    if (window.Tesseract) return Promise.resolve();
    if (!libP) libP = new Promise((ok, ko) => { const s = document.createElement("script"); s.src = LIB; s.onload = ok; s.onerror = () => { libP = null; ko(new Error("lib")); }; document.head.append(s); });
    return libP;
  }

  // Agrandit, met en gris et inverse si le fond est sombre : le texte du jeu se lit mieux
  async function prep(file) {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(3, Math.max(1, 1800 / bmp.width));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, c.width, c.height);
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data; let sum = 0;
    for (let i = 0; i < d.length; i += 4) { const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = g; sum += g; }
    const inv = sum / (d.length / 4) < 110;
    for (let i = 0; i < d.length; i += 4) { let g = d[i]; if (inv) g = 255 - g; g = g < 128 ? Math.max(0, g * 0.6) : Math.min(255, g * 1.15); d[i] = d[i + 1] = d[i + 2] = g; }
    x.putImageData(im, 0, 0);
    return c;
  }

  // "2.43M" → 2430000 ; "1,234" → 1234 ; "10,78" → 10.78
  function num(raw, suf) {
    let s = raw.replace(/[\s\u202f\u00a0]/g, "");
    if (/^\d{1,3}([.,]\d{3})+$/.test(s) && !suf) s = s.replace(/[.,]/g, "");
    else if (s.includes(",") && s.includes(".")) s = s.replace(/,/g, "");
    else s = s.replace(",", ".");
    let v = parseFloat(s); if (!isFinite(v)) return null;
    const m = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, qa: 1e15, qi: 1e18 }[(suf || "").toLowerCase()];
    return m ? v * m : v;
  }
  const NUM = /([+-]?\d[\d\s.,\u202f\u00a0]*\d|[+-]?\d)\s*(qa|qi|[kmbt](?![a-z]))?\s*(%|x|×|s\b|\/\s*min|\/\s*s|per\s*sec)?/i;

  function parse(text) {
    const out = {}, lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean), nl = lines.map(norm);
    for (let i = 0; i < nl.length; i++) {
      const hit = ALL.find(([k, l]) => nl[i].includes(l) && out[k] == null);
      if (!hit) continue;
      const [k, l] = hit;
      let rest = lines[i].slice(nl[i].indexOf(l) + l.length), m = rest.match(NUM);
      if (!m && lines[i + 1]) { rest = lines[i + 1]; m = rest.match(NUM); }
      if (!m) continue;
      let v = num(m[1], m[2]); if (v == null) continue;
      const unit = (m[3] || "").toLowerCase().replace(/\s/g, "");
      if (k === "cd" && (unit === "%" || v > 50)) v = v / 100;
      if (k === "rate" && (unit === "/s" || unit === "persec")) v = v * 60;
      out[k] = Math.round(v * 1000) / 1000;
    }
    const flat = norm(text);
    const w = WEAP.find((x) => new RegExp("\\b" + norm(x).replace("-", "[- ]?") + "\\b").test(flat));
    if (w) {
      out.weapon = w;
      const line = lines.find((l) => norm(l).includes(norm(w).replace("-", "")) || norm(l).includes(norm(w)));
      if (line) {
        const before = line.slice(0, norm(line).indexOf(norm(w).split("-")[0])).trim().replace(/[^\p{L}\s'-]/gu, "").trim();
        if (before && before.length <= 30 && !RAR.some((r) => norm(r) === norm(before))) out.skin = before;
      }
    }
    const r = RAR.find((x) => new RegExp("\\b" + norm(x) + "\\b").test(flat));
    if (r) out.rarity = r;
    return out;
  }

  // Une capture d'accessoire : nom de l'emplacement, rareté, 3 stats (% et rank) et core
  function parseAcc(text) {
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean), nl = lines.map(norm), flat = norm(text);
    let slot = null;
    for (const l of nl) {
      if (l.length > 34) continue;
      const hit = SLOTS.find(([, ks]) => ks.some((k) => new RegExp("(^|[^a-z])" + k + "([^a-z]|$)").test(l) && !/size|taille|de tir/.test(l)));
      if (hit) { slot = hit[0]; break; }
    }
    if (!slot) return null;
    const acc = { rar: "", stat: "", tier: "", val: "", lines: [] };
    const r = RAR.find((x) => new RegExp("\\b" + norm(x) + "\\b").test(flat)); if (r) acc.rar = r;
    // stats : libellé + nombre % + rank
    for (let i = 0; i < nl.length && acc.lines.length < 3; i++) {
      const hit = ALL.find(([, l]) => nl[i].includes(l));
      if (!hit) continue;
      const [k, l] = hit, rest = lines[i].slice(nl[i].indexOf(l) + l.length);
      const m = rest.match(/([+-]?\d+(?:[.,]\d+)?)\s*%?/); if (!m) continue;
      const after = rest.slice(rest.indexOf(m[0]) + m[0].length);
      const rk = ((after.match(/\b(SSS|SS|S|A|B|C|D|E|F)\b/i) || lines[i].match(/^\s*(SSS|SS|S|A|B|C|D|E|F)\b/) || [])[1] || "").toUpperCase();
      if (acc.lines.some((x) => x.k === k)) continue;
      acc.lines.push({ k, v: String(parseFloat(m[1].replace(",", "."))), r: rk });
    }
    // core et tier : une ligne qui commence par le nom d'un core (le plus long d'abord)
    const KEYS = CORES.flatMap(([n, ks]) => ks.map((k) => [n, k])).sort((x, y) => y[1].length - x[1].length);
    for (const l of nl) {
      if (ALL.some(([, lab]) => l.includes(lab)) && !/^(chance|combo|poison)\b/.test(l)) continue;
      const hit = KEYS.find(([, k]) => new RegExp("^[^a-z]*(?:core\\s*:?\\s*)?" + k + "([^a-z]|$)").test(l));
      if (!hit) continue;
      if (hit[1] === "chance" && /chance de (critique|drop)|crit/.test(l)) continue;
      acc.stat = hit[0];
      const t = l.match(/\b(?:t|tier|niveau|niv\.?)\s?([1-9])\b/) || flat.match(/\b(?:tier|t)\s?([1-9])\b/);
      if (t) acc.tier = t[1];
      break;
    }
    while (acc.lines.length < 3) acc.lines.push({ k: "", v: "", r: "" });
    return { slot, acc };
  }

  window.EVR_OCR = async function (files, onProgress) {
    onProgress?.(0, "load");
    await loadLib();
    const worker = await window.Tesseract.createWorker(["eng", "fra"], 1, {
      logger: (m) => { if (m.status === "recognizing text") onProgress?.(Math.round((m.progress || 0) * 100), "read"); },
    });
    try {
      const out = { acs: {} }; let all = "";
      for (const f of files) {
        const c = await prep(f); const { data } = await worker.recognize(c); const t = data.text || ""; all += "\n" + t;
        const w = parse(t), nStats = LABELS.filter(([k]) => w[k] != null).length;
        const a = parseAcc(t);
        // carte d'arme si on trouve l'arme ou au moins 4 stats ; sinon fiche d'accessoire
        if (a && !(w.weapon && nStats >= 4)) out.acs[a.slot] = a.acc;
        else Object.assign(out, Object.fromEntries(Object.entries(w).filter(([, v]) => v != null)));
      }
      out._text = all;
      return out;
    } finally { worker.terminate(); }
  };
  window.EVR_OCR_parse = parse;
  window.EVR_OCR_parseAcc = parseAcc;
})();
