// ---------- The living parts of a website: model switch, rope, grid of products, photos of a product, order, bag, thank you ----------
// They are drawn the same way in the editor and in the preview. "live" is true in the preview: there they move and sell.
const SHIP = 7, FREE = 200; // delivery in DT, and the amount from which it is free
const money = (n) => (lang === "ar" ? `${n} د.ت` : `${n} DT`);
// A discount: q.price is the real price, q.sale the new one. The real price is crossed out in red, then how much less, then the new price
const cents = (n) => Math.round(n * 100) / 100, onSale = (q) => q?.sale > 0 && q.sale < q.price, priceOf = (q) => (onSale(q) ? q.sale : q?.price || 0), offOf = (q) => Math.max(1, Math.round((1 - q.sale / q.price) * 100));
const isOut = (q, s) => Boolean(q?.out?.includes(s)), isSold = (q) => Boolean(q && (q.sold || (q.sizes.length && q.sizes.every((s) => isOut(q, s))))); // a size that is finished; the whole product
const soldTag = (q) => (isSold(q) ? make("span", { className: "sold_", textContent: t("Sold out") }) : ""); // the red label of a product that is finished
function priced(q, main, times = 1) { return onSale(q) ? make("span", { className: "deal_" }, make("del", { textContent: money(cents(q.price * times)) }), make("i", { textContent: `-${offOf(q)}%` }), main) : main; }
const BAG_ICON = '<svg viewBox="76 68 360 360" aria-hidden="true"><path d="M118 189h276v173a47 47 0 0 1-47 47H165a47 47 0 0 1-47-47zM190 226v-62a66 66 0 0 1 132 0v62"/></svg>';
const shop = { pid: null, bag: [], order: null, look: null, fit: { tall: 172, weigh: 68, set: false }, demo: [], host: null }; // demo, host: the products and the place of an example tried in "Add a section"
const productOf = (i) => (site.products || []).find((q) => q.id === i) || shop.demo.find((q) => q.id === i);
const productsOf = (p) => (p.ids === "all" || !p.ids ? site.products || [] : p.ids.map(productOf).filter(Boolean));
const nowProduct = () => productOf(shop.pid) || (site.products || [])[0];
// The blurred models behind are tiny pictures, blurred once: the slideshow stays light
const dimmed = new Map();
function dim(photo, cls) {
  const c = make("canvas", { className: cls }), k = `${photo.key}|${cls}`, high = cls === "far" ? 150 : cls === "soft" ? 300 : 110, b = cls === "far" ? 2.6 : cls === "soft" ? 2.1 : 0, air = Math.ceil(b * 4); // air: room around the photo, where the blur melts away instead of being cut
  const put = (s) => { c.width = s.width; c.height = s.height; c.getContext("2d").drawImage(s, 0, 0); if (air) { const w = s.width - 2 * air, h = s.height - 2 * air; c.style.cssText = `inset:auto;left:${(-100 * air) / w}%;top:${(-100 * air) / h}%;width:${(100 * s.width) / w}%;height:${(100 * s.height) / h}%;object-fit:fill`; } };
  if (dimmed.has(k)) put(dimmed.get(k));
  else link(photo.key).then(async (u) => { if (!u) return; const i = new Image(); i.src = u; await i.decode(); const wide = Math.max(1, Math.round((high * i.naturalWidth) / i.naturalHeight)), s = make("canvas", { width: wide + 2 * air, height: high + 2 * air }), x = s.getContext("2d"); x.imageSmoothingQuality = "high"; if (b) x.filter = `blur(${b}px)`; x.drawImage(i, air, air, wide, high); dimmed.set(k, s); put(s); }).catch(() => {});
  return c;
}
// The same photo at the size where it is drawn: what draws it many times (a white edge, a shape) reads the big one only once
const unseen_ = (e) => typeof MINI !== "undefined" && (MINI.on || only) && Boolean(e.closest("#art")); // on a phone, the computer version is there but nobody sees it
const atSize = (img, w, h) => { const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h)); if (img.naturalWidth <= W * 1.2) return img; const c = make("canvas", { width: W, height: H }), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, W, H); return c; };
// A photo, or an empty square with its name. photo: { key, white } (white: its white background disappears)
function pic(photo, label, cls = "") {
  if (!photo?.key) return make("div", { className: `hole ${cls}` }, label ? make("span", {}, label, make("small", { textContent: "1080 × 1080" })) : "");
  if (photo.vid) { const v = make("video", { className: `p_vid ${cls}`, muted: true, loop: true, autoplay: true, playsInline: true }); link(photo.key).then((u) => { v.src = u; v.play?.().catch(() => {}); }); return v; } // a video, where a photo can be
  const m = make("img", { className: cls, alt: "", draggable: false, decoding: "async" });
  const key = photo.hd && photo.hdOf === photo.key && (/fr|sd|bk/.test(cls) || (!cls && label)) ? photo.hd : photo.key; // the sharp version, where the photo is seen big
  if (known_[key]) m.src = known_[key]; else link(key).then((u) => { m.src = u; });
  if (photo.white) m.classList.add("white");
  return m;
}
const words = (p, key) => p.words?.[key] ?? t(key);
// A text inside a part. key: what it says (see readText_ in editor.js). as: the texts that share its style
function dress(e, s = {}) { if (s.font) { needFont(s.font); e.style.fontFamily = family(s.font); } if (s.color) e.style.color = s.color; if (s.size) e.style.fontSize = `${s.size}px`; if (s.weight) e.style.fontWeight = s.weight; if (s.it !== undefined) e.style.fontStyle = s.it ? "italic" : "normal"; if (s.ul !== undefined) e.style.textDecoration = s.ul ? "underline" : "none"; if (s.align) e.style.textAlign = s.align; if (s.mx || s.my) { e.classList.add(s.ab ? "tsab_" : "tsmv_"); e.style.setProperty("--mx", `${s.mx || 0}px`); e.style.setProperty("--my", `${s.my || 0}px`); } }
function tx(p, e, key, as = key) { e.dataset.tx = key; e.dataset.ts = as; dress(e, p.ts?.[as]); return e; }
const said = (p, tag, key, props = {}) => tx(p, make(tag, { textContent: words(p, key), ...props }), key);
const styleOf = (p) => `--f1:${family(p.f1)};--f2:${family(p.f2)};--ink:${p.c1};--s:${p.zoom || 1}`;
const state = {}; // which model or which piece is in front, for each part
const hot = (e, what) => { Object.assign(e.dataset, what); e.classList.add("hot"); return e; }; // can be clicked in the editor

const tinted = (p, photo, own, part = 1) => (photo?.bg ? photo.bg : p.match && photo?.tint ? (part === 1 ? photo.tint.room : `color-mix(in srgb,${photo.tint.room} ${part * 100}%,#fff)`) : own);
// The photos of a product by number: front, back, side, then the others
const shotKey = (i) => ["front", "back", "side"][i] || `more:${i - 3}`;
const shotOf = (q, k) => (k?.startsWith("more:") ? q?.more?.[k.slice(5)] : q?.[k]);
function putShot(q, k, photo) { if (!k.startsWith("more:")) { if (photo) q[k] = photo; else delete q[k]; } else { q.more = [...(q.more || [])]; q.more[k.slice(5)] = photo || null; } }
// How many photos of a product there are to show: the places of the part, and all the photos added after them
const shotsIn = (p, q) => { const last = (q?.more || []).findLastIndex((s) => s?.key); return Math.max(p.n ?? 4, last < 0 ? 0 : last + 4); };
// ---------- Colours and other choices of a product ----------
// q.vars: [{ id, n: its name, c: 1 for colours, list: [{ n, hex, go }] }]. go: a photo of the product ("front", "more:0"), or "#id" for another product
function varsOf(q) {
  if (q.off?.includes("vars")) return [];
  const own = (q.vars || []).filter((v) => v.list.length).map((v) => ({ v, own: q })), linked = (v, i) => v.list.some((o) => (i ? o.go === `#${i}` : o.go?.[0] === "#"));
  if (!own.some((x) => linked(x.v))) for (const o of site.products || []) if (o !== q) for (const v of o.vars || []) if (linked(v, q.id)) return [{ v, own: o }, ...own.filter((x) => !(x.v.c && v.c))]; // the black one knows the red one: the red one shows both too
  return own;
}
const toShot = (k) => document.querySelectorAll("#show .gallery").forEach((e) => e.living?.show?.(k));
function goProduct(id, shot) { const top_ = $("show").scrollTop; shop.pid = id; shop.shot = shot; openShow(shown); shop.shot = ""; $("show").scrollTop = top_; if (shot) toShot(shot); }
// The buttons of the choices. photo(k): shows a photo; other(id, k): opens another product
function varPick(q, p, live, photo, other) {
  const now = {}, miss = make("p", { className: "miss", role: "status" }), all = varsOf(q);
  const rows = all.map(({ v, own }) => {
    const says = make("b"), name = v.n || t(v.c ? "Colour" : "Choice");
    const list = make("div", { className: v.c ? "swatches_" : "opts_", role: "group", ariaLabel: name }), set = (o, b) => { now[v.id] = o.n || o.hex || "–"; says.textContent = v.c || o.n ? o.n : ""; miss.textContent = ""; [...list.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b))); };
    let first = null;
    v.list.forEach((o) => {
      const b = make("button", { type: "button", ariaPressed: "false", title: o.n || "" }); if (v.c) { b.ariaLabel = o.n || o.hex; b.append(make("i", { style: `background:${o.hex || "#ffffff"}` })); } else b.textContent = o.n || "–";
      const to = o.go?.[0] === "#" && productOf(o.go.slice(1)) ? o.go.slice(1) : own.id;
      b.addEventListener("click", () => { if (!live) return; if (to !== q.id) return other(to, to === own.id && o.go?.[0] !== "#" ? o.go : ""); set(o, b); if (o.go && o.go[0] !== "#" && shotOf(q, o.go)?.key) photo(o.go); });
      list.append(b); if (to === q.id && (o.go === `#${q.id}` || (v.c && (!first || (o.go === "front" && first.o.go !== "front" && first.o.go !== `#${q.id}`))))) first = { o, b };
    });
    const start = v.c && shop.shot && v.list.findIndex((o) => o.go === shop.shot); if (start > -1 && own === q) first = { o: v.list[start], b: list.children[start] };
    if (first) set(first.o, first.b);
    if (!live && own === q) { const more = make("button", { type: "button", className: "addsize_ addcolour_", title: t(v.c ? "Add a colour" : "Add a choice"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' }); more.dataset.of = q.id; more.dataset.v = v.id; list.append(more); }
    return make("div", { className: "var_" }, make("span", {}, name, v.c ? ": " : "", v.c ? says : ""), list);
  });
  const ok = () => { const v = all.find((x) => !now[x.v.id])?.v; if (!v) return true; miss.textContent = t("Choose: {name}", { name: v.n || t("Choice") }); miss.scrollIntoView({ block: "center", behavior: "smooth" }); return false; };
  return { rows: rows.length ? [...rows, miss] : [], ok, text: () => all.map((x) => now[x.v.id]).filter(Boolean).join(", "), shot: () => all.map((x) => x.v.list.find((o) => (o.n || o.hex || "–") === now[x.v.id])?.go).find((k) => k && k[0] !== "#" && shotOf(q, k)?.key) || "" };
}
// A plate: its photo without background. big: what comes out of the plate, so that every plate has the same size
const plateOf = (q, label) => { const e = pic(q.front, label, "round_plate"); if (q.front?.big) { e.style.scale = q.front.big; e.style.translate = "0 -5%"; } return e; };
// The ingredients of a dish, each with its photo
function ingredients(q, live) {
  const list = (q.ing || []).filter((x) => !live || x.n || x.photo?.key); if (!list.length) return null;
  return hot(make("div", { className: "ings_" }, ...list.map((x) => make("span", {}, make("i", { className: x.photo?.clear ? "clear_" : "" }, x.photo?.key ? pic(x.photo, "") : live ? "" : pic(null, "")), make("b", { textContent: x.n || (live ? "" : t("Ingredient")) })))), { product: q.id });
}
const lineSays = (l, many = "") => [l.size && `${t("Size_")} ${l.size}`, l.opt].filter(Boolean).join(", ") + many, linePhoto = (l, q = productOf(l.id)) => (l.shot && shotOf(q, l.shot)) || q?.front;
const shotName = (i) => `${t("Image")} ${i + 1}`;
// A photo takes the place of another one: they slide, the page stays
function slideTo(old, e, way = 1) {
  const host = old?.parentNode; if (!host) return; host.querySelectorAll(":scope>.going_").forEach((x) => x.remove()); old.before(e); if (old === e || matchMedia("(prefers-reduced-motion: reduce)").matches) return old.remove();
  old.classList.add("going_"); const k = { duration: 630, easing: "cubic-bezier(.2,.8,.2,1)" }; old.animate([{ translate: "0 0", opacity: 1 }, { translate: `${-34 * way}% 0`, opacity: 0 }], k).finished.then(() => old.remove(), () => old.remove()); e.animate([{ translate: `${34 * way}% 0`, opacity: 0 }, { translate: "0 0", opacity: 1 }], k);
}
// The other photos of a product on its page: a click shows one of them. show(s): puts it in the big place
function shotRow(q, live, show, cls) {
  const all = [q.front, q.back, q.side, ...(q.more || [])].map((s, i) => ({ s, k: shotKey(i) })).filter((x) => x.s?.key), row = make("div", { className: `shotrow_ ${cls}` }); if (all.length < 2 && live) return { row: "", to() {} };
  let at_ = 0; const to = (k) => { const n = all.findIndex((y) => y.k === k), x = all[n]; if (!x || n === at_) return; show(x.s, n < at_ ? -1 : 1); at_ = n; [...row.children].forEach((b, i) => b.setAttribute("aria-pressed", String(all[i] === x))); };
  row.append(...all.map((x, i) => { const b = make("button", { type: "button", ariaLabel: shotName(i), ariaPressed: String(!i) }, pic(x.s, "")); hot(b, { product: q.id, photo: x.k }); b.addEventListener("click", () => live && to(x.k)); return b; }));
  if (!live) for (let i = all.length; i < Math.max(2, q.slots || 0); i++) row.append(make("button", { type: "button", className: "addshot_ empty_", title: shotName(i), ariaLabel: shotName(i), textContent: String(i + 1) })); // the empty places, only in the editor
  if (!live) row.append(make("button", { type: "button", className: "addshot_", title: t("Add a place"), ariaLabel: t("Add a place"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' })); // in the editor: one more, as many as wanted
  return { row, to };
}
// How many columns make the nicest cells for n photos
function bestCols(w, h, n) { let cols = 1, best = 1e9; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), off = Math.abs(Math.log((w / c) / (h / r))) + (c * r - n) * 0.22; if (off < best) { best = off; cols = c; } } return cols; }
// What a piece is. In a look: hat, top, trousers, shoes, and where each one is on the model (from the top, 0 to 1)
const KINDS = ["hat", "top", "pants", "shoes"], KIND_NAMES = { hat: "Hat", top: "Tops", pants: "Trousers", shoes: "Shoes" }, WHERE = { hat: [0, 0.16], top: [0.1, 0.5], pants: [0.42, 0.98], shoes: [0.86, 1.01] };
const HINTS = { hat: /casquette|bonnet|chapeau|b[ée]ret|\bcap\b|\bhat\b|beanie|قبعة/i, shoes: /chaussure|basket|sneaker|\bboots?\b|botte|shoe|sandale|حذاء/i, pants: /pantalon|\bjeans?\b|jupe|short|trouser|pants|skirt|cargo|jogging|بنطلون|جينز|تنورة/i, top: /t-?shirt|polo|pull|sweat|hoodie|veste|chemise|haut\b|maille|jacket|shirt|knit|sweater|قميص|كنزة|سترة/i }, guessKind = (q) => Object.keys(HINTS).find((k) => HINTS[k].test(q.name || "")); // what its name says, when nobody chose
const kindIn = (l, q) => q.type || guessKind(q) || ["top", "pants", "shoes", "hat"][l.wears.indexOf(q.id)] || "top";
const wearsOf = (l) => (l.wears || []).map(productOf).filter(Boolean).sort((a, b) => KINDS.indexOf(kindIn(l, a)) - KINDS.indexOf(kindIn(l, b)));
// On the website the empty places are not shown, as soon as one is filled
const filled = (list, has) => { const f = list.filter(has); return f.length ? f : list; };
const hasPhoto = (q) => Boolean(q.front?.key || q.side?.key || q.back?.key);
const turned_ = (q) => (q.side?.key ? q.side : q.back?.key ? q.back : q.side); // on the rope: the side, or else the back
// A background: one colour, two colours that melt, or a photo (it can be blurred, lighter or darker)
// wallLayer: see backs.js
// Behind the models: a thing with "mid" stands between the wall of the slideshow and its models.
// The slideshow opens its own layers for it (.open_), and what lies in front of the slideshow goes over all of them
const meet = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const within = (p, w) => { const x = p.x + p.w / 2, y = p.y + p.h / 2; return x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h; };
const walkOf = (p, list) => list.find((w) => w.k === "walk" && within(p, w));
function stackUp(list, node, up = null) { // up: the text being written is over everything
  const open = list.filter((w) => w.k === "walk" && list.some((p) => p.mid && p.k !== "walk" && list.indexOf(p) > list.indexOf(w) && meet(p, w))), over_ = [];
  list.forEach((p, i) => {
    const e = node(p); if (!e) return;
    const isOpen = open.includes(p), mid = !isOpen && p.mid && open.some((w) => meet(p, w)), high = !isOpen && !mid && (open.some((w) => list.indexOf(w) < i && meet(p, w)) || over_.some((q) => meet(p, q)));
    if (high) over_.push(p);
    if (p.k === "walk") e.classList.toggle("open_", isOpen);
    e.classList.toggle("mid_", Boolean(mid));
    const z = p.id === up && mid ? "400" : isOpen ? "auto" : mid ? "1" : high ? String(300 + i) : ""; if ((e.dataset.z || "") !== z) { e.style.zIndex = z; e.dataset.z = z; }
  });
}
function backLook(a, p) { const o = p.bk; if (!o) return a.removeAttribute("style"); a.style.cssText = `--bx:${o.x || 0}px;--by:${o.y || 0}px;--bs:${o.s || 26}px;rotate:${o.r || 0}deg;z-index:9${o.c ? `;color:${o.c}!important` : ""}`; a.firstChild.style.strokeWidth = o.t || 1.5; a.classList.add("moved_"); }
function arrowLook(a, p) { const o = p.arr || {}; a.style.cssText = `--ax:${o.x || 0}px;--ay:${o.y || 0}px;--aw:${o.s || 158}px;rotate:${o.r || 0}deg;stroke-width:${o.t || 2.2}${o.c ? `;color:${o.c}` : ""}`; }
const LIVE = {
  // ---------- Several images in one place ----------
  album(p, box, live) {
    const n = p.n, shots = Array.from({ length: n }, (_, i) => hot(make("div", { className: p.shots?.[i]?.clear ? "clear_" : "" }, pic(p.shots?.[i], t("Image"))), { shot: i })); box.holder_ = shots; holderLook(box, p);
    box.style.setProperty("--rad", `${p.rad || 0}px`);
    if (p.look === "swipe" && p.sl) return glideSlides(p, box, shots, live); // the slides: see glide.js
    if (p.look === "swipe") {
      box.classList.add("slides");
      const strip = make("div", { className: "strip" }, ...shots), dots = make("div", { className: "dots" }, ...(n > 1 ? shots.map((_, i) => { const b = hot(make("button", { type: "button", ariaLabel: `${t("Image")} ${i + 1}`, ariaPressed: String(!i) }), { shot: i }); return b; }) : []));
      shots.forEach((d, i) => { d.style.left = `${i * 100}%`; });
      box.append(strip, dots);
      const turn = slides(p, box, strip, dots, n, live); return { turn, link: turn.link };
    }
    box.append(...shots);
    return {};
  },

  // ---------- The model switch ----------
  walk(p, box, live) {
    const key_ = live ? `${p.id}live` : p.id;
    if (live) { const seen = p.looks[state[p.id] ?? 0]; p = { ...p, looks: filled(p.looks, (l) => l.photo?.key) }; state[key_] ??= Math.max(p.looks.indexOf(seen), 0); }
    const W = p.w, H = p.h, N = p.looks.length, tall = H * 0.835 * (p.ms ?? 1), foot = H * 0.101, wide = W * (p.spread ?? 0.42), TURN = (34 * Math.PI) / 180;
    box.style.cssText += `;${styleOf(p)}`;
    const floor = make("div", { className: "floor" }), wordsBox = make("div"), models = make("div", { className: "models" });
    const own = wallLayer(p.wall); if (own) { box.append(own); if (p.wall.mode === "image") { floor.style.opacity = 0; box.classList.add("scene"); } }
    box.append(floor, wordsBox, models);
    if (!N) return {};
    const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    let at = Math.min(state[key_] ?? 0, N - 1), to = at, speed = 0, last = 0, moving = false, open = 0, opening = 0, gone = false;
    const looks = p.looks.map((l, i) => {
      const high = tall * (l.size ?? 1), m = make("div", { className: "model" }), inner = make("div", { className: "body" });
      m.style.cssText = `height:${high}px;bottom:${foot}px`;
      if (l.photo?.key) {
        if (p.blur !== 0) inner.append(dim(l.photo, "far"), dim(l.photo, "soft")); // blur: 0, every model stays sharp
        inner.append(pic(l.photo, "", "sharp"));
        const s = inner.lastChild; const fit = () => { m.style.width = `${(high * s.naturalWidth) / s.naturalHeight}px`; };
        m.style.width = `${high * (l.photo.ratio || 0.4)}px`; s.addEventListener("load", fit);
        if (l.photo.white) m.classList.add("white");
      } else { m.style.width = `${high * 0.4}px`; inner.append(pic(null, t("Model without background"))); }
      hot(m, { look: i }); m.append(make("i"), inner); models.append(m);
      const w = make("div", { className: "word" }), w2 = tx(p, make("span", { textContent: l.word || "" }), `look:${i}`, "word"); w.append(w2);
      const len = Math.max((l.word || "").length, 3.5);
      w.style.cssText = `color:${l.ink};top:${(p.wy ?? 44)}%;font-family:${family(p.wf || p.f1)};letter-spacing:${p.wls ?? -0.045}em;font-size:${(Math.min(40, 178 / len) / 100) * W * (p.ws ?? 1)}px`;
      wordsBox.append(w);
      return { m, w, rgb: rgb(l.room), layers: [...inner.children] };
    });
    const nav = make("div", { className: "nav" }), arrow = (by, d) => { const b = make("button", { type: "button", ariaLabel: t(by < 0 ? "Previous" : "Next"), innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` }); hot(b, { by }); b.addEventListener("click", () => live && go(Math.round(to) + by)); return b; };
    const thumbs = make("div", { className: "thumbs" }, ...p.looks.map((l, i) => { const b = make("button", { type: "button", ariaLabel: `${t("Model")} ${i + 1}` }, l.photo?.key ? dim(l.photo, "mini_") : pic(null, "")); hot(b, { look: i }); b.addEventListener("click", () => live && near(i)); return b; }));
    if (N < 2 && live) p.arrows = p.thumbs = 0;
    if (p.arrows !== 0) nav.append(arrow(-1, "M20 12H4M10 6l-6 6 6 6"));
    if (p.thumbs !== 0) nav.append(thumbs);
    if (p.arrows !== 0) nav.append(arrow(1, "M4 12h16M14 6l6 6-6 6"));
    if (nav.childElementCount) box.append(nav);
    let marked = -1, follow = null; const cam = { z: 1, y: 0 }, aim_ = { z: 1, y: 0 };
    const c = (v) => Math.min(Math.max(v, 0), 1), away = (i) => { const d = (((i - at) % N) + N) % N; return d > N / 2 ? d - N : d; }, mod = (v) => ((Math.round(v) % N) + N) % N;
    function paint() {
      const mix = [0, 0, 0]; let sum = 0;
      looks.forEach((l, i) => {
        const d = away(i), far = Math.abs(d), me = i === mod(at), back = 1 - Math.cos(Math.min(far, 4) * TURN), s = 1 / (1 + 0.62 * back);
        const x = Math.sin(d * TURN) * wide + (me ? -open * (shop.shift || 0) : Math.sign(d) * open * wide * 0.35), seen = c(2.9 - far) * (me ? 1 : c(1 - open * 1.6));
        l.m.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px),${(-(1 - s) * H * 0.13 + (me ? cam.y : 0)).toFixed(2)}px,0) scale(${(s * (me ? cam.z : 1)).toFixed(4)})`;
        l.m.style.opacity = seen.toFixed(3); l.m.style.visibility = seen ? "visible" : "hidden"; l.m.style.zIndex = 100 - Math.round(far * 20);
        if (l.layers.length === 3) { l.layers[2].style.opacity = c(1.15 - far); l.layers[1].style.opacity = far < 1.1 ? c(far * 7) : c(2.1 - far); l.layers[0].style.opacity = c((far - 1) * 7); }
        l.w.style.opacity = c(1 - far * 1.7).toFixed(3); l.w.style.transform = `translate3d(${(d * W * 0.16 - open * (shop.shift || 0)).toFixed(1)}px,-50%,0)`;
        const part = c(1 - far); sum += part; l.rgb.forEach((v, k) => { mix[k] += v * part; });
      });
      if (sum && !own) { box.style.backgroundColor = `rgb(${mix.map((v) => (v / sum).toFixed(1)).join(" ")})`; if (follow) follow.style.backgroundColor = `rgb(${mix.map((v) => ((v / sum) * 0.68 + 255 * 0.32).toFixed(1)).join(" ")})`; }
      const me_ = mod(at); if (me_ !== marked) { marked = me_; [...thumbs.children].forEach((b, i) => b.setAttribute("aria-current", i === me_)); const b = thumbs.children[me_], show_ = (way) => { if (b && thumbs.scrollWidth > thumbs.clientWidth + 2) thumbs.scrollTo({ left: b.offsetLeft - (thumbs.clientWidth - b.offsetWidth) / 2, behavior: way }); }; thumbs.isConnected ? show_("smooth") : requestAnimationFrame(() => show_("instant")); } // with many models the row of small photos follows
    }
    function step(time) {
      if (gone || !box.isConnected) return;
      const dt = Math.min((time - last) / 1000, 0.034); last = time;
      if (!held) { speed += ((to - at) * 30 - speed * 2 * Math.sqrt(30)) * dt; at += speed * dt; }
      open += (opening - open) * Math.min(dt * 7, 1); const soft_ = Math.min(dt * 6, 1); cam.z += (aim_.z - cam.z) * soft_; cam.y += (aim_.y - cam.y) * soft_;
      if (!held && Math.abs(to - at) < 0.0008 && Math.abs(speed) < 0.004 && Math.abs(opening - open) < 0.002 && Math.abs(aim_.z - cam.z) < 0.002 && Math.abs(aim_.y - cam.y) < 0.4) { at = to; speed = 0; open = opening; Object.assign(cam, aim_); moving = false; looks.forEach((l) => { l.m.style.willChange = "auto"; }); return paint(); } // drawn again at its real size: the zoom is sharp
      paint(); requestAnimationFrame(step);
    }
    const run = () => { if (moving) return; moving = true; looks.forEach((l) => { l.m.style.willChange = ""; }); last = performance.now(); requestAnimationFrame(step); };
    const go = (i) => { if (opening || N < 2) return; to = i; state[key_] = mod(i); run(); };
    const near = (i) => { let d = (((i - to) % N) + N) % N; if (d > N / 2) d -= N; if (d) go(to + d); else if (live) look(); };
    // The camera: null shows the whole model, a kind of clothes brings it closer
    const focus = (kind) => {
      const z_ = box.getBoundingClientRect().width / W, tall_ = looks[mod(to)].m.offsetHeight, free = isPhone() ? (innerHeight * 0.45) / z_ : Math.min(H, innerHeight / z_), [a, b] = WHERE[kind] || [0, 1];
      if (!kind && !isPhone()) Object.assign(aim_, { z: 1, y: 0 });
      else { aim_.z = kind ? Math.min((free * 0.8) / ((b - a) * tall_), kind === "top" || kind === "pants" ? 2.1 : 2.7) : Math.min(1, (free * 0.94) / tall_); aim_.y = free / 2 - H + foot + (1 - (a + b) / 2) * tall_ * aim_.z; }
      run();
    };
    const look = () => { const l = p.looks[mod(to)]; if (opening) return; if (!wearsOf(l).length) { const near_ = aim_.z > 1; if (near_) { Object.assign(aim_, { z: 1, y: 0 }); run(); } else focus("top"); return; } opening = 1; run(); if (l.photo?.hd && l.photo.hdOf === l.photo.key) link(l.photo.hd).then((u) => { const s = looks[mod(to)].m.querySelector(".sharp"); if (u && s) s.src = u; }); if (isPhone()) focus(null); if (!shop.host) $("show").scrollBy({ top: box.getBoundingClientRect().top, behavior: "smooth" }); openLook(p, l, () => { opening = 0; Object.assign(aim_, { z: 1, y: 0 }); run(); }, focus); };
    let held = null, turned = 0;
    if (live) {
      const scale = () => box.getBoundingClientRect().width / W;
      models.addEventListener("pointerdown", (e) => { if (e.button || opening) return; if (N < 2) { if (live) look(); return; } held = { x: e.clientX, at, seen: e.clientX, time: e.timeStamp, fast: 0, far: 0 }; speed = 0; models.setPointerCapture(e.pointerId); run(); });
      models.addEventListener("pointermove", (e) => { if (!held) return; const unit = wide * Math.sin(TURN) * scale(), dt = Math.max(e.timeStamp - held.time, 1); held.fast = 0.7 * held.fast + ((0.3 * (held.seen - e.clientX)) / unit / dt) * 1000; held.seen = e.clientX; held.time = e.timeStamp; held.far = Math.max(held.far, Math.abs(e.clientX - held.x)); at = held.at + (held.x - e.clientX) / unit; });
      const drop = (e) => {
        if (!held) return;
        const { far, fast, x } = held; held = null;
        if (far < 6 && e.type === "pointerup") {
          const hit = looks.map((l, i) => ({ i, d: Math.abs(away(i)), r: l.m.getBoundingClientRect() })).filter((q) => q.d < 2.5 && x > q.r.left && x < q.r.right && e.clientY > q.r.top && e.clientY < q.r.bottom).sort((a, b) => a.d - b.d)[0];
          if (hit) near(hit.i);
        } else { speed = Math.min(Math.max(fast, -6), 6); to = Math.round(at + speed * 0.18); state[key_] = mod(to); }
        run();
      };
      models.addEventListener("pointerup", drop); models.addEventListener("pointercancel", drop);
      box.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.timeStamp - turned < 420 || Math.abs(e.deltaX) < 4) return; turned = e.timeStamp; go(Math.round(to) + Math.sign(e.deltaX)); }, { passive: true });
      if (p.auto) { const tick = setInterval(() => { if (!box.isConnected) return clearInterval(tick); if (!held && !opening && !box.matches(":hover")) go(Math.round(to) + 1); }, p.auto * 1000); }
    }
    // A white page goes on in the colour of the slideshow, so that no white band is left under it
    if (p.y < 200 && p.flow !== 0) requestAnimationFrame(() => { const a = box.closest(".art"), g = a && site.pages.find((q) => q.items.some((x) => x.id === p.id)); if (!a || !g || g.wall || !/^#f{3,6}$/i.test(g.bg)) return; const w_ = p.wall; if (own) { if (w_.mode !== "image") a.style.backgroundColor = w_.mode === "mix" ? w_.c2 : `color-mix(in srgb,${w_.c1} 68%,#fff)`; return; } follow = a; paint(); });
    paint();
    return { go, near, link: linkTurn(N, () => mod(at), (d, soft) => go(soft ? to + 0 * d + Math.round(d) : Math.round(at + d)), (n) => go(Math.round(to) + n)), by: (n) => go(Math.round(to) + n), now: () => mod(to), look: (id_) => { const i = p.looks.findIndex((l) => l.id === id_); if (i < 0) return; at = to = i; state[key_] = i; paint(); look(); }, stop: () => { gone = true; } };
  },

  // ---------- The rope ----------
  rope(p, box, live) {
    const h = p.ph || 310, list = live ? filled(productsOf(p), hasPhoto) : productsOf(p);
    box.style.cssText += `;${styleOf(p)};--h:${h}px`;
    const rail = make("div", { className: "rail" }), track = make("div", { className: "track" });
    if (p.arrow !== 0) { // its place, its size and its colour are chosen in the editor
      const a = make("span", { className: "ropearrow_", innerHTML: '<svg viewBox="0 0 150 20" aria-hidden="true"><path d="M2 10H146M134 3l12 7-12 7"/></svg>' }); arrowLook(a, p); track.append(make("div", { className: "intro" }, a));
    }
    const hangs = list.map((q, i) => {
      const a = make("button", { type: "button", className: "hang", innerHTML: '<svg class="hk" viewBox="0 0 100 26" aria-hidden="true"><path d="M50 26V13Q50 3 58 3Q66 3 66 10"/></svg>' });
      // Two photos: the piece turns from its side to its front. With one photo, it stays as it is
      const other = turned_(q), two = Boolean(other?.key) === Boolean(q.front?.key);
      if (!two) a.classList.add("single");
      a.append(make("div", { className: "g" }, two ? pic(other, t("Side or back"), "sd") : null, pic(two ? q.front : q.front?.key ? q.front : other, t("Front + side or back: 2 images"), "fr"), soldTag(q)), make("span", { className: "cap" }, tx(p, make("b", { textContent: q.name }), `p:${q.id}:name`, "name"), priced(q, tx(p, make("em", { textContent: money(priceOf(q)) }), `p:${q.id}:price`, "price"))));
      // Each photo gives its own width: a slim side takes little room, a back takes as much as the front
      const fit = (name, photo, cls, low, high) => {
        if (!photo?.key) return;
        const set = (r) => a.style.setProperty(name, Math.min(Math.max(r, low), high).toFixed(3)), m = a.querySelector(`.${cls}`);
        if (photo.ratio) set(photo.ratio); else m.addEventListener("load", () => set(m.naturalWidth / m.naturalHeight));
      };
      if (two) fit("--sw", other, "sd", 0.3, 1.4);
      fit("--fw", two ? q.front : q.front?.key ? q.front : other, "fr", two ? 1.04 : 0.6, 1.4);
      hot(a, { hang: i, product: q.id }); a.addEventListener("click", () => live && !moved && shopWindow(p, q, "rope"));
      return a;
    });
    track.append(...hangs); rail.append(track); box.append(rail);
    const thumb = make("i"), bar = make("div", { className: "rbar" }, thumb);
    if (p.bar !== 0) box.append(bar);
    let on = null, hover = false, down = null, moved = false;
    const show = (i) => { if (hangs[i] === on || !hangs[i]) return; on?.classList.remove("on"); on = hangs[i]; on.classList.add("on"); state[p.id] = i; };
    const size = () => { const max = rail.scrollWidth - rail.clientWidth, w = Math.max(0.12, rail.clientWidth / Math.max(rail.scrollWidth, 1)); thumb.style.width = `${Math.min(w, 1) * 100}%`; thumb.style.left = `${max > 4 ? (rail.scrollLeft / max) * (1 - w) * 100 : 0}%`; return max; };
    const pick = () => { const max = size(); if (hover || max <= 4 || !hangs.length) return; const extra = on ? Math.max(0, on.offsetWidth - h * (parseFloat(on.style.getPropertyValue("--sw")) || 0.383)) : 0, reach = max - extra > 60 ? max - extra : max, f = Math.min(rail.scrollLeft / reach, 1) * (hangs.length - 1); let i = hangs.indexOf(on); if (i < 0 || Math.abs(f - i) > 0.62) i = Math.round(f); if (rail.scrollLeft <= 2) i = 0; else if (rail.scrollLeft >= max - 2) i = hangs.length - 1; show(i); };
    show(Math.min(state[p.id] ?? 0, hangs.length - 1));
    requestAnimationFrame(size);
    if (live) {
      state[p.id] = 0; show(0);
      rail.addEventListener("scroll", () => requestAnimationFrame(pick), { passive: true });
      let lx = -1e9;
      rail.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || down || Math.abs(e.clientX - lx) < 10) return; const a = e.target.closest(".hang"); if (!a) return; lx = e.clientX; if (a !== on) { hover = true; show(hangs.indexOf(a)); } });
      rail.addEventListener("pointerleave", () => { hover = false; pick(); });
      rail.addEventListener("pointerdown", (e) => { moved = false; if (e.pointerType === "mouse") down = { x: e.clientX, left: rail.scrollLeft, z: rail.getBoundingClientRect().width / rail.offsetWidth }; });
      const pull = (e) => { if (e.pointerType === "mouse" && !e.buttons) down = null; if (!box.isConnected) return removeEventListener("pointermove", pull); if (!down) return; const d = (e.clientX - down.x) / down.z; if (Math.abs(d) > 5) moved = true; if (moved) rail.scrollLeft = down.left - d; };
      const free = () => { if (!box.isConnected) return removeEventListener("pointerup", free); down = null; };
      addEventListener("pointermove", pull); addEventListener("pointerup", free);
      const seek = (e) => { const r = bar.getBoundingClientRect(), w = thumb.getBoundingClientRect().width; rail.scrollLeft = Math.min(Math.max((e.clientX - r.left - w / 2) / (r.width - w), 0), 1) * (rail.scrollWidth - rail.clientWidth); };
      bar.addEventListener("pointerdown", (e) => { bar.setPointerCapture(e.pointerId); seek(e); bar.onpointermove = seek; bar.onpointerup = () => { bar.onpointermove = null; }; });
    }
    return { near: show, now: () => hangs.indexOf(on), link: linkRoll(hangs.length, rail) };
  },

  // ---------- A grid of products ----------
  grid(p, box, live) {
    box.style.cssText += `;${styleOf(p)};--cols:${p.cols};--gx:${p.gx}px;--gy:${p.gy}px;--ratio:${p.ratio};--pad:${p.pad}%;--cell:${p.bg || "transparent"};text-align:${p.align || "center"}`;
    box.classList.add(p.look === "card" ? "card" : "plain");
    box.classList.add(`b_${boxOf(p)}`); if (p.clean) box.classList.add("clean_"); if (!p.gx) box.classList.add("tight_"); if (p.ptab) box.classList.add("ptab_");
    if (p.split && p.cols === 2) { box.classList.add("split"); box.style.setProperty("--one", `${p.split}fr`); box.style.setProperty("--two", `${1 - p.split}fr`); box.style.setProperty("--ra", (p.split * 2) / p.ratio); box.style.setProperty("--rb", ((1 - p.split) * 2) / p.ratio); }
    // More looks: a box of its own colour (tb, tr: round, tm: space around the photo), a round button (dot), a big button (btn), lines (line), the colours (sw), the category (cat)
    if (p.tb) { box.classList.add("boxed_"); for (const [k, v] of [["--tb", p.tb], ["--tr", `${p.tr || 0}px`], ["--tm", `${p.tm || 0}px`], ["--ar", `${p.ar || 0}px`]]) box.style.setProperty(k, v); }
    if (p.rr) { box.classList.add("roundy_"); box.style.setProperty("--cr", `${p.rr}px`); }
    if (p.flo) box.classList.add("floor_"); if (p.dk) box.classList.add("piled_"); if (p.tp) box.classList.add("taped_"); if (p.fm) box.classList.add("farmed_"); if (p.b3) box.classList.add("books3_"); if (p.hg) box.classList.add("hotgrid_"); if (p.gg) box.classList.add("gymgrid_"); if (p.tg) box.classList.add("teagrid_"); if (p.lg) box.classList.add("lensgrid_"); if (p.wg) box.classList.add("wickgrid_"); if (p.cg) box.classList.add("claygrid_"); if (p.pg) box.classList.add("papergrid_"); if (p.mg) box.classList.add("wiregrid_"); if (p.og) box.classList.add("framegrid_"); if (p.eg) box.classList.add("sewgrid_"); if (p.ug) box.classList.add("sungrid_"); if (p.sng) box.classList.add("snipgrid_"); if (p.hqg) box.classList.add("wavegrid_"); if (p.fqg) box.classList.add("tiltgrid_"); if (p.frg) box.classList.add("fallgrid_"); if (p.rgg) box.classList.add("pingrid_"); if (p.rpg) box.classList.add("ripgrid_"); // they stand on a floor; they are on a little pile
    if (p.fra) box.classList.add("framed_"); // the photos hang in golden frames
    if (p.cov) { box.classList.add("cover_"); box.style.setProperty("--cr", `${p.rad || 0}px`); } // the photo fills its box
    if (p.hr) box.style.setProperty("--hr", `${p.hr}px`); if (p.line) box.classList.add("lined_"); if (p.sw) box.classList.add("hued_"); if (p.side) box.classList.add("side_"); if (p.nf) { box.style.setProperty("--nf", family(p.nf)); box.style.setProperty("--ns", `${p.ns || 1.2}em`); box.classList.add("loud_"); }
    // form: "mix" = big and small boxes that fill the width, "rows" = a list with round photos
    const form = p.slide ? "" : p.form || ""; if (form) box.classList.add(`f_${form}`);
    const mess = () => { // in disorder, like on a page of a magazine: each product has its place, its size and its angle, its words are beside it
      const l = [...box.querySelectorAll(".tile")].filter((x) => !x.hidden), [wide_, S] = MESS_[p.mess] || MESS_[0], per = S.length, high = p.mh || 618, by = p.w / wide_;
      l.forEach((x, i) => { const [x_, y_, w, r, tx_, ty, tw, al] = S[i % per], top = Math.floor(i / per) * high; x.style.cssText += `;left:${((x_ / wide_) * 100).toFixed(2)}%;top:${top + y_}px;width:${((w / wide_) * 100).toFixed(2)}%;--rot:${r}deg;--tx:${Math.round(tx_ * by)}px;--ty:${Math.round(ty * by)}px;--tw:${tw}px;--ta:${al ? "right" : "left"}`; }); box.style.height = `${Math.max(1, Math.ceil(l.length / per)) * high}px`; };
    const cat_ = () => { // a catalogue: each column goes on under the other one, the boxes do not have the same height
      const l = [...box.querySelectorAll(".tile")], on = l.filter((x) => !x.hidden), C = Math.max(1, p.cols || 3), cols_ = Array.from({ length: C }, () => make("div", { className: "col_" })), high = Array(C).fill(0); box.querySelectorAll(".col_").forEach((e) => e.remove()); box.append(...cols_);
      on.forEach((x, i) => { const h = CAT_[(i + Math.floor(i / C)) % CAT_.length], c = high.indexOf(Math.min(...high)); x.style.setProperty("--ph", h); high[c] += h + 150; cols_[c].append(x); }); l.filter((x) => x.hidden).forEach((x) => cols_[0].append(x)); };
    const lay = () => { if (form === "cat") return cat_(); if (form === "mess") return mess(); // five by five: one big box and four small ones, the big one goes from left to right. What is left at the end is wide
      if (form !== "mix") return; const l = [...box.querySelectorAll(".tile")].filter((x) => !x.hidden); let i = 0, right = false;
      l.forEach((x) => x.classList.remove("m_big", "m_right", "m_wide", "m_all"));
      while (l.length - i >= 5) { l[i].classList.add("m_big"); if (right) l[i].classList.add("m_right"); right = !right; i += 5; }
      const n = l.length - i; if (n === 1) l[i].classList.add("m_all"); if (n === 2) { l[i].classList.add("m_wide"); l[i + 1].classList.add("m_wide"); } if (n === 3) l[i].classList.add("m_wide"); };
    const shownHere = live ? filled(productsOf(p), hasPhoto) : productsOf(p), cats = p.filter ? [...new Set(shownHere.map((q) => q.cat).filter(Boolean))] : [];
    if (cats.length) { // the buttons that sort by category
      const pick_ = make("div", { className: `cats_${p.filter === 2 ? " catw_" : ""}` });
      ["", ...cats].forEach((c) => { const b = make("button", { type: "button", ariaPressed: String(!c), textContent: `${c || t("All")} (${c ? shownHere.filter((q) => q.cat === c).length : shownHere.length})` }); b.addEventListener("click", () => { if (!live) return; [...pick_.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b))); box.querySelectorAll(".tile").forEach((x) => { x.hidden = Boolean(c) && x.dataset.cat !== c; if (!x.hidden) x.animate({ opacity: [0, 1] }, { duration: 480 }); }); lay(); }); pick_.append(b); });
      box.append(pick_);
    }
    shownHere.forEach((q, i) => {
      const b = make("button", { type: "button", className: "tile" }), art_ = make("span", { className: "art_" }, p.b3 ? book3(pic(q.front, t("Image"), "fr"), { title: q.name, t: p.b3 === 2 ? 0.105 : 0.12, ry: 24, lite: 1 }) : pic(q.front, t("Image"), "fr"));
      const auto_ = (p.clean ? p.cells?.[q.id] : q.cell) || (p.clean && !p.match ? "" : tinted(p, q.front, "", i % 2 ? 0.55 : 0.35));
      if (p.turn !== 0 && q.back && !p.b3) art_.append(pic(q.back, "", "bk"));
      art_.append(soldTag(q));
      if (auto_) b.style.setProperty("--cell", auto_); else if (p.look === "card" && p.bg2 && i % 2) b.style.setProperty("--cell", p.bg2);
      b.append(art_, make("span", { className: `txt${p.up ? " up" : ""}` }, p.names === 0 ? null : tx(p, make("b", { textContent: q.name }), `p:${q.id}:name`, "name"), form === "mess" && q.text ? make("i", { className: "note_", textContent: q.text }) : null, p.prices === 0 ? null : priced(q, tx(p, make("em", { textContent: money(priceOf(q)) }), `p:${q.id}:price`, "price"))));
      const says = b.lastChild; b.dataset.cat = q.cat || ""; if (p.cu && q.cell) b.style.setProperty("--own", q.cell);
      if (p.cat && q.cat) { const c = make("small", { className: "cat_", textContent: q.cat }); if (p.cu) says.prepend(c); else if (p.side) says.append(c); else says.insertBefore(c, says.children[1] || null); }
      const hues = p.sw && (q.vars || []).find((v) => v.c); if (hues) says.append(make("span", { className: "hues_" }, ...hues.list.map((o) => make("i", { style: `background:${o.hex}` }))));
      if (p.btn) says.append(make("span", { className: "take_", textContent: t(isSold(q) ? "Sold out" : "Order_") })); else if (p.dot) says.append(make("span", { className: "dot_", style: `background:${p.dot}`, innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p.di ? "M7 7l10 10M17 8v9H8" : "M12 5v14M5 12h14"}"/></svg>` }));
      if (form === "film") { const f = make("span", { className: "tr_film" }, art_, make("i", { className: "tr_num" }, make("span", { textContent: `${i + 1}` }), make("span", { textContent: `${i + 1}A ▸` }))); b.prepend(f); }
      if (form === "tv") { const c = make("span", { className: "tv_case" }, art_, make("i", { className: "tv_knobs" })); art_.append(make("i", { className: "tv_lines" }), make("i", { className: "tv_glass" })); b.prepend(c); }
      if (form === "cat") { // the bar: in the bag at once, or its page
        const add = make("span", { textContent: words(p, isSold(q) ? "Sold out" : "Add to bag") }), see = make("span", { title: t("See the product"), innerHTML: '<svg viewBox="0 0 34 14" aria-hidden="true"><path d="M0 7h32M26 1l6 6-6 6"/></svg>' }); b.append(make("span", { className: "bar_cat" }, add, see));
        add.addEventListener("click", (e) => { if (!live || isSold(q)) return; e.stopPropagation(); if (q.sizes.length || (q.vars || []).length) { const sc = site.pages.flatMap((g) => g.items).find((x) => x.k === "scene"); return shopWindow(sc || p, q, sc ? windowOf(sc) : "rope"); } putInBag(q.id, "", "", null); add.textContent = `${t("Added")} ✓`; add.classList.add("did_"); setTimeout(() => { add.textContent = words(p, "Add to bag"); add.classList.remove("did_"); }, 1500); });
      }
      hot(b, { product: q.id }); b.addEventListener("click", () => live && openProduct(q.id, b.querySelector(".fr")));
      box.append(b);
    });
    lay();
    if (!box.childElementCount) box.append(make("p", { className: "none", textContent: t("No product yet.") }));
    if (p.slide) { // on one line: it is pulled to the side
      box.classList.add("row_"); let hold = null, far = 0;
      if (live) { box.addEventListener("pointerdown", (e) => { far = 0; if (e.pointerType === "mouse" && !e.button) hold = { x: e.clientX, left: box.scrollLeft, k: box.getBoundingClientRect().width / box.offsetWidth }; }); box.addEventListener("pointermove", (e) => { if (!hold) return; if (!e.buttons) { hold = null; return; } const d = (e.clientX - hold.x) / hold.k; far = Math.max(far, Math.abs(d)); if (far > 5) box.scrollLeft = hold.left - d; }); addEventListener("pointerup", () => { hold = null; }); box.addEventListener("click", (e) => { if (far > 5) { e.stopPropagation(); e.preventDefault(); } }, true); box.addEventListener("dragstart", (e) => e.preventDefault()); }
      return { link: linkRoll(shownHere.length, box) };
    }
    return {};
  },

  // ---------- The photos of the product that is open ----------
  gallery(p, box, live) {
    const q = nowProduct(), n = shotsIn(p, q);
    // In the editor every place is shown, with its name when it is empty. On the website only the photos are there
    let shots = Array.from({ length: n }, (_, i) => ({ k: shotKey(i), s: shotOf(q, shotKey(i)), i }));
    if (live) { shots = shots.filter((x) => x.s?.key); if (!shots.length) shots = [{ k: "front", s: null, i: 0 }]; }
    box.style.background = p.fix || q?.cell || tinted(p, q?.front, p.bg || "none");
    box.style.setProperty("--pad", `${p.pad}%`);
    if (isSold(q)) { const tag = soldTag(q); tag.classList.add("big_"); box.append(tag); }
    if (p.look === "tiles") {
      box.classList.add("tiles");
      const cols = bestCols(p.w, p.h, shots.length), rows = Math.ceil(shots.length / cols), left = cols * rows - shots.length;
      box.style.gridTemplate = `repeat(${rows},minmax(0,1fr))/repeat(${cols},minmax(0,1fr))`;
      box.append(...shots.map(({ k, s, i }, at) => hot(make("div", { style: `background:${p.fix || s?.bg || tinted(p, q?.front, p.cell || "#f1f1f4", 0.5)};${at === shots.length - 1 && left ? `grid-column:span ${left + 1}` : ""}` }, pic(s, shotName(i))), { product: q?.id || "", photo: k })));
      return { show: (k) => box.querySelector(`[data-photo="${k}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }) };
    }
    if (p.look === "side") { // the big photo, and the small ones on its left
      const first = shots[0], big = hot(make("div", { className: "big_shot" }, pic(first.s, shotName(first.i))), { product: q?.id || "", photo: first.k }), rest = shots.slice(1), room = p.h / Math.max(3, rest.length);
      box.classList.add("aside_"); box.style.background = "none"; box.style.setProperty("--room", p.fix || q?.cell || tinted(p, q?.front, p.bg || "#eee")); let on = first;
      const show = (k) => { const x = shots.find((y) => y.k === k); if (!x || x === on) return; big.replaceChildren(pic(x.s, shotName(x.i))); big.firstChild.animate({ opacity: [0.2, 1] }, { duration: 570, easing: "ease" }); on = x; };
      const side = make("div", { className: "small_" }, ...(live && !rest.length ? [] : (live ? shots : rest).map((x) => { const b = make("button", { type: "button", ariaLabel: shotName(x.i), style: `height:${Math.min(room, p.h / 3) - 8}px` }, pic(x.s, shotName(x.i))); hot(b, { product: q?.id || "", photo: x.k }); b.addEventListener("click", () => live && show(x.k)); return b; })));
      if (!side.childElementCount) box.classList.add("alone_"); box.append(side, big); return { show };
    }
    const strip = make("div", { className: "strip" }, ...shots.map(({ k, s, i }, at) => { const d = hot(make("div", {}, pic(s, shotName(i))), { product: q?.id || "", photo: k }); d.style.left = `${at * 100}%`; return d; }));
    const dots = make("div", { className: "dots" }, ...(shots.length > 1 ? shots.map(({ k }, i) => { const b = make("button", { type: "button", ariaLabel: `${t("Photo")} ${i + 1}`, ariaPressed: String(!i) }); return live ? b : hot(b, { product: q?.id || "", photo: k }); }) : []));
    box.append(strip, dots);
    if (p.leave !== 0) { const b = make("button", { type: "button", className: "leave", ariaLabel: t("Back"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' }); b.addEventListener("click", () => live && goBack()); backLook(b, p); box.append(b); }
    const turn = slides(p, box, strip, dots, shots.length, live);
    return { link: turn.link, show: (k) => turn(Math.max(shots.findIndex((x) => x.k === k), 0)) };
  },

  // ---------- Name, price, sizes and order of the product that is open ----------
  buy(p, box, live) {
    const q = nowProduct();
    box.style.cssText += `;${styleOf(p)}`;
    box.classList.add("sell"); if (p.solid) box.classList.add("solid"); if (p.hw) box.style.setProperty("--hw", p.hw);
    if (!q) { box.append(make("p", { className: "none", textContent: t("No product yet.") })); return {}; }
    const pick = sizePick(q, p, !live);
    box.append(tx(p, make("h2", { textContent: q.name }), `p:${q.id}:name`, "name"), priced(q, tx(p, make("p", { className: "cost", textContent: money(priceOf(q)) }), `p:${q.id}:price`, "price")));
    if (q.text) box.append(tx(p, make("p", { className: "about", textContent: q.text }), `p:${q.id}:text`, "about"));
    if (isSold(q)) { box.append(make("div", { className: "nomore_" }, make("strong", { textContent: t("Sold out") }), make("p", { textContent: t("This product can’t be ordered for now.") }))); return {}; } // no sizes, no form
    const vary = varPick(q, p, live, toShot, goProduct), can = () => vary.ok() && pick.has(), line = () => ({ id: q.id, size: pick.size() || "", count: 1, opt: vary.text(), shot: vary.shot() });
    box.append(...vary.rows);
    if (p.finder !== 0 && q.sizes.length && !q.off?.includes("finder")) box.append(finder(p, pick.pick));
    box.append(pick.sizes, pick.miss);
    const add = said(p, "button", "Add to bag", { type: "button", className: "add plain" });
    add.addEventListener("click", () => { if (!live || !can()) return; const l = line(); putInBag(q.id, l.size, l.opt, l.shot); add.textContent = t("Added"); setTimeout(() => { add.textContent = words(p, "Add to bag"); openBag(p); }, 420); });
    if (p.form !== 0) box.append(said(p, "h3", "Order now"), orderForm(p, () => [line()], live, (who) => thankYou([line()], who, false), can, p.add !== 0 ? add : null));
    else if (p.add !== 0) box.append(add);
    if (!live) box.querySelectorAll("input,select,button").forEach((e) => { e.tabIndex = -1; });
    return {};
  },

  bag(p, box, live) {
    const b = make("button", { type: "button", className: "bagb", ariaLabel: t("Bag"), innerHTML: BAG_ICON }, make("b", { textContent: live ? bagCount() || "" : "" }));
    box.style.color = p.c1; b.style.setProperty("--thin", p.thin ?? 20);
    b.addEventListener("click", () => live && openBag(p));
    box.append(b);
    return {};
  },

  // ---------- Three lines that open a menu on the side: the logo, the pages and the buttons ----------
  burger(p, box, live) {
    const b = make("button", { type: "button", className: "bagb", ariaLabel: t("Menu"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:1.8"><path d="M2 5h20M2 12h20M2 19h20"/></svg>' });
    box.style.color = p.c1; b.addEventListener("click", () => live && openSide(p)); box.append(b); return {};
  },

  thanks(p, box, live) {
    const top_ = productOf(((live && shop.order?.lines) || [])[0]?.id) || nowProduct(); box.style.cssText += `;${styleOf(p)};--room:${p.fix || tinted(p, top_?.front, p.bg)}`;
    box.classList.add(p.look === "center" ? "mid" : "half");
    const first = nowProduct(), o = (live && shop.order) || { lines: first ? [{ id: first.id, size: first.sizes?.length ? "M" : "", count: 1 }] : [], who: { name: "Amal", phone: "22 333 444" }, many: false };
    const seen = [...new Set(o.lines.map((l) => l.id))].map(productOf).filter(Boolean), size = (l) => lineSays(l, l.count > 1 ? ` × ${l.count}` : "");
    if (o.many) box.classList.add("haul");
    const left = make("div", { className: "bought" }, ...(o.many ? seen.map((q) => { const same = o.lines.filter((l) => l.id === q.id); return make("figure", {}, pic(q.front, q.name), make("figcaption", {}, q.name, make("small", { textContent: same.map(size).join(" / ") }), money(cents(priceOf(q) * same.reduce((n, l) => n + l.count, 0))))); }) : seen.map((q) => pic(linePhoto(o.lines.find((l) => l.id === q.id), q), q.name))));
    const more = said(p, "button", "Keep shopping", { type: "button", className: "add" });
    more.addEventListener("click", () => live && openShow(0));
    const tick = make("div", { innerHTML: '<svg class="tick" viewBox="0 0 104 78" aria-hidden="true"><path d="M3 42l31 32L101 4" pathLength="1"/></svg>' }).firstChild;
    const right = make("div", { className: "told" }, tick, said(p, "p", "Thank you {n}. We will call you on", { textContent: words(p, "Thank you {n}. We will call you on").replace("{n}", o.who.name.split(" ")[0]) }), make("h2", {}, tx(p, make("bdi", { dir: "ltr", textContent: o.who.phone }), "phone")), said(p, "p", "to confirm your order. You pay on delivery."),
      o.many ? null : make("ul", {}, ...o.lines.map((l) => make("li", {}, make("span", {}, tx(p, make("b", { textContent: productOf(l.id)?.name || "" }), `p:${l.id}:name`, "name"), make("small", { textContent: size(l) })), make("span", { textContent: money(cents(priceOf(productOf(l.id)) * l.count)) })))), ...sums(o.lines, p), more);
    box.append(left, right);
    if (live) { box.classList.add("arrive"); [...right.children].slice(1).forEach((e, i) => { e.style.animationDelay = `${260 + i * 70}ms`; }); }
    return {};
  },

  // ---------- A menu that slides: each plate rolls to the middle, then its price, its words and its ingredients appear ----------
  plates(p, box, live) {
    const list = live ? filled(productsOf(p), hasPhoto) : productsOf(p), n = list.length, size = p.ps || 400, step = p.step || Math.max(Math.min(p.w * 0.54, size * 1.22), n > 2 ? (p.w + size) / n : 0), seen_ = p.step ? 1.7 : (p.w / 2 + size / 2) / step, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.style.cssText += `;${styleOf(p)};--ps:${size}px`; box.classList.add("menu_plates");
    if (!n) { box.append(make("p", { className: "none", textContent: t("No product yet.") })); return {}; }
    let at = Math.min(state[p.id] ?? 0, n - 1), u = at, frame = 0, hold = null, moved = false, spun = 0, spunAt = 0;
    const plateOpen = (q) => shopWindow(p, q, "plate");
    const stage = make("div", { className: "rollers_" }), info = make("div", { className: "dish_info" });
    const far = (i) => { const d = i - u; return n > 2 ? ((((d + n / 2) % n) + n) % n) - n / 2 : d; };
    const all = list.map((q, i) => { const e = hot(make("button", { type: "button", className: "plate_", ariaLabel: q.name }, plateOf(q, t("Image"))), { product: q.id, hang: i }); stage.append(e); return e; });
    const put = () => all.forEach((e, i) => { const d = far(i), a = Math.abs(d); e.style.transform = `translateX(${d * step}px) rotate(${(d * step * 57.3) / (size / 2) / 2.2}deg) scale(${1 - 0.1 * Math.min(a, 1)})`; e.style.visibility = a > seen_ ? "hidden" : ""; e.style.zIndex = a < 0.5 ? 2 : 1; e.style.filter = a > 0.02 ? `brightness(${(1 - 0.52 * Math.min(a, 1)).toFixed(3)})` : ""; }); // the plate that is shown is in the light, the others are darker
    const tell = (still = false) => { // the words of the plate in the middle, one after the other
      const q = list[at], big = tx(p, make("em", { textContent: money(priceOf(q)) }), `p:${q.id}:price`, "price"), order = said(p, "button", "Order_", { type: "button", className: "go_" });
      order.addEventListener("click", () => live && plateOpen(q));
      info.replaceChildren(...[tx(p, make("h3", { textContent: q.name }), `p:${q.id}:name`, "name"), q.text ? tx(p, make("p", { className: "about", textContent: q.text }), `p:${q.id}:text`, "about") : null, ingredients(q, live), isSold(q) ? make("strong", { className: "none_", textContent: t("Sold out") }) : order].filter(Boolean));
      if (live && !calm && !still) { let k = 0; [...info.children].flatMap((e) => (e.matches(".ings_") ? [...e.children] : [e])).forEach((e) => e.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 630, delay: 60 * k++, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" })); }
      tag.replaceChildren(onSale(q) ? make("del", { textContent: money(q.price) }) : "", big); if (live && !calm && !still) tag.animate([{ scale: 0.3, rotate: "-40deg", opacity: 0 }, { scale: 1, rotate: "0deg", opacity: 1 }], { duration: 690, easing: "cubic-bezier(.2,1.5,.4,1)" });
      count.textContent = `${at + 1} / ${n}`;
    };
    const tag = hot(make("span", { className: "tag_price" }), { product: list[at].id }), count = make("span", { className: "count_of" });
    const go = (i, now = false) => { // i can go past the end: it turns around
      const from = u, goal = n > 2 ? i : Math.min(Math.max(i, 0), n - 1), next = ((goal % n) + n) % n, other = next !== at; at = next; if (live) state[`${p.id}live`] = at; else state[p.id] = at; tag.dataset.product = list[at].id;
      if (other) tell(); cancelAnimationFrame(frame); if (now || calm) { u = at; put(); return; }
      const zero = performance.now(), time = live ? 760 : 460, play = (x) => { const k = Math.min(1, (x - zero) / time), e = 1 - (1 - k) ** 4; u = from + (goal - from) * e; if (k < 1) frame = requestAnimationFrame(play); else u = at; put(); }; frame = requestAnimationFrame(play);
    };
    const arrow = (by, label, d) => { const b = make("button", { type: "button", className: "turn_to", ariaLabel: t(label), innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` }); b.addEventListener("click", () => live && go(Math.round(u) + by)); return b; };
    stage.append(tag);
    box.append(stage, make("div", { className: "turns_", hidden: n < 2 }, arrow(-1, "Previous", "M20 12H4M10 6l-6 6 6 6"), count, arrow(1, "Next", "M4 12h16M14 6l6 6-6 6")), info);
    if (live) {
      at = Math.min(state[`${p.id}live`] ?? at, n - 1); u = at;
      const wide = () => box.getBoundingClientRect().width / p.w || 1;
      stage.addEventListener("pointerdown", (e) => { if (e.button) return; cancelAnimationFrame(frame); hold = { x: e.clientX, u, time: e.timeStamp, id: e.pointerId }; moved = false; });
      stage.addEventListener("pointermove", (e) => { if (!hold) return; const go_ = (e.clientX - hold.x) / wide(); if (!moved && Math.abs(go_) < 6) return; if (!moved) { moved = true; stage.setPointerCapture(hold.id); stage.classList.add("held"); } u = hold.u - go_ / step; put(); });
      const up = (e) => { if (!hold) return; const h = hold; hold = null; stage.classList.remove("held"); if (!moved) return; const by = h.u - u, quick = Math.abs(e.clientX - h.x) / (e.timeStamp - h.time) > 0.35; go(Math.abs(by) > 0.18 || quick ? Math.round(h.u) - Math.sign(by) * Math.max(1, Math.round(Math.abs(by))) : Math.round(h.u)); };
      stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
      all.forEach((e, i) => e.addEventListener("click", () => { if (moved) return; const d = Math.round(far(i)); if (d) go(Math.round(u) + d); else plateOpen(list[i]); }));
      let wheeled = 0; box.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.6 || Math.abs(e.deltaX) < 6 || e.timeStamp - wheeled < 520) return; wheeled = e.timeStamp; go(Math.round(u) + Math.sign(e.deltaX)); }, { passive: true });
      box.addEventListener("keydown", (e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); go(Math.round(u) + by); } });
    }
    put(); tell();
    // The words take the room of the longest dish, so that nothing under them moves from one plate to the next
    const tall = () => { const now = at; let most = 0; info.style.minHeight = "0"; list.forEach((q, i) => { at = i; tell(true); most = Math.max(most, info.offsetHeight); }); at = now; tell(true); info.style.minHeight = `${most}px`; };
    return { tall, link: linkTurn(n, () => ((u % n) + n) % n, (d) => { const i = Math.round(u + d); if (i !== Math.round(u)) go(i); }, (d) => go(Math.round(u) + d)), near: (i) => { const d = Math.round(far(i)); if (d) go(Math.round(u) + d); } };
  },

  // ---------- The page of a dish: the plate on its colour, its ingredients, and the order written on a kitchen ticket ----------
  dish(p, box, live) {
    const q = nowProduct(); box.style.cssText += `;${styleOf(p)}`; if (isCup(p) && q) return cafePage(p, box, live, q); box.classList.add("dish_page");
    if (!q) { box.append(make("p", { className: "none", textContent: t("No product yet.") })); return {}; }
    const room = q.cell || p.bg || "#cf3f0c", light = /^#[0-9a-f]{6}$/i.test(room) && [1, 3, 5].reduce((n, i, k) => n + parseInt(room.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) > 165; box.style.background = room; box.style.setProperty("--on", light ? p.c1 : p.c2 || "#fdf3e4"); box.style.setProperty("--paper_", p.paper || "#fdf6e8");
    const back = make("button", { type: "button", className: "leave", ariaLabel: t("Back"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' }); back.addEventListener("click", () => live && goBack()); backLook(back, p); if (p.leave === 0) back.hidden = true; if (p.lx) back.classList.add("beside_menu");
    const big = hot(make("div", { className: "big_plate" }, plateOf(q, t("Image"))), { product: q.id, photo: "front" }), first = q.front;
    if (isSold(q)) big.append(soldTag(q));
    const plates_ = shotRow(q, live, (s) => { const e = plateOf({ front: s }, t("Image")); big.firstChild.replaceWith(e); e.animate({ opacity: [0.2, 1] }, 320); }, "onplate_"), left = make("div", { className: "table_" }, back, big, plates_.row), beside = make("div", { className: "beside_" }, tx(p, make("h2", { textContent: q.name }), `p:${q.id}:name`, "name"), q.text ? tx(p, make("p", { textContent: q.text }), `p:${q.id}:text`, "about") : null, ingredients(q, live) || ""); left.append(beside);
    // The other dishes: one click changes the plate
    const others = (site.products || []).filter((x) => !live || hasPhoto(x)); if (p.more !== 0 && others.length > 1) beside.append(make("div", { className: "rest_" }, ...others.slice(0, 12).map((x) => { const b = make("button", { type: "button", title: x.name, ariaLabel: x.name, ariaPressed: String(x === q) }, pic(x.front, "")); b.addEventListener("click", () => live && x !== q && goProduct(x.id)); return b; })));
    // The ticket
    let many = 1; const pick = sizePick(q, p, !live), vary = varPick(q, p, live, plates_.to, goProduct), can = () => vary.ok() && pick.has(), line = () => ({ id: q.id, size: pick.size() || "", count: many, opt: vary.text(), shot: "" });
    const paper = make("div", { className: "ticket_ sell" }), cost = make("span"), num = make("b", { textContent: "1" });
    const step = (by, s, label) => { const b = make("button", { type: "button", textContent: s, ariaLabel: t(label) }); b.addEventListener("click", () => { if (!live) return; many = Math.min(20, Math.max(1, many + by)); again(); }); return b; };
    const again = () => { num.textContent = many; cost.replaceChildren(priced(q, tx(p, make("em", { textContent: money(cents(priceOf(q) * many)) }), `p:${q.id}:price`, "price"), many)); paper.querySelector(".sums")?.replaceChildren(...sums([line()], p)); };
    paper.append(make("div", { className: "shop_" }, site.name), said(p, "p", "Your order", { className: "kind_of" }), make("hr"), make("div", { className: "line_" }, make("span", { className: "many_of" }, step(-1, "−", "Remove one"), num, step(1, "+", "Add one")), make("span", { textContent: q.name }), cost));
    if (isSold(q)) paper.append(make("div", { className: "nomore_" }, make("strong", { textContent: t("Sold out") }), make("p", { textContent: t("This product can’t be ordered for now.") })));
    else {
      paper.append(...vary.rows, ...(q.sizes.length ? [pick.sizes, pick.miss] : []));
      const add = said(p, "button", "Add to bag", { type: "button", className: "add plain" });
      add.addEventListener("click", () => { if (!live || !can()) return; const l = line(); for (let i = 0; i < many; i++) putInBag(q.id, l.size, l.opt, l.shot); add.textContent = t("Added"); setTimeout(() => { add.textContent = words(p, "Add to bag"); openBag({ ...p, c1: "#15181a" }); }, 420); });
      paper.append(make("hr"), orderForm(p, () => [line()], live, (who) => thankYou([line()], who, false), can, p.add !== 0 ? add : null));
    }
    again(); const holds = make("div", { className: "holds_" }, paper); box.append(left, holds); if (p.more !== 0) sideways(left, others, q, live);
    // Every dish takes the same height: what is longer is made a little smaller, so that all of it is seen
    const fit = () => { if (box.closest(".tiny")) return; const H = box.offsetHeight; if (!H) return; for (const [e, room, most] of [[paper, H - 24, 1.16], [beside, H - 56, 1]]) e.style.scale = Math.min(most, room / e.offsetHeight).toFixed(3); };
    new ResizeObserver(fit).observe(paper); new ResizeObserver(fit).observe(beside); new ResizeObserver(fit).observe(box);
    if (!live) box.querySelectorAll("input,select,button").forEach((e) => { e.tabIndex = -1; });
    else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { big.firstChild.animate([{ transform: "translateX(-140%) rotate(-220deg)" }, { transform: "none" }], { duration: 1580, easing: "cubic-bezier(.2,.8,.2,1)" }); paper.animate([{ transform: "translateY(-60px)", opacity: 0, clipPath: "inset(0 0 100% 0)" }, { transform: "none", opacity: 1, clipPath: "inset(0 0 -20px 0)" }], { duration: 1140, delay: 160, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); }
    return {};
  },

  // Words that pass without stopping
  band(p, box, live) {
    box.style.background = p.bg || "none"; box.style.color = p.c1; box.classList.add("band_");
    const run = make("div", { className: "run_" }), one = () => { const s = said(p, "span", p.say || "New collection"); return make("div", {}, s, make("i", { textContent: "✦" })); };
    run.style.cssText = `font-family:${family(p.f1).replace(/"/g, "'")};font-size:${p.size}px;font-weight:${p.weight || 400};font-style:${p.it ? "italic" : "normal"};text-transform:${p.up ? "uppercase" : "none"};--t:${p.speed || 26}s`;
    const often = Math.min(24, Math.max(4, Math.ceil((p.w * 1.25) / Math.max(60, words(p, p.say || "New collection").length * p.size * 0.42 + p.size * 1.7)))); for (let i = 0; i < often * 2; i++) run.append(one());
    if (p.back_) run.classList.add("back_"); box.append(run); return {};
  },
  forge(p, box) {
    box.style.color = p.c1;
    box.append(make("span", { className: "forge", innerHTML: document.querySelector(".home svg").outerHTML }, "Powered by WebForge 2027"));
    return {};
  },
};
// The places of what is in disorder: from the left, from the top, how wide, its angle, then its words: from its left, from its top, how wide, 1: written towards the right
const MESS_ = [
  [1270, [[40, 10, 230, -8, 236, 90, 175, 0], [500, 0, 250, 10, 254, 64, 175, 0], [965, 6, 190, -14, 12, 152, 230, 0], [300, 226, 230, 14, -186, 106, 175, 1], [600, 226, 330, -6, 336, 40, 190, 0], [60, 436, 150, 8, 158, 62, 175, 0], [1030, 356, 190, 12, 0, 162, 230, 0]]],
  [1380, [[20, 0, 230, 12, 240, 80, 180, 0], [500, 24, 240, -10, 250, 74, 175, 0], [980, 0, 210, 6, 216, 72, 180, 0], [225, 240, 290, -5, -200, 100, 185, 1], [640, 262, 220, 16, 232, 62, 180, 0], [1080, 236, 270, -8, 26, 262, 240, 0]]],
  [1000, [[10, 150, 380, -7, 46, 304, 280, 0], [486, 4, 320, 6, 40, 252, 250, 0], [690, 270, 300, -4, 40, 218, 250, 0]]],
];
const CAT_ = [300, 236, 330, 372, 262, 292, 246, 340]; // how high the photos of the catalogue are
const AUTO = new Set(["text", "grid", "buy", "plates"]); // their height comes from what is inside

// The look of the boxes of a grid: color (everything on a colour), under (the words under the photo), free (nothing behind), line (a thin frame), round
// ---------- The colour of every element of a part ----------
// [key, name, where it is, what is painted: b its back, t its words]. The colours are kept in p.pt; a colour for one card only is kept as "key@product"
const B_ = [["btn", "Button", ".add:not(.plain)", "b"], ["btnt", "Text of the button", ".add:not(.plain)", "t"]], PAINTS = {
  grid: [["card", "Card", ".tile", "b"], ["name", "Name", ".txt b", "t"], ["price", "Price", ".txt em", "t"], ["cat", "Category", ".cat_", "t"], ["btn", "Button", ".take_", "b"], ["btnt", "Text of the button", ".take_", "t"], ["dot", "Round button", ".dot_", "b"], ["tab", "Buttons to sort", ".cats_ [aria-pressed=true]", "b"], ["case", "Television", ".tv_case", "v", "--case", "#141918", "tv"], ["strip", "Film", ".tr_film", "v", "--strip", "#2c221a", "film"], ["num", "Number", ".tr_num", "t", "", "", "film"]],
  plates: [["name", "Name", ".dish_info h3", "t"], ["text", "Text", ".dish_info .about", "t"], ["ing", "Ingredients", ".ings_ b", "t"], ["ingc", "Circles", ".ings_ i", "b"], ["tag", "Price label", ".tag_price", "b"], ["tagt", "Price", ".tag_price em", "t"], ["btn", "Button", ".go_", "b"], ["btnt", "Text of the button", ".go_", "t"], ["arrow", "Arrows", ".turn_to", "t"]],
  dish: [["name", "Name", ".beside_ h2", "t"], ["text", "Text", ".beside_>p", "t"], ["ing", "Ingredients", ".ings_ b", "t"], ["ingc", "Circles", ".ings_ i", "b"], ["arrow", "Arrow", ".leave", "t"], ["ink", "Words of the ticket", ".ticket_", "i"], ...B_, ["add", "Second button", ".add.plain", "b"], ["addt", "Its text", ".add.plain", "t"]],
  buy: [["name", "Name", "h2", "t"], ["price", "Price", ".cost", "t"], ["words", "Texts", ":is(.order,.fit,.sums,h3)", "t"], ["size", "Sizes", ".sizes button", "t"], ...B_, ["add", "Second button", ".add.plain", "b"], ["addt", "Its text", ".add.plain", "t"]],
  thanks: [["words", "Texts", ".told", "t"], ["phone", "Phone number", ".told h2", "t"], ["btn", "Button", ".add", "b"], ["btnt", "Text of the button", ".add", "t"], ["tick", "Tick", ".tick", "t"]],
  rope: [["name", "Name", ".cap b", "t"], ["price", "Price", ".cap em", "t"], ["bar", "Scroll bar", ".rbar i", "b"], ["hook", "Hangers", ".hk", "s"], ["arrow", "Arrow", ".ropearrow_", "t"]],
  bag: [["icon", "Icon", ".bagb", "t"], ["count", "Number", ".bagb b", "b"]], burger: [["icon", "Lines", ".bagb", "t"]], band: [["words", "Text", ".run_", "t"]], walk: [["arrow", "Arrows", ".nav", "t"], ["word", "Big word", ".word", "t"], ["thumb", "Small photos", ".thumbs .hole", "b"]], gallery: [["arrow", "Arrow", ".leave", "t"], ["dots", "Dots", ".dots button", "b"], ["behind", "Behind the photos", ".strip>.hot,.hot:not(button)", "b"]],
  thx: [["title", "Title", ".tx_hi", "t"], ["text", "Text", ".tx_ink", "t"], ["card", "Card", ".tx_card", "b"], ["btn", "Button", ".tx_more", "b"], ["btnt", "Text of the button", ".tx_more", "t"], ["word", "Big word", ".tx_word", "t"], ["slot", "Printer", ".tx_slot", "b"], ["cover", "Cover of the notebook", "", "v", "--cover", "#22252a", "letter"], ["page", "Paper", ".tx_back", "b", "", "", "letter"], ["photo", "Paper of the photos", ".tx_item", "b", "", "", "letter post"], ["d1b", "Rail", ".tx_back>.d1", "b", "", "", "label"], ["hook", "Hangers", ".tx_hook", "s"], ["string", "String", ".tx_string", "b"], ["d1r", "Line of the court", ".tx_back>.d1", "r", "", "", "bib"], ["d2r", "Circle of the court", ".tx_back>.d2", "r", "", "", "bib"], ["d2b", "Inside the circle", ".tx_back>.d2", "b", "", "", "bib"], ["num", "Number", ".tx_num", "t"], ["pin", "Pins", ".tx_pin", "b"], ["d1b", "Road", ".tx_back>.d1", "b", "", "", "sign"], ["d2t", "Lines of the road", ".tx_back>.d2", "t", "", "", "sign"], ["post", "Posts", ".tx_post", "v", "--post", "#c9cdce"], ["gift", "Gift box", "", "v", "--gift", "#3b3157", "gift"], ["ribbon", "Second colour", "", "v", "--c2", "#cbbfea", "gift bib sign easel"], ["d1b", "Mirror", ".tx_back>.d1", "b", "", "", "steam"], ["d1r", "Edge of the mirror", ".tx_back>.d1", "r", "", "", "steam"], ["d2b", "Shelf", ".tx_back>.d2", "b", "", "", "steam"], ["steam", "Writing", ".tx_steam", "t"], ["case", "Television", ".tv_case", "v", "--case", "#141918"], ["beam2", "Red light", "", "v", "--beam2", "#d64a3e", "air"], ["mark", "Stamp", ".tx_mark", "t"]],
};
// The colours are written in one small sheet per part, so that they stay when the part draws itself again
function paintPart(p) {
  const name = `paint_${p.id}`, old = document.getElementById(name), list = PAINTS[paintsOf(p)]; if (!list || !Object.keys(p.pt || {}).length) return old?.remove();
  const sheet = old || Object.assign(document.createElement("style"), { id: name }), me = `[data-id="${p.id}"]`.repeat(4), out = [];
  for (const [key, v] of Object.entries(p.pt).sort((a, b) => a[0].includes("@") - b[0].includes("@"))) {
    const [k, who] = key.split("@");
    if (k[0] === "_") { const to = list.find((x) => x[0] === k.slice(1))?.[2] || (k === "_photo" ? ".art_" : ""); if (to) out.push(`${me} ${to}{border-radius:${v}px!important;overflow:hidden}`); continue; }
    const one = list.find((x) => x[0] === k); if (!one || one[3] === "x" || !/^#[0-9a-f]{6}$/i.test(v)) continue; if (one[3] === "v") { out.push(`${me}${one[2] ? ` ${one[2]}` : ""}{${one[4]}:${v}!important}`); continue; } if ("sfr".includes(one[3])) { out.push(`${me} ${one[2]}{${{ s: "stroke", f: "fill", r: "border-color" }[one[3]]}:${v}!important}`); continue; }
    const [, , to, kind] = one, near = who ? (k === "card" ? `.tile[data-product="${who}"]` : `.tile[data-product="${who}"] ${to}`) : to, press = /^(btn|add)/.test(k), css = kind === "b" ? `background:${v}!important` + (press && to.includes(".add") ? `;border-color:${v}!important` : "") : kind === "i" ? `color:${v}!important;--ink:${v}` : press ? `color:${v}!important` : `color:${v}`;
    out.push(press ? `:not(#show) ${me} ${near}:not(.show *),.show ${me} ${near}:not(:hover){${css}}` : `${me} ${near}{${css}}`);
  }
  sheet.textContent = out.join("\n"); if (!old) document.head.append(sheet);
}
const BOXES = ["color", "round", "under", "free", "line"], boxOf = (p) => p.box || (p.look === "card" ? "color" : "under");

// Photos side by side that are swiped with a finger, the mouse or the dots
function slides(p, box, strip, dots, n, live) {
  let now = 0, hold = null;
  const turn = (i) => { now = Math.min(Math.max(i, 0), n - 1); strip.style.transform = `translateX(${-now * 100}%)`; [...dots.children].forEach((b, k) => b.setAttribute("aria-pressed", k === now)); };
  turn.link = { n, at: () => now, to: (i) => { const k = Math.round(i); if (k !== now) turn(k); }, by: (d) => turn((now + d + n) % n) };
  if (!live) return turn;
  [...dots.children].forEach((b, i) => b.addEventListener("click", () => turn(i)));
  strip.addEventListener("pointerdown", (e) => { if (e.button) return; hold = { x: e.clientX, time: e.timeStamp, go: 0 }; strip.setPointerCapture(e.pointerId); strip.classList.add("held"); });
  strip.addEventListener("pointermove", (e) => { if (!hold) return; hold.go = (e.clientX - hold.x) / (box.getBoundingClientRect().width / p.w); const end = (!now && hold.go > 0) || (now === n - 1 && hold.go < 0); strip.style.transform = `translateX(calc(${-now * 100}% + ${hold.go * (end ? 0.25 : 1)}px))`; });
  const up = (e) => { if (!hold) return; const { go, time } = hold; hold = null; strip.classList.remove("held"); turn((Math.abs(go) > 24 && Math.abs(go) / (e.timeStamp - time) > 0.35) || Math.abs(go) > p.w * 0.22 ? now - Math.sign(go) : now); };
  strip.addEventListener("pointerup", up); strip.addEventListener("pointercancel", up);
  let wheeled = 0; strip.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.6 || Math.abs(e.deltaX) < 6 || e.timeStamp - wheeled < 500) return; wheeled = e.timeStamp; turn(now + Math.sign(e.deltaX)); }, { passive: true }); // two fingers on a touchpad
  return turn;
}

// ---------- Sizes, height and weight, the order ----------
function sizePick(q, p, edit = false) {
  let size = null;
  const miss = make("p", { className: "miss", role: "status" });
  const sizes = make("div", { className: "sizes", role: "group", ariaLabel: t("Size_") }, ...q.sizes.map((s, i) => { const b = tx(p, make("button", { type: "button", textContent: s, ariaPressed: "false" }), `p:${q.id}:size:${i}`, "sizes"); if (isOut(q, s)) { b.classList.add("out_"); b.setAttribute("aria-disabled", "true"); b.title = t("Sold out"); } b.addEventListener("click", () => { if (isOut(q, s)) { size = null; [...sizes.children].forEach((o) => o.setAttribute("aria-pressed", "false")); miss.textContent = t("Size {size} is sold out.", { size: s }); return; } size = s; miss.textContent = ""; [...sizes.children].forEach((o) => o.setAttribute("aria-pressed", o === b)); }); return b; }));
  if (edit && q.sizes.length) { const more = make("button", { type: "button", className: "addsize_", title: t("Add a size"), ariaLabel: t("Add a size"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' }); more.dataset.of = q.id; sizes.append(more); }
  if (q.sizes.length === 1 && !isOut(q, q.sizes[0])) size = q.sizes[0];
  return { sizes, miss, size: () => size, pick: (s) => sizes.children[q.sizes.indexOf(s)]?.click(), has: () => { if (size || !q.sizes.length) return true; miss.textContent = t("Choose a size"); sizes.scrollIntoView({ block: "center", behavior: "smooth" }); return false; } };
}
const FIT = { S: [160, 170, 50, 65], M: [165, 178, 60, 75], L: [173, 185, 70, 85], XL: [180, 190, 80, 100], "2XL": [185, 198, 95, 115] };
function finder(p, pick) {
  const f = shop.fit, says = said(p, "p", "Move the sliders to find your size.");
  const tell = () => { const far = ([a, b, c, d]) => Math.abs(f.tall - (a + b) / 2) / (b - a) + Math.abs(f.weigh - (c + d) / 2) / (d - c), s = Object.keys(FIT).reduce((x, y) => (far(FIT[y]) < far(FIT[x]) ? y : x)); says.replaceChildren(`${t("Your size:")} `, make("strong", { textContent: s })); pick(s); };
  const one = (key, label, unit, min, max) => { const out = make("output", { textContent: `${f[key]} ${t(unit)}` }), i = make("input", { type: "range", min, max, value: f[key] }); i.addEventListener("input", () => { f[key] = Number(i.value); f.set = true; out.textContent = `${i.value} ${t(unit)}`; tell(); }); return make("label", {}, said(p, "span", label), out, i); };
  const box = make("div", { className: "fit" }, one("tall", "Your height", "cm", 150, 205), one("weigh", "Your weight", "kg", 40, 130), says);
  return box;
}
function sums(lines, p = {}) {
  const goods = lines.reduce((n, l) => n + l.count * priceOf(productOf(l.id)), 0), ship = goods >= FREE ? 0 : SHIP;
  const row_ = (c, a, b) => make("div", { className: c }, said(p, "span", a), make("span", { textContent: b }));
  return [row_("ship", "Delivery", ship ? money(ship) : t("Free")), row_("total", "Total", money(cents(goods + ship)))];
}
function orderForm(p, lines, live, done, can = () => true, extra = null) {
  const field = (label, input, wrong = t("Please fill this in.")) => make("label", {}, said(p, "span", label), input, make("small", { textContent: wrong }));
  const name = make("input", { autocomplete: "name" }), phone = make("input", { type: "tel", autocomplete: "tel-national", dir: "ltr" }), address = make("input", { autocomplete: "street-address" }), city = make("select", { disabled: true });
  const gov = make("select", {}, make("option", { value: "", textContent: t("Choose") }), ...TOWNS.map(([g]) => make("option", { value: g, textContent: g })));
  const towns = () => { const l = TOWNS.find(([g]) => g === gov.value)?.[1] || []; city.disabled = !l.length; city.replaceChildren(make("option", { value: "", textContent: l.length ? t("Choose") : t("Governorate first") }), ...l.map((x) => make("option", { value: x, textContent: x }))); };
  gov.addEventListener("input", towns); towns();
  const all = [name, phone, address, gov, city], fine = (e) => (e === phone ? /^(\+?216)?\d{8}$/.test(e.value.replace(/[\s.-]/g, "")) : Boolean(e.value.trim())), mark = (e) => (fine(e) ? e.removeAttribute("aria-invalid") : e.setAttribute("aria-invalid", "true"));
  all.forEach((e) => e.addEventListener("input", () => { if (e.hasAttribute("aria-invalid")) mark(e); }));
  const f = make("form", { className: "order", noValidate: true }, field("Name", name), field("Phone number", phone, t("Enter the 8 digits of a Tunisian number.")), field("Address", address), make("div", { className: "pair" }, field("Governorate", gov), field("City", city)), make("div", { className: "sums" }, ...sums(lines(), p)), said(p, "button", "Order_", { className: "add" }), extra, said(p, "p", "You pay on delivery."));
  f.addEventListener("submit", (e) => { e.preventDefault(); if (!live) return; const ask_ = all.filter((x) => !x.closest("[data-gone]")); ask_.forEach(mark); if (!can()) return; const wrong = ask_.find((x) => !fine(x)); if (wrong) return wrong.focus(); done({ name: name.value.trim(), phone: phone.value.replace(/[\s.-]/g, "").replace(/^\+?216/, "").replace(/(\d{2})(\d{3})(\d{3})/, "$1 $2 $3"), address: address.closest("[data-gone]") ? "" : address.value.trim(), gov: gov.value, city: city.value }); });
  return f;
}

// ---------- In the preview: moving between pages, the bag, the look ----------
const bagCount = () => shop.bag.reduce((n, l) => n + l.count, 0);
function showCount() { document.querySelectorAll("#show .bagb>b").forEach((b) => { b.textContent = bagCount() || ""; b.animate([{ scale: 0.4 }, { scale: 1.25, offset: 0.6 }, { scale: 1 }], { duration: 630 }); }); }
function putInBag(id, size, opt = "", shot = "") { if (shop.host || isSold(productOf(id)) || isOut(productOf(id), size)) return; const same = shop.bag.find((l) => l.id === id && l.size === size && (l.opt || "") === opt); if (same) same.count++; else shop.bag.push({ id, size, opt, shot, count: 1 }); showCount(); if (typeof ACTS !== "undefined") ACTS.fire("bag", id); }
const pageFor = (role) => site.pages.findIndex((q) => q.role === role);
function openProduct(id, from) {
  if (shop.host) return;
  if (typeof ACTS !== "undefined" && ACTS.fire("product", id)) return;
  shop.pid = id;
  const i = pageFor("product"); if (i < 0) return openLook({ f1: "Inter", f2: "Inter", c1: "#15181a" }, { wears: [id], room: "#e8eceb" }, () => {});
  const start = from?.getBoundingClientRect(); closeDrawer(true); openShow(i, true);
  const end = document.querySelector("#show .gallery :is(img,.hole)"), b = end?.getBoundingClientRect();
  if (start?.width && b?.width && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const z = b.width / end.offsetWidth, k = Math.min(start.width / b.width, start.height / b.height); end.animate([{ transform: `translate(${(start.x + start.width / 2 - b.x - b.width / 2) / z}px,${(start.y + start.height / 2 - b.y - b.height / 2) / z}px) scale(${k})` }, { transform: "none" }], { duration: 1200, easing: "cubic-bezier(.3,.7,.1,1)" }); }
}
function goBack() { const last = trail.pop(); openShow(last ? last.i : 0); if (last) { $("show").scrollTop = last.top; $("show").scrollLeft = last.left || 0; } }
function drawer(p, title, kids, wide = false, gone = () => {}) {
  closeDrawer(true);
  const d = make("aside", { className: `drawer sell${p.velvet ? " velvet_" : ""}${p.air ? " air_" : ""}${p.trip ? " trip_" : ""}${wide ? " wide_" : ""}${p.solid ? " solid" : ""}`, role: "dialog", ariaLabel: title }), v = make("div", { className: `veil${wide ? " clear" : ""}${p.velvet ? " velveil_" : ""}` });
  d.style.cssText = styleOf(p);
  const x = make("button", { type: "button", className: "shut", ariaLabel: t("Close"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>' });
  x.addEventListener("click", () => closeDrawer()); v.addEventListener("click", () => closeDrawer());
  const main = make("div", { className: "in" }, ...kids);
  d.append(make("div", { className: "top_" }, make("h2", { textContent: title }), x), main);
  (shop.host || $("show")).append(v, d); d.gone = gone;
  d.getBoundingClientRect(); d.classList.add("on"); v.classList.add("on"); x.focus({ preventScroll: true });
  return { d, main, title: d.querySelector("h2") };
}
function closeDrawer(now = false) {
  document.querySelectorAll(":is(#show,.demo_) :is(.drawer,.veil)").forEach((e) => { if (e.gone) { e.gone(); e.gone = null; } e.classList.remove("on"); if (now) e.remove(); else setTimeout(() => e.remove(), 1040); });
}
function openLook(p, look, gone, focus = () => {}) {
  const kids = filled(wearsOf(look), hasPhoto).map((q) => {
    const pick = sizePick(q, p), ph = make("button", { type: "button", className: "shot" }, pic(q.front, q.name)), add = make("button", { type: "button", className: "add", textContent: t("Add to bag") });
    ph.append(soldTag(q)); ph.style.background = q.front?.bg || `color-mix(in srgb,${look.room} 24%,#fff)`; ph.addEventListener("click", () => openProduct(q.id, ph.firstChild));
    const vary = varPick(q, p, true, (k) => ph.replaceChildren(pic(shotOf(q, k), q.name), soldTag(q)), (id) => openProduct(id));
    let back = false; const turn = make("button", { type: "button", className: "turn_", textContent: t("See the back"), hidden: !q.back }); turn.addEventListener("click", () => { back = !back; ph.replaceChildren(pic(back ? q.back : q.front, q.name), soldTag(q)); turn.textContent = t(back ? "See the front" : "See the back"); });
    add.addEventListener("click", () => { if (!vary.ok() || !pick.has()) return; putInBag(q.id, pick.size(), vary.text(), vary.shot()); add.textContent = t("Added"); setTimeout(() => { add.textContent = t("Add to bag"); }, 1400); });
    const piece = make("div", { className: "piece" }, ph, make("div", {}, make("small", { className: "kind_", textContent: t(KIND_NAMES[kindIn(look, q)]) }), make("h3", { textContent: q.name }), priced(q, make("p", { textContent: money(priceOf(q)) })), turn, ...(isSold(q) ? [make("strong", { className: "none_", textContent: t("Sold out") })] : [...vary.rows, pick.sizes, pick.miss, add])));
    // Over a piece, the model comes closer on it
    piece.addEventListener("pointerenter", () => focus(kindIn(look, q))); piece.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && focus(kindIn(look, q)));
    return piece;
  });
  shop.shift = shop.host ? 270 : isPhone() ? 0 : Math.min(540, innerWidth * 0.44) / 2 / (document.documentElement.clientWidth / WIDE);
  drawer(p, t("In this look"), kids, true, gone).d.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && focus(null));
}
// What is in the menu on the side: the same on every page (site.side)
const sideStart = () => ({ links: [], btns: [], pages: 1, bg: "#ffffff", ink: "#15181a" });
// There are no buttons in this menu any more: those of before become lines, each line has its name in the file (id)
function sideClean(S) {
  if (S.btns?.length) { const order = [t("Order_"), t("Button"), "Commander", "Order"]; S.links.push(...S.btns.filter((l) => l.sub?.length || (l.name && l.go && l.go !== "bag" && !order.includes(l.name)))); S.btns = []; }
  const ids = (l) => l.forEach((x) => { x.id ??= newId(); if (x.sub) ids(x.sub); }); ids(S.links); return S;
}
function smStyle(n, o, key) { // where a thing of the menu was put, and its look
  if (!n) return; const line = n.matches(".side_link,.side_group,.side_head,.side_text"), st = n.style; st.translate = o.x || o.y ? `${o.x || 0}px ${o.y || 0}px` : ""; st.opacity = o.o ?? ""; if (line) st.width = o.x > 0 ? `calc(100% - ${o.x}px)` : ""; if (o.gone) st.display = "none";
  if (line) o.s ? st.setProperty("--lz", `calc(var(--lz0,21px)*${o.s})`) : st.removeProperty("--lz"); else { st.scale = o.s || ""; st.transformOrigin = key === "x" ? "100% 0" : "0 0"; }
  st.color = o.c || ""; if (o.b) { st.background = o.b; st.boxShadow = `0 0 0 6px ${o.b}`; } else if (line || key === "logo" || key === "x") { st.background = ""; st.boxShadow = ""; }
}
const sideFlat = (l) => l.flatMap((x) => [x, ...sideFlat(x.sub || [])]); // the lists too
const sideLinks = (S) => [...S.links.filter((l) => l.name || l.med), ...(S.pages === 0 ? [] : site.pages.filter((g) => !["product", "thanks", "studio"].includes(g.role) && !S.hide?.includes(g.id) && !sideFlat(S.links).some((l) => l.go === `#${g.id}`)).map((g) => ({ name: g.name, go: `#${g.id}` })))];
const sideOpen = new Set(); // the lists that are open
function sideMedia(S) { const e = pic(S.med, "", "side_med"); e.style.height = `${S.mh || 200}px`; return e; }
function sideInside(S, p, press, told) { // its logo, its links and its buttons
  const d = make("aside", { className: "side_menu" }); d.style.cssText = `--f1:${family(p.f1 || "Inter")};--f2:${family(p.f2 || "Inter")}`;
  const x = make("button", { type: "button", className: "shut", ariaLabel: t("Close"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>' }); x.addEventListener("click", () => press(null));
  const one = (l, cls) => { const b = make("button", { type: "button", className: cls, }, make("span", { className: "sm_t", textContent: l.name })); if (l.id) b.dataset.sm = l.id; b.addEventListener("click", () => press(l)); return b; };
  // A link that holds a list: a click opens it just under (Clothes: men, women…)
  const line = (l, deep) => {
    if (l.head || l.txt) { const h = make(l.head ? "strong" : "p", { className: l.head ? "side_head" : "side_text" }, make("span", { className: "sm_t", textContent: l.name })); h.dataset.sm = l.id; return h; }
    if (l.med) { const m = pic(l.med, "", "side_med"); m.style.height = `${l.h || 180}px`; m.dataset.sm = l.id; if (!l.go || told) return m; delete m.dataset.sm; const b = make("button", { type: "button", className: "side_pic" }, m); b.dataset.sm = l.id; b.addEventListener("click", () => press(l)); return b; }
    const b = one(l, deep ? "side_link side_in" : "side_link"); if (!l.sub?.length) return b;
    const list = make("div", { className: "side_sub" }, make("div", {}, ...l.sub.filter((m) => m.name || m.med).map((m) => line(m, deep + 1)))), h = b.cloneNode(true), box = make("div", { className: "side_group" }, h, list); h.classList.add("side_more"); h.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>');
    const set = (on) => { box.classList.toggle("open_side", on); h.setAttribute("aria-expanded", on); list.inert = !on; }; set(sideOpen.has(l)); if (l.id) { delete h.dataset.sm; box.dataset.sm = l.id; } if (told) { box.smToggle = () => { const on = !box.classList.contains("open_side"); on ? sideOpen.add(l) : sideOpen.delete(l); set(on); told(l, on); }; return box; } h.addEventListener("click", () => { const on = !box.classList.contains("open_side"); on ? sideOpen.add(l) : sideOpen.delete(l); if (on) [...box.parentNode.children].forEach((o) => { if (o !== box && o.matches(".open_side")) o.firstChild.click(); }); set(on); }); return box;
  };
  const logo = S.logo?.key ? pic(S.logo, "", "side_logo") : make("strong", { textContent: site.name }); logo.dataset.sm = "logo"; x.dataset.sm = "x"; const med = S.med?.key ? sideMedia(S) : ""; if (med) med.dataset.sm = "med";
  d.append(make("div", { className: "side_top" }, logo, x), make("nav", {}, ...sideLinks(S).map((l) => line(l, 0))), med);
  return d;
}
function openSide(p) {
  closeDrawer(true); const S = sideClean(site.side || sideStart()), v = make("div", { className: "veil" }), d = sideInside(S, p, (l) => { if (!l) return closeDrawer(); if (!l.go || shop.host) return; closeDrawer(l.go[0] === "#" || l.go === "bag"); goTo(l.go); });
  d.classList.add("drawer"); d.setAttribute("role", "dialog"); d.ariaLabel = t("Menu"); dressSide(d, v, S); v.addEventListener("click", () => closeDrawer());
  (shop.host || $("show")).append(v, d); d.getBoundingClientRect(); d.classList.add("on"); v.classList.add("on"); d.querySelector(".shut").focus({ preventScroll: true });
}
function openBag(p) {
  const st = { f1: p.f1 || "Inter", f2: p.f2 || "Inter", c1: "#15181a", solid: p.solid, words: p.words, velvet: /^(chain|tv.*|trip.*)$/.test(outfitLook().sc), trip: /^trip/.test(outfitLook().sc), air: /^tv/.test(outfitLook().sc) }, D = drawer(st, words(st, "Bag"), []); let drawn = 0;
  const fill = () => {
    const lines = shop.bag.map((l) => { const q = productOf(l.id); if (!q) return null; const step = (by, s, label) => { const b = make("button", { type: "button", textContent: s, ariaLabel: label }); b.addEventListener("click", () => { l.count += by; shop.bag = shop.bag.filter((x) => x.count > 0); showCount(); fill(); }); return b; }; return make("div", { className: "bline" }, pic(linePhoto(l, q), ""), make("div", {}, q.name, make("small", { textContent: lineSays(l) }), make("div", { className: "many" }, step(-1, "−", t("Remove one")), make("span", { textContent: l.count }), step(1, "+", t("Add one")))), priced(q, make("span", { textContent: money(cents(priceOf(q) * l.count)) }), l.count)); });
    const go = make("button", { type: "button", className: "add", textContent: words(st, "Order_") });
    go.addEventListener("click", () => { D.title.textContent = words(st, "Order now"); const f = orderForm(st, () => shop.bag, true, (who) => { const l = shop.bag; shop.bag = []; thankYou(l, who, true); }); D.main.replaceChildren(f); D.main.animate([{ transform: `translateX(${lang === "ar" ? -60 : 60}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 720, easing: "cubic-bezier(.2,.8,.2,1)" }); f.querySelector("input").focus({ preventScroll: true }); });
    lines.forEach((e, i) => e?.style.setProperty("--k", i)); if (drawn++) D.d.classList.add("again_"); // the jewels come in only once
    D.main.replaceChildren(...(shop.bag.length ? [make("div", { className: "blines" }, ...lines), make("div", { className: "pay" }, ...sums(shop.bag, st), go)] : [make("p", { className: "none", textContent: t("Your bag is empty.") })]));
  };
  fill();
}
function thankYou(lines, who, many) { // the order is registered by track.js
  shop.order = { lines, who, many };
  const i = pageFor("thanks"); closeDrawer(true);
  if (i >= 0) { trail.length = 0; openShow(i); } else drawer({ f1: "Inter", f2: "Inter", c1: "#15181a" }, t("Thank you"), [make("p", { textContent: `${t("Thank you {n}. We will call you on", { n: who.name })} ${who.phone}` })]);
}
