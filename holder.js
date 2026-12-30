"use strict";
// ---------- Several images in one place: each one has its own look. And several things selected: they are stretched together ----------
// p.shots[i]: the photo, and z zoom, px / py its place, sa / sb pulled across and down, rt turned, fx flipped, o see-through, fit, bg, cn corners, bw / bc / bs border
for (const [w, l] of Object.entries({ "HS_out": ["Sortir du groupe", "أخرجها من المجموعة"], "HS_all": ["Toutes les images", "كل الصور"], "HS_same": ["Le même style sur toutes", "نفس الشكل للكل"], "HS_empty": ["Vider", "أفرغ"], "HS_less": ["Supprimer cette place", "احذف هذا المكان"], "HS_fill": ["Remplit", "تملأ"], "HS_whole": ["Entière", "كاملة"], "HS_wide": ["Étirer en largeur", "تمديد بالعرض"], "HS_high": ["Étirer en hauteur", "تمديد بالطول"], "HS_turn": ["Tourner", "تدوير"], "HS_flip": ["En miroir", "معكوسة"], "HS_x": ["Gauche, droite", "يسار، يمين"], "HS_y": ["Haut, bas", "أعلى، أسفل"], "HS_before": ["Avant", "قبل"], "HS_after": ["Après", "بعد"], "HS_zoom": ["Zoom", "تكبير"], "HS_put": ["Mettre une vidéo", "ضع فيديو"], "HS_reset": ["Comme au début", "كما في البداية"], "HS_bg": ["Couleur derrière", "اللون خلفها"] })) WORDS[w] ??= l;
const SHOT_LOOK = ["z", "px", "py", "mx", "my", "sa", "sb", "rt", "fx", "o", "fit", "bg", "cn", "bw", "bc", "bs"], shotStyle = (s) => Object.fromEntries(SHOT_LOOK.filter((k) => s?.[k] !== undefined).map((k) => [k, s[k]]));
function holderLook(box, p) { // the squares, then each image. It is called again while they are pulled
  const l = box.holder_; if (!l) return; const [a, b] = p.st || [1, 1], n = p.n;
  if (p.look !== "swipe") { const cols = bestCols(p.w / a, p.h / b, n); Object.assign(box.style, { display: p.hide ? "none" : "grid", gap: `${p.gap * b}px ${p.gap * a}px`, gridTemplate: `repeat(${Math.ceil(n / cols)},minmax(0,1fr))/repeat(${cols},minmax(0,1fr))` }); }
  l.forEach((d, i) => {
    const s = p.shots?.[i] || {}, m = d.firstElementChild, k = (s.z || 100) / 100, cs = m.style; d.style.background = s.bg || ""; d.style.containerType = s.mx || s.my ? "size" : ""; if (s.cn) d.style.cssText += `;${cornCss(s.cn)}`; else { d.style.removeProperty("border-radius"); d.style.removeProperty("corner-shape"); }
    if (m.matches("img,video")) {
      if (s.fit) cs.setProperty("object-fit", s.fit, "important"); else cs.removeProperty("object-fit"); cs.opacity = s.o ?? "";
      const mx = s.mx || 0, my = s.my || 0, moved = mx || my, small = k * (s.sa || 1) < 1 || k * (s.sb || 1) < 1, g = ((s.rt || 0) * Math.PI) / 180, x = a * (s.sa || 1) * k * (s.fx ? -1 : 1), y = b * (s.sb || 1) * k, go = p.st || (moved && small) || x !== 1 || y !== 1 || s.rt; Object.assign(cs, go ? { inset: "auto", left: `${(1 - 1 / a) * 50}%`, top: `${(1 - 1 / b) * 50}%`, width: `${100 / a}%`, height: `${100 / b}%`, maxWidth: "none", transform: `${moved && small ? `translate(${mx}cqw,${my}cqh) ` : ""}rotate(${s.rt || 0}deg) scale(${x},${y})` } : { inset: "", left: "", top: "", width: "", height: "", transform: "" });
      const n4 = (v) => Math.round(v * 1e4) / 1e4; cs.objectPosition = moved && !small ? `calc(${s.px ?? 50}% + ${n4((Math.cos(g) * mx) / x)}cqw + ${n4((Math.sin(g) * my) / x)}cqh) calc(${s.py ?? 50}% + ${n4((-Math.sin(g) * mx) / y)}cqw + ${n4((Math.cos(g) * my) / y)}cqh)` : `${s.px ?? 50}% ${s.py ?? 50}%`;
      if (k > 1 || k < 1) cs.transformOrigin = `${s.px ?? 50}% ${s.py ?? 50}%`; else cs.transformOrigin = "";
    }
    let e = d.querySelector(":scope>.hedge_"); if (!s.bw) e?.remove(); else { if (!e) d.append((e = make("i", { className: "hedge_" }))); e.style.border = `${s.bw}px ${s.bs || "solid"} ${s.bc || "#15181a"}`; }
  });
}
const shotOfHolder = (p, i) => { p.shots = [...(p.shots || [])]; return (p.shots[i] ??= {}); };
function shotPut(p, i, o, end) { const s = shotOfHolder(p, i); Object.assign(s, o); for (const k of Object.keys(o)) if (o[k] === undefined) delete s[k]; const e = nodeOf(p.id); if (e) holderLook(e, p); end ? keep() : keepSoon(); }
const shotSpot = (p, i) => ({ now: () => p.shots?.[i]?.cn || { a: Array(4).fill(p.rad || 0), s: "" }, set: (c) => shotPut(p, i, { cn: c }), edge: { now: () => { const s = p.shots?.[i] || {}; return { w: s.bw || 0, c: s.bc || "#15181a", s: s.bs || "solid" }; }, set: (o) => shotPut(p, i, { ...(o.w !== undefined ? { bw: o.w || undefined } : {}), ...(o.c ? { bc: o.c } : {}), ...(o.s ? { bs: o.s } : {}) }) } });
const shotAgain = (p) => { redraw(p); keep(); $("pop").dataset.key = ""; refresh(); };
function shotBar(p) { // the popup of one image
  const i = inner.shot, s = p.shots?.[i] || {}, has = Boolean(s.key), num = (label, k, now, min, max, plain, by = 1) => slide(t(label), now, min, max, 1, (v) => { shotPut(p, i, { [k]: v === plain ? undefined : v / by }); drawOver(); });
  const say_ = (text, icon, click) => { const b = make("button", { type: "button", className: "splus_", innerHTML: icon ? svg(icon) : "" }, make("span", { textContent: t(text) })); b.addEventListener("click", click); return b; };
  const video = () => pick("video", (m) => { const q = shotOfHolder(p, i), look = shotStyle(q); p.shots[i] = { ...look, key: m.key, vid: 1 }; shotAgain(p); }), swap = (by) => { const j = i + by; if (j < 0 || j >= p.n) return; const l = Array.from({ length: p.n }, (_, k) => p.shots?.[k] || null); [l[i], l[j]] = [l[j], l[i]]; p.shots = l; inner = { id: p.id, shot: j }; shotAgain(p); };
  const box = make("div", { className: "smbar_ shotbar_" }, ...[
    make("div", { className: "snews_" }, say_(has ? "Replace" : "Image", "image", () => pick("image", setPic(p, i), true)), say_("HS_put", "video", video), has && !s.vid && !s.key.startsWith("templates/") ? say_("Zoom and touch up", "brush", () => retouch(s, true, false, () => pick("image", setPic(p, i), true))) : "", has ? say_("HS_out", "slot", () => shotOut(p, i)) : ""),
    ...(has ? [choice([["", t("HS_fill")], ["contain", t("HS_whole")]], (s.fit || (s.clear ? "contain" : "")) === "contain" ? "contain" : "", (v) => { shotPut(p, i, { fit: v || (s.clear ? "cover" : undefined) }, true); }),
      num("HS_zoom", "z", s.z || 100, 20, 400, 100), num("HS_x", "mx", Math.round(s.mx || 0), -100, 100, 0), num("HS_y", "my", Math.round(s.my || 0), -100, 100, 0), num("HS_wide", "sa", Math.round((s.sa || 1) * 100), 30, 300, 100, 100), num("HS_high", "sb", Math.round((s.sb || 1) * 100), 30, 300, 100, 100), num("HS_turn", "rt", s.rt || 0, -180, 180, 0), num("Opacity", "o", Math.round((s.o ?? 1) * 100), 0, 100, 100, 100),
      onOff(t("HS_flip"), s.fx, (v) => shotPut(p, i, { fx: v ? 1 : undefined }, true))] : []),
    colour(t("HS_bg"), s.bg, (v) => shotPut(p, i, { bg: v || undefined }), true),
    make("div", { className: "snews_" }, i ? say_("HS_before", "", () => swap(-1)) : "", i < p.n - 1 ? say_("HS_after", "", () => swap(1)) : "", say_("HS_same", "", () => { const look = shotStyle(p.shots?.[i]); p.shots = Array.from({ length: p.n }, (_, k) => { const x = p.shots?.[k]; if (!x && !Object.keys(look).length) return null; const y = { ...x }; SHOT_LOOK.forEach((z) => delete y[z]); return { ...y, ...structuredClone(look) }; }); shotAgain(p); }), say_("HS_reset", "", () => { SHOT_LOOK.forEach((k) => { if (p.shots?.[i]) delete p.shots[i][k]; }); shotAgain(p); }), has ? say_("HS_empty", "", () => { p.shots[i] = null; shotAgain(p); }) : "", say_("HS_less", "", () => shotLess(p, i)), say_("HS_all", "", () => { inner = null; $("pop").dataset.key = ""; refresh(); }))].filter(Boolean));
  box.querySelectorAll("input").forEach((x) => x.addEventListener("keydown", (e) => e.stopPropagation())); return [box];
}
function shotLess(p, i) { if (p.n < 2) return; const l = Array.from({ length: p.n }, (_, k) => p.shots?.[k] || null); l.splice(i, 1); p.shots = l; inner = null; split(p, p.n - 1); }
function shotOut(p, i) { // it becomes an image alone, at the same place
  const s = p.shots[i], e = nodeOf(p.id)?.holder_?.[i]; if (!s?.key || !e) return; const r = e.getBoundingClientRect(), a = art.getBoundingClientRect(), x = round((r.left - a.left) / zoom), y = round((r.top - a.top) / zoom), w = round(r.width / zoom), h = round(r.height / zoom);
  const q = { ...base(s.vid ? "video" : "image", x, y, w, h), x, y, w, h, ...(s.vid ? { key: s.key } : take_(s)), k: s.vid ? "video" : "image", fit: s.fit || (s.clear ? "contain" : "cover"), px: s.px, py: s.py, rad: s.cn ? Math.min(...s.cn.a) : p.rad || 0, bw: s.bw, bc: s.bc, bs: s.bs, o: s.o ?? 1, r: s.rt || 0, ...(p.sec ? { sec: p.sec } : {}) }; delete q.bg; if (s.bg) q.bg = s.bg; for (const k of Object.keys(q)) if (q[k] === undefined) delete q[k];
  items().splice(items().indexOf(p) + 1, 0, q); const l = Array.from({ length: p.n }, (_, k) => p.shots?.[k] || null); l[i] = null; p.shots = l; inner = null; redraw(p); nodeOf(p.id).after(drawPart(q)); stack_(); keep(); choose([q.id]);
}
function shotGrab(e, id) { // the chosen image is pulled inside its place. Its sides stick a little to the sides of the place
  const p = get(id), i = inner?.shot; if (!inner || p?.k !== "album" || inner.id !== id || i === undefined || !p.shots?.[i]?.key || chosen.length !== 1 || p.lock) return false;
  const d = nodeOf(id).holder_[i], r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return false;
  const s = { ...p.shots[i] }, m0 = d.firstElementChild, W = m0.naturalWidth || m0.videoWidth || 1, H = m0.naturalHeight || m0.videoHeight || 1, whole = getComputedStyle(m0).objectFit === "contain", k = (s.z || 100) / 100, kx = k * (s.sa || 1), ky = k * (s.sb || 1), f = Math[whole ? "min" : "max"](r.width / W, r.height / H), plain_ = !s.rt && !s.fx && !p.st && kx >= 1 && ky >= 1, ox = Math.abs(W * f * kx - r.width) / 2, oy = Math.abs(H * f * ky - r.height) / 2; let moved = false;
  const stick = (v, o, on) => { if (!on) return v; for (const at of [0, o, -o]) if (Math.abs(v - at) < 7) return at; return v; };
  follow(e, (m) => {
    let dx = m.clientX - e.clientX, dy = m.clientY - e.clientY; if (!moved && Math.hypot(dx, dy) < 4) return; moved = true; d.classList.add("grabbed_"); if (m.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0);
    const x = stick(((s.mx || 0) / 100) * r.width + dx, ox, plain_ && !m.ctrlKey), y = stick(((s.my || 0) / 100) * r.height + dy, oy, plain_ && !m.ctrlKey), lim = (v) => Math.round(clamp(v, -100 * Math.max(1, k), 100 * Math.max(1, k)) * 100) / 100;
    shotPut(p, i, { mx: lim((x / r.width) * 100) || undefined, my: lim((y / r.height) * 100) || undefined });
  }, () => { d.classList.remove("grabbed_"); $("pop").dataset.key = ""; if (!moved) touch(p, e); });
  return true;
}
function shotHandles(f) { // the corners: its zoom; the sides: it is stretched
  const p = get(inner.id), i = inner.shot; if (!p.shots?.[i]?.key) return; art.querySelectorAll(".grab_").forEach((n) => n.classList.remove("grab_")); nodeOf(p.id).holder_[i].classList.add("grab_"); f.classList.add("bit_"); f.style.cssText += `;margin:2px 4px;padding:0`; const r = nodeOf(p.id).holder_[i].getBoundingClientRect(), a = art.getBoundingClientRect(); f.style.cssText = `left:${r.left - a.left}px;top:${r.top - a.top}px;width:${r.width}px;height:${r.height}px`;
  for (const [hx, hy] of HANDLES) {
    const g = make("i", { className: "grip" }); g.style.cssText = `left:${(hx + 1) * 50}%;top:${(hy + 1) * 50}%;cursor:${!hy ? "ew" : !hx ? "ns" : hx === hy ? "nwse" : "nesw"}-resize`; f.append(g);
    g.addEventListener("pointerdown", (e) => { const s = { ...p.shots[i] }; follow(e, (m) => { const dx = ((m.clientX - e.clientX) * hx) / (r.width / 2), dy = ((m.clientY - e.clientY) * hy) / (r.height / 2); if (hx && hy) shotPut(p, i, { z: Math.round(clamp((s.z || 100) * (1 + (dx + dy) / 2), 20, 400)) }); else if (hx) shotPut(p, i, { sa: Math.round(clamp((s.sa || 1) * (1 + dx), 0.3, 3) * 100) / 100 }); else shotPut(p, i, { sb: Math.round(clamp((s.sb || 1) * (1 + dy), 0.3, 3) * 100) / 100 }); }, () => { $("pop").dataset.key = ""; }); });
  }
}
// ----- Several things selected: one frame around them. Its corners make them bigger, its sides stretch them all -----
const groupList = () => parts().filter((p) => !p.lock && !p.hide);
function groupFrame() {
  const l = groupList(); if (l.length < 2 || isPhone() || editing) return; const x = Math.min(...l.map((p) => p.x)), y = Math.min(...l.map((p) => p.y)), X = Math.max(...l.map((p) => p.x + p.w)), Y = Math.max(...l.map((p) => p.y + p.h)), f = make("div", { className: "frame group_f" }); f.style.cssText = `left:${x * zoom}px;top:${y * zoom}px;width:${(X - x) * zoom}px;height:${(Y - y) * zoom}px`;
  for (const [hx, hy] of HANDLES) { const g = make("i", { className: "grip" }); g.style.cssText = `left:${(hx + 1) * 50}%;top:${(hy + 1) * 50}%;cursor:${!hy ? "ew" : !hx ? "ns" : hx === hy ? "nwse" : "nesw"}-resize`; g.addEventListener("pointerdown", (e) => groupPull(e, l, { x, y, w: X - x, h: Y - y }, hx, hy)); f.append(g); } over.append(f);
}
function groupPull(e, l, b, hx, hy) {
  const start = point(e), was = l.map((p) => structuredClone(p)), ax = hx < 0 ? b.x + b.w : b.x, ay = hy < 0 ? b.y + b.h : b.y, STRETCH = ["text", "image", "video", "icon", "album"];
  follow(e, (m) => {
    const now = point(m); let kx = hx ? Math.max((b.w + (now.x - start.x) * hx) / b.w, 0.05) : 1, ky = hy ? Math.max((b.h + (now.y - start.y) * hy) / b.h, 0.05) : 1; const both = hx && hy; if (both) kx = ky = Math.max(kx, ky);
    l.forEach((p, i) => {
      const s = was[i], n = nodeOf(p.id); if (!n) return; const live = LIVE[p.k] && p.k !== "album"; const wide = s.w * kx, high = AUTO.has(p.k) && p.k !== "text" ? s.h : s.h * ky;
      p.x = round(ax + (s.x - ax) * kx); p.y = round(ay + (s.y - ay) * ky); p.w = round(wide); p.h = round(high);
      if (!both && STRETCH.includes(p.k)) setStretch(p, (s.st?.[0] || 1) * kx, (s.st?.[1] || 1) * ky);
      if (p.k === "text" && both) { p.size = round(Math.max(s.size * kx, 4)); p.pad = round((s.pad || 0) * kx); p.html = s.html.replace(/font-size:\s*([\d.]+)px/g, (_, v) => `font-size: ${round(v * kx)}px`); if (n.firstChild.innerHTML !== p.html && p.html !== s.html) n.firstChild.innerHTML = p.html; }
      if (p.k === "album" && both) p.gap = round((s.gap || 0) * kx);
      place(n, p); if (p.k === "text") { dressText(n.firstChild, p); const z = wordsSize(n, p).map(round); if (p.auto) p.w = z[0]; p.h = z[1]; } else if (STRETCH.includes(p.k)) stretch(n, p); if (live && p.k !== "walk") n.dataset.late = 1;
    });
    drawOver();
  }, () => { l.forEach((p) => { delete nodeOf(p.id)?.dataset.late; redraw(p); }); $("pop").dataset.key = ""; });
}
// ----- A background that is being removed: a light passes on the photo itself, nothing else waits -----
let cutTimer = 0;
function cutMarks() {
  const want = new Set(photos().filter(({ o }) => o.want && !unable).map(({ o }) => known_[o.key] || o.key)), seen = new Set();
  if (want.size) $("hold").querySelectorAll("img").forEach((m) => { if (!want.has(m.currentSrc || m.src) && !want.has(m.src)) return; const home = m.parentElement; seen.add(home); if (home.querySelector(":scope>.cutload_")) return; const i = make("i", { className: "cutload_", title: t("Removing the background…") }, make("b")); if (getComputedStyle(home).position === "static") home.style.position = "relative"; home.append(i); });
  $("hold").querySelectorAll(".cutload_").forEach((i) => { if (!seen.has(i.parentElement)) i.remove(); }); clearTimeout(cutTimer); if (want.size) cutTimer = setTimeout(cutMarks, 350);
}
