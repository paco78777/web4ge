"use strict";
// ---------- The other buttons: arrows, play, surprise, pull, back to the top, countdown. 50 more looks (see morebtn.css) ----------
// key: [tool, width, height, what changes inside: g the drawing, tx words, ic the drawing alone, h the hint]
const TSK = {
  a1: ["arrows", 120, 54, { g: "chev" }], a2: ["arrows", 116, 52, {}], a3: ["arrows", 116, 52, {}], a4: ["arrows", 120, 54, {}], a5: ["arrows", 120, 54, { g: "chev" }], a6: ["arrows", 100, 44, { g: "tri" }], a7: ["arrows", 230, 40, { tx: 1 }], a8: ["arrows", 170, 40, { g: "long" }], a9: ["arrows", 52, 116, { g: "ud" }], a10: ["arrows", 130, 48, { g: "chev" }], a11: ["arrows", 116, 52, {}], a12: ["arrows", 110, 44, { g: "dbl" }], a13: ["arrows", 128, 54, {}], a14: ["arrows", 120, 54, { g: "chev" }], a15: ["arrows", 270, 48, { tx: 2 }],
  e1: ["ends", 900, 70, { g: "chev" }], e2: ["ends", 900, 56, {}], e3: ["ends", 900, 190, { g: "chev" }], e4: ["ends", 900, 88, { g: "chev" }], e5: ["ends", 900, 54, { g: "tri" }], e6: ["ends", 900, 46, { tx: 2 }],
  p1: ["auto", 58, 58, { ic: 1 }], p2: ["auto", 58, 58, { ic: 1 }], p3: ["auto", 150, 50, {}], p4: ["auto", 120, 40, {}], p5: ["auto", 54, 54, { ic: 1 }], p6: ["auto", 150, 48, {}], p7: ["auto", 168, 50, {}], p8: ["auto", 150, 52, {}],
  d1: ["dice", 180, 50, {}], d2: ["dice", 58, 58, { ic: 1 }], d3: ["dice", 160, 40, {}], d4: ["dice", 190, 48, {}], d5: ["dice", 180, 52, {}],
  h1: ["hint", 170, 44, { h: '<svg viewBox="0 0 130 24" aria-hidden="true"><path d="M20 5l-7 7 7 7M10 5l-7 7 7 7M110 5l7 7-7 7M120 5l7 7-7 7"/><circle cx="65" cy="12" r="6"/></svg>' }], h2: ["hint", 220, 48, { h: '<svg viewBox="0 0 200 20" aria-hidden="true"><path d="M2 10h196"/><circle cx="100" cy="10" r="8"/></svg><span></span>' }], h3: ["hint", 170, 46, { h: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18"/></svg><span></span>' }], h4: ["hint", 60, 92, { h: '<svg viewBox="0 0 36 56" aria-hidden="true"><path d="M18 2a14 14 0 0 1 14 14v24a14 14 0 0 1-28 0V16A14 14 0 0 1 18 2z"/><circle cx="18" cy="17" r="4"/></svg>' }], h5: ["hint", 220, 34, { h: '<svg viewBox="0 0 60 20" aria-hidden="true"><path d="M58 10H3M10 3l-7 7 7 7"/></svg><span></span><svg viewBox="0 0 60 20" aria-hidden="true"><path d="M2 10h55M50 3l7 7-7 7"/></svg>' }],
  t1: ["top", 60, 60, {}], t2: ["top", 56, 56, {}], t3: ["top", 60, 44, { g: "chev" }], t4: ["top", 130, 48, { tx: 1 }], t5: ["top", 48, 120, { tx: 1 }], t6: ["top", 60, 54, { g: "tri" }], t7: ["top", 60, 60, { g: "dbl" }],
  c1: ["timer", 420, 86, {}], c2: ["timer", 420, 100, {}], c3: ["timer", 360, 44, {}], c4: ["timer", 440, 104, {}],
};
const GLY = { chev: ["M15 4l-8 8 8 8", "M9 4l8 8-8 8", "M4 15l8-8 8 8"], tri: ["M18 3L4 12l14 9z", "M6 3l14 9-14 9z", "M3 19L12 4l9 15z"], long: ["M46 12H2M10 4l-8 8 8 8", "M2 12h44M38 4l8 8-8 8"], ud: ["M12 20V4M6 10l6-6 6 6", "M12 4v16M6 14l6 6 6-6"], dbl: ["M12 5l-7 7 7 7M20 5l-7 7 7 7", "M12 5l7 7-7 7M4 5l7 7-7 7", "M5 12l7-7 7 7M5 20l7-7 7 7"] };
const MOREB_GROUPS = [["arrows", "Two arrows"], ["ends", "Arrows at both ends"], ["auto", "Play alone"], ["dice", "Surprise"], ["hint", "Pull here"], ["top", "Back to the top"], ["timer", "Countdown"]];
const skinOf = (p) => (TSK[p.sk]?.[0] === p.tl ? TSK[p.sk][3] : null), toolSize = (tl, sk) => (TSK[sk]?.[0] === tl ? [TSK[sk][1], TSK[sk][2]] : [TOOLS[tl][1], TOOLS[tl][2]]);
const onDark = (c) => { const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c || ""); return !m || parseInt(m[1], 16) * 0.3 + parseInt(m[2], 16) * 0.59 + parseInt(m[3], 16) * 0.11 < 150; }; // white words on it?
function pickTool(tl, sk, name, now, wrap) { // one square of the lists: the tool as it is
  const st = shopStyle(), [w, h] = toolSize(tl, sk), w_ = Math.min(w, tl === "ends" ? 300 : 420), e = make("div", { className: "it tool" }), view = make("div", { className: "tview_" }, e); LIVE.tool({ ...base("tool", 0, 0, w_, h), ...st, c1: "#15181a", tl, sk, th: 3, zoom: 1 }, e, false, { n: 5, at: () => 1, to() {}, by() {} }); e.style.width = `${w_}px`; e.style.height = `${h}px`; e.style.scale = Math.min(1, 112 / w_, 52 / h);
  const b = make("button", { type: "button", className: "toolpick_", title: name, ariaPressed: String(now) }, view, make("span", { textContent: name })); return wrap(tl, b, sk) || b;
}
// which: "tools" the scroll bars, dots and numbers; "buttons" the arrows and the rest; "track" what can follow the slides; nothing: all
function toolBox(wrap, now, which, nowSk) {
  const box = make("div", { className: "toolbox_" }), part = (title, l) => box.append(make("h4", { textContent: t(title) }), make("div", {}, ...l));
  if (which !== "buttons") TOOL_GROUPS.slice(0, 3).forEach((g, i) => part(g, Object.entries(TOOLS).filter(([, x]) => x[3] === i).map(([tl, [name]]) => pickTool(tl, undefined, t(name), tl === now, wrap))));
  if (which !== "tools") MOREB_GROUPS.filter(([tl]) => which !== "track" || !LOOSE.includes(tl)).forEach(([tl, name]) => part(name, [undefined, ...Object.keys(TSK).filter((k) => TSK[k][0] === tl)].map((sk, i) => pickTool(tl, sk, `${t(name)}${i ? ` ${i + 1}` : ""}`, tl === now && (sk || "") === (nowSk || ""), wrap))));
  return box;
}
