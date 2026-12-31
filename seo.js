"use strict";
// ---------- What Google and WhatsApp say about a website, and about each of its products (kept in "seo-<id>") ----------
// { addr: its address once online, goog: the code of Search Console, site: { title, desc, key, img }, items: { <product or page>: { title, desc, key, slug, alt } }, alts: { <photo>: its words } }. key: the word people search. What is empty is filled in by itself, from the name and the text
const SEO = {
  get(id) { if (window.WF_OUT) return WF_OUT.seo || {}; try { return JSON.parse(localStorage.getItem(`seo-${id}`)) || {}; } catch { return {}; } },
  set(id, d) { try { localStorage.setItem(`seo-${id}`, JSON.stringify(d)); return true; } catch { return false; } },
  short(s, n) { const x = String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); return x.length <= n ? x : `${x.slice(0, n - 1).replace(/\s+\S*$/, "")}…`; },
  slug: (s) => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/œ/g, "oe").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60),
  addr: (d) => { const a = String(d.addr || "").trim().replace(/\/+$/, ""); return !a ? "" : /^https?:\/\//i.test(a) ? a : `https://${a}`; },
  code: (d) => /content=["']([^"']+)/.exec(d.goog || "")?.[1] || String(d.goog || "").replace(/^google-site-verification[=:]\s*/, "").trim(), // the whole line of Google can be pasted
  price: (q) => (q.sale > 0 && q.sale < q.price ? q.sale : q.price || 0),
  key: (q) => [q?.front, q?.side, q?.back, ...(q?.more || [])].find((x) => x?.key && !x.vid)?.key || "",
  site(name, d, products = []) { const s = d.site || {}, names = products.slice(0, 3).map((q) => q.name).join(", "); return { title: s.title || name, desc: s.desc || (names ? `${name} : ${names}…` : name), img: s.img || "" }; },
  // The name of the page of each product, never the same twice
  // The pages that have their own address: not the first one, not the one of the products, not the thank-you page
  pagesOf: (site) => (site?.pages || []).filter((g) => !["home", "product", "thanks"].includes(g.role) && g.name),
  slugs(products, d) { const out = {}, had = new Set(["index", "js", "css", "photos", "share"]); products.forEach((q) => { const w = this.slug(d.items?.[q.id]?.slug) || this.slug(q.name) || "produit"; let s = w, n = 2; while (had.has(s)) s = `${w}-${n++}`; had.add(s); out[q.id] = s; }); return out; },
  item(q, name, d) { const s = d.items?.[q.id] || {}, p = this.price(q); return { title: s.title || `${q.name} | ${name}`, desc: s.desc || this.short(q.text, 160) || (p ? `${q.name}, ${p} TND. ${name}` : `${q.name}, ${name}`), alt: s.alt || q.name }; },
  page(g, name, d, products) { const s = d.items?.[g.id] || {}; return { title: s.title || `${g.name} | ${name}`, desc: s.desc || `${g.name}. ${this.site(name, d, products).desc}` }; },
  // The lines for the top of a page. o: { title, desc, url, img, type, lang, name, ld }
  head(o) {
    const e = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"), m = (k, v, a = "property") => (v ? `<meta ${a}="${k}" content="${e(v)}">\n` : "");
    return `<title>${e(o.title)}</title>\n${m("description", o.desc, "name")}${o.goog ? m("google-site-verification", o.goog, "name") : ""}${o.url ? `<link rel="canonical" href="${e(o.url)}">\n` : ""}${m("og:type", o.type)}${m("og:site_name", o.name)}${m("og:title", o.title)}${m("og:description", o.desc)}${m("og:url", o.url)}${m("og:image", o.img)}${o.img ? m("og:image:width", "1200") + m("og:image:height", "630") : ""}${m("og:locale", { fr: "fr_FR", ar: "ar_TN", en: "en_GB" }[o.lang])}${m("twitter:card", o.img ? "summary_large_image" : "summary", "name")}${(o.ld || []).map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>\n`).join("")}`;
  },
  // All the pages of a downloaded website: { file: text }. shares: { site: 1, <product>: 1 }, the pictures made for the shares
  pages(html, site, lang, shares) {
    const d = this.get(site.id), base = this.addr(d), name = site.name, own = site.pages.some((g) => g.role === "product"), products = own ? (site.products || []).filter((q) => q?.name) : [], more = this.pagesOf(site), slugs = this.slugs([...products, ...more], d), at = (f) => (base ? `${base}/${encodeURI(f)}` : ""), e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), out = {}, home = this.site(name, d, products), img = (k) => (base && shares[k] ? at(`share/${k === "site" ? "site" : slugs[k]}.jpg`) : "");
    const put = (o, plain, start = "") => html.replace("§LANG§", () => `${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}`).replace("<title>§NAME§</title>\n", () => this.head({ ...o, lang, name }) + start).replace(/<body[^>]*>/, (b) => `${b}\n<noscript>${plain}</noscript>`);
    out["index.html"] = put({ title: home.title, desc: home.desc, goog: this.code(d), url: base && `${base}/`, img: img("site"), type: "website", ld: base ? [{ "@context": "https://schema.org", "@type": "WebSite", name, url: `${base}/` }] : [] }, `<h1>${e(name)}</h1><p>${e(home.desc)}</p><ul>${[...more, ...products].map((q) => `<li><a href="${encodeURI(slugs[q.id])}.html">${e(q.name)}</a></li>`).join("")}</ul>`);
    products.forEach((q) => { const s = this.item(q, name, d), f = `${slugs[q.id]}.html`, p = this.price(q), pic_ = img(q.id), sold = q.sold || (q.sizes?.length && q.sizes.every((z) => q.out?.includes(z)));
      out[f] = put({ title: s.title, desc: s.desc, url: at(f), img: pic_, type: "product", ld: p ? [{ "@context": "https://schema.org", "@type": "Product", name: q.name, description: s.desc, ...(pic_ && { image: [pic_] }), offers: { "@type": "Offer", price: p, priceCurrency: "TND", availability: `https://schema.org/${sold ? "OutOfStock" : "InStock"}`, ...(base && { url: at(f) }) } }] : [] }, `<h1>${e(q.name)}</h1><p>${e(s.desc)}</p>${p ? `<p>${p} TND</p>` : ""}<p><a href="index.html">${e(name)}</a></p>`, `<script>window.WF_START=${JSON.stringify(q.id).replace(/</g, "\\u003c")}</script>\n`); });
    more.forEach((g) => { const s = this.page(g, name, d, products), f = `${slugs[g.id]}.html`; out[f] = put({ title: s.title, desc: s.desc, url: at(f), img: img("site"), type: "website" }, `<h1>${e(g.name)}</h1><p>${e(s.desc)}</p><p><a href="index.html">${e(name)}</a></p>`, `<script>window.WF_PAGE=${JSON.stringify(g.id).replace(/</g, "\\u003c")}</script>\n`); });
    if (base) { out["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[`${base}/`, ...[...more, ...products].map((q) => at(`${slugs[q.id]}.html`))].map((u) => `<url><loc>${e(u)}</loc></url>`).join("\n")}\n</urlset>\n`; out["robots.txt"] = `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`; }
    return out;
  },
};
// On the website itself: the name of the tab, the address and the words of the photos follow the page that is seen
if (typeof openShow === "function" && only && !example) {
  let last = ""; const d = SEO.get(site.id), list = (site.products || []).filter((q) => q?.name), more = SEO.pagesOf(site), slugs = SEO.slugs([...list, ...more], d), look = () => {
    if (document.hidden) return; const g = site.pages[shown], q = g?.role === "product" ? nowProduct() : null, k = `${g?.id}|${q?.id || ""}`;
    if (k !== last) { last = k; const s = q ? SEO.item(q, site.name, d) : more.includes(g) ? SEO.page(g, site.name, d, list) : SEO.site(site.name, d, list); document.title = s.title; const m = document.querySelector('meta[name="description"]'); if (m) m.content = s.desc; if (window.WF_OUT && /^http/.test(location.protocol)) { const own_ = q || more.includes(g) ? slugs[(q || g).id] : "", s_ = WF_OUT.shop, f = s_ ? `?${s_.name}${own_ ? `/${own_}` : ""}` : own_ ? `${own_}.html` : "./"; try { history.replaceState(null, "", f); } catch {} } }
    // The main title of the page: a text of the page (headOf in editor.js), or a title that only Google and screen readers read
    const show_ = $("show"), title_ = q ? q.name : SEO.short(g?.role === "home" ? site.name : g?.name || site.name, 90), own_ = show_.querySelector(":scope>.h1_"), art_ = show_.querySelector(".art h1"); if (!art_ && !own_) show_.prepend(make("h1", { className: "h1_", textContent: title_ })); else if (own_ && art_) own_.remove(); else if (own_ && own_.textContent !== title_) own_.textContent = title_;
    const alt = new Map(Object.entries(d.alts || {}).filter(([k_]) => known_[k_]).map(([k_, w_]) => [known_[k_], w_])); list.forEach((x) => { const word = SEO.item(x, site.name, d).alt; [x.front, x.side, x.back, ...(x.more || [])].forEach((p) => { if (p?.key && known_[p.key]) alt.set(known_[p.key], word); }); }); document.querySelectorAll('#show img[alt=""]').forEach((m) => { const w = alt.get(m.getAttribute("src")); if (w) m.alt = w; });
  }; setInterval(look, 700); look();
}
