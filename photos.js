// ---------- A photo anywhere: behind any part (a section, a special, the header, the footer, a colour block), or on top of it ----------
// p.photo: { key, dark: how dark it gets (0 to 80), y: which part of it is seen (0 to 100) }
const NO_PHOTO = ["bag", "burger", "tool", "text", "icon", "draw", "slot", "image", "video", "album"], takesPhoto = (p) => p && !NO_PHOTO.includes(p.k) && (p.k === "box" || Boolean(LIVE[p.k]));
function backPhoto(p, e) {
  if (!p.photo?.key) return; if (p.photo.vid) return backVideo(p, e); const at = (p.k === "dish" && e.querySelector(".c_left")) || e, d = (p.photo.dark || 0) / 100; e.classList.add("has_photo");
  const put = (u) => { if (!u) return; const s = (k, v) => at.style.setProperty(k, v, "important"); s("background-image", `linear-gradient(rgb(0 0 0/${d}),rgb(0 0 0/${d})),url("${u}")`); s("background-size", "cover"); s("background-position", `50% ${p.photo.y ?? 50}%`); s("background-repeat", "no-repeat"); };
  if (known_[p.photo.key]) put(known_[p.photo.key]); else link(p.photo.key).then(put);
}
function playBack(v) { v.muted = v.loop = v.playsInline = true; if (!matchMedia("(prefers-reduced-motion:reduce)").matches) { v.autoplay = true; v.play?.().catch(() => {}); } return v; }
function backVideo(p, e) { // under all that is in the part
  const at = (p.k === "dish" && e.querySelector(".c_left")) || e, v = playBack(make("video", { className: "backvid_" })); e.classList.add("has_photo"); at.style.isolation = "isolate"; if (getComputedStyle(at).position === "static" && at !== e) at.style.position = "relative";
  v.style.cssText = `object-position:50% ${p.photo.y ?? 50}%;filter:brightness(${1 - (p.photo.dark || 0) / 100})`; link(p.photo.key).then((u) => { v.src = u; }); at.prepend(v);
}
// ----- In the editor -----
for (const [w, l] of Object.entries({ "Add a background video": ["Ajouter une vidéo de fond", "أضف فيديو في الخلفية"], "Change the background video": ["Changer la vidéo de fond", "غيّر فيديو الخلفية"], "Remove the video": ["Enlever la vidéo", "احذف الفيديو"], "Darken the video": ["Assombrir la vidéo", "عتّم الفيديو"], "A video in the background": ["Une vidéo dans le fond", "فيديو في الخلفية"] })) WORDS[w] ??= l;
const askVideo = (p, then) => pick("video", (m) => { p.photo = { dark: p.photo?.dark || 0, y: 50, key: m.key, vid: 1 }; redraw(p); keep(); drawOver(); drawSide(); then?.(); });
const askBack = (p, then) => pick("image", (m) => { p.photo = { dark: p.photo?.dark || 0, y: 50, key: m.raw || m.key }; redraw(p); keep(); drawOver(); drawSide(); then?.(); });
function dropBack(p) { delete p.photo; redraw(p); keep(); drawOver(); drawSide(); }
// The rows of the side bar
function photoFields(p) {
  const set = (k, v) => { p.photo = { ...p.photo, [k]: v }; redraw(p); drawOver(); keepSoon(); };
  const vid = p.photo?.vid; return [word(t(p.photo?.key && !vid ? "Change the background photo" : "Add a background photo"), () => askBack(p), "wide"), word(t(vid ? "Change the background video" : "Add a background video"), () => askVideo(p), "wide"), ...(p.photo?.key ? [slide(t(vid ? "Darken the video" : "Darken the photo"), p.photo.dark || 0, 0, 80, 1, (v) => set("dark", v)), slide(t("Up and down"), p.photo.y ?? 50, 0, 100, 1, (v) => set("y", v)), word(t(vid ? "Remove the video" : "Remove the photo"), () => dropBack(p), "wide red")] : [])];
}
// A photo on top, in the middle of a place: { x, y, w, h }
function photoOver(r, header = false) {
  pick("image", (m) => {
    const f = Math.min((header ? 200 : 420) / m.size[0], (header ? Math.min(60, r.h - 8) : Math.min(420, r.h * 0.7)) / m.size[1], 1), w = Math.round(m.size[0] * f), h = Math.round(m.size[1] * f), n = { ...base("image", round(r.x + (r.w - w) / 2), round(r.y + (r.h - h) / 2), w, h), key: m.key, raw: m.raw, cut: m.cut, tint: m.tint, fit: m.clear ? "contain" : "cover", rad: 0, over: 1, ...(r.sec ? { sec: r.sec, grp: r.grp, dy: round(r.y + (r.h - h) / 2 - r.y) } : {}), ...(header && items().some((q) => q.hdr) ? { hdr: 1 } : {}) };
    items().push(n); art.append(drawPart(n)); measure([n]); stack_(); keep(); choose([n.id]);
  });
}
// What holds the background of the header or of the footer: its block of colour, or a new one behind it
function zoneBox(z, make_ = true) {
  const g = page(), list = inZone(z, g), old = list.filter((p) => p.k === "box" && p.w >= WIDE * 0.9 && p.h > 30).sort((a, b) => b.h - a.h)[0]; if (old || !make_) return old || null;
  const f = footOf(g), y = z === "Header" ? 0 : f ?? g.h, h = z === "Header" ? Math.min(118, Math.max(72, ...list.filter((p) => p.k !== "box").map((p) => p.y + p.h + 10))) : g.h - y, n = { ...base("box", 0, y, WIDE, g.free ? (z === "Header" ? g.free.head : g.free.foot) : h), color: g.bg, rad: 0, ...(g.free ? { lock: 1, back: 1 } : {}), ...(list.some((p) => p.hdr) ? { hdr: 1 } : {}) };
  const first = g.items.findIndex((p) => list.includes(p)); g.items.splice(z === "Header" ? Math.max(0, first < 0 ? g.items.length : first) : Math.max(0, first), 0, n); drawPage(); keep(); return n;
}
function zoneFields(z) { // the rows "Header" and "Footer" of the side bar
  const b = zoneBox(z, false), use = (f) => { const p = zoneBox(z); f(p); };
  return group(t("Background"), colour(t("Colour"), b?.color || page().bg, (v) => use((p) => { p.color = v; redraw(p); keepSoon(); })), ...(b ? photoFields(b) : [word(t("Add a background photo"), () => { pick("image", (m) => use((p) => { p.photo = { dark: 0, y: 50, key: m.raw || m.key }; redraw(p); keep(); drawSide(); })); }, "wide"), word(t("Add a background video"), () => { pick("video", (m) => use((p) => { p.photo = { dark: 0, y: 50, key: m.key, vid: 1 }; redraw(p); keep(); drawSide(); })); }, "wide")]));
}
// The button of the small tools of a section: behind it, or on top of it
function sectionPhoto() { // the menu floats over everything, next to its button
  let menu = null; const shut = () => { menu?.remove(); menu = null; removeEventListener("pointerdown", away, true); removeEventListener("wheel", shut, true); }, away = (e) => { if (!e.target.closest(".smenu_,.sphoto_")) shut(); };
  const b = iconButton("image", t("Add a photo"), () => {
    if (menu) return shut(); const s = over_s, now = partOfSection(s, false), first = s.items.find((p) => p.sec), r = { x: 0, y: s.top, w: WIDE, h: Math.min(s.next - s.top, 900), sec: first?.sec, grp: first?.grp }, one = (label, f) => { const x = make("button", { type: "button", textContent: t(label) }); x.addEventListener("click", () => { shut(); f(); }); return x; };
    menu = make("div", { className: "smenu_" }, one("In the background", () => pick("image", (m) => { const p = partOfSection(s); p.photo = { dark: p.photo?.dark || 0, y: 50, key: m.raw || m.key }; redraw(p); keep(); choose([p.id]); })), one("A video in the background", () => pick("video", (m) => { const p = partOfSection(s); p.photo = { dark: p.photo?.dark || 0, y: 50, key: m.key, vid: 1 }; redraw(p); keep(); choose([p.id]); })), one("On top", () => photoOver(r)), now?.photo?.key ? one("Remove the background photo", () => dropBack(now)) : "");
    document.body.append(menu); const at = b.getBoundingClientRect(), w = menu.offsetWidth; menu.style.left = `${Math.max(8, at.left - w - 12)}px`; menu.style.top = `${Math.min(at.top - 4, innerHeight - menu.offsetHeight - 8)}px`; addEventListener("pointerdown", away, true); addEventListener("wheel", shut, true);
  }); b.classList.add("sphoto_"); return b;
}
