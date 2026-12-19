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
    ["cc", ["critical chance", "crit chance", "chance de critique", "chance critique", "chance de crit", "critique"]],
    ["gs", ["giant slayer", "tueur de geants", "tueur de geant"]],
    ["dbl", ["double shot", "double tir"]],
    ["rate", ["fire rate", "firerate", "cadence de tir", "cadence"]],
    ["mag", ["magazine size", "mag size", "taille du magazine", "taille du chargeur", "chargeur", "magazine"]],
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

  // Prépare 4 versions de l'image : texte sombre, texte clair, texte en couleur vive (ranks, tier, rareté) et texte blanc
  async function variants(file) {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(3, Math.max(1, 2000 / bmp.width));
    const W = Math.round(bmp.width * sc), H = Math.round(bmp.height * sc);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, W, H);
    const src = x.getImageData(0, 0, W, H).data, n = W * H, g = new Uint8Array(n), hist = new Float64Array(256);
    for (let i = 0, j = 0; i < n; i++, j += 4) { const v = (0.299 * src[j] + 0.587 * src[j + 1] + 0.114 * src[j + 2]) | 0; g[i] = v; hist[v]++; }
    // seuil d'Otsu
    let sum = 0; for (let t = 0; t < 256; t++) sum += t * hist[t];
    let sB = 0, wB = 0, best = 0, thr = 128;
    for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += t * hist[t]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; thr = t; } }
    const mk = (fn) => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const cx = cv.getContext("2d"); const im = cx.createImageData(W, H), d = im.data; for (let i = 0, j = 0; i < n; i++, j += 4) { const v = fn(i) ? 0 : 255; d[j] = d[j + 1] = d[j + 2] = v; d[j + 3] = 255; } cx.putImageData(im, 0, 0); return cv; };
    // masque « encre » filtré : on ne garde que les formes de la taille d'une lettre
    const inkMask = (test, maxW) => {
      const m = new Uint8Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) { const r = src[j], gg = src[j + 1], b = src[j + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); m[i] = test(mx, mn) ? 1 : 0; }
      const lab = new Int32Array(n), keep = [0]; let id = 0; const st = new Int32Array(n);
      for (let p = 0; p < n; p++) {
        if (!m[p] || lab[p]) continue; id++; let top = 0; st[top++] = p; lab[p] = id; let x0 = W, x1 = 0, y0 = H, y1 = 0;
        while (top) { const q = st[--top], qx = q % W, qy = (q / W) | 0; if (qx < x0) x0 = qx; if (qx > x1) x1 = qx; if (qy < y0) y0 = qy; if (qy > y1) y1 = qy;
          if (qx > 0 && m[q - 1] && !lab[q - 1]) { lab[q - 1] = id; st[top++] = q - 1; } if (qx < W - 1 && m[q + 1] && !lab[q + 1]) { lab[q + 1] = id; st[top++] = q + 1; }
          if (qy > 0 && m[q - W] && !lab[q - W]) { lab[q - W] = id; st[top++] = q - W; } if (qy < H - 1 && m[q + W] && !lab[q + W]) { lab[q + W] = id; st[top++] = q + W; } }
        const h = y1 - y0 + 1, w = x1 - x0 + 1; keep[id] = h >= 0.01 * H && h <= 0.09 * H && w <= maxW * h ? 1 : 0;
      }
      return (i) => keep[lab[i]] === 1;
    };
    return {
      dark: mk((i) => g[i] <= thr),
      color: mk(inkMask((mx, mn) => mx > 165 && mx - mn > 85, 1.6)),
      white: mk(inkMask((mx, mn) => mx > 185 && mx - mn < 70, 2.5)),
    };
  }

  // Lignes de texte avec leur position, à partir du résultat de Tesseract
  function linesOf(data, src) {
    const out = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
      const t = (l.text || "").trim(); if (t) out.push({ text: t, y0: l.bbox.y0, y1: l.bbox.y1, src, words: (l.words || []).map((w) => ({ text: w.text, y: (w.bbox.y0 + w.bbox.y1) / 2, conf: w.confidence })) });
    }
    return out;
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

  const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
  // "+s18%" → +518 ; "+777 6%" → +777.6
  function pct(t) {
    let s = " " + t.replace(/\+\s*([sSoOlI|B\d][\dsSoOlI|B.,]*)/g, (m, g) => "+" + g.replace(/[sS]/g, "5").replace(/[oO]/g, "0").replace(/[lI|]/g, "1").replace(/B/g, "8"));
    s = s.replace(/\+(\d+)\s+(\d{1,2})\s*%/, "+$1.$2%");
    const m = s.match(/\+\s?(\d+(?:[.,]\d+)?)\s?%/) || s.match(/(\d+(?:[.,]\d+)?)\s?%/);
    return m ? parseFloat(m[1].replace(",", ".")) : null;
  }
  const RANK = /^(SSS|SS|S|A|B|C|D|E|F)$/;

  // Une capture d'accessoire : on se sert de la position de chaque ligne pour relier stat, valeur et rank
  function parseAccLines(L) {
    const all = L.map((l) => ({ ...l, n: norm(l.text) })).sort((a, b) => a.y0 - b.y0);
    const text = all.map((l) => l.text).join("\n"), flat = norm(text), flatNS = flat.replace(/\s/g, "");
    let slot = null;
    for (const l of all) {
      if (l.n.length > 40 || /%|\d{2}/.test(l.n) || /taille|size|de tir/.test(l.n)) continue;
      const hit = SLOTS.find(([, ks]) => ks.some((k) => new RegExp("(^|[^a-z])" + k + "([^a-z]|$)").test(l.n)));
      if (hit) { slot = hit[0]; break; }
    }
    if (!slot) return null;
    const acc = { rar: "", stat: "", tier: "", val: "", lines: [] };
    const r = RAR.slice().reverse().find((x) => flatNS.includes(norm(x).replace(/\s/g, "")) || flatNS.includes(norm(x).slice(0, 3) + norm(x).slice(4)));
    if (r) acc.rar = r;
    const words = L.flatMap((l) => l.words || []);
    const used = new Set();
    // regrouper les lignes qui se chevauchent en hauteur
    const rows = [];
    for (const l of all) { const g = rows.find((r) => l.y0 < r.y1 && l.y1 > r.y0); if (g) { g.items.push(l); g.y0 = Math.min(g.y0, l.y0); g.y1 = Math.max(g.y1, l.y1); } else rows.push({ y0: l.y0, y1: l.y1, items: [l] }); }
    rows.sort((a, b) => a.y0 - b.y0);
    for (let i = 0; i < rows.length && acc.lines.length < 3; i++) {
      const row = rows[i], rn = row.items.map((x) => x.n).join("  ");
      const hit = ALL.find(([, lab]) => new RegExp("(^|[^a-z])" + lab + "([^a-z]|$)").test(rn));
      if (!hit) continue;
      const k = hit[0]; if (acc.lines.some((x) => x.k === k)) continue;
      let v = null, y1 = row.y1;
      for (const it of row.items) { const p = pct(it.text.slice(it.n.indexOf(hit[1]) >= 0 ? it.n.indexOf(hit[1]) + hit[1].length : 0)); if (p != null && (v == null || String(p).includes("."))) v = p; }
      if (v == null && rows[i + 1] && rows[i + 1].y0 - row.y1 < 2 * (row.y1 - row.y0 + 20)) {
        for (const it of rows[i + 1].items) { const p = pct(it.text); if (p != null && (v == null || String(p).includes("."))) v = p; }
        if (v != null) y1 = rows[i + 1].y1;
      }
      if (v == null) continue;
      const h = row.y1 - row.y0, lo = row.y0 - 0.6 * h, hi = y1 + 0.6 * h;
      const rk = words.filter((w) => !used.has(w) && RANK.test((w.text || "").trim()) && w.conf > 55 && w.y >= lo && w.y <= hi).sort((a, b) => Math.abs(a.y - (row.y0 + y1) / 2) - Math.abs(b.y - (row.y0 + y1) / 2))[0];
      if (rk) used.add(rk);
      let rr = rk ? rk.text.trim() : "";
      if (!rr) for (const it of row.items) { const m = it.text.match(/%\s*(SSS|SS|S|A|B|C|D|E|F)\b/i); if (m) { rr = m[1].toUpperCase(); break; } }
      acc.lines.push({ k, v: String(Math.round(v * 100) / 100), r: rr });
    }
    // core : nom (même mal lu d'une lettre) et tier lu dans sa case
    const NAMES = CORES.flatMap(([n, ks]) => ks.map((k) => [n, k])).sort((x, y) => y[1].length - x[1].length);
    for (const row of rows) {
      const rn = row.items.map((x) => x.n).join(" ");
      if (ALL.some(([, lab]) => lab.length > 4 && rn.includes(lab))) continue;
      let hit = NAMES.find(([, k]) => new RegExp("(^|[^a-z])(?:core\\s*:?\\s*)?" + k + "([^a-z]|$)").test(rn));
      if (!hit) { const toks = rn.split(/[^a-z']+/).filter((t) => t.length >= 4); hit = NAMES.find(([, k]) => !k.includes(" ") && k.length >= 5 && toks.some((t) => lev(t, k) <= 1)); }
      if (!hit) continue;
      acc.stat = hit[0];
      const h = row.y1 - row.y0;
      const d = words.filter((w) => /^[1-9]$/.test((w.text || "").trim()) && w.conf > 55 && w.y >= row.y0 - 0.5 * h && w.y <= row.y1 + 0.5 * h)[0];
      const nx = rows[rows.indexOf(row) + 1], nn = nx ? nx.items.map((x) => x.n).join(" ") : "";
      const t = d ? d.text.trim() : (rn.match(/\b(?:t|tier|niveau|niv\.?)\s?([1-9])\b/) || nn.match(/^\W*(?:t|tier|niveau|niv\.?)\s?([1-9])\b/) || [])[1];
      if (t) acc.tier = t;
      break;
    }
    while (acc.lines.length < 3) acc.lines.push({ k: "", v: "", r: "" });
    return { slot, acc };
  }
  // Version texte seul (sans positions), gardée pour les tests
  function parseAcc(text) { return parseAccLines(text.split(/\n+/).map((t, i) => ({ text: t.trim(), y0: i * 10, y1: i * 10 + 8, words: [] })).filter((l) => l.text)); }

  window.EVR_OCR = async function (files, onProgress) {
    onProgress?.(0, "load");
    await loadLib();
    let step = 0; const total = files.length * 4;
    const worker = await window.Tesseract.createWorker(["eng", "fra"], 1, {
      logger: (m) => { if (m.status === "recognizing text") onProgress?.(Math.min(99, Math.round(((step + (m.progress || 0)) / total) * 100)), "read"); },
    });
    try {
      const out = { acs: {} }; let all = "";
      for (const f of files) {
        const v = await variants(f), L = [];
        for (const [name, psm] of [["dark", "6"], ["dark", "3"], ["color", "11"], ["white", "11"]]) {
          await worker.setParameters({ tessedit_pageseg_mode: psm });
          const { data } = await worker.recognize(v[name], {}, { blocks: true });
          L.push(...linesOf(data, name)); step++;
        }
        const text = L.filter((l) => l.src === "dark" || l.src === "light" || l.src === "white").map((l) => l.text).join("\n"); all += "\n" + text;
        const w = parse(text), nStats = LABELS.filter(([k]) => w[k] != null).length;
        const a = parseAccLines(L);
        // carte d'arme si on trouve l'arme et au moins 4 stats ; sinon fiche d'accessoire
        if (a && !(w.weapon && nStats >= 4)) out.acs[a.slot] = a.acc;
        else Object.assign(out, Object.fromEntries(Object.entries(w).filter(([, val]) => val != null)));
      }
      out._text = all;
      return out;
    } finally { worker.terminate(); }
  };
  window.EVR_OCR_lines = { parseAccLines, linesOf };
  window.EVR_OCR_parse = parse;
  window.EVR_OCR_parseAcc = parseAcc;
})();
