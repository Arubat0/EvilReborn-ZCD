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

  window.EVR_OCR = async function (files, onProgress) {
    onProgress?.(0, "load");
    await loadLib();
    const worker = await window.Tesseract.createWorker(["eng", "fra"], 1, {
      logger: (m) => { if (m.status === "recognizing text") onProgress?.(Math.round((m.progress || 0) * 100), "read"); },
    });
    try {
      let text = "";
      for (const f of files) { const c = await prep(f); const { data } = await worker.recognize(c); text += "\n" + (data.text || ""); }
      const r = parse(text);
      r._text = text;
      return r;
    } finally { worker.terminate(); }
  };
  window.EVR_OCR_parse = parse;
})();
