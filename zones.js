"use strict";
// ---------- Drag and drop: a blank page cut in three, the header, the body and the footer. Everything can be put anywhere ----------
// page.free = { head, foot }: how high the header and the footer are. The body is what is left between them
for (const [w, l] of Object.entries({
  "Close the empty places": ["Fermer les places vides", "أغلق الأماكن الفارغة"], "Blocks_": ["Blocs", "عناصر"], "Pull a block onto the page.": ["Tirez un bloc sur la page.", "اسحب عنصرًا إلى الصفحة."], "Drop something here": ["Déposez quelque chose ici", "أفلت شيئًا هنا"], "Ready-made header": ["En-tête tout fait", "رأس جاهز"], "Ready-made section": ["Section toute faite", "قسم جاهز"], "Ready-made footer": ["Pied de page tout fait", "تذييل جاهز"],
  "Pull to change the height": ["Tirez pour changer la hauteur", "اسحب لتغيير الارتفاع"], "Height_": ["Hauteur", "الارتفاع"], "Empty this part": ["Vider cette partie", "أفرغ هذا الجزء"], "Line_": ["Ligne", "خط"], "Links_": ["Liens", "روابط"], "Colour_": ["Couleur", "لون"], "Slideshow_": ["Images", "صور"],
  "The order page and the thank you page are ready, at the top.": ["La page de commande et la page de merci sont prêtes, en haut.", "صفحة الطلب وصفحة الشكر جاهزتان في الأعلى."],
})) WORDS[w] ??= l;
const zoneAt = (y, g = page()) => (y < g.free.head ? "Header" : y >= g.h - g.free.foot ? "Footer" : "Body");
const zoneStart = (g) => { if (g.free || !["home", undefined].includes(g.role) && g.role) return; const f = footOf(g); g.free = { head: Math.max(96, ...inZone("Header", g).map((p) => p.y + p.h + 12)), foot: f === null ? 260 : g.h - f }; if (f === null) g.h += 260; };
if (site.design === "empty") site.pages.forEach(zoneStart);
const freeOn = () => Boolean(page().free) && !inStudio();
const zoneThings = (z, g = page()) => inZone(z, g).filter((p) => !(p.k === "box" && p.lock));

// The height of a part: what is under it follows. Never smaller than what is inside
function zoneSize(z, v, g = page()) {
  const F = g.free, list = zoneThings(z, g), top = z === "Header" ? 0 : z === "Body" ? F.head : g.h - F.foot, now = z === "Header" ? F.head : z === "Footer" ? F.foot : g.h - F.head - F.foot, least = Math.max(z === "Body" ? 160 : 48, ...list.map((p) => p.y + p.h - top)), by = Math.round(Math.max(least, v)) - now; if (!by) return now;
  const under = z === "Header" ? [...inZone("Body", g), ...inZone("Footer", g)] : z === "Body" ? inZone("Footer", g) : [], back = inZone(z, g).find((p) => p.k === "box" && p.lock);
  under.forEach((p) => { p.y = round(p.y + by); }); if (back) back.h += by; if (z === "Header") F.head += by; if (z === "Footer") F.foot += by; g.h += by;
  if (g === page()) { [...under, back].filter(Boolean).forEach((p) => { const e = nodeOf(p.id); if (e) place(e, p); }); setZoom(); } return now + by;
}
// What has just been dropped stays in the part where it was dropped; the part grows when it is too small
function zoneFit(p, y) {
  const g = page(), F = g.free; if (!F) return; const z = zoneAt(y), pad = p.w >= WIDE - 2 ? 0 : 12, top = z === "Header" ? 0 : z === "Body" ? F.head : g.h - F.foot, high = z === "Header" ? F.head : z === "Footer" ? F.foot : g.h - F.head - F.foot;
  if (z !== "Body" && ["image", "video", "slot"].includes(p.k) && p.h > high - 24) { const s = Math.max(40, high - 24) / p.h, c = p.x + p.w / 2; p.w = round(p.w * s); p.h = round(p.h * s); p.x = round(c - p.w / 2); }
  p.y = round(Math.max(top + (pad && p.h + pad * 2 <= high ? pad : 0), Math.min(p.y, Math.max(top, top + high - pad - p.h)))); if (z === "Footer") p.y = round(Math.max(0, Math.min(p.y, g.h - p.h))); else if (p.y + p.h > top + high) zoneSize(z, p.y + p.h - top + pad); if (z === "Header") p.hdr = 1; else delete p.hdr;
  redraw(p); if (p.k === "grid") sellPages();
}
// After something was moved by hand: it belongs to the part where its middle is
function zoneMoved(list) { const g = page(); if (!g.free) return; list.forEach((p) => { if (p.lock) return; if (zoneAt(p.y + p.h / 2) === "Header") p.hdr = 1; else delete p.hdr; }); } // the page keeps its size: nothing is pushed, no empty band appears
// The first products bring the page to order and the page that says thank you
function sellPages() {
  if (site.pages.some((g) => g.role === "product")) return; const st = shopStyle(), home = (site.pages.find((g) => g.role === "home") || site.pages[0]).id, made = fromBlank("empty", site.name).pages.filter((g) => g.role !== "home" && !site.pages.some((x) => x.role === g.role));
  made.forEach((g) => g.items.forEach((p) => { if (/^#/.test(p.go || "")) p.go = `#${home}`; if (["bag", "gallery", "buy", "thanks"].includes(p.k)) for (const k of ["f1", "f2", "c1"]) if (st?.[k]) p[k] = st[k]; })); site.pages.push(...made); drawTabs(); say(t("The order page and the thank you page are ready, at the top."));
}
function zoneClear(z) { const gone = new Set(zoneThings(z).map((p) => p.id)); page().items = items().filter((p) => !gone.has(p.id)); choose([]); drawPage(); keep(); drawSide(); }
const zoneReady = (z) => { openSections(z === "Body" ? undefined : 0); document.querySelector(`.skinds_ [data-k="${z === "Body" ? "Banner" : z}"]`)?.click(); };
// A ready-made section goes in its part, and that part takes its height
function zoneSection(kind, made, at) {
  const g = page(), F = g.free, id_ = newId(); let y;
  if (kind === "Header" || kind === "Footer") { const old = new Set(inZone(kind, g)); g.items = g.items.filter((p) => !old.has(p)); zoneSize(kind, made.h); y = kind === "Header" ? 0 : g.h - F.foot; }
  else { const list = zoneThings("Body", g), end = Math.max(F.head, ...list.map((p) => p.y + p.h)), foot = g.h - F.foot, last = !list.some((p) => p.y >= at - 1); y = last ? Math.max(end, list.length ? Math.min(at, end + 40) : F.head) : Math.max(at, F.head); const by = last ? Math.max(0, y + made.h - foot) : made.h; if (by) { g.items.forEach((p) => { if (p.y >= (last ? foot : y) - 1) p.y = round(p.y + by); }); g.h += by; } }
  made.items.forEach((p) => { p.grp = id_; if (kind === "Header") p.hdr = 1; else if (kind !== "Footer") { p.sec = id_; p.dy = p.y; } p.y += y; }); g.items.push(...made.items); if (made.items.some((p) => p.k === "grid" || p.ids?.length)) sellPages();
  afterSection(y); const l = make("div", { className: "zone_ new_" }); l.style.cssText = `top:${y * zoom}px;height:${made.h * zoom}px`; $("hold").append(l); setTimeout(() => l.remove(), 1500);
}

// ----- On the page: the three parts, their names in the margin, and the lines that are pulled -----
let zoneOver = null; // the part under a block that is being pulled
function drawZones() {
  const g = page(), F = g.free, L = [["Header", 0, F.head], ["Body", F.head, g.h - F.foot], ["Footer", g.h - F.foot, g.h]];
  for (const [z, a, b] of L) {
    const tab = make("button", { type: "button", className: "zn_tab", title: t(z), ariaPressed: String(openMain === z && !chosen.length) }, make("span", { textContent: t(z) })), e = make("div", { className: `zn_ zn_${z}${zoneOver === z ? " zn_in" : ""}` }, tab); e.style.cssText = `top:${a * zoom}px;height:${(b - a) * zoom}px`;
    tab.addEventListener("pointerdown", (v) => v.stopPropagation()); tab.addEventListener("click", () => { openMain = z; choose([]); if (isPhone()) drawSide(); });
    if (!zoneThings(z).length && !zoneOver) { const ready = make("button", { type: "button", textContent: t(`Ready-made ${z === "Body" ? "section" : z.toLowerCase()}`) }); ready.addEventListener("pointerdown", (v) => v.stopPropagation()); ready.addEventListener("click", () => zoneReady(z)); e.append(make("div", { className: "zn_none" }, make("p", { textContent: t("Drop something here") }), ready)); }
    const line = make("button", { type: "button", className: "zn_line", title: t("Pull to change the height"), ariaLabel: `${t(z)}: ${t("Pull to change the height")}` }); line.addEventListener("pointerdown", (v) => zonePull(v, z)); line.addEventListener("keydown", (v) => { const by = { ArrowDown: 10, ArrowUp: -10 }[v.key]; if (!by) return; v.preventDefault(); v.stopPropagation(); zoneSize(z, zoneHigh(z) + by); keepSoon(); drawOver(); over.querySelector(`.zn_${z} .zn_line`)?.focus(); }); e.append(line); over.append(e);
  }
}
const zoneHigh = (z, g = page()) => (z === "Header" ? g.free.head : z === "Footer" ? g.free.foot : g.h - g.free.head - g.free.foot);
function zonePull(e, z) {
  if (e.button) return; e.preventDefault(); e.stopPropagation(); const from = e.clientY + desk.scrollTop, was = zoneHigh(z); let y = e.clientY, on = 0; document.body.classList.add("zn_pulling");
  const go = () => { zoneSize(z, was + (y + desk.scrollTop - from) / zoom); drawOver(); over.querySelector(`.zn_${z}`)?.classList.add("zn_in"); }, edge = () => { const r = desk.getBoundingClientRect(), d = y > r.bottom - 50 ? 12 : 0; if (d) { desk.scrollTop += d; go(); } on = requestAnimationFrame(edge); }, move = (m) => { y = m.clientY; go(); }, up = () => { cancelAnimationFrame(on); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); document.body.classList.remove("zn_pulling"); keep(); drawOver(); drawSide(); };
  on = requestAnimationFrame(edge); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
}

// ----- The blocks of the side bar. They are pulled on the page: the place they will take is drawn -----
// name, what is added, its picture, about how big it is, its settings
const BLOCKS_ = [
  ["Title", "Title", "text", 250, 76], ["Text", "Paragraph", "zone2", 460, 84], ["Button", "Button", "button", 126, 52, { size: 18, weight: 600, pad: 15, color: "#ffffff", bg: "#15181a" }], ["Image", "Placeholder", "image", 360, 300, { label: "Image", w: 360, h: 300 }], ["Video", "Video", "video", 480, 270], ["Icon", "Icon", "icon", 72, 72],
  ["Links_", "link", "link", 420, 24], ["Products_", "Grid", "bag", 1154, 560], ["Bag", "Bag", "bag", 48, 48], ["Side menu", "Side menu", "zone1", 44, 44], ["Slideshow_", "Several images", "wall", 560, 420], ["Moving text", "Moving text", "wave", 1440, 110],
  ["Colour_", "Colour block", "box", 480, 280, { w: 480, h: 280, color: "#dfe5e3" }], ["Line_", "Colour block", "draw_", 720, 2, { w: 720, h: 2, color: "#15181a" }],
];
function blockAdd([, what, , , , look], spot) {
  if (what !== "link") return add(what, spot, look || {});
  const st = shopStyle(), names = ["Shop", "Our story", "Contact"], made = names.map((n) => ({ ...base("text", 0, 0, 10, 10), ...plain, font: st.f2, size: 17, weight: 500, color: st.c1, html: escapeText(t(n)), auto: 1, role: "Link_" })), c = spot || { x: WIDE / 2, y: page().free ? page().free.head / 2 : 40 };
  made.forEach((p) => { items().push(p); art.append(drawPart(p)); }); measure(made); const wide = made.reduce((s, p) => s + p.w, 0) + 40 * (made.length - 1); let x = clamp(c.x - wide / 2, 20, WIDE - wide - 20); made.forEach((p) => { p.x = round(x); p.y = round(Math.max(0, c.y - p.h / 2)); x += p.w + 40; place(nodeOf(p.id), p); }); if (page().free) made.forEach((p) => zoneFit(p, c.y)); keep(); choose(made.map((p) => p.id));
}
function blockTile(b) {
  const [name, , icon, w, h] = b, e = make("button", { type: "button", className: "zb_", title: t(name), innerHTML: svg(icon) }, make("span", { textContent: t(name) })); let pulled = false;
  e.addEventListener("click", () => { if (pulled) return; const g = page(); blockAdd(b, null); if (g.free) desk.scrollTo({ top: Math.max(0, (parts()[0]?.y || 0) * zoom - 160), behavior: "smooth" }); });
  e.addEventListener("pointerdown", (d) => {
    if (d.button) return; const room = make("div", { className: "zb_room" }, make("span", { textContent: t(name) })); let ghost = null, spot = null, mouse = d, on = 0; pulled = false;
    const see = () => { const r = desk.getBoundingClientRect(), m = mouse, inside = m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom; ghost.style.translate = `${m.clientX}px ${m.clientY}px`; ghost.classList.toggle("off_", inside); over.querySelectorAll(".line").forEach((l) => l.remove());
        if (!inside) { room.remove(); spot = null; if (zoneOver) { zoneOver = null; drawOver(); } return; }
        const at = point(m), z = page().free && zoneAt(at.y), high = z && z !== "Body" ? zoneHigh(z) - 24 : 1e9, s = h > high && ["Image", "Video"].includes(name) ? Math.max(40, high) / h : 1, W_ = w * s, H_ = h * s; spot = w >= WIDE ? { x: WIDE / 2, y: at.y } : { x: at.x, y: at.y }; const c = lines(); let near = snap(c, [spot.x - W_ / 2, spot.x, spot.x + W_ / 2], [spot.y - H_ / 2, spot.y, spot.y + H_ / 2]); if (m.ctrlKey || !prefs().snap) near = { x: 0, y: 0, at: [] }; spot.x += near.x; spot.y += near.y;
        if (z !== zoneOver && page().free) { zoneOver = z; drawOver(); } room.style.cssText = `left:${(spot.x - W_ / 2) * zoom}px;top:${(spot.y - H_ / 2) * zoom}px;width:${W_ * zoom}px;height:${H_ * zoom}px`; over.append(room); drawLines(near.at); },
      go = (m) => { mouse = m; if (!pulled) { if (Math.hypot(m.clientX - d.clientX, m.clientY - d.clientY) < 6) return; pulled = true; if (editing) stopEdit(); if (chosen.length) choose([], false); ghost = make("div", { className: "zb_ zb_ghost", innerHTML: svg(icon) }, make("span", { textContent: t(name) })); document.body.append(ghost); document.body.classList.add("zb_on"); edge(); } see(); },
      edge = () => { const r = desk.getBoundingClientRect(), y = mouse.clientY, x = mouse.clientX, by = x < r.left ? 0 : y > r.bottom - 60 ? 11 : y < r.top + 60 && y > r.top - 20 ? -11 : 0; if (by) { desk.scrollTop += by; see(); } on = requestAnimationFrame(edge); },
      up = (m) => { cancelAnimationFrame(on); removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("keydown", stop, true); ghost?.remove(); room.remove(); document.body.classList.remove("zb_on"); over.querySelectorAll(".line").forEach((l) => l.remove()); const put = pulled && m.type === "pointerup" && spot; zoneOver = null; drawOver(); if (put) blockAdd(b, put); setTimeout(() => { pulled = false; }); }, stop = (v) => { if (v.key === "Escape") { v.preventDefault(); v.stopPropagation(); up(v); } };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up); addEventListener("keydown", stop, true);
  });
  e.addEventListener("dragstart", (v) => v.preventDefault()); return e;
}
const blockRows = () => [make("p", { className: "hint", textContent: t("Pull a block onto the page.") }), make("div", { className: "zb_grid" }, ...BLOCKS_.map(blockTile))];
// In the rows "Header", "Body" and "Footer" of the side bar
const zoneMore = (z) => (freeOn() ? [group("", slide(t("Height_"), zoneHigh(z), z === "Body" ? 160 : 48, z === "Body" ? 6000 : 900, 2, (v) => { zoneSize(z, v); drawOver(); keepSoon(); }, 20000)), word(t(`Ready-made ${z === "Body" ? "section" : z.toLowerCase()}`), () => zoneReady(z), "wide dark in4"), zoneThings(z).length ? word(t("Empty this part"), () => zoneClear(z), "wide red in4") : null] : []);
if (freeOn()) { drawPage(); drawSide(); }
