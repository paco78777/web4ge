// Made by pack/make-sw.py. Keeps the files of WebForge on the device: they are asked to the internet only when they changed
const V = "core-__V__", REST = "rest-__REST__", CORE = __CORE__;
const pathOf = (url) => decodeURIComponent(url.pathname.slice(new URL(self.registration.scope).pathname.length)) || "index.html";
self.addEventListener("install", (e) => e.waitUntil((async () => {
  const now = await caches.open(V), names = (await caches.keys()).filter((n) => n.startsWith("core-") && n !== V), list = Object.entries(CORE);
  const one = async ([file, mark]) => {
    const key = `${file}?v=${mark}`; if (await now.match(key)) return;
    for (const n of names) { const had = await (await caches.open(n)).match(key); if (had) return now.put(key, had); } // it did not change
    const r = await fetch(key, { cache: /\.pack\./.test(file) ? "default" : "no-cache", priority: "low" }); if (!r.ok) throw new Error(file); await now.put(key, r);
  };
  const turn = async () => { while (list.length) await one(list.shift()); };
  await Promise.all([turn(), turn(), turn()]); await self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => { for (const n of await caches.keys()) if (/^(core|rest)-/.test(n) && n !== V && n !== REST) await caches.delete(n); await self.clients.claim(); })()));
self.addEventListener("fetch", (e) => {
  const r = e.request, url = new URL(r.url); if (r.method !== "GET" || url.origin !== location.origin || r.headers.has("range") || !r.url.startsWith(self.registration.scope)) return;
  const file = pathOf(url);
  if (CORE[file]) return e.respondWith(caches.open(V).then((c) => c.match(`${file}?v=${CORE[file]}`)).then((had) => had || fetch(r)));
  // The photos, the fonts and the templates: kept when they were seen once. The videos, the downloads and the background remover go straight to the internet
  if (/^(pack|cutout|code|supabase)\//.test(file) || file === "sw.js" || /^(shop|site|codesite|run)(\.|$)/.test(file) || !/\.(webp|png|jpe?g|svg|woff2|js|css|html)$/.test(file)) return;
  const key = url.origin + url.pathname;
  e.respondWith(caches.open(REST).then(async (c) => { const had = await c.match(key); if (had) return had; const got = await fetch(r); if (got.status === 200 && got.type === "basic" && !got.redirected) e.waitUntil(c.put(key, got.clone()).catch(() => {})); return got; }));
});
