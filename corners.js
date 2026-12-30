// ---------- The corners of every button: square, rounded, a pill, cut, hollow, or each corner alone ----------
// A button alone keeps them in p.cn; the buttons inside a part in p.cs: { where it is: corners }. { a: [top left, top right, bottom right, bottom left], s: "" round, "bevel" cut, "scoop" hollow }
const BTN_ = [".add:not(.plain)", ".add.plain", ".take_", ".go_", ".s_go", ".sizes button", ".var_ button", ".cats_ button", ".w_add", ".w_buy"], MAIN_ = BTN_.filter((x) => !/ button$/.test(x));
const cornCss = (c) => (c ? `border-radius:${c.a.map((n) => `${n}px`).join(" ")}!important;corner-shape:${c.s || "round"}!important;` : "");
const aloneBtn = (p) => p.k === "text" && Boolean(p.bg || p.skin || p.line || p.role === "Button");
function cornPart(p) { // one small sheet per part, so that they stay when the part draws itself again
  const id = `corn_${p.id}`, old = document.getElementById(id), l = Object.entries(p.cs || {}), b = Object.entries(p.eb || {}); if (!l.length && !b.length) return old?.remove();
  const sheet = old || Object.assign(document.createElement("style"), { id }), me = `[data-id="${p.id}"]`.repeat(5); sheet.textContent = [...l.map(([to, c]) => `${me} ${to}{${cornCss(c)}}`), ...b.map(([to, o]) => `${me} ${to}{border:${o.w}px ${o.s} ${o.c}!important;box-shadow:none!important}`)].join("\n"); if (!old) document.head.append(sheet);
}
// ----- In the editor -----
const seenCorners = (p) => (typeof EDGE_ROUND[p.skin] === "number" ? { a: Array(4).fill(EDGE_ROUND[p.skin] === 99 ? 999 : EDGE_ROUND[p.skin]), s: "" } : null); // the round shape of some buttons is drawn by their style
const cornersOf = (e) => { const c = getComputedStyle(e); return { a: ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((k) => Math.round(parseFloat(c[`border${k}Radius`]) || 0)), s: "" }; };
function cornerSpot(list) { // the button that is selected, alone or inside a part
  if (inner?.shot !== undefined) return shotSpot(get(inner.id), inner.shot);
  if (inner) {
    const p = get(inner.id), node = nodeOf(inner.id); if (!p || !node) return null; const at = (inner.tx && node.querySelector(`[data-tx="${CSS.escape(inner.tx)}"]`)) || (inner.piece && pieceNode(inner)), b = at && (at.closest("button") || at.querySelector("button")), to = b && node.contains(b) && BTN_.find((x) => b.matches(x) || b.matches(`:scope ${x}`)); return to ? insideSpot(p, to) : null;
  }
  if (list.length && list.every(isIcon)) return iconCorners(list);
  return list.length && list.every(aloneBtn) ? { now: () => list[0].cn || seenCorners(list[0]) || cornersOf(nodeOf(list[0].id).firstChild), set(c) { list.forEach((p) => { bareCss(p, "borderRadius", "borderTopLeftR", "borderTopRightR", "borderBottomLeftR", "borderBottomRightR"); p.cn = c; restyle(p); }); } } : null;
}
const insideSpot = (p, to) => { const e = nodeOf(p.id)?.querySelector(to); return e ? { edge: { now: () => p.eb?.[to] || { w: Math.round(parseFloat(getComputedStyle(e).borderTopWidth) * 2) / 2 || 0, c: hexOf(getComputedStyle(e).borderTopColor), s: "solid" }, set(o) { p.eb = { ...p.eb, [to]: { w: 2, c: "#15181a", s: "solid", ...p.eb?.[to], ...o } }; cornPart(p); } }, now: () => p.cs?.[to] || cornersOf(e), set(c) { p.cs = { ...p.cs, [to]: c }; cornPart(p); } } : null; };
const CORNERS = [["Square", [0, 0, 0, 0], ""], ["Rounded", [12, 12, 12, 12], ""], ["Pill", [999, 999, 999, 999], ""], ["Leaf", [22, 0, 22, 0], ""], ["Cut", [12, 12, 12, 12], "bevel"], ["Hollow", [12, 12, 12, 12], "scoop"]];
let cornOpen = false;
for (const [w, l] of Object.entries({ "Roundness": ["Arrondi", "الاستدارة"], "Each corner alone": ["Chaque coin", "كل زاوية وحدها"], "Shape_": ["Forme", "الشكل"] })) WORDS[w] ??= l;
function cornerFields(spot, icon_ = !inner && parts().length > 0 && parts().every(isIcon)) {
  const box = make("div", { className: "cornerbar_" }), same = (a, b) => a.a.join() === b.a.join() && (a.s || "") === (b.s || "");
  const put = (c, end) => { spot.set(c); drawOver(); end ? keep() : keepSoon(); };
  const draw = () => {
    const c = spot.now(), top = Math.max(...c.a), shapes = CORNERS.map(([name, a, s]) => { const i = make("i"); i.style.cssText = cornCss({ a: a.map((n) => (n > 99 ? 9 : n > 20 ? 8 : n ? 5 : 0)), s }); const b = make("button", { type: "button", title: t(name), ariaLabel: t(name), ariaPressed: String(same(c, { a, s })) }, i); b.addEventListener("click", () => { put({ a, s }, true); draw(); }); return b; });
    const each = make("div", { className: "ceach_" }, ...["Top left", "Top right", "Bottom left", "Bottom right"].map((name, n) => { const k = [0, 1, 3, 2][n], i = make("input", { type: "number", min: 0, max: 200, value: Math.min(200, c.a[k]), title: t(name), ariaLabel: t(name) }); i.addEventListener("input", () => { const now = spot.now(), a = [...now.a]; a[k] = clamp(i.valueAsNumber || 0, 0, 200); put({ ...now, a }); }); return make("label", { className: `ce${k}_` }, make("i"), i); }));
    const all = word(t("Same on all the buttons"), () => { everyButton(spot.now()); }, "say_");
    box.replaceChildren(make("div", { className: `cshapes_${icon_ ? " cseven_" : ""}` }, ...(icon_ ? [shapes[0], circleButton(), ...shapes.slice(1)] : shapes)), make("div", { className: "boxbar_" }, slide(t("Roundness"), Math.min(80, top), 0, 80, 1, (v) => { put({ ...spot.now(), a: spot.now().a.map((n) => (n || new Set(spot.now().a).size === 1 ? v : 0)) }); each.querySelectorAll("input").forEach((i, n) => { i.value = Math.min(200, spot.now().a[[0, 1, 3, 2][n]]); }); })), make("details", { className: "cmore_", open: cornOpen }, make("summary", { textContent: t("Each corner alone") }), each, icon_ || inner?.shot !== undefined ? "" : make("div", { className: "pbtns_" }, all))); box.querySelector(".cmore_").addEventListener("toggle", (e) => { cornOpen = e.target.open; });
    box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation()));
  };
  draw(); return box;
}
function everyButton(c) { site.pages.forEach((g) => g.items.forEach((p) => { if (aloneBtn(p)) p.cn = c; else if (LIVE[p.k]) p.cs = { ...p.cs, ...Object.fromEntries(MAIN_.map((x) => [x, c])) }; })); redrawAll(); keep(); refresh(); }
const cornerBar = (list) => { const s = cornerSpot(list); return s ? cornerFields(s) : null; };
