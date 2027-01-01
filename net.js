"use strict";
// ---------- The published shops: the link of a website, its photos online, and its orders and visits coming to the dashboard ----------
// Tables "shops", "shop_orders", "shop_visits" and public files "shops": supabase/shops.sql. The page that visitors open: shop.html
// localStorage "net-<id>": { name, live, sum (mark of what is online), when, files: [paths], at (the last order taken), seen: [ids], vat (hour of the last visit taken) }
Object.assign(WORDS, {
  "New order on {site}": ["Nouvelle commande sur {site}", "طلب جديد في {site}"], "{n} new orders on {site}": ["{n} nouvelles commandes sur {site}", "{n} طلبات جديدة في {site}"], "Your shop online": ["Votre boutique en ligne", "متجرك على الإنترنت"],
});
const NET = (() => {
  const on = typeof CLOUD !== "undefined" && CLOUD.on, HOME = /^https?:$/.test(location.protocol) ? new URL("shop", location.href).href : "https://paco78777.github.io/web4ge/shop";
  const address = (name, code) => { const home = code ? HOME.replace(/shop$/, "site") : HOME; return `${/github\.io\//.test(home) ? home : `${home}.html`}?${name}`; }, get = (id) => { try { return JSON.parse(localStorage.getItem(`net-${id}`)); } catch { return null; } }, set = (id, more) => { const v = { ...get(id), ...more }; localStorage.setItem(`net-${id}`, JSON.stringify(v)); return v; };
  const json = async (path, o) => (await CLOUD.call(path, o)).json(), q = encodeURIComponent, tell = (key) => dispatchEvent(new StorageEvent("storage", { key })); // the dashboard draws itself again (webboard.js)
  const word = (x, n) => String(x ?? "").slice(0, n), num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

  // ---- What arrived since the last time ----
  async function orders(id) {
    const n = get(id), seen = new Set(n.seen || []), rows = await json(`/rest/v1/shop_orders?select=id,oid,value,at&site=eq.${q(id)}&id=gt.${Math.max((n.at || 0) - 50, 0)}&order=id.asc&limit=300`); let new_ = 0, at = n.at || 0; const got = n.seen || [];
    for (const r of rows) {
      if (seen.has(r.id)) continue; const when = Date.parse(r.at) || Date.now(), v = r.value;
      if (!SHOPDATA.orders(id).some((o) => o.id === r.oid)) { if (!SHOPDATA.add(id, { id: r.oid, at: when, log: [["new", when]], who: v.who || {}, lines: v.lines || [], ship: num(v.ship), src: v.src || "direct", cc: v.cc || "", web: 1 })) break; new_++; }
      at = Math.max(at, r.id); got.push(r.id);
    }
    if (at !== (n.at || 0) || new_) set(id, { at, seen: got.slice(-80) }); if (new_) tell(`orders-${id}`); return rows.length === 300 && new_ ? new_ + (await orders(id)) : new_;
  }
  async function visits(id) {
    const n = get(id), from = n.vat ? new Date(Date.parse(n.vat) - 15000).toISOString() : "", rows = await json(`/rest/v1/shop_visits?select=value,changed&site=eq.${q(id)}${from ? `&changed=gt.${q(from)}` : ""}&order=changed.asc&limit=1000`); if (!rows.length) return;
    const all = new Map(SHOPDATA.visits(id).map((x) => [x.i, x])), live = SHOPDATA.get("live", id, {}); let new_ = false, there = false;
    for (const r of rows) {
      const v = r.value, end = Math.min(num(v.e), Date.parse(r.changed) + 60000), me = { i: word(v.i, 24), v: word(v.v, 24), a: Math.min(num(v.a), end), e: end, p: (Array.isArray(v.p) ? v.p : []).slice(0, 80).map((x) => word(x, 40)), s: word(v.s, 20) || "direct", c: /^[A-Z]{2}$/.test(v.c) ? v.c : "", d: v.d ? 1 : 0 }, had = all.get(me.i);
      if (!had || had.e < me.e || had.p.length < me.p.length) { all.set(me.i, me); new_ = true; }
      if (Date.now() - Date.parse(r.changed) < 45000 && !v.o) { live[me.i] = { t: Date.now(), p: me.p.at(-1), c: me.c, s: me.s, d: me.d, a: me.a }; there = true; } else if (live[me.i]) { delete live[me.i]; there = true; }
    }
    if (there) { SHOPDATA.set("live", id, live); tell(`live-${id}`); } if (new_ && !SHOPDATA.set("visits", id, [...all.values()].sort((x, y) => x.a - y.a).slice(-4000))) return; if (rows.at(-1).changed !== n.vat) set(id, { vat: rows.at(-1).changed }); if (new_) tell(`visits-${id}`);
    if (rows.length === 1000) await visits(id);
  }
  // What was taken, and is saved in the account, does not stay twice online
  const cleaned = new Set();
  async function clean(id) {
    if (cleaned.has(id) || CLOUD.state !== "ok" || CLOUD.waiting()) return; cleaned.add(id); const n = get(id), ago = (d) => q(new Date(Date.now() - d * 864e5).toISOString());
    if (n.at) await CLOUD.call(`/rest/v1/shop_orders?site=eq.${q(id)}&id=lte.${n.at}&at=lt.${ago(14)}`, { method: "DELETE" }); if (n.vat) await CLOUD.call(`/rest/v1/shop_visits?site=eq.${q(id)}&changed=lt.${q(new Date(Math.min(Date.parse(n.vat), Date.now() - 3 * 864e5)).toISOString())}`, { method: "DELETE" });
  }
  let busy = false;
  async function take() {
    if (!on || busy || document.hidden || !ACCOUNT.uid()) return; busy = true;
    const turn = async (lock) => { if (lock === null) return; for (const s of SITES.list()) if (get(s.id)?.name) try { const n = await orders(s.id); if (n && typeof WEB !== "undefined") WEB.toast(n === 1 ? t("New order on {site}", { site: s.name }) : t("{n} new orders on {site}", { n, site: s.name })); await visits(s.id); await clean(s.id); } catch (e) { if (e.kind === "offline" || e.kind === "out" || e.kind === "setup") break; if (!e.kind) console.error(e); } };
    try { await (navigator.locks ? navigator.locks.request("webforge-net", { ifAvailable: true }, turn) : turn()); } finally { busy = false; }
  }

  // ---- Putting a website online ----
  const ENDS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg", "image/avif": "avif", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/wav": "wav", "audio/ogg": "ogg", "image/x-icon": "ico", "font/woff": "woff", "font/woff2": "woff2", "font/ttf": "ttf", "font/otf": "otf", "application/pdf": "pdf" };
  const hex = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
  const nameFrom = (s) => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").slice(0, 34).replace(/^-+|-+$/g, "");
  const good = (n) => /^[a-z0-9](-?[a-z0-9]){2,39}$/.test(n) && n.length <= 40;
  // out: { site, seo, lang, slugs, goods }, keys: the photos it uses, sum: its mark. step(done, all) says how far it is
  async function publish(id, out, keys, sum, step) {
    const uid = ACCOUNT.uid(), root = (await ACCOUNT.token()) && `${ACCOUNT_KEYS.url.replace(/\/+$/, "")}/storage/v1/object/public/shops/`, was = get(id) || {}, there = new Set(was.files || []), files = {}, paths = new Set(), line = [...keys]; let done = 0, lost = 0; if (!root) throw Object.assign(new Error("out"), { kind: "out" });
    const one = async (key) => {
      let f = await SITES.getFile(key).catch(() => null); if (!(f instanceof Blob)) { lost++; return; } f = await SITES.small(f); const path = `${uid}/${id}/${await hex(await f.arrayBuffer())}.${ENDS[f.type] || "bin"}`;
      if (!there.has(path) && !paths.has(path)) { paths.add(path); await CLOUD.call(`/storage/v1/object/shops/${path}`, { method: "POST", raw: true, body: f, head: { "Content-Type": f.type || "application/octet-stream", "Cache-Control": "max-age=31536000" } }).catch((e) => { if (e.status !== 409 && e.status !== 400) throw e; }); } // 409: it is already there
      paths.add(path); files[key] = root + path; step?.(++done, keys.size);
    };
    const turn = async () => { while (line.length) await one(line.shift()); }; await Promise.all([turn(), turn(), turn()]);
    if (typeof out === "function") out = out(files); const { goods, ...rest } = out, title = out.code ? out.name : out.site.name, first = nameFrom(title), base = good(first) ? first : `shop-${id.slice(-5)}`; let name = was.name || base;
    for (let i = 2; ; i++) try { await CLOUD.call("/rest/v1/shops?on_conflict=owner,site", { method: "POST", head: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: { owner: uid, site: id, name, value: JSON.stringify(out.code ? rest : { ...rest, files }), goods, live: true } }); break; } catch (e) { if (e.status !== 409 || i > 9) throw e; name = i < 6 ? `${base}-${i}` : `${base}-${Math.random().toString(36).slice(2, 6)}`; } // the name is taken: another one
    const old = [...there].filter((p) => !paths.has(p)); set(id, { name, live: true, sum, when: Date.now(), files: [...paths], ...(out.code ? { code: 1 } : {}) });
    if (old.length) CLOUD.call("/storage/v1/object/shops", { method: "DELETE", body: { prefixes: old } }).catch(() => {}); return { address: address(name), lost };
  }
  async function rename(id, name) { await CLOUD.call(`/rest/v1/shops?site=eq.${q(id)}`, { method: "PATCH", body: { name } }); return set(id, { name }); }
  async function show(id, live) { await CLOUD.call(`/rest/v1/shops?site=eq.${q(id)}`, { method: "PATCH", body: { live } }); return set(id, { live }); }
  // The dashboard of a website shows its link
  const mark = (id) => { const a = document.getElementById("webLink"), n = get(id); if (!a) return; a.hidden = !(n?.name && n.live); if (a.hidden) return; a.href = address(n.name, n.code); a.textContent = a.href.replace(/^https?:\/\//, ""); a.title = t("Your shop online"); };
  if (on && self === top) { addEventListener("cloudstate", () => { if (CLOUD.state === "ok") take(); }); document.addEventListener("visibilitychange", () => take()); setInterval(take, 20000); }
  return { on, get, address, nameFrom, good, publish, rename, show, mark, take };
})();
