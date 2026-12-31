"use strict";
// ---------- shop.html?<name>: brings a published shop, then starts its engine (shop.pack.js, made by pack/make-pack.py) ----------
// The address can also open a product or a page: shop.html?<name>/<product>
window.requestIdleCallback ??= (f, o) => setTimeout(() => f({ didTimeout: false, timeRemaining: () => 20 }), Math.min(o?.timeout || 200, 200)); window.cancelIdleCallback ??= clearTimeout;
(async () => {
  const K = ACCOUNT_KEYS, url = K.url.replace(/\/+$/, ""), [name, slug] = decodeURIComponent(location.search.slice(1).split("&")[0].replace(/=$/, "")).split("/"), boot = document.getElementById("boot_"), speak = (navigator.language || "fr").slice(0, 2), word = (fr, ar, en) => ({ ar, en }[speak] || fr);
  const tell = (title, text, again) => { boot.className = "said_"; if (speak === "ar") boot.dir = "rtl"; const b = document.createElement("b"), p = document.createElement("p"); b.textContent = title; p.textContent = text; boot.replaceChildren(b, p); if (again) { const go = document.createElement("button"); go.type = "button"; go.textContent = word("Réessayer", "حاول مرة أخرى", "Try again"); go.addEventListener("click", () => location.reload()); boot.append(go); } };
  if (!/^[a-z0-9-]{3,40}$/.test(name || "")) return tell(word("Boutique introuvable", "المتجر غير موجود", "Shop not found"), word("Vérifiez le lien.", "تحقق من الرابط.", "Check the link."));
  let out;
  try { const r = await fetch(`${url}/rest/v1/rpc/shop_open?n=${name}`, { headers: { apikey: K.key } }); if (!r.ok) throw 0; out = JSON.parse(await r.json()); } catch { return tell(word("La boutique ne s’ouvre pas", "تعذّر فتح المتجر", "The shop does not open"), word("Vérifiez votre connexion.", "تحقق من الاتصال.", "Check your internet."), true); }
  if (!out) return tell(word("Boutique introuvable", "المتجر غير موجود", "Shop not found"), word("Elle n’est pas en ligne, ou son lien a changé.", "ليس على الإنترنت، أو تغيّر رابطه.", "It is not online, or its link has changed."));
  // Only photos of the public place can come with a shop
  const root = `${url}/storage/v1/object/public/shops/`; for (const k in out.files) if (!String(out.files[k]).startsWith(root)) delete out.files[k];
  window.WF_OUT = { lang: out.lang, files: out.files, site: out.site, seo: out.seo || {}, search: location.search, shop: { url, key: K.key, name } };
  const id = slug && Object.keys(out.slugs || {}).find((k) => out.slugs[k] === slug); if (id) { if ((out.site.products || []).some((q) => q.id === id)) window.WF_START = id; else window.WF_PAGE = id; }
  document.documentElement.lang = out.lang; document.documentElement.dir = out.lang === "ar" ? "rtl" : "ltr"; document.title = out.seo?.site?.title || out.site.name;
  const s = document.createElement("script"); s.src = document.currentScript?.dataset.engine || document.querySelector("script[data-engine]").dataset.engine; s.onerror = () => tell(word("La boutique ne s’ouvre pas", "تعذّر فتح المتجر", "The shop does not open"), word("Vérifiez votre connexion.", "تحقق من الاتصال.", "Check your internet."), true); document.body.append(s);
})();
