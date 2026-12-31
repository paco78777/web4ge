// Made by pack/make-sw.py. Keeps the files of WebForge on the device: they are asked to the internet only when they changed
const V = "core-764cc69e93", REST = "rest-0aee4134cb", CORE = {"index.html":"6ddbec5a69","home.pack.js":"041f9883b9","first.js":"05f7193d9e","lang.js":"a9484b5c69","dashboard.html":"30e9c36419","dashfront.pack.js":"40ce770587","dash.pack.css":"eb9a1a5318","dash.pack.js":"36f9541de8","editor.html":"63448d222e","editor.pack.css":"dbd54d3422","editor.pack.js":"c1c553e9fa","account-keys.js":"f6d764450e","account.js":"0f8c5d0cb0","cloud.js":"e2b77bf60f","code.css":"47610abc60","code.html":"320861f66e","code.js":"ea5aceebec","codebuild.js":"e62ebe1869","codelang.js":"6d46dda9bf","coderun.js":"46021ac381","legal.css":"aaa77104cd","privacy.html":"0311a1fea7","shopdata.js":"4937821236","sites.js":"712dc7c12c","soon.html":"44b190c4da","soon.js":"4f776a758c","style.css":"ed49f2355f","terms.html":"38cf410d61"};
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
  if (/^(pack|cutout|code|supabase)\//.test(file) || file === "sw.js" || !/\.(webp|png|jpe?g|svg|woff2|js|css|html)$/.test(file)) return;
  const key = url.origin + url.pathname;
  e.respondWith(caches.open(REST).then(async (c) => { const had = await c.match(key); if (had) return had; const got = await fetch(r); if (got.status === 200 && got.type === "basic" && !got.redirected) e.waitUntil(c.put(key, got.clone()).catch(() => {})); return got; }));
});
