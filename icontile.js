"use strict";
// ---------- The background of an icon: p.fond its colour, p.cn its corners, p.bw / p.bc / p.bs its border, p.ip the room around the drawing (a part of the width). It moves like a button (btnmoves.js) ----------
for (const [w, l] of Object.entries({ "IT_back": ["Fond de l’icône", "خلفية الأيقونة"], "IT_circle": ["Cercle parfait", "دائرة كاملة"], "IT_room": ["Espace autour", "المساحة حولها"], "IT_icon": ["Icône", "الأيقونة"], "IT_all": ["Pareil sur toutes les icônes", "نفسه على كل الأيقونات"], "IT_looks": ["Le même fond sur toutes les icônes", "نفس الخلفية على كل الأيقونات"], "IT_other": ["Autres animations", "حركات أخرى"], "IT_done": ["C’est fait sur toutes les icônes.", "تم على كل الأيقونات."] })) WORDS[w] ??= l;
const isIcon = (p) => p.k === "icon", btnLike = (p) => aloneBtn(p) || isIcon(p), icBare = (p) => !p.fond && !p.bw;
function iconTile(e, p) { // under the drawing, always there: the colours of the animations need it
  const i = make("i", { className: "ic_back" }), s = e.querySelector(":scope>svg"); i.ariaHidden = "true"; i.style.cssText = `background:${p.fond || "none"};${p.bw ? `border:${p.bw}px ${p.bs || "solid"} ${p.bc || "#15181a"};` : ""}${cornCss(p.cn)}`; e.prepend(i);
  if (s && p.ip) Object.assign(s.style, { width: `${(1 - 2 * p.ip) * 100}%`, height: `${(1 - 2 * p.ip) * 100}%`, left: `${p.ip * 100}%`, top: `${p.ip * 100}%` });
}
function iconRoom(p, f) { // the drawing keeps its size and its place: the background grows around it
  const was = p.ip || 0; if (!isPhone()) { const k = (1 - 2 * was) / (1 - 2 * f), w = p.w * k, h = p.h * k; p.x = round(p.x + (p.w - w) / 2); p.y = round(p.y + (p.h - h) / 2); p.w = round(w); p.h = round(h); } if (f) p.ip = f; else delete p.ip;
}
const iconFirst = (p, change_) => { const was = icBare(p); change_(); if (was && !icBare(p) && !p.ip) iconRoom(p, 0.24); if (!was && icBare(p) && p.ip) iconRoom(p, 0); redraw(p); };
let icWait = 0; // the popup and the side bar say the same thing
const iconSame = () => { const at = window.event?.target, side_ = at instanceof Node && $("side").contains(at); clearTimeout(icWait); icWait = setTimeout(() => { if (drag || !parts().length) return; if (side_) { $("pop").dataset.key = ""; drawOver(); } else drawSide(); }, 350); };
const iconFond = (list) => ({ now: list[0].fond || "", none: true, set(v) { list.forEach((p) => iconFirst(p, () => { if (v) p.fond = v; else delete p.fond; })); iconSame(); drawOver(); keepSoon(); } });
const iconCorners = (list) => ({ now: () => list[0].cn || { a: [0, 0, 0, 0], s: "" }, set(c) { list.forEach((p) => iconFirst(p, () => { p.cn = c; if (icBare(p)) { p.bw = 2; p.bc = p.color; } })); iconSame(); } });
// A real circle: as wide as it is high, and the drawing is not stretched any more
const isCircle = (p) => !p.st && Math.abs(p.w - p.h) < 1 && Boolean(p.cn) && !p.cn.s && p.cn.a.every((n) => n > 99);
function iconCircle(list) {
  list.forEach((p) => { iconFirst(p, () => { p.cn = { a: [999, 999, 999, 999], s: "" }; if (icBare(p)) { p.bw = 2; p.bc = p.color; } }); const cx = p.x + p.w / 2, cy = p.y + p.h / 2, side = p.st ? Math.sqrt((p.w / p.st[0]) * (p.h / p.st[1])) : Math.min(p.w, p.h); delete p.st; p.w = p.h = round(side); p.x = round(cx - side / 2); p.y = round(cy - side / 2); redraw(p); });
  keep(); $("pop").dataset.key = ""; refresh();
}
const circleButton = () => { const l = parts(), b = make("button", { type: "button", className: "iccircle_", title: t("IT_circle"), ariaLabel: t("IT_circle"), ariaPressed: String(l.every(isCircle)) }, make("i")); b.addEventListener("click", () => iconCircle(l)); return b; };
const iconEdge = (list) => ({ now: () => ({ w: list[0].bw || 0, c: list[0].bc || "#15181a", s: list[0].bs || "solid" }), set(o) { list.forEach((p) => iconFirst(p, () => { if (o.w !== undefined) p.bw = o.w; if (o.c) p.bc = o.c; if (o.s) p.bs = o.s; if (!p.bw) delete p.bw; })); iconSame(); } });
function iconColours(list) { // in the popup: two circles, and the room around
  if (inner || !list.length || !list.every(isIcon)) return null; const p = list[0], fond = iconFond(list), again = () => { keep(); $("pop").dataset.key = ""; refresh(); };
  const one = (label, now, set) => { const c = make("input", { type: "color", value: HEX.test(now) ? now : "#ffffff", ariaLabel: t(label) }), i = make("i", { className: now ? "" : "nofill_" }); if (now) i.style.background = now; c.addEventListener("input", () => { i.className = ""; i.style.background = c.value; set(c.value); }); c.addEventListener("change", again); return make("label", { className: "bcell_" }, i, make("span", { textContent: t(label) }), c); };
  const room = slide(t("IT_room"), Math.round((p.ip || 0) * 200), 0, 80, 1, (v) => { list.forEach((q) => { iconRoom(q, v / 200); redraw(q); }); drawOver(); keepSoon(); }); room.classList.add("icroom_"); room.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation()));
  return make("div", { className: "btncol_" }, one("Background", fond.now, (v) => fond.set(v)), one("IT_icon", p.color, (v) => { list.forEach((q) => { q.color = v; redraw(q); }); keepSoon(); }), word(t("No background_"), () => { fond.set(""); again(); }, "say_"), room);
}
const iconSide = (list) => fold("icback", t("IT_back"), iconColours(list), make("h4", { className: "stitle_", textContent: t("Shape_") }), cornerFields(iconCorners(list), true), make("h4", { className: "stitle_", textContent: t("Border") }), edgeFields(iconEdge(list)),
  list.length === 1 ? word(t("IT_looks"), () => { const p = list[0]; everyIcon((q) => { iconRoom(q, p.ip || 0); for (const k of ["fond", "cn", "bw", "bc", "bs"]) if (p[k] === undefined) delete q[k]; else q[k] = structuredClone(p[k]); }, p); }, "wide") : null);
function everyIcon(change_, but) { site.pages.forEach((g) => g.items.forEach((q) => { if (q !== but && isIcon(q)) change_(q); })); redrawAll(); keep(); refresh(); say(t("IT_done")); }
const iconFace = (p) => { const f = make("div", { className: "bmface_ icon_ icface_" }); f.style.color = p.color; f.innerHTML = iconSvg(p.n, p.thick); iconTile(f, { ...p, ip: p.ip || 0.2, bw: p.bw ? Math.min(p.bw, 2) : 0, cn: p.cn && { ...p.cn, a: p.cn.a.map((n) => (n > 99 ? n : Math.round((n * 40) / Math.max(40, p.w)))) } }); return f; };
