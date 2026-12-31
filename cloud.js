// ---------- The websites follow the account: the same ones on every computer and phone ----------
// WebForge keeps working in the browser as before (sites.js, shopdata.js). CLOUD copies what changed to Supabase
// (table "kept" and private files "sites": supabase/setup.sql) and brings what was changed somewhere else.
// localStorage "cloud": { uid, at (the last change received), sum: { key: [mark of the text, hour] }, files: { group: { file: [version, type, size] } }, have: { file: version }, dirty: { file: 1 }, gone: [ids] }
Object.assign(WORDS, {
  "Saving…": ["Enregistrement…", "جارٍ الحفظ…"], "Your websites are coming…": ["Vos sites arrivent…", "مواقعك في الطريق…"], "Saved in your account": ["Enregistré", "محفوظ في حسابك"], "No internet_": ["Hors ligne", "غير متصل"], "Account not ready": ["Compte pas encore prêt", "الحساب غير جاهز بعد"], "Not saved online": ["Pas enregistré en ligne", "غير محفوظ على الإنترنت"], "A file is too big": ["Un fichier est trop lourd", "أحد الملفات كبير جدًا"], "Your account is full": ["Compte plein", "الحساب ممتلئ"], "This browser is full": ["Navigateur plein", "المتصفح ممتلئ"],
  "Your websites are saved in your account. A copy is one more safety.": ["Vos sites sont enregistrés dans votre compte. Une copie est une sécurité de plus.", "مواقعك محفوظة في حسابك. النسخة أمان إضافي."],
  "Some changes are not saved online yet. They stay in this browser and come back when you sign in here. Log out?": ["Certains changements ne sont pas encore enregistrés en ligne. Ils restent dans ce navigateur et reviennent quand vous vous reconnectez ici. Se déconnecter ?", "بعض التغييرات لم تُحفظ على الإنترنت بعد. تبقى في هذا المتصفح وتعود عند تسجيل الدخول هنا. تسجيل الخروج؟"],
});
Object.assign(ENGLISH_, { "No internet_": "Offline", "Saved in your account": "Saved" });
const CLOUD = (() => {
  const K = typeof ACCOUNT_KEYS === "undefined" ? {} : ACCOUNT_KEYS, on = typeof ACCOUNT !== "undefined" && ACCOUNT.on, base = String(K.url || "").replace(/\/+$/, "");
  const inside = self !== top; // a website shown in a frame: it only reads
  const KINDS = ["site", "orders", "count", "visits", "stock", "goods", "seo", "net"], ALONE = ["profiles", "customs"], BIG = 50 * 1024 * 1024;
  const MINE = new RegExp(`^(?:(?:${KINDS.join("|")})-.+|sites|${ALONE.join("|")})$`);
  const L = localStorage, get = (k) => L.getItem(k), json = (k, none) => { try { return JSON.parse(get(k)) ?? none; } catch { return none; } };
  const fresh = (uid) => ({ uid, at: "", sum: {}, files: {}, have: {}, dirty: {}, gone: [] });
  const read = () => json("cloud", null), write = (s) => L.setItem("cloud", JSON.stringify(s));
  const edit = (fn) => { const s = read(); if (!s) return null; fn(s); write(s); return s; }; // always from what is written: another window can work too
  const marks = new Map(), mark = (t) => { const had = marks.get(t.length); if (had?.[0] === t) return had[1]; const m = mark_(t); if (marks.size > 200) marks.clear(); marks.set(t.length, [t, m]); return m; }; // the same text is not counted again at each turn
  const mark_ = (t) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) + t.length.toString(36); };
  let state = "", quiet = false, timer = 0, due = Infinity, running = null, again = false;
  const tell = (s) => { if (s === state) return; state = s; dispatchEvent(new CustomEvent("cloudstate")); };
  const failed = (kind) => Object.assign(new Error(kind), { kind });

  // ---- The internet ----
  async function call(path, { method = "GET", body, head = {}, raw } = {}) {
    let token, r; try { token = await ACCOUNT.token(); } catch { throw failed("offline"); }
    if (!token) throw failed("out");
    try { r = await fetch(base + path, { method, cache: "no-store", headers: { apikey: K.key, Authorization: `Bearer ${token}`, ...(body && !raw ? { "Content-Type": "application/json" } : {}), ...head }, body: raw ? body : body && JSON.stringify(body) }); } catch { throw failed("offline"); }
    if (r.ok) return r;
    let j = {}; try { j = await r.json(); } catch {}
    const code = `${j.code || ""} ${j.error || ""} ${j.message || ""}`;
    if (/PGRST205|42P01|42501|Bucket not found/i.test(code)) throw failed("setup");
    if (/account_full/.test(code) || (path.startsWith("/storage/") && method === "POST" && /row-level security/i.test(code))) throw failed("space");
    if (r.status === 413 || /too large|exceeded the maximum/i.test(code)) throw failed("big");
    throw Object.assign(failed("bad"), { status: r.status });
  }
  const upsert = async (rows) => { const r = await call("/rest/v1/kept?on_conflict=owner,key&select=key,changed", { method: "POST", head: { Prefer: "resolution=merge-duplicates,return=representation" }, body: rows }); return r.json(); };

  // ---- What is in this browser, as it is kept in the account ----
  // The list of websites is cut in one line for each: two devices can add a website at the same time
  function local() {
    const out = {}, list = SITES.list();
    for (const s of list) { out[`meta-${s.id}`] = JSON.stringify(s); for (const k of KINDS) { const t = get(`${k}-${s.id}`); if (t !== null) out[`${k}-${s.id}`] = t; } }
    for (const k of ALONE) { const t = get(k); if (t !== null) out[k] = t; }
    return out;
  }
  const age = (id) => parseInt(id, 36) || 0;
  function put(key, text) { // what comes from the account goes in this browser
    quiet = true;
    try {
      if (!key.startsWith("meta-")) return void L.setItem(key, text);
      const s = JSON.parse(text), list = SITES.list(), i = list.findIndex((x) => x.id === s.id);
      if (i >= 0) list[i] = s; else { const at = list.findIndex((x) => age(x.id) < age(s.id)); list.splice(at < 0 ? list.length : at, 0, s); }
      SITES.write(list);
    } catch { throw failed("full"); } finally { quiet = false; }
  }
  const drop = (id) => { quiet = true; try { remove.call(SITES, id); } finally { quiet = false; } edit((s) => { for (const k of ["meta", ...KINDS]) delete s.sum[`${k}-${id}`]; delete s.files[id]; for (const o of [s.have, s.dirty]) for (const f in o) if (f.startsWith(`${id}/`)) delete o[f]; }); };

  // The same thing was changed here and somewhere else: nothing is lost
  const byId = (a, b, id, best) => { const m = new Map(a.map((x) => [x[id], x])); for (const y of b) { const x = m.get(y[id]); m.set(y[id], x ? best(x, y) : y); } return [...m.values()]; };
  const last = (o) => o.log?.at(-1)?.[1] || o.at || 0;
  function both(key, here, there) {
    const kind = key.split("-")[0];
    try {
      const a = JSON.parse(here), b = JSON.parse(there);
      if (kind === "orders") return JSON.stringify(byId(a, b, "id", (x, y) => (last(y) > last(x) ? y : x)).sort((x, y) => y.at - x.at));
      if (kind === "visits") return JSON.stringify(byId(a, b, "i", (x, y) => (y.e > x.e ? y : x)).sort((x, y) => x.a - y.a).slice(-4000));
      if (kind === "count") return JSON.stringify(Math.max(a, b));
      if (kind === "customs") return JSON.stringify(byId(a, b, "id", (x) => x));
      if (kind === "profiles") return a.people.length > b.people.length ? here : there;
      if (kind === "net") { const [o, n] = (a.when || 0) > (b.when || 0) ? [b, a] : [a, b], max = (x, y) => (x > y ? x : y); return JSON.stringify({ ...o, ...n, at: max(a.at || 0, b.at || 0), vat: max(a.vat || "", b.vat || ""), seen: [...new Set([...(a.seen || []), ...(b.seen || [])])].sort((x, y) => x - y).slice(-80) }); } // net.js
      if (kind === "goods") return there;
    } catch {}
    return here;
  }
  // A website changed on two devices stays one website: both changes are kept. o: what the two had before, a: here, b: there
  // Only when the very same thing (one colour, one text) was changed on both does the last one win
  const same = (x, y) => x === y || JSON.stringify(x) === JSON.stringify(y), thing = (x) => x && typeof x === "object" && !Array.isArray(x), named = (l) => Array.isArray(l) && l.every((x) => thing(x) && x.id !== undefined);
  function merge(o, a, b) {
    if (same(a, b) || same(b, o)) return a; if (same(a, o)) return b;
    if (named(a) && named(b)) {
      const O = new Map((named(o) ? o : []).map((x) => [x.id, x])), A = new Map(a.map((x) => [x.id, x])), B = new Map(b.map((x) => [x.id, x])), out = [];
      for (const x of a) { const y = B.get(x.id); if (y) out.push(merge(O.get(x.id), x, y)); else if (!O.has(x.id) || !same(O.get(x.id), x)) out.push(x); } // not there: new here, or deleted there
      b.forEach((y, i) => { if (A.has(y.id) || (O.has(y.id) && same(O.get(y.id), y))) return; const before = b.slice(0, i).reverse().find((z) => out.some((x) => x.id === z.id)); out.splice(before ? out.findIndex((x) => x.id === before.id) + 1 : 0, 0, y); }); return out;
    }
    if (thing(a) && thing(b)) { const out = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const v = merge(thing(o) ? o[k] : undefined, a[k], b[k]); if (v !== undefined) out[k] = v; } return out; }
    return a === undefined ? b : a;
  }
  // The last text that all the devices have, for merge()
  const baseKey = (id) => `~base/${id}`, setBase = (id, text) => putFile.call(SITES, baseKey(id), text).catch(() => {}), getBase = async (id) => { try { return JSON.parse(await localFile(baseKey(id))); } catch { return undefined; } };
  // Before, a second website "(other device)" was made. When it is the same as the first one, it goes away
  function untwin() {
    const end = /\s*\((?:autre appareil|other device|جهاز آخر)\)$/, list = SITES.list(), plain = (id) => { try { const { name, now, ...x } = JSON.parse(get(`site-${id}`)); return JSON.stringify(x).replaceAll(id, "#"); } catch { return ""; } };
    for (const s of list) if (end.test(s.name)) { const first = list.find((x) => x.id !== s.id && !end.test(x.name) && x.name.startsWith(s.name.replace(end, "").slice(0, 20))); if (first && plain(s.id) && plain(s.id) === plain(first.id)) SITES.remove(s.id); }
  }

  // ---- Coming in ----
  async function pull() {
    let s = read(); const changed = new Set(), rows = [];
    if (SITES.list().length === 0 && Object.keys(s.sum).some((k) => k.startsWith("meta-"))) s = edit((x) => { x.at = ""; x.sum = {}; }); // the browser was emptied: everything comes again
    const from = s.at ? new Date(Date.parse(s.at) - 15000).toISOString() : "";
    for (let at = 0, list; ; at += 100) { list = await (await call(`/rest/v1/kept?select=key,value,gone,changed&order=changed.asc,key.asc&limit=100&offset=${at}${from ? `&changed=gt.${encodeURIComponent(from)}` : ""}`)).json(); rows.push(...list); if (list.length < 100) break; }
    const news = rows.filter((r) => s.sum[r.key]?.[1] !== r.changed); if (!rows.length) return changed;
    // The files first, then the websites, then their place in the list
    const rank = (k) => (k.startsWith("files-") ? 0 : k.startsWith("meta-") ? 2 : 1); news.sort((a, b) => rank(a.key) - rank(b.key));
    const here = local(), open = editing(); let later = false;
    for (const r of news) {
      const id = r.key.slice(r.key.indexOf("-") + 1), had = here[r.key], sum = s.sum[r.key], dirty = had !== undefined && sum?.[0] !== mark(had);
      if (r.gone) {
        if (r.key.startsWith("meta-") && had !== undefined) { if (here[`site-${id}`] !== undefined && s.sum[`site-${id}`]?.[0] !== mark(here[`site-${id}`])) { edit((x) => { for (const k of ["meta", ...KINDS]) delete x.sum[`${k}-${id}`]; delete x.files[id]; }); continue; } drop(id); changed.add(id); if (open === id) { stop(); location.replace("dashboard.html"); return changed; } }
        continue;
      }
      if (r.key.startsWith("files-")) { edit((x) => { x.files[id] = { ...x.files[id], ...JSON.parse(r.value) }; x.sum[r.key] = [mark(r.value), r.changed]; }); continue; }
      if (s.gone.includes(id)) continue; // deleted here, not yet there
      if (had === r.value) { edit((x) => { x.sum[r.key] = [mark(had), r.changed]; }); continue; }
      let text = r.value, sum_ = mark(r.value);
      if (dirty) {
        text = r.key.startsWith("site-") ? "" : both(r.key, had, r.value);
      }
      if (r.key.startsWith("site-")) {
        const live = open === id && typeof OPEN !== "undefined" ? OPEN : null; if (live?.busy()) { later = changed.later = true; continue; } // somebody is writing: it waits for the next turn
        const now = live ? live.text() : had; text = now === undefined || sum?.[0] === mark(now) ? r.value : JSON.stringify(merge(await getBase(id), JSON.parse(now), JSON.parse(r.value)));
        await setBase(id, r.value); put(r.key, text); if (live && text !== now) live.take(text); changed.add(id); edit((x) => { x.sum[r.key] = [sum_, r.changed]; });
        if (open === id && !live && text !== had) { stop(); location.reload(); return changed; } continue;
      }
      if (text !== had) { put(r.key, text); changed.add(ALONE.includes(r.key) ? r.key : id); }
      edit((x) => { x.sum[r.key] = [sum_, r.changed]; });
    }
    if (!later) edit((x) => { x.at = rows.reduce((m, r) => (r.changed > m ? r.changed : m), x.at); });
    // A website never points to a profile that does not exist
    const people = json("profiles", null)?.people?.length || 1, list = SITES.list(); if (list.some((x) => !(x.profile < people))) { SITES.write(list.map((x) => (x.profile < people ? x : { ...x, profile: 0 }))); }
    return changed;
  }
  // The website open in the editor of this page
  const editing = () => (/\/(editor|code)\.html$/.test(location.pathname) && !location.search ? location.hash.slice(1).split("/")[0] : "");
  function stop() { SITES.save = () => {}; SITES.putFile = async () => {}; SITES.write = () => {}; } // the old page must not write over the new one when it closes

  // ---- Going out ----
  const where = (uid, key, v) => { const [g, ...rest] = key.split("/"); return `${uid}/${g}/${rest.join("/").replace(/[^\w.-]/g, (c) => `_${c.codePointAt(0).toString(16)}`)}-${v}`; };
  async function sendFiles(group, text) { // three at a time
    const s = read(), known = s.files[group] || {}, keys = (await SITES.keys(group)).filter((k) => text.includes(k) && (!known[k] || s.dirty[k])); let big = false;
    const one = async (key) => {
      const f = await localFile(key); if (!f) return; const blob = await SITES.small(f instanceof Blob ? f : new Blob([f])); if (blob.size > BIG) { big ||= "big"; return; }
      const v = Date.now().toString(36), old = known[key];
      edit((x) => { delete x.dirty[key]; });
      try { await call(`/storage/v1/object/sites/${where(s.uid, key, v)}`, { method: "POST", raw: true, body: blob, head: { "Content-Type": blob.type || "application/octet-stream", "Cache-Control": "max-age=31536000" } }); }
      catch (e) { edit((x) => { x.dirty[key] = 1; }); if (e.kind === "big" || e.kind === "space") { big = big === "space" ? big : e.kind; return; } throw e; }
      edit((x) => { (x.files[group] ??= {})[key] = [v, blob.type, blob.size]; x.have[key] = v; });
      if (old) (trash[group] ??= []).push(where(s.uid, key, old[0]));
    };
    const turn = async () => { while (keys.length) await one(keys.shift()); }; await Promise.all([turn(), turn(), turn()]);
    return big;
  }
  const trash = {};
  async function push(wait = "") { // wait: a website that has news from another device, not taken yet
    let s = read(), big = false;
    // The deleted websites, with their photos
    for (const id of s.gone) {
      const files = Object.entries(s.files[id] || {}).map(([k, [v]]) => where(s.uid, k, v)); await upsert(["meta", "files", ...KINDS].map((k) => ({ owner: s.uid, key: `${k}-${id}`, value: null, gone: true })));
      for (let i = 0; i < files.length; i += 100) await call("/storage/v1/object/sites", { method: "DELETE", body: { prefixes: files.slice(i, i + 100) } });
      try { // its shop goes offline too (net.js)
        const at = `site=eq.${encodeURIComponent(id)}`, pics = await (await call("/storage/v1/object/list/shops", { method: "POST", body: { prefix: `${s.uid}/${id}`, limit: 1000 } })).json(); await call(`/rest/v1/shops?${at}`, { method: "DELETE" }); for (const k of ["shop_orders", "shop_visits"]) await call(`/rest/v1/${k}?${at}`, { method: "DELETE" });
        if (pics.length) await call("/storage/v1/object/shops", { method: "DELETE", body: { prefixes: pics.map((f) => `${s.uid}/${id}/${f.name}`) } });
      } catch (e) { if (e.kind !== "setup" && e.kind !== "bad") throw e; }
      edit((x) => { x.gone = x.gone.filter((g) => g !== id); for (const k of ["files", "meta", ...KINDS]) delete x.sum[`${k}-${id}`]; delete x.files[id]; for (const f in x.have) if (f.startsWith(`${id}/`)) delete x.have[f]; });
    }
    const now = local(); s = read();
    const groups = [...SITES.list().map((w) => [w.id, now[`site-${w.id}`]]), ["customs", now.customs]];
    for (const [g, text] of groups) {
      if (text) big = (await sendFiles(g, text)) || big;
      const f = read().files[g], line = f && JSON.stringify(f), key = `files-${g}`; if (line && read().sum[key]?.[0] !== mark(line)) { const [r] = await upsert([{ owner: s.uid, key, value: line, gone: false }]); edit((x) => { x.sum[key] = [mark(line), r.changed]; }); }
      if (trash[g]) { await call("/storage/v1/object/sites", { method: "DELETE", body: { prefixes: trash[g] } }).catch(() => {}); delete trash[g]; }
    }
    // The website before its place in the list: another device never sees an empty one
    const keys = Object.keys(now).filter((k) => k !== wait && s.sum[k]?.[0] !== mark(now[k])).sort((a, b) => a.startsWith("meta-") - b.startsWith("meta-"));
    for (let i = 0; i < keys.length; ) {
      const part = []; let size = 0; while (i < keys.length && part.length < 40 && (!part.length || size + now[keys[i]].length < 500000)) { size += now[keys[i]].length; part.push(keys[i++]); }
      const pages = part.filter((k) => k.startsWith("site-")); if (pages.length) { const seen = await (await call(`/rest/v1/kept?select=key,changed&key=in.(${pages.join(",")})`)).json(); if (seen.some((r) => read().sum[r.key]?.[1] !== r.changed)) throw failed("again"); } // it has just changed somewhere else: first in, then out
      const back = await upsert(part.map((k) => ({ owner: s.uid, key: k, value: now[k], gone: false })));
      edit((x) => { for (const r of back) x.sum[r.key] = [mark(now[r.key]), r.changed]; });
      for (const k of pages) await setBase(k.slice(5), now[k]);
    }
    return big;
  }
  const waiting = () => { const s = read(), now = local(); return Boolean(s && (s.gone.length || Object.keys(s.dirty).length || Object.keys(now).some((k) => s.sum[k]?.[0] !== mark(now[k])))); };

  // ---- One turn: in, then out. Only one window works at a time ----
  function sync(delay = 0) {
    if (!on || inside) return Promise.resolve();
    if (delay) { const at = Date.now() + delay; if (at < due) { clearTimeout(timer); due = at; timer = setTimeout(() => sync(), delay); } return Promise.resolve(); }
    clearTimeout(timer); due = Infinity;
    if (running) { again = true; return running; }
    const turn = async (lock) => {
      if (lock === null) return void sync(4000);
      const uid = ACCOUNT.uid(); if (!uid) return tell("");
      try {
        await belong(uid); const first = !read().at;
        tell(first ? "coming" : waiting() ? "saving" : state || "ok");
        const changed = await pull(); if (!first && !editing()) untwin(); if (changed.size || first) dispatchEvent(new CustomEvent("cloud", { detail: changed }));
        if (waiting()) tell("saving"); const big = await push(changed.later ? `site-${editing()}` : ""); if (changed.later) sync(3000); else tell(big || "ok");
        prefetch();
      } catch (e) { if (e.kind === "again") return void sync(300); if (!e.kind) console.error(e); tell(e.kind === "out" ? "" : e.kind || "bad"); if (e.kind !== "out") sync(e.kind === "offline" ? 20000 : 60000); }
    };
    running = (navigator.locks ? navigator.locks.request("web4ge-sync", { ifAvailable: true }, turn) : turn()).finally(() => { running = null; if (again) { again = false; sync(1500); } });
    return running;
  }

  // ---- Whose websites are in this browser ----
  // The ones made before the account join it. The ones of another account are put aside, and come back with it
  async function belong(uid) {
    const s = read(); if (s?.uid === uid) return;
    if (s) await aside(s.uid);
    const box = await localFile(`~aside/${uid}`).catch(() => null);
    if (box) { quiet = true; try { for (const [k, v] of Object.entries(box)) if (k === "sites") SITES.write([...SITES.list(), ...JSON.parse(v)]); else L.setItem(k, v); } finally { quiet = false; } const f = await SITES.files("readwrite"); f.delete(`~aside/${uid}`); }
    if (read()?.uid !== uid) write(fresh(uid));
  }
  const ours = () => Object.keys(L).filter((k) => MINE.test(k) || /^(live|view)-/.test(k) || ["cloud", "last", "webs-seen", "mySite", "myShop"].includes(k));
  async function aside(uid) { const all = Object.fromEntries(ours().map((k) => [k, get(k)])); await putFile.call(SITES, `~aside/${uid}`, all); quiet = true; try { ours().forEach((k) => L.removeItem(k)); } finally { quiet = false; } }
  // Logging out: what is saved in the account leaves this browser. The rest waits here for the same account
  async function leave(sure) {
    if (!on || !read()) return true;
    if (waiting()) await Promise.race([sync(), new Promise((ok) => setTimeout(ok, 8000))]);
    const s = read(); if (state !== "ok" || waiting()) { if (!(await sure(t("Some changes are not saved online yet. They stay in this browser and come back when you sign in here. Log out?")))) return false; await aside(s.uid); return true; }
    const ids = SITES.list().map((x) => x.id); quiet = true; try { ours().forEach((k) => L.removeItem(k)); } finally { quiet = false; }
    try { const f = await SITES.files("readwrite"); for (const g of [...ids, "customs"]) { f.delete(IDBKeyRange.bound(`${g}/`, `${g}/~`)); SITES.dropShown(f, g); } ids.forEach((g) => f.delete(baseKey(g))); } catch {}
    return true;
  }

  // ---- The photos: from this browser, or from the account the first time ----
  const localFile = SITES.getFile.bind(SITES), putFile = SITES.putFile, remove = SITES.remove, asked = new Map();
  async function fetchFile(key, line) { const s = read(); if (!line || !s) return null; const b = await (await call(`/storage/v1/object/authenticated/sites/${where(s.uid, key, line[0])}`)).blob(); return new Blob([b], { type: line[1] }); }
  async function far(key) {
    const s = read(), line = s?.files[key.split("/")[0]]?.[key]; if (!line || s.dirty[key]) return localFile(key);
    const f = await localFile(key); if (f && (s.have[key] === line[0] || !s.have[key])) return f;
    if (!asked.has(key)) asked.set(key, fetchFile(key, line).then(async (b) => { await putFile.call(SITES, key, b); edit((x) => { x.have[key] = line[0]; }); return b; }).finally(() => asked.delete(key)));
    try { return await asked.get(key); } catch { return f; }
  }
  let fetching = false;
  async function prefetch() { // the photos of all the websites arrive quietly, for the next time
    if (fetching) return; fetching = true;
    try { for (const list of Object.values(read()?.files || {})) for (const key in list) if (read()?.have[key] !== list[key][0]) { const f = await far(key); if (f && !read()?.have[key]) edit((x) => { x.have[key] = list[key][0]; }); } } catch {} fetching = false;
  }
  if (on) {
    SITES.getFile = (key) => (ACCOUNT.uid() ? far(key) : localFile(key));
    SITES.putFile = async (key, f) => { await putFile.call(SITES, key, f); edit((s) => { s.dirty[key] = 1; }); sync(3000); };
    SITES.remove = (id) => { remove.call(SITES, id); edit((s) => { if (!s.gone.includes(id)) s.gone.push(id); for (const f in s.dirty) if (f.startsWith(`${id}/`)) delete s.dirty[f]; }); sync(500); };
    if (!inside) {
      const soon = (k) => { if (!quiet && MINE.test(k)) sync(k.startsWith("visits-") ? 30000 : 1200); };
      const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { set.call(this, k, v); if (this === L) soon(String(k)); };
      addEventListener("storage", (e) => { if (e.key) soon(e.key); }); // the same website in another window
      document.addEventListener("visibilitychange", () => { if (document.hidden) { if (read() && ACCOUNT.uid() && waiting()) sync(); } else sync(); });
      addEventListener("online", () => sync()); setInterval(() => { if (!document.hidden) sync(); }, editing() ? 10000 : 30000);
      setTimeout(() => sync(), 0);
    }
  }
  return { on, sync, leave, waiting, call, get state() { return state; } };
})();
