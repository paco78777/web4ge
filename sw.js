// Made by pack/make-sw.py. Keeps the files of WebForge on the device: they are asked to the internet only when they changed
const V = "core-07cade7abe", REST = "rest-b3b9f15db9", CORE = {"index.html":"8bf9d9078d","home.pack.js":"88a476bac2","first.js":"05f7193d9e","lang.js":"a9484b5c69","dashboard.html":"03fd83555a","dashfront.pack.js":"215441cb44","dash.pack.css":"dd5271ed02","dash.pack.js":"21607cf18a","editor.html":"8c0661f8a6","editor.pack.css":"8da304cb0b","editor.pack.js":"8a719ce0cc","account-keys.js":"f6d764450e","account.js":"96a1c553a1","cloud.js":"5c99accd3a","code.css":"47610abc60","code.html":"320861f66e","code.js":"ea5aceebec","codebuild.js":"e62ebe1869","codelang.js":"6d46dda9bf","coderun.js":"46021ac381","legal.css":"aaa77104cd","privacy.html":"141acd941c","shopdata.js":"696554fafa","sites.js":"d211ba1c3d","soon.html":"44b190c4da","soon.js":"4f776a758c","style.css":"ed49f2355f","terms.html":"38cf410d61"};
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
  if (/^(pack|cutout|code|supabase)\//.test(file) || file === "sw.js" || /^shop(\.|$)/.test(file) || !/\.(webp|png|jpe?g|svg|woff2|js|css|html)$/.test(file)) return;
  const key = url.origin + url.pathname;
  e.respondWith(caches.open(REST).then(async (c) => { const had = await c.match(key); if (had) return had; const got = await fetch(r); if (got.status === 200 && got.type === "basic" && !got.redirected) e.waitUntil(c.put(key, got.clone()).catch(() => {})); return got; }));
});
