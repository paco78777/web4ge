"use strict";
// ---------- The table, the borders, and the three styles of the icons ----------
for (const [w, l] of Object.entries({
  "Insert_": ["Insérer", "إدراج"], "Table": ["Tableau", "جدول"], "Rows_": ["Lignes", "الصفوف"], "Rows by columns": ["Lignes × colonnes", "الصفوف × الأعمدة"], "Insert the table": ["Insérer le tableau", "إدراج الجدول"],
  "Row above": ["Ligne au-dessus", "صف فوق"], "Row below": ["Ligne en dessous", "صف تحت"], "Column on the left": ["Colonne à gauche", "عمود يسار"], "Column on the right": ["Colonne à droite", "عمود يمين"], "Delete the row": ["Supprimer la ligne", "احذف الصف"], "Delete the column": ["Supprimer la colonne", "احذف العمود"],
  "Colour of the cell": ["Couleur de la case", "لون الخلية"], "Colour of the row": ["Couleur de la ligne", "لون الصف"], "First row as a title": ["Première ligne en titre", "الصف الأول كعنوان"], "One row out of two in grey": ["Une ligne sur deux en gris", "صف رمادي من كل صفين"], "All the lines": ["Toutes les lignes", "كل الخطوط"], "Around only": ["Autour seulement", "حول الجدول فقط"], "Between the rows": ["Entre les lignes", "بين الصفوف"], "Between the columns": ["Entre les colonnes_", "بين الأعمدة"], "No line": ["Aucune ligne", "بدون خطوط"],
  "Space in the cells": ["Espace dans les cases", "المسافة داخل الخلايا"], "Double_": ["Double", "مزدوج"], "Click a cell to write in it. Tab goes to the next one. Pull the lines to change the sizes.": ["Double-cliquez sur une case pour écrire. Tab passe à la suivante. Tirez les lignes pour changer les tailles.", "انقر مرتين على خلية للكتابة. Tab للخلية التالية. اسحب الخطوط لتغيير الأحجام."],
  "Style of the button": ["Style du bouton", "نمط الزر"], "full_": ["plein", "ممتلئ"], "two tones_": ["deux tons", "لونان"],
})) WORDS[w] ??= l;
WORDS["Between the columns"][0] = "Entre les colonnes";

// ----- The icons: "user" is the line, "user~f" is full, "user~d" has two tones -----
const ICON_STYLES = ["", "~f", "~d"];
function iconSvg(n, thick = 2) {
  const [k, how] = String(n).split("~"); if (!how) return `<svg viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:${thick}"><path d="${ICON_PATH[k] || ""}"/></svg>`;
  const m = ICON_MORE[k], bold = Math.max(0, thick - 2) * 9;
  if (m) return `<svg viewBox="0 0 256 256" aria-hidden="true" style="fill:currentColor;stroke:${bold ? "currentColor" : "none"};stroke-width:${bold}">${how === "f" ? `<path d="${m[0]}"/>` : `<path d="${m[1]}" opacity=".25" stroke="none"/><path d="${m[2]}"/>`}</svg>`;
  return `<svg viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:${thick}"><circle cx="12" cy="12" r="11.5" fill="currentColor" stroke="none"${how === "f" ? "" : ' opacity=".25"'}/><g transform="translate(5 5) scale(.583)" fill="none" stroke="${how === "f" ? "#fff" : "currentColor"}" stroke-width="${thick * 1.35}"><path d="${ICON_PATH[k] || ""}"/></g></svg>`; // no such drawing: the line in a round
}

// ----- The border of a button, of a text, of an image, of a video: p.bw its thickness, p.bc its colour, p.bs its style -----
const EDGE_ROUND = { "z-pill": 99, "z-go": 99, "z-rise": 99, "z-mist": 99, "z-cream": 99, "z-pearl": 99, "z-aura": 99, "z-dusk": 14, "z-float": 16, "z-dune": 18, "z-step": 12, "z-stitch": 7, "z-zip": 8, "z-coin": "50%", "z-orbit": "50%", "z-arch": "999px 999px 0 0", "z-folder": "0 12px 12px 12px", "z-leaf": "28px 0", "z-pebble": "58% 42% 55% 45%/60% 55% 45% 40%" };
const EDGE_OWN = ["z-sq", "z-rise", "z-sweep", "z-bloom", "line", "thick", "twice", "ring", "hardline"]; // they already draw a line around
// These styles draw lines only, with p.bg: their background is another colour, p.fd
const NO_FILL = ["z-rise", "z-sweep", "z-bloom", "z-thread", "z-duo", "z-path", "z-corners", "z-seed", "z-mist", "z-orbit", "z-sketch", "z-aura", "z-dash", "z-rails", "z-hug", "z-slash", "z-leaf", "z-marker", "z-moon", "z-column", "z-hanger", "z-barcode", "z-swash", "z-corner", "z-outline"], HAS_LINE = ["z-rise", "z-sweep", "z-bloom", "z-seed", "z-mist", "z-aura", "z-slash", "z-leaf", "z-marker", "z-moon", "z-column"], FILL_IN = ["z-pill", "z-go", "z-cream", "z-dusk", "z-float", "z-dune", "z-step", "z-stitch", "z-zip", "z-folder"];
const fillOf = (p) => (NO_FILL.includes(p.skin) ? p.fd || "none" : p.bw && FILL_IN.includes(p.skin) ? p.bg || "none" : "none"); // with a border, there is no hole in the corners
const bareCss = (p, ...keys) => { if (!p.css) return; for (const k of Object.keys(p.css)) if (keys.some((x) => k.startsWith(x))) delete p.css[k]; }; // what came with the button does not hide what is chosen here
function buttonFill(list) {
  return { now: (() => { const p = list[0], c = NO_FILL.includes(p.skin) ? p.fd : p.css?.backgroundColor ? hexOf(getComputedStyle(nodeOf(p.id).firstChild).backgroundColor) : p.bg; return c === "transparent" ? "" : c || ""; })(), none: true, set(v) { list.forEach((p) => { if (!p.css?.webkitTextFillColor) bareCss(p, "background"); if (NO_FILL.includes(p.skin)) { if (v) p.fd = v; else delete p.fd; } else p.bg = v || (p.skin ? "transparent" : ""); restyle(p); }); drawOver(); keepSoon(); } };
}
for (const [w, l] of Object.entries({ "No background_": ["Sans fond", "بلا خلفية"], "Line_btn": ["Trait", "الخط"], "Text_btn": ["Texte", "النص"] })) WORDS[w] ??= l;
function buttonColours(list) { // two circles: a click opens the colours
  if (inner || !list.length || !list.every(aloneBtn)) return null; const fill = buttonFill(list), again = () => { keep(); $("pop").dataset.key = ""; drawOver(); drawSide(); };
  const box = make("div", { className: "btncol_" }), one = (label, now, set) => { const c = make("input", { type: "color", value: HEX.test(now) ? now : "#ffffff", ariaLabel: t(label) }), i = make("i", { className: now ? "" : "nofill_" }); if (now) i.style.background = now; c.addEventListener("input", () => { i.className = ""; i.style.background = c.value; set(c.value); }); c.addEventListener("change", () => drawSide()); return make("label", { className: "bcell_" }, i, make("span", { textContent: t(label) }), c); };
  box.append(one("Background", fill.now, (v) => fill.set(v)), one("Text_btn", list[0].color, (v) => { list.forEach((p) => { if (HAS_LINE.includes(p.skin) && p.bg === p.color) p.bg = v; }); style("color", v, true); })); box.append(word(t("No background_"), () => { fill.set(""); again(); }, "say_")); return box;
}
function edgeCss(p) {
  const r_ = !p.cn && EDGE_ROUND[p.skin]; if (p.bw === undefined) return p.fd && r_ ? `;border-radius:${typeof r_ === "number" ? `${r_}px` : r_}` : ""; const r = !p.cn && EDGE_ROUND[p.skin];
  return `;border:${p.bw}px ${p.bs || "solid"} ${p.bc || "#15181a"}!important;${r ? `border-radius:${typeof r === "number" ? `${r}px` : r};` : ""}${EDGE_OWN.includes(p.skin) || p.line ? "box-shadow:none!important;" : ""}`;
}
function edgeOn(e, p) { // over the picture, so that it is never stretched with it
  let i = e.querySelector(":scope>.edge_"); if (!p.bw) return i?.remove(); if (!i) e.append(i = make("i", { className: "edge_" }));
  i.style.cssText = `border:${p.bw}px ${p.bs || "solid"} ${p.bc || "#15181a"};border-radius:${roundOf(p)}`;
}
function edgeSpot(list) {
  if (inner) return cornerSpot(list)?.edge || null; if (list.length && list.every(isIcon)) return iconEdge(list); if (!list.length || !list.every((p) => ["text", "image", "video"].includes(p.k))) return null;
  return { now: () => { const p = list[0]; return { w: p.bw ?? (p.skin === "z-sq" ? 1.5 : 0), c: p.bc || "#15181a", s: p.bs || "solid" }; }, set(o) { list.forEach((p) => { bareCss(p, "borderTop", "borderBottom", "borderLeft", "borderRight", "borderWidth", "borderColor", "borderStyle", "boxShadow"); if (o.w !== undefined) p.bw = o.w; else p.bw ??= p.skin === "z-sq" ? 1.5 : 2; if (o.c) p.bc = o.c; if (o.s) p.bs = o.s; if (p.k === "text") restyle(p); else edgeOn(nodeOf(p.id), p); }); } };
}
const EDGE_STYLES = () => [["solid", t("Full_")], ["dashed", t("Dashes")], ["dotted", t("Dots_")], ["double", t("Double_")]];
function edgeFields(spot) {
  const box = make("div", { className: "borderbar_" }), draw = () => { const n = spot.now(); box.replaceChildren(slide(t("Thickness"), n.w, 0, 30, 0.5, (v) => { spot.set({ w: v }); drawOver(); keepSoon(); }), colour(t("Colour"), n.c, (v) => { const none = !spot.now().w; spot.set(none ? { c: v, w: 2 } : { c: v }); drawOver(); keepSoon(); if (none) draw(); }), choice(EDGE_STYLES(), n.s, (v) => { const w = spot.now().w; spot.set({ s: v, ...(v === "double" && w < 3 ? { w: 4 } : w ? {} : { w: 2 }) }); draw(); drawOver(); keep(); })); box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation())); };
  draw(); return box;
}
const borderBar = (list) => { const s = edgeSpot(list); return s ? edgeFields(s) : null; };

// ----- The table: p.rows [{ id, h }], p.cols [{ id, w }]. The words of a cell are in p.words["cell:row:column"], its look in p.ts, its colour in p.cb -----
AUTO.add("table");
const cellKey = (r, c) => `cell:${r.id}:${c.id}`;
function newTable({ r = 3, c = 3 }) {
  return { ...base("table", 0, 0, Math.min(1200, Math.max(240, c * 170)), r * 46), ...shopStyle(), rows: Array.from({ length: r }, () => ({ id: newId(), h: 46 })), cols: Array.from({ length: c }, () => ({ id: newId(), w: 100 })), bw: 1, bc: "#15181a", bs: "solid", ln: "all", size: 17, pad: 10, fond: "#ffffff" };
}
LIVE.table = (p, e, live) => {
  const n = p.cols.length, m = p.rows.length, line = p.bw ? `${p.bw}px ${p.bs || "solid"} ${p.bc || "#15181a"}` : "0", ln = p.ln || "none", out = ["all", "out"].includes(ln), narrow = live && p.w < n * 92;
  const g = make("div", { className: "tb_", role: "table" }); needFont(p.tf || p.f2);
  g.style.cssText = `grid-template-columns:${p.cols.map((c) => `minmax(0,${c.w}fr)`).join(" ")};grid-template-rows:${p.rows.map((r) => `minmax(${r.h}px,auto)`).join(" ")};font-family:${family(p.tf || p.f2).replace(/"/g, "'")};font-size:${p.size}px;color:${p.tc || "#15181a"};text-align:${p.al || "start"};${out ? `border:${line};` : ""}${narrow ? `min-width:${n * 110}px;` : ""}`;
  p.rows.forEach((r, y) => p.cols.forEach((c, x) => {
    const key = cellKey(r, c), d = make("div", { className: "tb_c", dir: "auto", textContent: p.words?.[key] ?? "" }), title = p.head && !y; d.setAttribute("role", title ? "columnheader" : "cell");
    d.style.cssText = `padding:${p.pad}px ${Math.round(p.pad * 1.3)}px;${title ? `font-weight:650;background:${p.hb || "#ececec"};` : p.zeb && (y + (p.head ? 1 : 0)) % 2 ? "background:rgb(21 24 26/.05);" : ""}${p.cb?.[key] ? `background:${p.cb[key]};` : ""}${x < n - 1 && ["all", "v"].includes(ln) ? `border-inline-end:${line};` : ""}${y < m - 1 && ["all", "h"].includes(ln) ? `border-bottom:${line};` : ""}`;
    g.append(tx(p, d, key));
  }));
  if (narrow) e.classList.add("tb_slide"); e.append(g); return {};
};
const cellAt = (p) => { const [k, r, c] = (inner?.id === p.id && inner.tx ? inner.tx : "").split(":"); if (k !== "cell") return null; const y = p.rows.findIndex((o) => o.id === r), x = p.cols.findIndex((o) => o.id === c); return y < 0 || x < 0 ? null : { y, x, key: inner.tx }; };
const tableDone = (p) => { redraw(p); keep(); $("pop").dataset.key = ""; refresh(); };
function tableSize(p, what, n) { // more, or fewer, at the end
  const l = p[what]; if (n < l.length) tableCut(p, what, n, l.length - n, true); else { const last = l.at(-1); while (l.length < n) l.push({ ...last, id: newId() }); if (what === "cols" && p.w < n * 60) p.w = Math.min(1400, n * 60); } tableDone(p);
}
function tablePlus(p, what, at) { const l = p[what], near = l[Math.min(at, l.length - 1)]; l.splice(at, 0, { ...near, id: newId() }); tableDone(p); }
function tableCut(p, what, at, n = 1, quiet_) {
  const gone = p[what].splice(at, n).map((o) => o.id), part = what === "rows" ? 1 : 2; for (const box of ["words", "ts", "cb"]) if (p[box]) p[box] = Object.fromEntries(Object.entries(p[box]).filter(([k]) => !(k.startsWith("cell:") && gone.includes(k.split(":")[part]))));
  if (inner?.id === p.id) inner = null; if (!quiet_) tableDone(p);
}
// Writing: Tab goes to the next cell, and after the last one there is a new row
function cellKeys(k, p, key) {
  if (k.key === "Escape") { k.preventDefault(); k.stopPropagation(); return stopWriting(); }
  if (k.key !== "Tab") return; k.preventDefault(); k.stopPropagation(); const [, r, c] = key.split(":"), n = p.cols.length, i = p.rows.findIndex((o) => o.id === r) * n + p.cols.findIndex((o) => o.id === c) + (k.shiftKey ? -1 : 1); if (i < 0) return; stopWriting();
  if (i >= n * p.rows.length) { p.rows.push({ ...p.rows.at(-1), id: newId() }); redraw(p); keep(); } const to = nodeOf(p.id)?.querySelector(`[data-tx="${CSS.escape(cellKey(p.rows[Math.floor(i / n)], p.cols[i % n]))}"]`); if (to) writeOn(p, to);
}
// The lines are pulled on the page
function tableGrips(f, p) {
  const all = p.cols.reduce((s, c) => s + c.w, 0), e = nodeOf(p.id); let on = 0; if (!e) return;
  p.cols.slice(0, -1).forEach((c, i) => {
    on += c.w; const g = make("i", { className: "tb_grab" }); g.style.left = `${(on / all) * 100}%`;
    g.addEventListener("pointerdown", (d) => { const a = p.cols[i], b = p.cols[i + 1], a0 = a.w, two = a.w + b.w, x0 = point(d).x, h0 = p.h, low = Math.min(two / 2, (28 / p.w) * all); follow(d, (m) => { a.w = Math.max(low, Math.min(two - low, a0 + ((point(m).x - x0) / p.w) * all)); b.w = two - a.w; redraw(p); drawOver(); }, () => { drag = null; const more = p.h - h0; if (more) push(p, more); }); }); f.append(g);
  });
  p.rows.forEach((r, i) => {
    const c = e.querySelectorAll(".tb_c")[i * p.cols.length]; if (!c || i === p.rows.length - 1 && p.h * zoom < 60) return; const g = make("i", { className: "tb_grab row_" }), end = c.offsetTop + c.offsetHeight; g.style.top = `${(end / (e.offsetHeight || 1)) * 100}%`;
    g.addEventListener("pointerdown", (d) => { const was = c.offsetHeight, y0 = point(d).y, h0 = p.h; follow(d, (m) => { r.h = Math.round(Math.max(20, was + point(m).y - y0)); redraw(p); drawOver(); }, () => { drag = null; const more = p.h - h0; if (more) push(p, more); }); }); f.append(g);
  });
}
const LINES_ = [["all", "All the lines", "M4 4h16v16H4zM4 12h16M12 4v16"], ["out", "Around only", "M4 4h16v16H4z"], ["h", "Between the rows", "M4 9h16M4 15h16"], ["v", "Between the columns", "M9 4v16M15 4v16"], ["none", "No line", "M5 5l14 14M19 5L5 19"]];
function tableBar(p, side) { // the same in the popup and in the side bar
  const at = cellAt(p), set = (k, v) => { p[k] = v; redraw(p); drawOver(); keepSoon(); }, b = (label, f, off) => { const x = word(t(label), f, "say_"); x.disabled = Boolean(off); return x; }, step = (label, what, most) => { const n = p[what].length, i = number(n, () => {}, { min: 1, max: most }); i.addEventListener("change", () => tableSize(p, what, clamp(Math.round(i.valueAsNumber || n), 1, most))); return make("div", { className: "pline_" }, make("span", { className: "lab_", textContent: t(label) }), make("div", { className: "pstep_" }, iconButton("less", t("Fewer"), () => n > 1 && tableSize(p, what, n - 1)), i, iconButton("more", t("Add"), () => n < most && tableSize(p, what, n + 1)))); };
  const paint = (key) => colour(t("Colour of the cell"), p.cb?.[key] || "", (v) => { p.cb = { ...p.cb }; if (v) p.cb[key] = v; else delete p.cb[key]; redraw(p); drawOver(); keepSoon(); }, true), rowNow = at && p.cols.map((c) => cellKey(p.rows[at.y], c));
  const out = make("div", { className: "tabbar_" }, step("Rows_", "rows", 200), step("Columns", "cols", 24),
    at ? make("div", { className: "pbtns_" }, b("Row above", () => tablePlus(p, "rows", at.y)), b("Row below", () => tablePlus(p, "rows", at.y + 1)), b("Column on the left", () => tablePlus(p, "cols", at.x)), b("Column on the right", () => tablePlus(p, "cols", at.x + 1)), b("Delete the row", () => tableCut(p, "rows", at.y), p.rows.length < 2), b("Delete the column", () => tableCut(p, "cols", at.x), p.cols.length < 2)) : null,
    at ? paint(at.key) : null, at ? colour(t("Colour of the row"), p.cb?.[rowNow[0]] || "", (v) => { p.cb = { ...p.cb }; rowNow.forEach((k) => { if (v) p.cb[k] = v; else delete p.cb[k]; }); redraw(p); drawOver(); keepSoon(); }, true) : null,
    make("h4", { textContent: t("Border") }), choice(LINES_.map(([k, l, d]) => [k, t(l), `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]), p.ln || "none", (v) => set("ln", v)),
    slide(t("Thickness"), p.bw, 0, 14, 0.5, (v) => set("bw", v)), colour(t("Colour"), p.bc || "#15181a", (v) => set("bc", v)), choice(EDGE_STYLES(), p.bs || "solid", (v) => { if (v === "double" && p.bw < 3) p.bw = 3; set("bs", v); }),
    onOff(t("First row as a title"), p.head, (v) => { p.head = v ? 1 : 0; tableDone(p); }), p.head ? colour(t("Background"), p.hb || "#ececec", (v) => set("hb", v)) : null, onOff(t("One row out of two in grey"), p.zeb, (v) => set("zeb", v ? 1 : 0)));
  if (!side) out.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation())); return out;
}
const tableFields = (p, set) => [group("", make("p", { className: "hint", textContent: t("Click a cell to write in it. Tab goes to the next one. Pull the lines to change the sizes.") }), tableBar(p, true)),
  group(t("Text"), fontRow(t("Font"), p.tf || p.f2, (v) => set("tf", v)), slide(t("Size"), p.size, 8, 80, 1, (v) => set("size", v)), colour(t("Colour"), p.tc || "#15181a", (v) => set("tc", v)), slide(t("Space in the cells"), p.pad, 0, 50, 1, (v) => set("pad", v)))];
// In the side bar: the squares show how many cells, like in a word processor
function tablePicker(o = {}) { // o: for the table of products, other limits and what a click does
  const X = o.X || 10, Y = o.Y || 8, R = o.maxR || 200, C = o.maxC || 24, box = make("div", { className: "tbpick_" }), says = make("p", { className: "tbsays_", textContent: "" }), grid = make("div", { className: "tbgrid_" }), put = (r, c) => (o.then ? o.then(r, c) : add("Table", null, { r, c })); if (o.X) grid.style.gridTemplateColumns = `repeat(${X},minmax(0,1fr))`;
  const rows = make("input", { type: "number", min: 1, max: R, value: o.r || 3, ariaLabel: t("Rows_") }), cols = make("input", { type: "number", min: 1, max: C, value: o.c || 3, ariaLabel: t("Columns") }), show = (r, c) => { [...grid.children].forEach((s, i) => s.classList.toggle("on_", i % X < c && Math.floor(i / X) < r)); says.textContent = `${r} × ${c}`; }, now = () => [clamp(Math.round(rows.valueAsNumber || 1), 1, R), clamp(Math.round(cols.valueAsNumber || 1), 1, C)];
  for (let i = 0; i < X * Y; i++) { const r = Math.floor(i / X) + 1, c = (i % X) + 1, s = make("button", { type: "button", tabIndex: -1, ariaLabel: `${r} × ${c}` }); s.addEventListener("pointerenter", () => { rows.value = r; cols.value = c; show(r, c); }); s.addEventListener("click", () => put(r, c)); grid.append(s); }
  for (const i of [rows, cols]) { i.addEventListener("input", () => show(...now())); i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") put(...now()); }); }
  box.append(grid, says, make("div", { className: "tbnum_" }, make("label", {}, make("span", { textContent: t("Rows_") }), rows), make("label", {}, make("span", { textContent: t("Columns") }), cols)), word(t(o.label || "Insert the table"), () => put(...now()), "wide dark")); show(...now()); return box;
}
// ----- The buttons: all the styles, to put one or to change the one that is selected -----
function buttonLooks(wrap) {
  return make("div", { className: "looks_" }, ...BUTTONS.map((look, i) => { const l = { ...plain, font: "Inter", size: 18, weight: 500, pad: 14, auto: 1, ...look }, b = wrap(make("button", { type: "button", className: "offer", ariaLabel: `${t("Button")} ${i + 1}` }, make("span", { textContent: t("Button") })), look); needFont(l.font); dressText(b.firstChild, { ...l, size: l.size > 22 ? 20 : l.size * 0.8, pad: l.pad * 0.72 }, ""); return b; }));
}
function buttonFold(list) {
  return fold("blook", t("Style of the button"), buttonLooks((b, look) => { b.addEventListener("click", () => { list.forEach((p) => { const { size, ...l } = look; Object.assign(p, { rad: 0, it: 0, up: 0, ls: 0, bg: "" }, l, { font: look.font || "Inter" }); if (size > 22 || p.size > 26) p.size = size || 18; for (const k of ["bw", "bc", "bs", "cn", "line", "css", "fd"]) delete p[k]; needFont(p.font).then(() => { measure([p]); drawOver(); }); redraw(p); }); keep(); $("pop").dataset.key = ""; drawOver(); }); return b; }));
}
