"use strict";
// ---------- site.html?<name>: opens a published website made with code, in a closed frame (run.html) ----------
// The address can also open another page: site.html?<name>/<page>&<what the page reads>
(async () => {
  const K = ACCOUNT_KEYS, url = K.url.replace(/\/+$/, ""), boot = document.getElementById("boot_"), speak = (navigator.language || "fr").slice(0, 2), word = (fr, ar, en) => ({ ar, en }[speak] || fr);
  const read = () => { const [first, ...more] = location.search.slice(1).split("&"); let p = first.replace(/=$/, ""); try { p = decodeURIComponent(p); } catch {} const i = p.indexOf("/"); return { name: i < 0 ? p : p.slice(0, i), page: i < 0 ? "" : p.slice(i + 1), search: more.length ? `?${more.join("&")}` : "", hash: location.hash }; };
  const tell = (title, text, again) => { boot.hidden = false; if (speak === "ar") boot.dir = "rtl"; const b = document.createElement("b"), p = document.createElement("p"); b.textContent = title; p.textContent = text; boot.replaceChildren(b, p); if (again) { const go = document.createElement("button"); go.type = "button"; go.textContent = word("Réessayer", "حاول مرة أخرى", "Try again"); go.addEventListener("click", () => location.reload()); boot.append(go); } };
  const { name } = read(); if (!/^[a-z0-9-]{3,40}$/.test(name)) return tell(word("Site introuvable", "الموقع غير موجود", "Website not found"), word("Vérifiez le lien.", "تحقق من الرابط.", "Check the link."));
  let out; try { const r = await fetch(`${url}/rest/v1/rpc/shop_open?n=${name}`, { headers: { apikey: K.key } }); if (!r.ok) throw 0; out = JSON.parse(await r.json()); } catch { return tell(word("Le site ne s’ouvre pas", "تعذّر فتح الموقع", "The website does not open"), word("Vérifiez votre connexion.", "تحقق من الاتصال.", "Check your internet."), true); }
  if (!out) return tell(word("Site introuvable", "الموقع غير موجود", "Website not found"), word("Il n’est pas en ligne, ou son lien a changé.", "ليس على الإنترنت، أو تغيّر رابطه.", "It is not online, or its link has changed."));
  if (!out.code) return location.replace(location.href.replace(/site(\.html)?\?/, "shop$1?"));
  document.title = out.name; document.documentElement.lang = out.lang;
  // What the website keeps (a basket, a choice): 50 KB each, for the last 10 websites
  const kept = () => { try { return JSON.parse(localStorage.getItem("kept-sites")) || {}; } catch { return {}; } }, keep = (l) => { const text = JSON.stringify(l); if (text.length > 50000) return; const all = kept(); all[name] = { t: Date.now(), l }; for (const k of Object.keys(all).sort((a, b) => all[b].t - all[a].t).slice(10)) delete all[k]; try { localStorage.setItem("kept-sites", JSON.stringify(all)); } catch {} };
  const noExt = (p) => p.replace(/\.[^./]+$/, ""), list = Object.keys(out.pages), find = (p) => (p ? list.find((x) => x === p) || list.find((x) => noExt(x) === noExt(p)) || list.find((x) => noExt(x) === `${p.replace(/\/$/, "")}/index`) : out.start), addr = (p, search = "", hash = "") => `${location.pathname}?${name}${p === out.start ? "" : `/${noExt(p).split("/").map(encodeURIComponent).join("/")}`}${search ? `&${search.slice(1)}` : ""}${hash}`;
  let frame = null, now = "";
  function show() {
    const at = read(); now = find(at.page); if (!now) { frame?.remove(); frame = null; return tell(word("Page introuvable", "الصفحة غير موجودة", "Page not found"), word("Ce site n’a pas cette page.", "هذه الصفحة غير موجودة في الموقع.", "This website does not have this page.")); }
    const f = document.createElement("iframe"), old = frame; frame = f; f.sandbox = "allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads allow-pointer-lock"; f.allow = "fullscreen; autoplay; clipboard-write"; f.title = out.name; f.src = `run.html${at.search}${at.hash}`; f.className = "site_ coming_";
    f.shown = () => { f.shown = () => {}; f.classList.remove("coming_"); old?.remove(); boot.hidden = true; f.focus(); }; setTimeout(() => f.shown(), 4000); document.body.append(f); seen(noExt(now));
  }
  addEventListener("message", (e) => {
    const d = e.data; if (!frame || e.source !== frame.contentWindow || !d || d.wf !== 1) return;
    if (d.hello) { frame.contentWindow.postMessage({ wf: 1, html: out.pages[now], store: kept()[name]?.l || [] }, "*"); setTimeout(() => frame.shown(), 1500); }
    if (d.ready) requestAnimationFrame(() => frame.shown()); if (typeof d.title === "string") document.title = d.title.slice(0, 200) || out.name; if (Array.isArray(d.store)) keep(d.store.slice(0, 500).map((x) => [String(x?.[0]), String(x?.[1])]));
    if (typeof d.go === "string") { const p = find(d.go) || d.go; history.pushState(null, "", addr(p, /^\?/.test(d.search) ? String(d.search) : "", /^#/.test(d.hash) ? String(d.hash) : "")); show(); }
  });
  addEventListener("popstate", show);
  // The visit, for the dashboard of the owner (supabase/shops.sql)
  const id = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).slice(0, 20); let v = ""; try { v = localStorage.getItem("visitor") || id(); localStorage.setItem("visitor", v); } catch {}
  const visit = { i: id(), v, a: Date.now(), e: Date.now(), p: [], s: SHOPDATA.source(), c: SHOPDATA.country(), d: innerWidth < 700 ? 1 : 0 }; let soon = 0;
  const send = (over) => { clearTimeout(soon); soon = 0; visit.e = Date.now(); if (over) visit.o = 1; else delete visit.o; fetch(`${url}/rest/v1/rpc/shop_visit`, { method: "POST", keepalive: Boolean(over), headers: { apikey: K.key, "Content-Type": "application/json" }, body: JSON.stringify({ n: name, v: visit }) }).catch(() => {}); };
  function seen(p) { const w = p === "index" ? "Home" : p.slice(0, 40); if (visit.p.at(-1) === w) return; visit.p.push(w); if (visit.p.length > 80) visit.p.splice(1, 1); soon ||= setTimeout(send, 2500); }
  show(); setInterval(() => { if (!document.hidden) send(); }, 30000); document.addEventListener("visibilitychange", () => { if (document.hidden) send(true); });
})();
