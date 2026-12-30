"use strict";
// ---------- Products of the side bar: a new product gets its empty place on the page, a table of products, a ready-made section ----------
for (const [w, l] of Object.entries({ "PB_table": ["Tableau de produits", "جدول منتجات"], "PB_put": ["Insérer le tableau de produits", "إدراج جدول المنتجات"], "PB_max": ["60 produits au maximum.", "60 منتجًا كحد أقصى."], "PB_yours": ["Vos produits", "منتجاتك"] })) WORDS[w] ??= l;
const boxOfProducts = (ids, cols, w, more = {}) => { const wide = w / cols; return { ...base("grid", 0, 0, w, Math.round(Math.ceil(ids.length / cols) * (wide * 1.25 + 80))), ...shopStyle(), ...structuredClone(EXTRA.grid), cols, ids, w, h: Math.round(Math.ceil(ids.length / cols) * (wide * 1.25 + 80)), ...more }; };
// A place where nothing is hidden, first in what is seen, then lower
function roomFor(w, h) {
  const g = page(), top = g.free ? g.free.head : Math.max(0, ...inZone("Header", g).map((p) => p.y + p.h)), end = footOf(g) ?? g.h, busy = items().filter((p) => !p.hide && !p.zero && !(p.k === "box" && p.lock)), seen = Math.max(top, desk.scrollTop / zoom);
  const look = (from, to) => { for (let y = from + 32; y + h + 32 <= to; y += 16) for (let x = 60; x + w <= WIDE - 40; x += 20) if (!busy.some((p) => x < p.x + p.w + 24 && x + w + 24 > p.x && y < p.y + p.h + 24 && y + h + 24 > p.y)) return { x, y }; return null; };
  return look(seen, Math.min(end, seen + desk.clientHeight / zoom)) || look(seen, end) || look(top, end);
}
const sellsHere = () => !["product", "thanks"].includes(page().role) && !inStudio();
function putProducts(p) { // on the page, never over something
  const g = page(), spot = roomFor(p.w, p.h + 24);
  if (spot) { Object.assign(p, spot); items().push(p); const e = drawPart(p); art.append(e); measure([p]); if (g.free) sellPages(); }
  else { const mid = (desk.scrollTop + desk.clientHeight / 2) / zoom, cuts = cutsOf(g), y = cuts.find((c) => c >= mid) ?? cuts.at(-1); p.x = Math.round((WIDE - p.w) / 2); p.y = 50; addSection("Custom", 0, y, { h: p.h + 110, items: [p] }); }
  keep(); if (p.one_) return pickProduct(p.ids[0], p.id); chosen = []; inner = null; $("pop").hidden = true; drawOver(); drawSide(); requestAnimationFrame(() => showProduct(p.ids.at(-1), p.id));
}
function pickProduct(id, part) { // a new product is selected at once: its popup is open
  const e = (part ? nodeOf(part) : null) || art.querySelector(`.hot[data-product="${id}"]`), p = e && get(e.closest(".it")?.dataset.id); if (!p) return; const r = e.getBoundingClientRect(), d = desk.getBoundingClientRect(); if (r.top < d.top + 20 || r.bottom > d.bottom - 20) desk.scrollTop = Math.max(0, desk.scrollTop + r.top - d.top - Math.max(30, (d.height - r.height) / 2));
  setTimeout(() => { if (!get(p.id)) return; press_ = null; popShut = false; choose([p.id]); inner = { id: p.id, product: id }; $("pop").dataset.key = ""; refresh(); });
}
function showProduct(id, part) { // the page goes to it, and it lights up a moment
  const e = (part ? nodeOf(part) : null) || art.querySelector(`.hot[data-product="${id}"]`); if (!e) return; const r = e.getBoundingClientRect(), a = art.getBoundingClientRect(), d = desk.getBoundingClientRect();
  if (r.top < d.top + 20 || r.bottom > d.bottom - 20) desk.scrollTo({ top: Math.max(0, desk.scrollTop + r.top - d.top - Math.max(30, (d.height - r.height) / 2)), behavior: "smooth" });
  const l = make("div", { className: "zone_ new_ pbnew_" }); l.style.cssText = `top:${r.top - a.top}px;left:${r.left - a.left}px;width:${r.width}px;height:${r.height}px`; $("hold").append(l); setTimeout(() => l.remove(), 1500);
}
function createProduct() {
  const q = newProduct(site.products.length + 1); site.products.push(q); openProductRow = q.id; redrawAll();
  if (!sellsHere()) { keep(); drawSide(); return; }
  if (art.querySelector(`.hot[data-product="${q.id}"]`)) { keep(); drawSide(); return pickProduct(q.id); } // a part that shows all the products has it already
  putProducts(boxOfProducts([q.id], 1, 300, { one_: 1 }));
}
function productTable(r, c) { if (r * c > 60) { r = Math.max(1, Math.floor(60 / c)); say(t("PB_max")); } fixAll(); putProducts(boxOfProducts(emptyProducts(r * c), c, Math.min(1200, c * 300), { box: "line", gx: 0, gy: 0, align: "left", ptab: 1 })); }
function tidyProducts() { site.pages.forEach((g) => { g.items = g.items.filter((p) => !(p.one_ && p.k === "grid" && Array.isArray(p.ids) && !p.ids.length)); }); } // the place of a product that is deleted goes with it
function productMakers() { // the three ways to add products
  const line = (text, icon, click) => { const b = make("button", { type: "button", className: "prow one_", innerHTML: svg(icon) }, make("span", { textContent: t(text) }), make("i", { className: "plus", innerHTML: svg("more") })); b.addEventListener("click", click); return b; };
  const d = make("details", { className: "prow", open: openRow === "PB_table" }, make("summary", { innerHTML: svg("grid") }, make("span", { textContent: t("PB_table") }), make("i", { className: "tip", innerHTML: svg("down") }))), fill = () => { if (d.childElementCount < 2) d.append(tablePicker({ X: 8, Y: 7, maxR: 60, maxC: 8, r: 2, c: 3, label: "PB_put", then: productTable })); };
  if (d.open) fill(); d.addEventListener("toggle", () => { openRow = d.open ? "PB_table" : openRow === "PB_table" ? null : openRow; }); d.firstChild.addEventListener("click", fill);
  return [line("New product", "bag", createProduct), ...(sellsHere() ? [d, line("Add a section", "zone2", () => { openSections(); document.querySelector('.skinds_ [data-k="Products_"]')?.click(); })] : [])];
}
