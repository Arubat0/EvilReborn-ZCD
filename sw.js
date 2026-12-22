/* EvilReborn ZCD : appli hors ligne.
   Les pages et les scripts du site sont pris sur Internet en premier (pour avoir toujours la dernière version),
   puis gardés en copie pour marcher sans connexion. Les images sont gardées en copie dès la première visite. */
const V = "evr-v25";
const SHELL = ["./", "index.html", "config.js", "gh.js", "i18n.js", "ocr.js", "logo.jpg", "fav.png", "bg.jpg", "manifest.json", "icon-192.png",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("evr-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const own = u.origin === location.origin, cdn = u.hostname === "cdn.jsdelivr.net";
  if (!own && !cdn) return; // Supabase, Discord… : jamais mis en cache
  const img = own && /\.(webp|png|jpe?g|svg|gif)$/i.test(u.pathname);
  if (img || cdn) {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
    return;
  }
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then((hit) => hit || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
