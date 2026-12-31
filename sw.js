// Made by pack/make-sw.py. Keeps the files of Web4ge on the device: they are asked to the internet only when they changed
const V = "core-b3cdd7e336", REST = "rest-639ab7d969", CORE = {"index.html":"02b5b86057","home.pack.js":"5a6e0724fc","first.js":"71dbcff7a6","lang.js":"bb37901d41","dashboard.html":"303969328b","dashfront.pack.js":"1d601825c6","dash.pack.css":"eb9a1a5318","dash.pack.js":"a68c8311a8","editor.html":"f62a57cd4c","editor.pack.css":"0e849630d5","editor.pack.js":"a96b51158c","account-keys.js":"f6d764450e","account.js":"ac5173c382","cloud.js":"17d619ff1d","code.css":"47610abc60","code.html":"154f34819e","code.js":"56821a2f78","codebuild.js":"e62ebe1869","codelang.js":"01fab0282a","coderun.js":"46021ac381","legal.css":"aaa77104cd","privacy.html":"83442a51df","shopdata.js":"4937821236","sites.js":"712dc7c12c","soon.html":"5403434213","soon.js":"ba968650dc","style.css":"ed49f2355f","terms.html":"78b2a552e9"};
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
