"use strict";
// ---------- A button under the mouse: 20 ways for the whole button to answer. Its words have their own animations (motion.js) ----------
// Under the mouse: p.an.btn which one, bc its colour, bt the colour the words take, bs how long (s). On a click: clk, cc, ct, cs. tclk: what the words do on a click
const BTN_MOVES = {
  grow: ["Grandit un peu", "Grows a little", "يكبر قليلًا"], small: ["Rétrécit un peu", "Gets a little smaller", "يصغر قليلًا"], up: ["Se soulève", "Lifts up", "يرتفع"], press: ["S’enfonce", "Goes down", "ينضغط"],
  color: ["Change de couleur", "Changes colour", "يغير لونه"], left: ["Se remplit de gauche", "Fills from the left", "يمتلئ من اليسار"], bottom: ["Se remplit du bas", "Fills from below", "يمتلئ من الأسفل"], middle: ["Se remplit du milieu", "Fills from the middle", "يمتلئ من الوسط"], round: ["Rond qui part de la souris", "A circle from the mouse", "دائرة من الفأرة"], swap: ["Couleurs inversées", "Colours swap", "ألوان معكوسة"],
  shadow: ["Ombre dure", "Hard shadow", "ظل حاد"], glow: ["Lumière autour", "Light around", "ضوء حوله"], ring: ["Onde", "A ring goes out", "موجة"], pill: ["Change de forme", "Changes shape", "يغير شكله"], shine: ["Reflet qui passe", "A light passes", "لمعان يمر"],
  shake: ["Tremble", "Trembles", "يرتجف"], jelly: ["Gelée", "Jelly", "هلام"], tilt: ["Se penche", "Leans", "يميل"], flip: ["Fait un tour", "Turns over", "ينقلب"], wide: ["S’élargit", "Gets wider", "يتسع"],
};
for (const [k, [fr, en, ar]] of Object.entries(BTN_MOVES)) WORDS[`bm_${k}`] = [fr, ar], BTN_MOVES[k] = en;
for (const [w, l] of Object.entries({ "The whole button": ["Tout le bouton", "الزر كله"], "Its text": ["Son texte", "نصه"], "When the mouse is on it": ["Quand la souris est dessus", "عندما تكون الفأرة عليه"], "Colour it takes": ["Couleur qu’il prend", "اللون الذي يأخذه"], "Colour of the words_": ["Couleur du texte", "لون النص"], "Alone, without the mouse": ["Tout seul, sans la souris", "وحده بلا فأرة"], "The same on all the buttons": ["Pareil sur tous les boutons", "نفسه على كل الأزرار"], "Another page_": ["Une page", "صفحة"], "A website_": ["Un site web", "موقع ويب"] })) WORDS[w] ??= l;
const moveName = (k) => (lang === "en" ? BTN_MOVES[k] : t(`bm_${k}`)), FILLS_ = ["color", "left", "bottom", "middle", "round", "swap"], COLOURED_ = ["color", "left", "bottom", "middle", "round", "shadow", "glow", "ring"];
const inkOver = (c) => (HEX.test(c) && lightIs_(c) > 0.55 ? "#15181a" : "#ffffff");
const BM_KEYS = { h: ["btn", "bc", "bt", "bs"], c: ["clk", "cc", "ct", "cs"] };
const btnPaper = (p) => (p.k === "icon" ? (HEX.test(p.fond) ? p.fond : inkOver(p.color)) : HEX.test(p.bg) && !NO_FILL.includes(p.skin) ? p.bg : HEX.test(p.fd) ? p.fd : inkOver(p.color));
const ownTint = (p) => { const c = btnPaper(p), l = lightIs_(c); return l > 0.55 ? "#15181a" : l < 0.2 ? "#FFD8B5" : `#${c.slice(1).match(/../g).map((h) => Math.round(parseInt(h, 16) * 0.62).toString(16).padStart(2, "0")).join("")}`; }; // while no colour is chosen: always a full colour, never a pale one
// One effect on one button. on(): it begins; off(): it goes back, whatever happened between
function btnFx(e, p, way) {
  const [kk, kc, kt, ks] = BM_KEYS[way], a = p.an || {}, k = a[kk], w = () => e.querySelector(":scope>.words,:scope>.ic_back"); if (!BTN_MOVES[k] || !w()) return null;
  const c = k === "swap" ? p.color : a[kc] || ownTint(p), ink = k === "swap" ? btnPaper(p) : a[kt] || inkOver(c), long = ["shake", "jelly", "flip", "shine", "ring"].includes(k), sec = a[ks] || (long ? 0.7 : 0.35), full = [...FILLS_, "ring", "shine"].includes(k); let rest = null, gone = 0, stop = 0;
  const fill = () => { w().querySelectorAll(`:scope>.f_${k}`).forEach((x) => x.remove()); const i = make("i", { className: `hb_fill f_${k}` }), r = !p.cn && EDGE_ROUND[p.skin]; i.ariaHidden = "true"; i.style.borderRadius = r ? (typeof r === "number" ? `${r}px` : r) : "inherit"; w().prepend(i); };
  const paint = () => { const s = (n, v) => e.style.setProperty(n, v); s("--hb", c); s("--ht", ink); s("--hs", `${sec}s`); s("--px", w().style.paddingLeft || "24px"); w().querySelectorAll(`:scope>.f_${k}`).forEach((x) => { x.style.setProperty("--hb", c); x.style.setProperty("--hs", `${sec}s`); }); };
  const round = (v) => w().style.setProperty("border-radius", v, "important");
  const on = (x) => {
    clearTimeout(gone); clearTimeout(stop); e.classList.remove(`o_${k}`); if (full) fill(); paint(); if (x?.clientX !== undefined) { const b = e.getBoundingClientRect(); e.style.setProperty("--mx", `${((x.clientX - b.left) / b.width) * 100}%`); e.style.setProperty("--my", `${((x.clientY - b.top) / b.height) * 100}%`); }
    e.classList.add("hb_"); void e.offsetWidth; e.classList.add(`o_${k}`);
    if (k === "pill" && !rest) { const d = w().style; rest = [d.getPropertyValue("border-radius"), d.getPropertyPriority("border-radius"), w().classList.contains("corned_")]; const r = parseFloat(getComputedStyle(w()).borderTopLeftRadius) || 0, h = w().offsetHeight / 2; w().classList.add("corned_"); round(`${Math.min(r, h)}px`); void w().offsetWidth; round(r >= h - 2 ? "0px" : `${h}px`); }
  };
  const off = () => {
    clearTimeout(stop); e.classList.remove(`o_${k}`); if (rest) { const [v, i, had] = rest; rest = null; v ? w().style.setProperty("border-radius", v, i) : w().style.removeProperty("border-radius"); if (!had) w().classList.remove("corned_"); }
    clearTimeout(gone); gone = setTimeout(() => { if (!e.classList.contains(`o_${k}`)) w()?.querySelectorAll(`:scope>.f_${k}`).forEach((x) => x.remove()); }, sec * 1000 + 80);
  };
  const ms = Math.max(sec * 1000 + (long ? 40 : 160), 380); return { k, on, off, paint, ms, once(x, then) { on(x); stop = setTimeout(then || off, ms); } };
}
// The button of the page (live: the site as people see it). It can be called again: it always follows what is chosen now
function buttonMove(e, p, live = true) {
  const key = JSON.stringify([p.an, p.fond, p.bg, p.fd, p.color, p.skin, p.go]); if (e.hbKey === key) return; e.hb?.h?.off(); e.hb?.c?.off(); const first = !e.hb; e.hbKey = key; e.hb = { p, h: btnFx(e, p, "h"), c: btnFx(e, p, "c"), over: false }; e.classList.add("hb_"); if (!first) return;
  const enter = (x) => { if (x.pointerType === "touch" || e.hb.over) return; e.hb.over = true; e.hb.h?.on(x); }, leave = () => { if (!e.hb.over) return; e.hb.over = false; e.hb.h?.off(); };
  e.hbEnter = enter; e.addEventListener("pointerenter", enter); e.addEventListener("pointerleave", leave); if (live) { e.addEventListener("focusin", () => e.matches(":focus-visible") && enter({})); e.addEventListener("focusout", leave); }
  let through = false; e.addEventListener("click", (x) => { // a page that changes waits for the animation
    if (through) { through = false; return; } const { p: q, c, h } = e.hb, words = q.an?.tclk; if (!c && !words) return; if (words) MOTION.arrive(e, { ...q, an: { in: words, t: q.an.t || 0.7 } });
    c?.once(x, () => { const now = e.hb; if (now.over && now.h?.k === c.k) return now.h.paint(); c.off(); if (now.over) now.h?.paint(); });
    if (!live || !q.go) return; const to = x.target; x.stopImmediatePropagation(); x.preventDefault(); setTimeout(() => { through = true; to.isConnected ? to.click() : e.click(); through = false; }, Math.min(520, c ? c.ms : 520));
  }, true);
}
// On the page of the editor, the buttons already answer
document.addEventListener("pointerover", (x) => { if (drag || !art.contains(x.target) || matchMedia("(prefers-reduced-motion:reduce)").matches) return; const e = x.target.closest?.("[data-id]"), p = e && get(e.dataset.id); if (!p || !(p.k === "text" || isIcon(p)) || editing === p.id || !(p.an?.btn || p.an?.clk || p.an?.tclk || e.hb)) return; const was = e.hb; buttonMove(e, p, false); if (!was) e.hbEnter(x); });
const cleanFills = (d) => { d?.querySelectorAll(".hb_fill").forEach((x) => x.remove()); return d; }; // they are never kept with the words
// It plays once, on the page of the editor or on a tile
function buttonShow(e, p, way) { e.hbDemo?.off(); const f = (e.hbDemo = btnFx(e, p, way)); f?.once({}, f.off); }
function buttonTab(list, way) {
  const [kk, kc, kt, ks] = BM_KEYS[way], p = list[0], now = () => p.an || {}, box = make("div", { className: "mbody_ bmbody_" }), put = (o, done) => { list.forEach((q) => { q.an = { ...q.an, ...o }; cleanMove(q); }); done ? keep() : keepSoon(); }, play = () => list.forEach((q) => { const e = nodeOf(q.id); if (e) buttonShow(e, q, way); });
  const draw = () => {
    const k0 = now()[kk] || "", tile = (k) => { const face = isIcon(p) ? iconFace(p) : make("div", { className: "bmface_" }, make("div", { className: `words${isNew(p) ? ` bt ${p.skin}` : ""}`, textContent: t("Button") })), b = make("button", { type: "button", className: "mt_", ariaPressed: String(k === k0) }, make("i", {}, k ? face : make("div", { className: "mface_ mno_" })), make("span", { textContent: k ? moveName(k) : t("None_") })); if (k) { const l = { ...p, size: 11, pad: 5, w: 10, auto: 1, st: undefined, bw: p.bw ? Math.min(p.bw, 2) : p.bw }; if (!isIcon(p)) dressText(face.firstChild, l); const show_ = () => buttonShow(face, { ...l, an: { ...p.an, [kk]: k } }, way); b.addEventListener("pointerenter", show_); b.addEventListener("focus", () => b.matches(":focus-visible") && show_()); }
      b.addEventListener("click", () => { put({ [kk]: k }, true); draw(); play(); }); return b; };
    box.replaceChildren(...[make("div", { className: "mtiles_ bmtiles_" }, ...["", ...Object.keys(BTN_MOVES)].map(tile)),
      ...(k0 ? [make("div", { className: "mtime_" }, ...(COLOURED_.includes(k0) ? [colour(t("Colour it takes"), now()[kc] || ownTint(p), (v) => { put({ [kc]: v }); play(); })] : []), ...(FILLS_.includes(k0) && k0 !== "swap" ? [colour(t("Colour of the words_"), now()[kt] || inkOver(now()[kc] || ownTint(p)), (v) => { put({ [kt]: v }); play(); })] : []), slide(t("Seconds_"), now()[ks] || 0.35, 0.1, 2, 0.05, (v) => put({ [ks]: v })), word(t("See it move"), play, "wide dark"))] : []),
      list.length === 1 ? word(t(isIcon(p) ? "IT_all" : "The same on all the buttons"), () => { if (isIcon(p)) return everyIcon((q) => { q.an = structuredClone(p.an); if (!q.an) delete q.an; }, p); site.pages.forEach((g) => g.items.forEach((q) => { if (q !== p && aloneBtn(q)) { q.an = structuredClone(p.an); if (!q.an) delete q.an; } })); keep(); say(t("Done_all")); }, "wide") : null].filter(Boolean));
  }; draw(); return box;
}
// What the words alone do
function buttonWords(list, way) {
  const key = way === "h" ? "hov" : "tclk", p = list[0], now = () => p.an?.[key] || "", pre = way === "h" ? "in:" : "", kinds = movesOf(p).filter(([k, [, who]]) => k && who === "text"), put = (k) => { list.forEach((q) => { q.an = { ...q.an, [key]: k }; cleanMove(q); }); keep(); if (k) list.forEach((q) => { const e = nodeOf(q.id); if (e) hoverShow(e, way === "h" ? k : `in:${k}`, q, true); }); };
  const tile = (l) => tiles_(l, now(), put, (f, k) => hoverShow(f, way === "h" ? k : `in:${k}`, p), "hov", { aa: true });
  return make("div", { className: "mbody_" }, tile([["", "None_"], ...(way === "h" ? Object.entries(HOVERS).filter(([k]) => k && TEXT_HOVERS.includes(k)) : [])]), head_("Letters_"), tile(kinds.map(([k, [w]]) => [pre + k, w])));
}
WORDS["Done_all"] ??= ["C’est fait sur tous les boutons.", "تم على كل الأزرار."];
for (const [w, l] of Object.entries({ "On hover_": ["Au survol", "عند المرور"], "On click_": ["Au clic", "عند النقر"] })) WORDS[w] ??= l;
let btnWay = "h", btnSide = 0; // under the mouse or on a click; the whole button or its words
function buttonMoves(list) {
  const body = make("div", { className: "bmwrap_" }), bar = (cls, all, now, go) => { const e = make("div", { className: `mtabs_ ${cls}`, role: "tablist" }); e.append(...all.map(([v, w]) => { const b = make("button", { type: "button", textContent: t(w) }); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(v === now())); b.addEventListener("click", () => { go(v); [...e.children].forEach((o) => o.setAttribute("aria-selected", String(o === b))); draw(); }); return b; })); return e; };
  const icons_ = list.every(isIcon), draw = () => { if (!icons_) return body.replaceChildren(btnSide ? buttonWords(list, btnWay) : buttonTab(list, btnWay)); const l = moveTabs(list), own = { a: 0, l: 2 }[btnWay]; if (own !== undefined) return body.replaceChildren(make("div", { className: "mbody_" }, ...l[own][1]().filter(Boolean))); const tab_ = buttonTab(list, btnWay); body.replaceChildren(tab_); if (btnWay === "h") body.append(make("details", { className: "icmore_" }, make("summary", { textContent: t("IT_other") }), make("div", { className: "mbody_" }, ...l[1][1]().filter(Boolean)))); }; if (!icons_ && !["h", "c"].includes(btnWay)) btnWay = "h"; draw();
  if (icons_) return [bar("bmtabs_", [["h", "On hover_"], ["c", "On click_"], ["a", "Arrival_"], ["l", "Loop_"]], () => btnWay, (v) => { btnWay = v; }), body];
  return [bar("bmtabs_", [["h", "On hover_"], ["c", "On click_"]], () => btnWay, (v) => { btnWay = v; }), bar("bmsub_", [[0, "The whole button"], [1, "Its text"]], () => btnSide, (v) => { btnSide = v; }), body];
}
const movesFor = (list) => (list.length && (list.every(aloneBtn) || list.every(isIcon)) ? buttonMoves(list) : tabbed(moveTabs(list), moveTab, (i) => { moveTab = i; }));
