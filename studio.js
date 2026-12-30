// ---------- "Create your own": an empty place where a section is made with all the tools of the editor. It gets a name and stays in "Custom" ----------
// They are the same in all the websites (localStorage "customs"): [{ id, name, kind, h, items }]. Their photos are copied apart, so they stay when a website is deleted. While it is made, it is a page apart: { role: "studio", studio: { kind, name, y, back, edit } }
const STUDIO_H = { Header: 90, Footer: 380, Banner: 600, Text: 420, Empty: 500, Photos: 640, Products_: 760, Slideshow: 690 }, STUDIO_KINDS = ["Header", "Banner", "Empty", "Slideshow", "Products_", "Photos", "Text", "Footer"];
const kindName = (k) => t(k === "Slideshow" ? "Special" : k === "Empty" ? "Section_" : k), inStudio = () => page()?.role === "studio";
const customsNow = () => { try { return JSON.parse(localStorage.getItem("customs")) || []; } catch { return []; } };
function saveCustoms(list) { try { localStorage.setItem("customs", JSON.stringify(list)); return true; } catch { say(t("This browser has no room left to save.")); return false; } }
const apart_ = new Map(); // a photo is copied once only
async function photosApart(c) { // its photos and videos, in a place of their own
  let text = JSON.stringify(c.items); for (const k of new Set(text.match(/"[a-z0-9]+\/[a-z0-9]+"/gi) || [])) { const key = k.slice(1, -1); if (key.startsWith("customs/")) continue; let own = apart_.get(key); if (!own) { const f = await SITES.getFile(key).catch(() => null); if (!f) continue; own = `customs/${newId()}${newId()}`; await SITES.putFile(own, f); apart_.set(key, own); } text = text.replaceAll(k, `"${own}"`); }
  c.items = JSON.parse(text); return c;
}
// The ones made before, inside a website, are put with the others once
(async () => { try { if (localStorage.getItem("customs-together")) return; const list = customsNow(); for (const w of SITES.list()) for (const c of SITES.read(w.id)?.customs || []) if (!list.some((x) => x.id === c.id)) list.push(await photosApart(structuredClone(c))); if (saveCustoms(list)) localStorage.setItem("customs-together", 1); } catch {} })();
function openStudio(kind, y, edit = null) {
  stopInk(false); if (editing) stopEdit(); const back = page().id, c = edit && customsNow().find((x) => x.id === edit), items_ = c ? structuredClone(c.items) : [], ground = items_.find((p) => p.studio_bg); if (ground) items_.splice(items_.indexOf(ground), 1); items_.filter((p) => p.behind_).forEach((p) => { p.lock = 0; });
  let n = 1; const names = customsNow().map((x) => x.name); while (names.includes(`${kindName(kind)} ${n}`)) n++;
  site.pages = site.pages.filter((g) => g.role !== "studio"); site.pages.push({ id: newId(), name: t("Create your own"), role: "studio", h: c?.h || STUDIO_H[kind] || 500, bg: ground?.color || "#ffffff", items: items_, studio: { id: c?.id || newId(), kind, y, back, edit: c ? c.id : null, name: c?.name || `${kindName(kind)} ${n}`, clear: c && !ground ? 1 : 0 } });
  openMain = null; openPage(site.pages.length - 1); keep();
}
function leaveStudio() { const s = page().studio, i = Math.max(0, site.pages.findIndex((g) => g.id === s.back)); stopInk(false); site.pages = site.pages.filter((g) => g.role !== "studio"); openMain = null; openPage(Math.min(i, site.pages.length - 1)); return s; }
// It is saved by itself after each change. Nothing is saved while the block is empty
let saving_ = Promise.resolve();
function ownNow() {
  const g = page(), s = g.studio; s.id ??= s.edit || newId(); if (!g.items.length) return { id: s.id, gone: !s.edit, empty: 1 };
  const items_ = structuredClone(g.items); if (!s.clear) items_.unshift({ ...base("box", 0, 0, WIDE, g.h), color: g.bg, rad: 0, studio_bg: 1 }); items_.forEach((p) => { delete p.home_; if (p.go && p.go === homeOf()) p.home_ = 1; });
  return { id: s.id, name: s.name.trim() || kindName(s.kind), kind: s.kind, h: g.h, items: items_ };
}
function autoStudio() {
  const c = ownNow(); saving_ = saving_.then(async () => {
    if (c.empty) { if (c.gone && customsNow().some((x) => x.id === c.id)) saveCustoms(customsNow().filter((x) => x.id !== c.id)); return; }
    const own = await photosApart(c), all = customsNow(); saveCustoms(all.some((x) => x.id === own.id) ? all.map((x) => (x.id === own.id ? own : x)) : [...all, own]);
  }).catch(() => {}); return saving_;
}
// The arrow: back to the page that was being changed
function backFromStudio() { stopInk(false); if (editing) stopEdit(); measure(); keep(); const some = page().items.length; autoStudio(); leaveStudio(); keep(); if (some) say(t("Saved in “Custom”.")); }
// A copy of it, for the page
function ownMade(c) { const ids = {}, list = structuredClone(c.items); list.forEach((p) => { const was = p.id; p.id = newId(); ids[was] = p.id; delete p.studio_bg; delete p.behind_; if (p.home_) p.go = homeOf(); else if (p.go?.[0] === "#" && !site.pages.some((g) => `#${g.id}` === p.go)) p.go = ""; delete p.home_; }); list.forEach((p) => { if (p.to && ids[p.to]) p.to = ids[p.to]; }); return { h: c.h, items: list }; }
// The bar: its name, and the two buttons. It follows undo too, because the tabs are drawn again
function syncStudio() {
  const on = inStudio(); document.body.classList.toggle("studio_", on); blockGrip(on); let bar = document.querySelector(".studiobar_"); if (!on) return bar?.remove(); const s = page().studio;
  if (!bar) { bar = make("div", { className: "studiobar_" }); $("siteName").after(bar); } if (bar.contains(document.activeElement)) return;
  const name = make("input", { value: s.name, maxLength: 40, ariaLabel: t("Name") }); name.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") name.blur(); }); name.addEventListener("input", () => { page().studio.name = name.value; keepSoon(); });
  const back = make("button", { type: "button", className: "sback_", title: t("Back to the page"), ariaLabel: t("Back to the page"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' }); back.addEventListener("click", backFromStudio);
  bar.replaceChildren(back, make("span", { textContent: `${t(s.edit ? "Change" : "Create your own")} · ${kindName(s.kind)}` }), name);
}
// The height of the block. A background image or video follows it
function setBlock(h) { const g = page(); g.h = clamp(Math.round(h), 40, 4000); g.items.filter((p) => p.behind_ && !p.x && !p.y && p.w === WIDE).forEach((p) => { p.y = 0; p.h = g.h; redraw(p); }); setZoom(); const n = document.querySelector(".blockgrip_ b"); if (n) n.textContent = `${g.h} px`; }
// An image or a video over all the block, behind the rest. It can still be moved and resized
function fillBlock(p) { p = get(p.id); const g = page(); Object.assign(p, { x: 0, y: 0, w: WIDE, h: g.h, r: 0, fit: "cover", rad: 0, behind_: 1 }); g.items.splice(g.items.indexOf(p), 1); g.items.unshift(p); drawPage(); keep(); choose([p.id]); }
function blockGrip(on) {
  let e = document.querySelector(".blockgrip_"); if (!on) return e?.remove();
  if (!e) {
    e = make("button", { type: "button", className: "blockgrip_", title: t("Pull to change the height") }, make("i"), make("b")); $("hold").append(e); e.addEventListener("click", (k) => k.stopPropagation());
    e.addEventListener("keydown", (k) => { const d = { ArrowDown: 10, ArrowUp: -10 }[k.key]; if (d) { k.preventDefault(); k.stopPropagation(); setBlock(page().h + d); keepSoon(); } });
    e.addEventListener("pointerdown", (k) => {
      if (k.button) return; k.preventDefault(); k.stopPropagation(); e.setPointerCapture(k.pointerId); const from = k.clientY, was = page().h, hold = $("hold"), top = desk.scrollTop; hold.style.marginTop = `${hold.getBoundingClientRect().top - desk.getBoundingClientRect().top + top - parseFloat(getComputedStyle(desk).paddingTop)}px`;
      const go = (m) => setBlock(was + (m.clientY - from + desk.scrollTop - top) / zoom), stop = () => { e.removeEventListener("pointermove", go); e.removeEventListener("pointerup", stop); e.removeEventListener("pointercancel", stop); hold.style.marginTop = ""; setZoom(); if (page().h !== was) { keep(); drawSide(); } };
      e.addEventListener("pointermove", go); e.addEventListener("pointerup", stop); e.addEventListener("pointercancel", stop);
    });
  }
  e.querySelector("b").textContent = `${page().h} px`;
}
// The side bar of this place: the block, what is added, and the shop
const SIZES_ = { Header: [70, 110, 180], Footer: [240, 380, 560], Banner: [420, 600, 800] };
function studioSide() {
  const g = page(), s = g.studio, now = s.clear ? "none" : "plain", part = (title, ...k) => make("section", { className: "spart_" }, make("h3", { textContent: t(title) }), ...k.filter(Boolean));
  // The picture is put in the middle, with its own shape: it does not take all the place, and it is moved and resized like the others
  const behind = (kind) => pick(kind, (m) => { const h = page().h, f = Math.min((WIDE * 0.6) / m.size[0], (h * 0.9) / m.size[1], 1), w = Math.round(m.size[0] * f), h_ = Math.round(m.size[1] * f), n = { ...base(m.kind || kind, Math.round((WIDE - w) / 2), Math.round((h - h_) / 2), w, h_), key: m.key, raw: m.raw, cut: m.cut, tint: m.tint, fit: m.clear ? "contain" : "cover", rad: 0 }; page().items.unshift(n); drawPage(); keep(); choose([n.id]); });
  const swatch = `<i class="swatch_" style="background:${g.bg}"></i>`, nothing = '<i class="swatch_ nothing_"></i>';
  const face = [["plain", "Colour", swatch, () => { s.clear = 0; }], ["none", "Nothing", nothing, () => { s.clear = 1; }], ["image", "Image", svg("image"), null], ["video", "Video", svg("video"), null]].map(([k, label, look, go]) => { const b = make("button", { type: "button", className: "stile_", innerHTML: look }, make("span", { textContent: t(label) })); if (go) b.setAttribute("aria-pressed", String(now === k)); b.addEventListener("click", () => { if (!go) return behind(k); go(); drawPage(); keep(); drawSide(); }); return b; });
  const sizes = SIZES_[s.kind] || [300, 500, 760], block = part("The block", choice(sizes.map((h, i) => [h, t(["Small", "Medium_", "Tall_"][i])]), g.h, (h) => { setBlock(h); keep(); drawSide(); }), slide(t("Height"), g.h, 40, 1400, 5, (v) => { setBlock(v); keepSoon(); }, 4000), make("h4", { textContent: t("Background") }), make("div", { className: "stiles_ four_" }, ...face), now === "plain" ? colour(t("Colour"), g.bg, (v) => { page().bg = v; art.style.background = v; const e = document.querySelector(".swatch_"); if (e) e.style.background = v; keepSoon(); }) : null);
  const tiles = make("div", { className: "stiles_ three_" }, ...[["Placeholder", "slot"], ["Image", "image"], ["Video", "video"], ["Title", "text"], ["Subtitle", "text"], ["Paragraph", "text"], ["Button", "button"], ["Colour block", "box"]].map(([what, icon]) => pullable(make("button", { type: "button", className: "stile_", title: t(what), innerHTML: svg(icon) }, make("span", { textContent: t(what) })), what)));
  { const b = make("button", { type: "button", className: "stile_", innerHTML: svg("icon") }, make("span", { textContent: t("Icon") })); b.addEventListener("click", () => { openMain = "Icons"; stopInk(false); drawSide(); document.querySelector(".side .main_[open]")?.scrollIntoView({ block: "start", behavior: "smooth" }); }); tiles.append(b); }
  return [block, part("Add", tiles), mainRow("Draw_", "draw_", drawRows), mainRow("Icons", "icon", iconRows), mainRow("More_", "wave", () => [["Moving text", "wave"], ["Button", "button"], ["Tools", "wave"]].map(partRow)), mainRow("Links", "link", linkRows)];
}
// ----- In the window "Add a section" -----
function ownCard(kind, y, close) { const b = make("button", { type: "button", className: "scard_ own_", innerHTML: `<span class="ownplus_">${inkIcon("M12 5v14M5 12h14")}</span>` }, make("b", { textContent: t("Create your own") }), make("small", { textContent: t("Draw, write, import images: whatever you want.") })); b.addEventListener("click", () => { close(); openStudio(kind, y); }); return b; }
function customList(y, close, again) {
  const all = customsNow();
  return STUDIO_KINDS.map((k) => {
    const cards = all.filter((c) => c.kind === k).map((c) => {
      const view = make("div", { className: "sview_" }), b = make("button", { type: "button", className: "scard_", ariaLabel: c.name }, view), a = make("div", { className: "art mini_art" }, ...c.items.map((p) => drawPart(p))); view.style.aspectRatio = `${WIDE}/${c.h}`; view.inert = true; a.style.cssText = `height:${c.h}px;background:${page().bg}`; view.append(a); requestAnimationFrame(() => { a.style.transform = `scale(${view.clientWidth / WIDE})`; }); b.addEventListener("click", () => { close(); addSection(c.kind, 0, y, ownMade(c)); });
      const name = make("input", { value: c.name, maxLength: 40, ariaLabel: t("Name"), title: t("Change its name") }); name.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") name.blur(); }); name.addEventListener("input", () => { c.name = name.value; saveCustoms(all); });
      return make("div", { className: "owncard_" }, b, make("div", { className: "ownrow_" }, name, iconButton("brush", t("Change"), () => { close(); openStudio(c.kind, y, c.id); }), iconButton("copy", t("Duplicate"), () => { saveCustoms([...all, { ...structuredClone(c), id: newId(), name: `${c.name} 2` }]); again(); }), iconButton("bin", t("Delete"), async () => { if (!(await sure(t("Delete “{name}”?", { name: c.name }), t("It goes away from “Custom” in all your websites. The pages where you added it do not change.")))) return; saveCustoms(customsNow().filter((x) => x.id !== c.id)); again(); })));
    });
    return make("section", { className: "owncat_" }, make("h3", { textContent: kindName(k) }, cards.length ? make("i", { textContent: String(cards.length) }) : null), make("div", { className: `owngrid_${k === "Header" ? " broad_" : ""}` }, ownCard(k, y, close), ...cards));
  });
}
