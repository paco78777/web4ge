// ---------- An empty place, an image or a video that lies on a part becomes a piece of it: a picture of the notebook, a product of the grid, a photo of the product ----------
const inBox = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
const PRODUCTS_ = ["grid", "scene", "plates", "rope"];
function placeOf(list) { // what is under it, and what it can become there
  const p = list.length === 1 && !inner && list[0]; if (!p || p.lock || !(p.k === "image" || p.k === "video" || (p.k === "slot" && p.kind === "i"))) return null;
  const node = nodeOf(p.id); if (!node) return null; const r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const under = items().filter((q) => q !== p && [...PRODUCTS_, "gallery", "dish"].includes(q.k) && inBox(nodeOf(q.id).getBoundingClientRect(), x, y)).sort((a, b) => a.w * a.h - b.w * b.h)[0]; if (!under) return null;
  if (under.k === "scene" && under.sc === "book") { const book = nodeOf(under.id).querySelector(".s_book")?.getBoundingClientRect(); if (book && inBox(book, x, y)) return { p, on: under, how: "book", r, right: x > book.left + book.width / 2 ? 1 : 0 }; }
  if (["gallery", "dish"].includes(under.k)) return nowProduct() ? { p, on: under, how: "photo", r } : null;
  return p.k === "video" && under.k === "rope" ? null : { p, on: under, how: "product", r, x, y };
}
const photoIn = (p) => (p.k === "slot" ? null : p.k === "video" ? { key: p.key, vid: 1, ratio: p.w / p.h } : { ...take_(p), frame: undefined });
function placeIn(w) {
  const { p, on, how, r } = w, photo = photoIn(p), gone = () => { const l = items(); l.splice(l.indexOf(p), 1); nodeOf(p.id)?.remove(); }, end = (more) => { redrawAll(); keep(); chosen = [on.id]; inner = { id: on.id, ...more }; $("pop").dataset.key = ""; refresh(); };
  if (how === "book") { // on the page that is seen
    BOOK.write(on); const node = nodeOf(on.id), at_ = Math.max(0, Math.round(node.living?.link?.at?.() || 0)) * 2 + w.right, page_ = [...node.querySelectorAll(".s_page")].find((e) => Number(e.dataset.n) === at_), g = on.pages.find((x) => x.id === page_?.dataset.leaf); if (!g) return say(t("Open a page of the notebook first."));
    const b_ = page_.getBoundingClientRect(), k = b_.width / 540, bare = photo?.clear && !photo.vid ? 1 : 0, b = { id: newId(), k: "photo", photo: photo || undefined, bare, x: Math.round((r.left - b_.left) / k), y: Math.round((r.top - b_.top) / k), w: Math.round(r.width / k), h: Math.round(r.height / k), r: Math.round(p.r || 0), ...(p.wears ? { wears: p.wears } : {}) };
    if (b.w > 500 || b.h > 600) { const f = Math.min(500 / b.w, 600 / b.h); b.x += Math.round((b.w * (1 - f)) / 2); b.y += Math.round((b.h * (1 - f)) / 2); b.w = Math.round(b.w * f); b.h = Math.round(b.h * f); } b.x = Math.max(10 - b.w / 3, Math.min(530 - b.w * 0.66, b.x)); b.x = Math.round(b.x);
    delete g.auto; g.b.push(b); gone(); return end({ bit: b.id });
  }
  if (how === "photo") { const q = nowProduct(); let k; if (photo) { k = freeShot(q); putShot(q, k, photo); } else q.slots = Math.min(200, placesOf(q) + 1); if (on.k === "gallery") on.n = Math.max(on.n ?? 4, photo ? shotsIn(on, q) : (on.n ?? 4) + 1); gone(); redrawAll(); keep(); chosen = [on.id]; inner = null; $("pop").dataset.key = ""; return refresh(); }
  // A product, at the place where it was put. One that was taken off comes back with its name and its price
  const old_ = p.was_q && productOf(p.was_q), q = old_ || newProduct(site.products.length + 1); if (photo) q.front = photo; if (!old_ && on.k === "plates") q.sizes = []; const tiles = [...nodeOf(on.id).querySelectorAll(".tile[data-product]")], over_ = tiles.findIndex((e) => inBox(e.getBoundingClientRect(), w.x, w.y)), l = productsOf(on).map((x) => x.id).filter((i) => i !== q.id); if (!old_) site.products.push(q);
  l.splice(over_ < 0 ? l.length : over_, 0, q.id); on.ids = l; if (on.off) { on.off = on.off.filter((i) => i !== q.id); if (!on.off.length) delete on.off; } gone(); end({ product: q.id });
}
const PLACE_SAYS = { book: ["It is on the notebook", "Make it a picture of the notebook", "image"], product: ["It is on the products", "Make it a product", "bag"], photo: ["It is on the photos of the product", "Make it a photo of this product", "image"] };
// The other way: it is taken off and becomes free on the page, at the same place
function linkedOf(list) {
  const on = list.length === 1 && list[0]; if (!on || !inner || inner.id !== on.id || on.lock) return null;
  if (inner.bit) { const b = on.pages?.flatMap((g) => g.b).find((x) => x.id === inner.bit); return b && ["photo", "snap"].includes(b.k) ? { on, b, how: "book" } : null; }
  if (["gallery", "dish"].includes(on.k)) { const q = nowProduct(); return inner.photo && q && shotOf(q, inner.photo)?.key ? { on, q, k: inner.photo, how: "photo" } : null; }
  const q = PRODUCTS_.includes(on.k) && inner.product && !inner.tx && productOf(inner.product); return q ? { on, q, how: "product" } : null;
}
function takeOff(w) {
  const { on, b, q, k, how } = w, e = innerNode(); if (!e) return; const big_ = () => [...nodeOf(on.id).querySelectorAll(`.hot[data-product="${q.id}"]`)].flatMap((n) => [...n.querySelectorAll("img,video,.hole")]).filter((n) => getComputedStyle(n).visibility !== "hidden").sort((m, n) => n.offsetWidth * n.offsetHeight - m.offsetWidth * m.offsetHeight)[0], seen = how === "product" ? e.querySelector(".art_") || (on.k === "scene" && !e.matches(".rp_hit") && !e.querySelector("img,video,.hole") && big_()) || e : e, r = seen.getBoundingClientRect(), a = art.getBoundingClientRect(), deg = b?.r || 0;
  let W = Math.max(40, (b?.w ? b.w * (r.width / (seen.offsetWidth || r.width)) : r.width) / zoom), H = Math.max(40, r.height / zoom); if (b) { const z = seen.closest(".s_page").getBoundingClientRect().width / 540 / zoom; W = b.w * z; H = b.h * z; }
  const x = (r.left + r.width / 2 - a.left) / zoom - W / 2, y = (r.top + r.height / 2 - a.top) / zoom - H / 2, photo = how === "book" ? (b.k === "snap" ? shotOf(productOf(b.q), b.which) : b.photo) : how === "photo" ? shotOf(q, k) : q.front;
  const at_ = [round(x), round(y), round(W), round(H)], n = photo?.vid ? { ...base("video", ...at_), key: photo.key, fit: "cover", rad: 0 } : photo?.key ? { ...base("image", ...at_), ...structuredClone(photo), fit: photo.clear ? "contain" : "cover", rad: 0 } : { ...base("slot", ...at_), kind: "i", label: "Image" }; n.r = deg; if (b?.wears) n.wears = [...b.wears];
  if (how === "book") { on.pages.forEach((g) => { g.b = g.b.filter((z) => z !== b); }); const l = productsOf(on), kept = l.filter((z) => on.pages.some((g) => g.b.some((c) => c.q === z.id))); if (b.q && kept.length < l.length) on.ids = kept.map((z) => z.id); } // (a product with nothing left in the notebook does not make a new page)
  else if (how === "photo") { putShot(q, k, null); tidyShots(q); } else { on.ids = productsOf(on).map((z) => z.id); on.off = [...new Set([...(on.off || []), q.id])]; n.was_q = q.id; } // its place stays there, empty: the next product does not slide into it
  items().push(n); inner = null; redrawAll(); art.append(nodeOf(n.id) || drawPart(n)); measure([n]); keep(); chosen = [n.id]; $("pop").dataset.key = ""; refresh();
}
const OFF_SAYS = { book: "Take it off the notebook", product: "Take it off the products", photo: "Take it off the photos of the product" };
// The empty places of a part: the product was taken off, nothing is seen there. In a grid the whole box, elsewhere its photo
function offPlaces(p, e) {
  if (!p.off?.length) return; e.classList.add(`off_${p.id}`); const at = (i, s) => `.off_${p.id} ${s.replaceAll("Q", `[data-product="${i}"]`)}`;
  e.append(make("style", { textContent: `${p.off.flatMap((i) => (p.k === "grid" ? [at(i, ".tileQ")] : [at(i, ".hotQ[data-photo]:not(.rp_hit)"), at(i, ".hotQ :is(img,video,.hole)"), at(i, ".tileQ")])).join(",")}{visibility:hidden!important}` }));
}
const offLeft = (list) => list.length === 1 && !inner && list[0].off?.length && PRODUCTS_.includes(list[0].k) ? list[0] : null;
function closeOff(p) { const gone = new Set(p.off), l = productsOf(p).map((q) => q.id).filter((i) => !gone.has(i)); delete p.off; if (l.length) p.ids = l; redraw(p); keep(); $("pop").dataset.key = ""; refresh(); }
function placeBar(list) {
  const holes = offLeft(list); if (holes) { const b = make("button", { type: "button", className: "link_it_", innerHTML: svg("up") }, make("span", { textContent: t("Close the empty places") })); b.addEventListener("click", () => closeOff(holes)); return make("div", { className: "placebar_" }, b); }
  const off = linkedOf(list); if (off) { const b = make("button", { type: "button", className: "link_it_ off_it_", innerHTML: svg("link") }, make("span", { textContent: t(OFF_SAYS[off.how]) })); b.addEventListener("click", () => { const now = linkedOf(parts()); if (now) takeOff(now); }); return make("div", { className: "placebar_" }, b); }
  const w = placeOf(list); if (!w) return null; const [says, does, icon] = PLACE_SAYS[w.how], b = make("button", { type: "button", className: "link_it_", innerHTML: svg(icon) }, make("span", { textContent: t(does) })); b.addEventListener("click", () => { const now = placeOf(parts()); if (now) placeIn(now); });
  return make("div", { className: "placebar_" }, make("p", { className: "vsay_", textContent: t(says) }), b);
}
const placeKey = (list) => { const w = placeOf(list); return w ? `${w.how}${w.on.id}` : offLeft(list) ? "off" : ""; };
