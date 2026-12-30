// ---------- Drawing on the page: pens, brushes, shapes and an eraser ----------
// A drawing is a part like the others: { k: "draw", vb: [x, y, w, h], s: [{ d, c, w, o, f, dash, cap, m }] }. It is moved, resized and put behind like an image
const INK_ICONS = { draw_: "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3M4 20h16" };
for (const [w, l] of Object.entries({ "Brushes_": ["Pinceaux", "فرش"], "Shapes_": ["Formes", "أشكال"], "Pass on the drawing: only what you touch is erased.": ["Passez sur le dessin : seul ce que vous touchez s’efface.", "مرّر فوق الرسم: يُمحى فقط ما تلمسه."], "Select_": ["Choisir", "تحديد"], "Click a drawing to select it, or take a tool.": ["Cliquez sur un dessin pour le sélectionner, ou prenez un outil.", "انقر على رسم لتحديده، أو خذ أداة."], "Click inside a closed drawing or a block of colour.": ["Cliquez dans un dessin fermé ou un bloc de couleur.", "انقر داخل رسم مغلق أو كتلة لون."], "Take off the stretch": ["Enlever l’étirement", "إلغاء التمديد"], "Fill colour": ["Couleur du remplissage", "لون التعبئة"], "Size of the eraser": ["Taille de la gomme", "حجم الممحاة"] })) WORDS[w] ??= l;
let inkFold = ""; // the menu that is open: the brushes or the shapes
const INK_TOOLS = [
  ["pick", "Select_", "M6 3.500l12 9-5.500.800L15.500 19.500l-2.600 1.200-3-6.200L6 18z"],
  ["brush", "Brush_", "M20 4c-5 2-9 6-10.5 9.5l2 2C15 14 18.5 9 20 4zM9 14c-3 0-3 3-5 5 3 1 7 0 7-3"], ["erase", "Eraser", "M9 19l-5-5L14 4l6 6-9 9zM9 19h11M9 9l6 6"], ["pen", "Pen", "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"], ["fill", "Bucket", "M5 11l7-7 8 8-7 7a1.5 1.5 0 0 1-2 0l-6-6a1.5 1.5 0 0 1 0-2zM5 12h14M9 7L7 5M21 16c1 1.5 1.5 2.3 1.5 3a1.5 1.5 0 0 1-3 0c0-.7.5-1.5 1.5-3z"],
  ["marker", "Marker", "M9 14l-2 2v3h3l2-2M9 14l7-9 4 3-8 9zM4 21h6"], ["high", "Highlighter", "M8 12l6-8 5 4-6 8zM8 12l-1 4 2 1 4-1M4 21h16"], ["pencil", "Pencil", "M5 19l1-4L15 6l3 3-9 9zM13 8l3 3M5 19l2-.5"], ["spray", "Spray", "M9 9h6v11H9zM10 9V6h4v3M17 5h.01M19 3h.01M19 7h.01M21 5h.01"],
  ["line", "Line_", "M5 19L19 5"], ["arrow", "Arrow", "M5 19L19 5M11 5h8v8"], ["rect", "Rectangle", "M4 6h16v12H4z"], ["round", "Circle", "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"],
  ["tri", "Triangle", "M12 5l8 14H4z"], ["star", "Star", "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z"], ["heart", "Heart", "M12 19.5C5 15 4 11.5 4 9.2 4 6.9 5.8 5 8 5c1.7 0 3.2 1 4 2.5C12.8 6 14.3 5 16 5c2.2 0 4 1.9 4 4.2 0 2.3-1 5.8-8 10.3z"], ["bubble", "Bubble", "M5 5h14v10h-7l-4 4v-4H5z"],
  ["dia", "Diamond_", "M12 3l8 9-8 9-8-9z"], ["hexa", "Hexagon", "M8 4.5h8l4.5 7.5-4.5 7.5H8L3.5 12z"], ["cloud", "Cloud", "M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9z"], ["flash", "Lightning", "M14 3L5 14h6l-1 7 9-11h-6z"]];
const SHAPES_ = ["rect", "round", "tri", "star", "heart", "bubble", "dia", "hexa", "cloud", "flash"];
// Eight colours, from light to deep: grey, red, orange, yellow, green, blue, purple, pink
const INK_HUES = "ffffff f6c9c4 ffd8b5 fbeab0 c9e4cb c5daf3 d9cdf0 f9d0de c3c7ca e27a72 f3a05f f6d155 7fbf8a 74a7de a68bd8 ee92b3 7d8387 c0262d e8622c f2b632 3f8f5b 2f5fa8 7a4fb0 d94f80 15181a 741a1f 9a3f12 8a5a3c 1f4d31 1b3560 452a6b 7d2447".split(" ").map((h) => `#${h}`);
function hues(now, set) { // the colour of now, written and shown in big, then all the others
  const c = make("input", { type: "color", ariaLabel: t("Another colour") }), says = make("span", { textContent: t("Another colour") }), top = make("label", { title: t("Another colour") }, says, c), hex = make("input", { className: "inkhex_", maxLength: 7, spellcheck: false, ariaLabel: `${t("Colour")} #` });
  const all = make("div", {}, ...INK_HUES.map((h) => { const b = make("button", { type: "button", title: h, ariaLabel: h }); b.style.background = h; b.addEventListener("click", () => go(h)); return b; }));
  const show = (v) => { now = v.toLowerCase(); c.value = now; hex.value = now; top.style.background = now; top.style.color = lightIs_(now) > 0.55 ? "#15181a" : "#ffffff"; [...all.children].forEach((b) => b.setAttribute("aria-pressed", String(b.title === now))); }, go = (v) => { show(v); set(v); };
  c.addEventListener("input", () => go(c.value)); hex.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") hex.blur(); }); hex.addEventListener("change", () => { let v = hex.value.trim().replace(/^#?/, "#"); if (/^#[0-9a-f]{3}$/i.test(v)) v = `#${[...v.slice(1)].map((x) => x + x).join("")}`; HEX.test(v) ? go(v) : show(now); });
  show(HEX.test(now) ? now : "#15181a"); return make("div", { className: "inkpal_" }, make("div", { className: "inknow_" }, top, hex), all);
}
let inkStay = false; // "Go on drawing" was asked: all goes in the same drawing, even far from it
const INK = { on: false, id: null, tool: "pen", c: "#15181a", w: 6, o: 100, smooth: 50, b: 10, dash: "", fill: 0, fc: "#FFD8B5", ...(() => { try { return JSON.parse(localStorage.getItem("ink")) || {}; } catch { return {}; } })() }; INK.on = false; INK.id = null; INK.tool = "brush";
const inkKept = () => { try { const { on, id, ...x } = INK; localStorage.setItem("ink", JSON.stringify(x)); } catch {} };
const inkIcon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, r1 = (n) => Math.round(n * 10) / 10;
const ptsOf = (q) => { const l = []; for (let i = 0; i < q.length; i += 2) l.push({ x: q[i], y: q[i + 1] }); return l; };
// The spray keeps the way of the hand only: it can be as long as wanted
const sprayKept = new WeakMap();
function sprayOf(s) {
  const had = sprayKept.get(s); if (had && had.w === s.w && had.n === s.q.length) return had.d; let d = "", n = 0, rest = 0; const pts = ptsOf(s.q), R = s.w * 2.6, gap = Math.max(3, s.w * 0.4), puff = (x, y) => { for (let j = 0; j < 8; j++, n++) { const g = luck(n) * 6.283, q = Math.sqrt(luck(n + 0.5)) * R; d += `M${r1(x + Math.cos(g) * q)} ${r1(y + Math.sin(g) * q)}h.1`; } };
  puff(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y); if (!L) continue; let at_ = gap - rest; for (; at_ <= L; at_ += gap) puff(a.x + ((b.x - a.x) * at_) / L, a.y + ((b.y - a.y) * at_) / L); rest = L - (at_ - gap); }
  sprayKept.set(s, { w: s.w, n: s.q.length, d }); return d;
}
const fillUnder = (s) => (s.f && s.q ? `<path d="${lineOf(ptsOf(s.q))}Z" fill="${s.f}" stroke="none"/>` : "");
const strokeSvg = (s) => s.sp ? `<path d="${sprayOf(s)}" fill="none" stroke="${s.c}" stroke-width="${r1(Math.max(1, s.w * 0.24))}" stroke-linecap="round" opacity="${s.o ?? 1}"/>` : s.b !== undefined ? `<g opacity="${s.o ?? 1}">${fillUnder(s)}${BRUSHES.svgOf(s)}</g>` : `<path d="${s.d}" fill="${s.f || "none"}" stroke="${s.w ? s.c : "none"}" stroke-width="${s.w || 0}" stroke-linecap="${s.cap || "round"}" stroke-linejoin="round" opacity="${s.o ?? 1}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}${s.m ? ' style="mix-blend-mode:multiply"' : ""}/>`;
// s.e: where the eraser passed on this line, [{ w, d }]. It is a mask: the line stays whole under it
let maskNo = 0; const inkRoom = (v) => `x="${r1(v[0] - 400)}" y="${r1(v[1] - 400)}" width="${r1(v[2] + 800)}" height="${r1(v[3] + 800)}"`;
const inkMask = (id, v, list) => `<mask id="${id}" maskUnits="userSpaceOnUse" ${inkRoom(v)}><rect ${inkRoom(v)} fill="#fff"/>${list.map((c) => `<path d="${c.d}" fill="none" stroke="#000" stroke-width="${c.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</mask>`;
const strokeCut = (s, v, i) => { if (!s.e?.length) return `<g data-s="${i}">${strokeSvg(s)}</g>`; const id = `inkm${++maskNo}`; return `${inkMask(id, v, s.e)}<g data-s="${i}" mask="url(#${id})"${s.m ? ' style="mix-blend-mode:multiply"' : ""}>${strokeSvg(s)}</g>`; };
const inkSvg = (p) => `<svg class="ink_" viewBox="${p.vb.join(" ")}" preserveAspectRatio="none" aria-hidden="true">${p.s.map((s, i) => strokeCut(s, p.vb, i)).join("")}</svg>`;
// ----- What the hand did becomes a line -----
function calmLine(pts, amount) { // amount: 0 to 100
  if (pts.length < 3) return pts; const even = [pts[0]]; let rest = 0; const gap = 3; // first, points at the same distance: the hand gives many when it is slow and few when it is fast
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y); if (!L) continue; let at_ = gap - rest; for (; at_ <= L; at_ += gap) even.push({ x: a.x + ((b.x - a.x) * at_) / L, y: a.y + ((b.y - a.y) * at_) / L, p: b.p }); rest = L - (at_ - gap); } even.push(pts.at(-1));
  let out = even; for (let n = Math.round(amount / 4); n > 0 && out.length > 2; n--) out = out.map((p, i) => (i && i < out.length - 1 ? { x: (out[i - 1].x + p.x * 2 + out[i + 1].x) / 4, y: (out[i - 1].y + p.y * 2 + out[i + 1].y) / 4, p: p.p } : p)); return out;
}
function lineOf(pts) { const [a] = pts; if (pts.length < 3) return `M${r1(a.x)} ${r1(a.y)}L${r1(pts.at(-1).x + (pts.length < 2 ? 0.1 : 0))} ${r1(pts.at(-1).y)}`; let d = `M${r1(a.x)} ${r1(a.y)}`; for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1]; d += `Q${r1(p.x)} ${r1(p.y)} ${r1((p.x + q.x) / 2)} ${r1((p.y + q.y) / 2)}`; } return `${d}L${r1(pts.at(-1).x)} ${r1(pts.at(-1).y)}`; }
const luck = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }; // always the same luck for the same place
function strokeOf(all, k = 1, straight = false) { // k: how much the drawing was resized
  const T = INK.tool, w = Math.max(0.5, INK.w / k), o = INK.o / 100, c = INK.c, a = all[0], pts = calmLine(all, INK.smooth); let z = all.at(-1); const dash = INK.dash === "dash" ? `${r1(w * 3)} ${r1(w * 2.4)}` : INK.dash === "dot" ? `0.1 ${r1(w * 2)}` : "";
  if (T === "pen") return { d: lineOf(pts), c, w: r1(w), o, dash }; if (T === "marker") return { d: lineOf(pts), c, w: r1(w * 2.2), o, cap: "square", dash }; if (T === "high") return { d: lineOf(pts), c, w: r1(w * 4), o: r1(o * 4.5) / 10, cap: "butt", m: 1 };
  if (T === "pencil") { const d = [0, 1, 2].map((n) => lineOf(pts.map((p, i) => ({ x: p.x + (luck(i * 3 + n * 71) - 0.5) * w * 0.7, y: p.y + (luck(i * 5 + n * 37) - 0.5) * w * 0.7 })))).join(""); return { d, c, w: r1(Math.max(0.6, w * 0.32)), o: r1(o * 7) / 10 }; }
  if (T === "spray") return { sp: 1, q: fewPoints(pts, 0.6 / k).flatMap((p) => [r1(p.x), r1(p.y)]), c, w: r1(w), o };
  if (T === "brush" && INK.b > -1) return { b: INK.b, q: fewPoints(pts, 0.35 / k).flatMap((p) => [r1(p.x), r1(p.y)]), c, w: r1(w), o };
  if (T === "brush") { // wide when the hand is slow or presses, thin at both ends
    const n = pts.length; if (n < 3) return { d: lineOf(pts), c, w: r1(w * 1.4), o }; let was = 0.6; const L = [], R = [];
    pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], b = pts[Math.max(0, i - 1)], dx = q.x - b.x, dy = q.y - b.y, far = Math.hypot(dx, dy) || 1, end = Math.min(1, i / 5, (n - 1 - i) / 5), hand = p.p && p.p !== 0.5 ? p.p * 1.4 : Math.max(0.3, 1.15 - (far * k) / 60); was += (hand - was) * 0.3; const h = Math.max(0.25, w * 0.95 * was * (0.18 + 0.82 * end)); L.push({ x: p.x - (dy / far) * h, y: p.y + (dx / far) * h }); R.unshift({ x: p.x + (dy / far) * h, y: p.y - (dx / far) * h }); });
    return { d: `${lineOf(L)}${lineOf(R).replace("M", "L")}Z`, c, w: 0, f: c, o };
  }
  let dx = z.x - a.x, dy = z.y - a.y; const f = INK.fill ? INK.fc : "";
  if (T === "line" || T === "arrow") { if (straight) { const g = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), far = Math.hypot(dx, dy); dx = Math.cos(g) * far; dy = Math.sin(g) * far; } const x = a.x + dx, y = a.y + dy; let d = `M${r1(a.x)} ${r1(a.y)}L${r1(x)} ${r1(y)}`; if (T === "arrow") { const g = Math.atan2(dy, dx), s = Math.max(12 / k, w * 3.4); d += [-0.5, 0.5].map((v) => `M${r1(x)} ${r1(y)}L${r1(x - Math.cos(g + v) * s)} ${r1(y - Math.sin(g + v) * s)}`).join(""); } return { d, c, w: r1(w), o, dash: T === "line" ? dash : "" }; }
  if (straight) { const s = Math.max(Math.abs(dx), Math.abs(dy)); dx = Math.sign(dx || 1) * s; dy = Math.sign(dy || 1) * s; } const x = Math.min(a.x, a.x + dx), y = Math.min(a.y, a.y + dy), W = Math.max(1, Math.abs(dx)), H = Math.max(1, Math.abs(dy)), P = (u, v) => `${r1(x + u * W)} ${r1(y + v * H)}`;
  const d = T === "dia" ? `M${P(0.5, 0)}L${P(1, 0.5)}L${P(0.5, 1)}L${P(0, 0.5)}Z` : T === "hexa" ? `M${P(0.25, 0)}L${P(0.75, 0)}L${P(1, 0.5)}L${P(0.75, 1)}L${P(0.25, 1)}L${P(0, 0.5)}Z` : T === "flash" ? `M${P(0.62, 0)}L${P(0, 0.6)}L${P(0.42, 0.6)}L${P(0.32, 1)}L${P(1, 0.38)}L${P(0.56, 0.38)}Z` : T === "cloud" ? `M${P(0.22, 1)}C${P(-0.02, 1)} ${P(-0.06, 0.55)} ${P(0.17, 0.48)}C${P(0.15, 0.05)} ${P(0.52, -0.14)} ${P(0.65, 0.23)}C${P(0.84, 0.12)} ${P(0.96, 0.33)} ${P(0.9, 0.5)}C${P(1.08, 0.62)} ${P(1.01, 1)} ${P(0.8, 1)}Z` : T === "rect" ? `M${P(0, 0)}L${P(1, 0)}L${P(1, 1)}L${P(0, 1)}Z` : T === "round" ? `M${P(0, 0.5)}A${r1(W / 2)} ${r1(H / 2)} 0 1 1 ${P(1, 0.5)}A${r1(W / 2)} ${r1(H / 2)} 0 1 1 ${P(0, 0.5)}Z` : T === "tri" ? `M${P(0.5, 0)}L${P(1, 1)}L${P(0, 1)}Z` : T === "heart" ? `M${P(0.5, 1)}C${P(0.05, 0.7)} ${P(0, 0.45)} ${P(0, 0.29)}C${P(0, 0.12)} ${P(0.12, 0)} ${P(0.27, 0)}C${P(0.37, 0)} ${P(0.46, 0.07)} ${P(0.5, 0.17)}C${P(0.54, 0.07)} ${P(0.63, 0)} ${P(0.73, 0)}C${P(0.88, 0)} ${P(1, 0.12)} ${P(1, 0.29)}C${P(1, 0.45)} ${P(0.95, 0.7)} ${P(0.5, 1)}Z`
    : T === "bubble" ? `M${P(0.1, 0)}L${P(0.9, 0)}Q${P(1, 0)} ${P(1, 0.12)}L${P(1, 0.62)}Q${P(1, 0.74)} ${P(0.9, 0.74)}L${P(0.45, 0.74)}L${P(0.24, 1)}L${P(0.26, 0.74)}L${P(0.1, 0.74)}Q${P(0, 0.74)} ${P(0, 0.62)}L${P(0, 0.12)}Q${P(0, 0)} ${P(0.1, 0)}Z` : `M${Array.from({ length: 10 }, (_, i) => { const g = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? 0.2 : 0.5; return P(0.5 + Math.cos(g) * q, 0.5 + Math.sin(g) * q); }).join("L")}Z`;
  return { d, c, w: r1(w), o, f, dash };
}
// ----- The sheet over the page that feels the hand -----
let inkPad = null;
function startInk(tool = INK.tool) {
  if (editing) stopEdit(); if (writing) stopWriting(); INK.tool = tool; INK.on = true; inkKept(); if (chosen.length) { chosen = []; inner = null; drawOver(); } $("pop").hidden = true;
  if (!inkPad) { inkPad = document.createElementNS("http://www.w3.org/2000/svg", "svg"); inkPad.setAttribute("class", "inkpad_"); inkPad.setAttribute("preserveAspectRatio", "none"); inkPad.addEventListener("pointerdown", inkDown); inkPad.addEventListener("pointermove", showRub); inkPad.addEventListener("pointerleave", () => inkPad.querySelector(".rub_")?.remove()); inkPad.addEventListener("click", (e) => e.stopPropagation()); inkPad.addEventListener("contextmenu", (e) => e.preventDefault()); }
  $("hold").append(inkPad); inkPad.setAttribute("viewBox", `0 0 ${WIDE} ${page().h}`); inkPad.style.height = `${page().h * zoom}px`; inkPad.classList.toggle("erases_", tool === "erase"); inkPad.querySelector(".rub_")?.remove(); document.body.classList.add("inking_");
}
function stopInk(pickIt = true) {
  if (!INK.on) return; INK.on = false; inkStay = false; inkPad?.remove(); document.body.classList.remove("inking_"); const p = INK.id && get(INK.id); INK.id = null; if (pickIt && p) choose([p.id]); else if (pickIt) drawSide();
}
function inkDown(e) {
  if (e.button) return; e.preventDefault(); e.stopPropagation(); inkPad.setAttribute("viewBox", `0 0 ${WIDE} ${page().h}`); inkPad.style.height = `${page().h * zoom}px`; try { inkPad.setPointerCapture(e.pointerId); } catch {}
  document.activeElement?.blur?.(); if (INK.tool === "erase") return eraseWith(e); if (INK.tool === "fill") return fillAt(point(e)); const pts = [], put = (m) => { const q = point(m), l = pts.at(-1); if (!l || Math.hypot(q.x - l.x, q.y - l.y) > 1.6) pts.push({ x: q.x, y: q.y, p: m.pressure }); }; put(e); let wait = 0, sq = e.shiftKey, from = 0, tail = document.createElementNS("http://www.w3.org/2000/svg", "g"); const dusty = INK.tool === "spray" || (INK.tool === "brush" && [6, 8].includes(Math.floor(INK.b / 10))); // the part already sprayed is not drawn again: no lag on a long line
  const show = () => { wait = 0; if (!tail.isConnected) inkPad.append(tail); tail.innerHTML = strokeSvg(strokeOf(pts.slice(from), 1, sq)); if (dusty && pts.length - from > 60) { tail = document.createElementNS("http://www.w3.org/2000/svg", "g"); from = pts.length - 1; } }, move = (m) => { sq = m.shiftKey; (m.getCoalescedEvents?.() || [m]).forEach(put); if (!wait) wait = requestAnimationFrame(show); };
  const up = () => { cancelAnimationFrame(wait); inkPad.removeEventListener("pointermove", move); inkPad.removeEventListener("pointerup", up); inkPad.removeEventListener("pointercancel", up); inkPad.innerHTML = ""; if ([...SHAPES_, "line", "arrow"].includes(INK.tool) && pts.length < 2) return; const thing = [...SHAPES_, "line", "arrow"].includes(INK.tool); if (thing) INK.id = null; putStroke(pts, sq); if (thing) stopInk(); }; // a shape is selected as soon as it is drawn
  inkPad.addEventListener("pointermove", move); inkPad.addEventListener("pointerup", up); inkPad.addEventListener("pointercancel", up); show();
}
function putStroke(pts, sq) { // in the drawing that is open, or in a new one
  let p = INK.id && get(INK.id); if (p?.k !== "draw" || p.r) p = null; if (p && !inkStay && !pts.some((q) => q.x > p.x - 40 && q.x < p.x + p.w + 40 && q.y > p.y - 40 && q.y < p.y + p.h + 40)) p = null; /* far from the last one: another drawing */ const vb = p?.vb, kx = p ? p.w / vb[2] : 1, ky = p ? p.h / vb[3] : 1, k = Math.sqrt(kx * ky), here = p ? pts.map((q) => ({ ...q, x: vb[0] + (q.x - p.x) / kx, y: vb[1] + (q.y - p.y) / ky })) : pts, s = strokeOf(here, k, sq); if (!s.dash) delete s.dash; if (!s.f) delete s.f;
  const probe = document.createElementNS("http://www.w3.org/2000/svg", "g"); probe.innerHTML = strokeSvg(s); inkPad.append(probe); const fat = Math.max(0, ...[...probe.querySelectorAll("path")].map((e) => (e.getAttribute("stroke") === "none" ? 0 : Number(e.getAttribute("stroke-width"))))); probe.querySelectorAll("path").forEach((e) => { if (!e.getAttribute("d")) e.remove(); }); const b = probe.getBBox(); probe.remove(); const m = fat / 2 + 2, x1 = b.x - m, y1 = b.y - m, x2 = b.x + b.width + m, y2 = b.y + b.height + m;
  if (!p) { p = { ...base("draw", round(x1), round(y1), round(x2 - x1), round(y2 - y1)), vb: [round(x1), round(y1), round(x2 - x1), round(y2 - y1)], s: [s] }; items().push(p); INK.id = p.id; art.append(drawPart(p)); stack_(); return keep(); }
  const nx = Math.min(vb[0], x1), ny = Math.min(vb[1], y1), nw = Math.max(vb[0] + vb[2], x2) - nx, nh = Math.max(vb[1] + vb[3], y2) - ny; p.x = round(p.x + (nx - vb[0]) * kx); p.y = round(p.y + (ny - vb[1]) * ky); p.w = round(nw * kx); p.h = round(nh * ky); p.vb = [r1(nx), r1(ny), r1(nw), r1(nh)]; p.s.push(s); redraw(p); keep();
}
// The bucket: a closed drawing is filled; anywhere else, all that is behind takes the colour
function fillAt(at_) {
  const c = INK.c, ctx = document.createElement("canvas").getContext("2d"), inside = (p) => at_.x >= p.x && at_.x <= p.x + p.w && at_.y >= p.y && at_.y <= p.y + p.h, g = page();
  for (const p of [...g.items].reverse()) {
    if (p.hide || p.behind_ || !inside(p)) continue;
    if (p.k === "draw" && !p.r) {
      const x = p.vb[0] + ((at_.x - p.x) / p.w) * p.vb[2], y = p.vb[1] + ((at_.y - p.y) / p.h) * p.vb[3];
      const s = p.s.findLast((s_) => { if (s_.sp || s_.m) return false; if (s_.q) { const l = ptsOf(s_.q), a = l[0], z = l.at(-1); let far = 0; l.forEach((q, i) => { if (i) far += Math.hypot(q.x - l[i - 1].x, q.y - l[i - 1].y); }); return l.length > 3 && Math.hypot(a.x - z.x, a.y - z.y) < Math.max(far * 0.15, s_.w * 2) && ctx.isPointInPath(new Path2D(`${lineOf(l)}Z`), x, y); }
        const n = s_.d.match(/-?[\d.]+/g).map(Number), whole = /Z$/.test(s_.d) || (n.length > 8 && Math.hypot(n[0] - n.at(-2), n[1] - n.at(-1)) < Math.max(p.vb[2], p.vb[3]) * 0.3); return whole && (s_.d.match(/M/g) || []).length === 1 && ctx.isPointInPath(new Path2D(s_.d), x, y); });
      if (s) { s.f = c; if (!s.w) s.c = c; redraw(p); keep(); return; } continue;
    }
    if (p.lock) continue; if (p.k === "box" && !p.zero) { p.color = c; redraw(p); keep(); return; }
  }
  if (g.role === "studio") { g.items = g.items.filter((p) => !p.behind_); g.studio.clear = 0; g.bg = c; drawPage(); return keep(); }
  say(t("Click inside a closed drawing or a block of colour."));
}
// The eraser: it takes off what it passes on, and only that
const rubWide = () => Math.max(8, INK.w * 2.4); // on the page
function showRub(e) { // the round that shows how big it is
  let c = inkPad.querySelector(".rub_"); if (INK.tool !== "erase") return c?.remove(); if (!c) { c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("class", "rub_"); inkPad.append(c); }
  const q = point(e); c.setAttribute("cx", q.x); c.setAttribute("cy", q.y); c.setAttribute("r", rubWide() / 2);
}
function eraseWith(e) {
  const seen = items().filter((p) => p.k === "draw" && !p.lock && !p.hide).map((p) => { const g = nodeOf(p.id)?.querySelector("svg.ink_"), M = g?.getScreenCTM()?.inverse(); return M && { p, g, M, w: r1(rubWide() / Math.sqrt((p.w / p.vb[2]) * (p.h / p.vb[3]))), pts: [], line: null }; }).filter(Boolean);
  const add = (m) => { for (const o of seen) { const q = new DOMPoint(m.clientX, m.clientY).matrixTransform(o.M), l = o.pts.at(-1); if (!l || Math.hypot(q.x - l.x, q.y - l.y) > o.w * 0.06) o.pts.push({ x: q.x, y: q.y }); } };
  const touches = (o, b) => { const R = o.w / 2; return o.pts.some((q, i) => { const a = o.pts[Math.max(0, i - 1)]; return Math.max(a.x, q.x) + R > b.x && Math.min(a.x, q.x) - R < b.x + b.width && Math.max(a.y, q.y) + R > b.y && Math.min(a.y, q.y) - R < b.y + b.height; }); };
  let wait = 0; const show = () => { wait = 0; for (const o of seen) { // while the hand moves, one mask over the whole drawing
    if (!o.line) { o.box ??= o.g.getBBox(); if (!touches(o, { x: o.box.x - 60, y: o.box.y - 60, width: o.box.width + 120, height: o.box.height + 120 })) continue; const id = `inkm${++maskNo}`; o.g.innerHTML = `${inkMask(id, o.p.vb, [{ w: o.w, d: "M0 0" }])}<g mask="url(#${id})">${o.g.innerHTML}</g>`; o.line = o.g.querySelector("mask path"); }
    o.line.setAttribute("d", lineOf(o.pts)); } };
  const move = (m) => { (m.getCoalescedEvents?.() || [m]).forEach(add); if (!wait) wait = requestAnimationFrame(show); };
  const up = async () => {
    cancelAnimationFrame(wait); inkPad.removeEventListener("pointermove", move); inkPad.removeEventListener("pointerup", up); inkPad.removeEventListener("pointercancel", up); show(); const did = [];
    for (const o of seen.filter((q) => q.line)) {
      const cut = { w: o.w, d: lineOf(o.pts) }; let some = false; o.g.querySelectorAll("g[data-s]").forEach((n) => { const s = o.p.s[n.dataset.s], b = n.getBBox(), f = s.sp || s.b !== undefined ? 0 : (s.w || 0) / 2; if (touches(o, { x: b.x - f, y: b.y - f, width: b.width + f * 2, height: b.height + f * 2 })) { (s.e ||= []).push(cut); some = true; } });
      if (some) did.push(o.p); redraw(o.p);
    }
    if (!did.length) return; await Promise.all(did.map(inkTidy)); keep();
  };
  add(e); show(); inkPad.addEventListener("pointermove", move); inkPad.addEventListener("pointerup", up); inkPad.addEventListener("pointercancel", up);
}
// After the eraser: a line that is all gone is thrown away, and the frame closes on what is left
async function inkTidy(p) {
  const v = p.vb, m = 40, k = Math.min(2, 1400 / Math.max(v[2] + m * 2, v[3] + m * 2)), W = Math.ceil((v[2] + m * 2) * k), H = Math.ceil((v[3] + m * 2) * k), c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true });
  const left = async (list) => { // the box of what can be seen
    const e = new Image(); e.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${v[0] - m} ${v[1] - m} ${v[2] + m * 2} ${v[3] + m * 2}">${list.map((s, i) => strokeCut(s, v, i)).join("")}</svg>`)}`; await e.decode(); x.clearRect(0, 0, W, H); x.drawImage(e, 0, 0);
    const d = x.getImageData(0, 0, W, H).data; let a = W, b = H, r = -1, q = -1, n = 0; for (let i = 3, j = 0; i < d.length; i += 4, j++) if (d[i] > 12) { const X = j % W, Y = (j / W) | 0; n++; if (X < a) a = X; if (X > r) r = X; if (Y < b) b = Y; if (Y > q) q = Y; } return n < 3 ? null : [a / k + v[0] - m, b / k + v[1] - m, (r + 1) / k + v[0] - m, (q + 1) / k + v[1] - m]; };
  try {
    const gone = new Set(); for (const s of p.s) if (s.e?.length && !(await left([s]))) gone.add(s); if (gone.size) p.s = p.s.filter((s) => !gone.has(s));
    if (!p.s.length) { const i = items().indexOf(p); if (i > -1) items().splice(i, 1); nodeOf(p.id)?.remove(); if (INK.id === p.id) INK.id = null; return; }
    const b = p.r ? null : await left(p.s); if (b) { const kx = p.w / v[2], ky = p.h / v[3], x1 = Math.max(v[0], b[0] - 1), y1 = Math.max(v[1], b[1] - 1), x2 = Math.min(v[0] + v[2], b[2] + 1), y2 = Math.min(v[1] + v[3], b[3] + 1); if (x2 - x1 > 1 && y2 - y1 > 1) { p.x = round(p.x + (x1 - v[0]) * kx); p.y = round(p.y + (y1 - v[1]) * ky); p.w = round((x2 - x1) * kx); p.h = round((y2 - y1) * ky); p.vb = [r1(x1), r1(y1), r1(x2 - x1), r1(y2 - y1)]; } }
  } catch {} redraw(p);
}
addEventListener("keydown", (e) => { if (e.key === "Escape" && INK.on && $("show").hidden) { e.preventDefault(); e.stopImmediatePropagation(); stopInk(); } }, true);
// ----- Its options, in the side bar -----
function drawRows() {
  const box = make("div", { className: "inkbox_" }), draw = () => {
    const T = INK.tool, pail = T === "fill", line = T !== "erase", shape = SHAPES_.includes(T), part = (title, ...k) => make("section", { className: "pf_" }, title ? make("h4", { textContent: t(title) }) : null, ...k.filter(Boolean)), set = (k, v, again) => { INK[k] = v; inkKept(); if (again) draw(); else see(); };
    const see = () => { const e = box.querySelector(".inksee_"); if (!e || T === "fill") return; const was = INK.smooth, shape_ = shape || ["line", "arrow"].includes(T), pts = shape_ ? [{ x: shape ? 95 : 30, y: shape ? 12 : 60 }, { x: shape ? 165 : 230, y: shape ? 62 : 16 }] : Array.from({ length: 41 }, (_, i) => ({ x: 26 + i * 5.2, y: 38 - Math.sin((i / 40) * 6.283) * 19 })); INK.smooth = 0; e.innerHTML = `<svg viewBox="0 0 260 76" aria-hidden="true">${T === "erase" ? "" : strokeSvg(strokeOf(pts, Math.max(1, INK.w / 14)))}</svg>`; INK.smooth = was; };
    const hue = (now, k) => hues(now, (v) => set(k, v));
    const tools_ = (keys) => make("div", { className: "inktools_" }, ...keys.map((k) => { const [, l, d] = INK_TOOLS.find(([q]) => q === k), b = make("button", { type: "button", title: t(l), ariaPressed: String(k === "pick" ? !INK.on : INK.on && T === k), innerHTML: inkIcon(d) }, make("span", { textContent: t(l) })); b.dataset.t = k; b.addEventListener("click", () => { if (k === "pick") { if (!INK.on) return; const had = INK.id; stopInk(); if (had) return; } else if (INK.on && T === k) stopInk(false); else startInk(k); draw(); }); return b; }));
    const fold_ = (name, icon, used, n, kids) => { // a menu of its own; one is open at a time
      const d = make("details", { className: "inkfold_", open: inkFold === name }, make("summary", { innerHTML: inkIcon(INK_TOOLS.find(([q]) => q === icon)[2]) }, make("span", { textContent: t(name) }), make("small", { textContent: n }), make("i", { innerHTML: svg("down") }))), fill = () => { if (d.childElementCount < 2) d.append(kids()); }; if (INK.on && used) d.classList.add("used_"); if (d.open) fill();
      d.firstChild.addEventListener("click", fill); d.addEventListener("toggle", () => { if (d.open) { inkFold = name; box.querySelectorAll(".inkfold_[open]").forEach((o) => { if (o !== d) o.open = false; }); } else if (inkFold === name) inkFold = ""; }); return d; };
    box.replaceChildren(...[
      make("p", { className: "vsay_", textContent: t(INK.on ? (pail ? "Click inside a closed drawing or a block of colour." : T === "erase" ? "Pass on the drawing: only what you touch is erased." : "Now draw on the page. Shift keeps it straight.") : "Click a drawing to select it, or take a tool.") }),
      part("", tools_(["pick", "pen", "pencil", "marker", "high", "spray", "fill", "erase"])),
      make("div", { className: "inkfolds_" }, fold_("Brushes_", "brush", T === "brush", BRUSHES.count, () => brushList(INK.b, (b) => { set("b", b); if (!INK.on || T !== "brush") { startInk("brush"); draw(); } })), fold_("Shapes_", "star", shape || ["line", "arrow"].includes(T), 12, () => tools_(["line", "arrow", ...SHAPES_]))),
      line ? part("Colour", hue(INK.c, "c")) : null, pail ? null : part(line ? "Line__" : "Eraser", line ? make("div", { className: "inksee_" }) : null, slide(t(line ? "Thickness" : "Size of the eraser"), INK.w, 1, 80, 1, (v) => set("w", v)), line ? slide(t("Opacity"), INK.o, 5, 100, 1, (v) => set("o", v)) : null, line && !shape && !["line", "arrow"].includes(T) ? slide(t("Smoothing"), INK.smooth, 0, 100, 1, (v) => set("smooth", v)) : null, ["pen", "marker", "line", ...SHAPES_].includes(T) ? choice([["", t("Full_")], ["dash", t("Dashes")], ["dot", t("Dots_")]], INK.dash, (v) => set("dash", v)) : null),
      shape ? part("", onOff(t("Fill the shape"), INK.fill, (v) => set("fill", v ? 1 : 0, true)), INK.fill ? hue(INK.fc, "fc") : null) : null,
      INK.on ? part("", word(t("Finished"), () => { stopInk(); }, "wide dark"), INK.id ? word(t("Start another drawing"), () => { INK.id = null; inkStay = false; draw(); say(t("What you draw now is a new drawing.")); }, "wide") : null) : null].filter(Boolean)); see();
  }; draw(); box.again = draw; return [box];
}
// The look of a drawing: the same in its popup and in the side bar
function inkLook(p, after) {
  const did = (again) => { redraw(p); keepSoon(); if (again) after(); }, body = p.s.filter((s) => s.w && s.d && /Z/.test(s.d)), lines = p.s.filter((s) => s.w && s.d && !s.m), say_ = (w) => make("h4", { textContent: t(w) }), fill = body.find((s) => s.f)?.f;
  const box = make("div", { className: "inkbar_" }), draw = () => { const f = body.find((s) => s.f)?.f; box.replaceChildren(...[
    say_("Colour"), hues(p.s[0]?.c || "#15181a", (v) => { p.s.forEach((s) => { s.c = v; if (s.f && !s.w) s.f = v; }); did(); }),
    body.length ? onOff(t("Fill the shape"), Boolean(f), (v) => { body.forEach((s) => { if (v) s.f = INK.fc; else delete s.f; }); did(); draw(); drawOver(); }) : null, f ? hues(f, (v) => { body.forEach((s) => { s.f = v; }); INK.fc = v; did(); }) : null,
    slide(t("Thickness"), Math.round((p.tk || 1) * 100), 20, 400, 5, (v) => { const k = v / 100 / (p.tk || 1); p.tk = v / 100; p.s.forEach((s) => { if (s.w) s.w = Math.max(0.3, Math.round(s.w * k * 100) / 100); }); did(); }),
    lines.length ? choice([["", t("Full_")], ["dash", t("Dashes")], ["dot", t("Dots_")]], !lines[0].dash ? "" : lines[0].dash.startsWith("0.1") ? "dot" : "dash", (v) => { lines.forEach((s) => { if (v) s.dash = v === "dash" ? `${r1(s.w * 3)} ${r1(s.w * 2.4)}` : `0.1 ${r1(s.w * 2)}`; else delete s.dash; }); did(); }) : null].filter(Boolean)); };
  draw(); box.addEventListener("change", () => after()); box.addEventListener("click", (e) => { if (e.target.closest("button")) after(); }); return [box];
}
const inkFields = (p) => group("", word(t("Go on drawing"), () => goInk(p), "wide dark"), ...inkLook(p, () => { $("pop").dataset.key = ""; drawOver(); }));
const goInk = (p) => { openMain = "Draw_"; startInk(["erase", "fill"].includes(INK.tool) ? "brush" : INK.tool); INK.id = p.id; inkStay = true; drawSide(); };
