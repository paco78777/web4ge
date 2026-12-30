"use strict";
// ---------- The menu on the side, open on the page of the editor: each thing in it is selected, pulled, resized, renamed and removed, like the rest of the page ----------
// S.at: { key: { x, y, s: size, c: colour, b: background, o: how see-through, gone } }. The keys: "logo", "x", "med", or the id of a line
for (const [w, l] of Object.entries({ "SM_logo": ["Logo", "الشعار"], "SM_cross": ["Croix", "زر الإغلاق"], "SM_place": ["Remettre à sa place", "أعده إلى مكانه"], "SM_allplace": ["Tout remettre à sa place", "أعد كل شيء إلى مكانه"], "SM_help": ["Cliquez sur une chose du menu pour la choisir, tirez-la pour la bouger, double-cliquez pour écrire.", "انقر على شيء في القائمة لاختياره، واسحبه لنقله، وانقر مرتين للكتابة."], "SM_back": ["Tout le menu", "القائمة كلها"], "SM_ground": ["Fond", "الخلفية"] })) WORDS[w] ??= l;
let board = null, boardKey = "", smWriting = false;
const smBurger = () => { const l = parts(); return !isPhone() && l.length === 1 && l[0].k === "burger" && !inStudio() ? l[0] : null; };
const smNode = (key) => board?.querySelector(`[data-sm="${CSS.escape(key)}"]`) || null;
// The pages that come by themselves become real lines: they can be moved and removed too
function sideFill(S) {
  sideClean(S); if (S.pages === 0) return; sideLinks(S).forEach((l) => { if (!S.links.includes(l)) S.links.push({ id: newId(), name: l.name, go: l.go }); });
}
function findLine(key, list = sideS().links) { for (const l of list) { if (l.id === key) return { l, list }; const x = l.sub && findLine(key, l.sub); if (x) return x; } return null; }
function sideBoard() { // called each time the frames are drawn
  const p = smBurger(); document.body.classList.toggle("sm_on", Boolean(p)); if (!p) { board?.remove(); board = null; boardKey = ""; return; } if (drag || smWriting) return;
  const S = sideS(); sideFill(S); const key = JSON.stringify([S, site.name, p.f1, p.f2, p.id, lang]); if (board?.isConnected && key === boardKey) return; const again = board?.isConnected; boardKey = key; board?.remove();
  const d = sideInside(S, p, () => {}, (l, on) => { boardKey = JSON.stringify([sideS(), site.name, p.f1, p.f2, p.id, lang]); setTimeout(drawOver, 30); setTimeout(drawOver, 650); }); d.classList.add("sm_edit"); if (!again) d.classList.add("sm_first"); dressSide(d, null, S); d.style.minHeight = `${Math.min(Math.max(760, Math.round((desk.clientHeight - 40) / zoom)), Math.max(760, page().h))}px`; board = d; art.append(d);
  d.addEventListener("pointerdown", smDown); d.addEventListener("dblclick", smWrite); d.addEventListener("click", (e) => { if (!e.smArrow) e.stopPropagation(); }, true);
}
function smChoose(key) { const p = smBurger(); if (!p) return; inner = key ? { id: p.id, side: key } : null; if (key) { const f = findLine(key); if (f) { f.list.forEach((x) => sideShown.delete(x)); sideShown.add(f.l); } } $("pop").dataset.key = ""; drawOver(); drawSide(); }
const smPut = (key, o) => { const S = sideS(); S.at = { ...S.at, [key]: { ...S.at?.[key], ...o } }; for (const k of Object.keys(S.at[key])) if (S.at[key][k] === undefined) delete S.at[key][k]; if (!Object.keys(S.at[key]).length) delete S.at[key]; S.own ||= 0; };
function smDown(e) {
  if (e.button || smWriting) return; e.stopPropagation(); document.activeElement?.blur?.(); const arrow = e.target.closest(".side_more svg"), el = e.target.closest("[data-sm]"); if (!el) return smChoose(null); const key = el.dataset.sm;
  if (arrow) { const box = el; box.smToggle?.(); return smChoose(key); }
  smChoose(key); const n = smNode(key); if (!n) return; const S = sideS(), o = S.at?.[key] || {}, x0 = o.x || 0, y0 = o.y || 0, r0 = n.getBoundingClientRect(); let moved = false, at = null;
  follow(e, (m) => {
    let dx = (m.clientX - e.clientX) / zoom, dy = (m.clientY - e.clientY) / zoom; if (!moved && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 4) return; if (!moved) { moved = true; $("pop").hidden = true; n.classList.add("sm_up"); }
    if (m.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0); let x = x0 + dx, y = y0 + dy; if (!m.ctrlKey) { if (Math.abs(x) < 7) x = 0; if (Math.abs(y) < 5) y = 0; } at = { x: round(x), y: round(y) }; n.style.translate = `${at.x}px ${at.y}px`; drawOver();
  }, () => { n.classList.remove("sm_up"); if (moved && at) smDrop(key, n, at, r0); });
}
// Dropped on other lines: they make room and it takes its place between them. Dropped where it is empty: it stays right there
function smDrop(key, n, at, r0) {
  const f = findLine(key), r = n.getBoundingClientRect(), mid = r.top + r.height / 2; smPut(key, { x: at.x || undefined, y: at.y || undefined }); boardKey = ""; if (!f) return;
  const others = f.list.filter((l) => l !== f.l && smNode(l.id)).map((l) => ({ l, r: smNode(l.id).getBoundingClientRect() })), hit = others.some((o) => r.left < o.r.right && r.right > o.r.left && r.top < o.r.bottom - 6 && r.bottom > o.r.top + 6); if (!hit) return;
  const rest = f.list.filter((l) => l !== f.l), after = others.filter((o) => o.r.top + o.r.height / 2 < mid).sort((a, b) => a.r.top - b.r.top).at(-1); rest.splice(after ? rest.indexOf(after.l) + 1 : 0, 0, f.l); f.list.splice(0, f.list.length, ...rest); smPut(key, { y: undefined }); if (smNode(key).offsetWidth * zoom > 0 && Math.abs(at.x) < 40) smPut(key, { x: undefined });
}
function smNudge(dx, dy) { const o = sideS().at?.[inner.side] || {}; smPut(inner.side, { x: (o.x || 0) + dx || undefined, y: (o.y || 0) + dy || undefined }); drawOver(); keepSoon(); }
function smRemove() {
  const key = inner.side, S = sideS(), f = findLine(key); if (f) { if (f.l.go?.[0] === "#" && f.list === S.links) S.hide = [...new Set([...(S.hide || []), f.l.go.slice(1)])]; f.list.splice(f.list.indexOf(f.l), 1); if (S.at) delete S.at[key]; if (!f.list.length && f.list !== S.links) { const up = (l) => l.forEach((x) => { if (x.sub === f.list) delete x.sub; else if (x.sub) up(x.sub); }); up(S.links); } } else if (key === "med") delete S.med; else smPut(key, { gone: 1 });
  inner = null; keep(); refresh();
}
function smCopy() { const f = findLine(inner.side); if (!f) return; const fresh = (l) => ({ ...structuredClone(l), id: newId(), ...(l.sub ? { sub: l.sub.map(fresh) } : {}) }), n = fresh(f.l); f.list.splice(f.list.indexOf(f.l) + 1, 0, n); keep(); drawOver(); smChoose(n.id); }
function smWrite(e) { // a double click: the words are written right there
  e.stopPropagation(); const el = e.target.closest("[data-sm]"), f = el && findLine(el.dataset.sm); if (el?.dataset.sm === "logo" || f?.l.med) { return pick("image", (m) => { if (f) f.l.med = photoOf(m); else sideS().logo = photoOf(m); keep(); refresh(); }); } if (!f) return;
  const w = el.querySelector(".sm_t"); if (!w) return; smWriting = true; $("pop").hidden = true; w.contentEditable = "plaintext-only"; w.focus(); getSelection().selectAllChildren(w);
  const end = () => { if (!smWriting) return; smWriting = false; w.contentEditable = "false"; f.l.name = w.textContent.trim() || f.l.name; boardKey = ""; keep(); refresh(); }; w.addEventListener("keydown", (k) => { k.stopPropagation(); if (k.key === "Escape" || (k.key === "Enter" && !f.l.txt)) { k.preventDefault(); w.blur(); } if (k.key === " ") { k.preventDefault(); document.execCommand("insertText", false, " "); } }); w.addEventListener("keyup", (k) => k.preventDefault()); w.addEventListener("blur", end, { once: true });
}
function smHandles(f) { // the corner: its size
  const key = inner.side, n = smNode(key); if (!n) return; f.classList.add("bit_"); const g = make("i", { className: "grip" }), r = n.getBoundingClientRect(), s0 = sideS().at?.[key]?.s || 1; g.style.cssText = "left:100%;top:100%;cursor:nwse-resize"; f.append(g);
  g.addEventListener("pointerdown", (e) => follow(e, (m) => { const s = clamp(s0 * (1 + ((m.clientX - e.clientX) / Math.min(r.width, 260) + (m.clientY - e.clientY) / 120) / 1.4), 0.4, 4); smPut(key, { s: Math.round(s * 100) / 100 }); smStyle(n, sideS().at[key], key); drawOver(); }, () => { boardKey = ""; $("pop").dataset.key = ""; }));
}
// The popup of what is selected in the menu
function smBar() {
  const key = inner.side, S = sideS(), f = findLine(key), o = S.at?.[key] || {}, n = smNode(key), look = (k, v) => { smPut(key, { [k]: v }); smStyle(n && smNode(key), sideS().at?.[key] || {}, key); drawOver(); keepSoon(); }, now = n ? hexOf(getComputedStyle(n.querySelector(".sm_t") || n).color) : "#15181a";
  const cell = (label, v, set, off) => { const i = make("i", { className: v ? "" : "nofill_" }), c = make("input", { type: "color", value: v || "#ffffff", ariaLabel: t(label) }); if (v) i.style.background = v; c.addEventListener("input", () => { i.className = ""; i.style.background = c.value; set(c.value); }); const l = make("label", { className: "bcell_" }, i, make("span", { textContent: t(label) }), c); return off && v ? make("div", { className: "scell_" }, l, iconButton("shut", t("Remove"), () => { off(); boardKey = ""; keep(); refresh(); })) : l; };
  const box = make("div", { className: "smbar_" }, ...[f ? make("div", { className: "sidef_ smone_" }, sideCard(f.list, f.l)) : null,
    f?.l.med || key === "med" ? null : make("div", { className: "scells_" }, cell("SM_ink", o.c || now, (v) => look("c", v)), cell("SM_ground", o.b || "", (v) => look("b", v), () => smPut(key, { b: undefined }))),
    slide(t("Size"), Math.round((o.s || 1) * 100), 40, 400, 1, (v) => look("s", v / 100)), slide(t("Opacity"), Math.round((o.o ?? 1) * 100), 0, 100, 1, (v) => look("o", v / 100)),
    make("div", { className: "smacts_" }, f ? word(t("Duplicate"), smCopy, "splus_") : null || "", o.x || o.y || o.s ? word(t("SM_place"), () => { smPut(key, { x: undefined, y: undefined, s: undefined }); boardKey = ""; keep(); refresh(); }, "splus_") : "", word(t("SM_back"), () => smChoose(null), "splus_"), word(t("Delete"), smRemove, "splus_"))].filter(Boolean));
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation())); return box;
}
const smName = () => { const f = findLine(inner.side); return f ? (f.l.med ? t(f.l.med.vid ? "Video" : "Image") : f.l.sub ? t("SM_sub") : f.l.head ? t("Title") : f.l.txt ? t("Text") : t("Link_")) : t(inner.side === "x" ? "SM_cross" : inner.side === "med" ? "Image" : "SM_logo"); };
