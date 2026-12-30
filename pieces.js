// ---------- Every element inside a part can be moved alone, anywhere on the page: the fields of a form, a price, a button, a label... ----------
// p.mv: { key: { x, y, s: its size, w: its width, c: its colour, b: its background, gone } }. p.over: something of it lies outside the part, so it stays over the others
const FORM_ = [[".order>label,.pair>label", "field"], [".sums", "sums"], [".order>.add:not(.plain)", "order"], [".add.plain", "add"], [".order>p", "says"], [".var_", "var"], [".sizes", "sizes"], [".many_of", "many"], [".ings_", "ings"], [".nomore_", "nomore"], [".shotrow_", "photos"]];
const LOOSE_ = {
  buy: [[":scope>h2", "name"], [".cost,.deal_", "price"], [".about", "text"], [":scope>h3", "title"], [".fit", "finder"], ...FORM_],
  cafe: [[".c_court>.d1", "deco1", "tf"], [".c_court>.d2", "deco2", "tf"], [".c_court>.d3", "deco3", "tf"], [".c_court>.d4", "deco4", "tf"], [".c_top", "shelf", "tf"], [".c_nav", "nav", "tf"], [".c_back", "back", "tf"], [".c_big>.c_tape", "tape", "tf"], [".c_ring", "ring", "tf"], [".c_head h2", "name"], [".c_price", "price"], [".c_text", "text"], [".c_more>div", "info"], [".c_big", "photo"], [".c_rest", "rest"], ...FORM_],
  dish: [[".plate_nav", "nav", "tf"], [".leave", "back", "tf"], [".big_plate", "photo"], [".beside_>h2", "name"], [".beside_>p", "text"], [".rest_", "rest"], [".shop_", "shop"], [".kind_of", "kind"], [".line_>span:nth-of-type(2)", "what"], [".line_>span:nth-of-type(3)", "price"], ...FORM_],
  thanks: [[".tick", "tick"], [".told>p", "says"], [".told>h2", "phone"], [".told>ul>li", "line"], [".told .ship", "ship"], [".told .total", "total"], [".told .add", "more"], [".bought>*", "photo"]],
  scene: [[".tv_foot", "foot2", "-50% 0"], [".tv_info", "info", "-50% 0"], [".tv_prev", "prev", "0 -50%"], [".tv_next", "next", "0 -50%"], [".tv_count", "count2", "-50% 0"], [".tv_pick", "pick"], [".tv_word", "word", "0 -50%"], [".scene_>.tv_title", "title", "-50% 0"], [".tv_stick>.tv_title", "title", "-50% 0"], [".s_label_", "label", "-50% 0"], [".s_mid", "mid"], [".s_arrows", "arrows"], [".s_head", "head"], [".s_front", "front", "-50% 0"], [".s_side", "side"], [".s_foot", "foot"], [".s_hint", "hint", "-50% 0"], [".s_modes", "modes", "-50% 0"], [".s_door", "door"], [".s_told", "told", "-50% 0"], [".scene_>.s_title", "title"]],
  plates: [[".dish_info>h3", "name"], [".dish_info>.about", "text"], [".ings_", "ings"], [".go_", "go"], [".turns_", "turns", "tf"], [".tag_price", "tag", "tf"], [".dish_info", "info"]], grid: [[".tile", "tile"]], gallery: [[".dots", "dots", "tf"], [".leave", "back", "tf"]],
  walk: [[".nav", "nav", "tf"], [".thumbs", "thumbs", "tf"]], rope: [[".ropearrow_", "arrow", "tf"], [".rbar", "bar", "tf"]],
  thx: [[".tx_hi", "hi", "tf"], [".tx_call", "call", "tf"], [".tx_after", "after", "tf"], [".tx_list>li", "line", "tf"], [".tx_sums", "sums", "tf"], [".tx_more", "more", "tf"], [".tx_num", "num", "tf"], [".tx_pin", "pin", "tf"], [".tx_stamp", "stamp", "tf"], [".tx_mark", "mark", "tf"], [".tx_item", "item", "tf"], [".tx_card", "card", "tf"], [".tx_lid", "lid", "tf"], [".tx_box", "box", "tf"], [".tx_slot", "slot", "tf"], [".tx_word", "word", "tf"], [".tx_steam", "steam", "tf"], [".tx_air", "air", "tf"], [".tx_post", "post", "tf"], [".tx_back>.d2", "deco2", "tf"], [".tx_back>.d1", "deco1", "tf"]],
};
const FREE_ = new Set(["buy", "dish", "thanks"]); // here an element is pulled at once; elsewhere it is clicked first
function piecesOf(p, node) {
  const out = [], used = new Set(); for (const [at, name, base_] of LOOSE_[paintsOf(p)] || []) [...node.querySelectorAll(at)].forEach((e, i) => { if (used.has(e)) return; used.add(e); out.push({ e, base: base_, key: e.dataset.product && name === "tile" ? `tile:${e.dataset.product}` : `${name}${i || ""}` }); }); return out;
}
function putPieceAt(x, o, phone) { // on a phone everything stays in its line: only what is hidden, the colours and the sizes are kept
  const { e, base: base_ } = x, tf = base_ === "tf", [bx, by] = (!base_ || tf ? "0px 0px" : base_).split(" "); if (!o) return; const deco = e.matches(".c_court>i,.c_top,.c_ring,.c_tape,.tx_back>*,.tx_pin,.tx_post,.tx_lid,.tx_box,.tx_stamp,.tx_mark,.tx_card,.tx_item,.tr_paper,.tr_tape,.nav,.dots,.word");
  if (tf && !phone && (o.x || o.y)) { const put = () => { if (e.base_ === undefined) { if (!e.isConnected) return; e.style.translate = ""; const t_ = getComputedStyle(e).translate; e.base_ = t_ === "none" ? ["0px", "0px"] : [...t_.split(" "), "0px"].slice(0, 2); } e.style.translate = `calc(${e.base_[0]} + ${o.x || 0}px) calc(${e.base_[1]} + ${o.y || 0}px)`; }; put(); if (e.base_ === undefined) { requestAnimationFrame(put); } if (deco) e.closest(".c_court")?.style.setProperty("overflow", "visible"); }
  if (!tf && !phone && (o.x || o.y)) { e.style.translate = `calc(${bx === "0" ? "0px" : bx} + ${o.x || 0}px) calc(${by === "0" ? "0px" : by} + ${o.y || 0}px)`; e.classList.add("mv_"); }
  if (o.s && o.s !== 1 && e.matches(".tx_card")) e.style.zoom = o.s; else if (o.s && o.s !== 1) { e.style.scale = o.s; e.style.transformOrigin = "0 0"; } if (o.c) { e.style.color = o.c; e.querySelectorAll("[data-tx],input,select").forEach((n) => { n.style.color = o.c; }); } if (o.b) e.style.background = o.b; if (deco && o.c) e.style.borderColor = o.c; if (o.b && !deco && !e.matches("button")) e.style.boxShadow = `0 0 0 8px ${o.b}`;
  if (o.o !== undefined && o.o < 1) e.style.opacity = o.o;
  if (o.gone) { e.style.display = "none"; e.dataset.gone = 1; }
}
function placePieces(p, node, phone = false) { if (!p.mv || !Object.keys(p.mv).length) return; node.classList.add("loose_"); piecesOf(p, node).forEach((x) => putPieceAt(x, p.mv[x.key], phone)); }
const liftOver = (list, find) => list.forEach((p) => { if (!p.over) return; const e = find(p); if (e) e.style.zIndex = 880; });
// ----- In the editor -----
const pieceNode = (i) => { const p = get(i.id), n = seenNode(i.id); return p && n ? piecesOf(p, n).find((x) => x.key === i.piece)?.e || null : null; };
const inside_ = (r, e) => r.width && e.clientX >= r.left - 2 && e.clientX <= r.right + 2 && e.clientY >= r.top - 2 && e.clientY <= r.bottom + 2;
// The smallest element under the pointer (the buttons do not feel the mouse in the editor, so the places are compared)
function pieceUnder(e) {
  const seen = document.elementFromPoint(e.clientX, e.clientY); if (!seen?.closest("#art,#mini") && !seen?.closest("#over")) return null; const top_ = aim(e);
  const find = (p) => { const node = seenNode(p.id); if (!node || p.lock) return null; const l = piecesOf(p, node).map((x) => ({ ...x, p, r: x.e.getBoundingClientRect() })).filter((x) => inside_(x.r, e)).sort((a, b) => a.r.width * a.r.height - b.r.width * b.r.height); return l[0] || null; };
  for (const p of items()) if (p.over) { const x = find(p); if (x && p.mv?.[x.key]) return x; } // what was put outside
  const p = get(top_); return p && LOOSE_[paintsOf(p)] ? find(p) : null;
}
const isOver = (p) => { const n = nodeOf(p.id), b = n.getBoundingClientRect(); return piecesOf(p, n).some((x) => { if (!p.mv?.[x.key] || p.mv[x.key].gone) return false; const r = x.e.getBoundingClientRect(); return r.width && (r.left < b.left - 4 || r.right > b.right + 4 || r.top < b.top - 4 || r.bottom > b.bottom + 4); }); };
function grabPiece(e) {
  if (e.pointerType === "touch" || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return false; const x = pieceUnder(e); if (!x) return false; const { p, key } = x;
  if (!FREE_.has(p.k) && !(inner?.id === p.id && (inner.piece === key || (p.k === "grid" && key === `tile:${inner.product}`)))) return false;
  const el = x.e, o = p.mv?.[key] || {}, k = x.r.width / (el.offsetWidth || x.r.width) / (o.s || 1), x0 = o.x || 0, y0 = o.y || 0, node = nodeOf(p.id); let moved = false;
  follow(e, (m) => {
    let dx = (m.clientX - e.clientX) / k, dy = (m.clientY - e.clientY) / k; if (!moved && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 4) return;
    if (!moved) { moved = true; chosen = [p.id]; inner = { id: p.id, piece: key }; $("pop").hidden = true; node.classList.add("loose_"); node.style.zIndex = 880; } if (m.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0);
    const l = pieceSnap(p, x, m); if (!m.ctrlKey && l) { dx += l[0] / k; dy += l[1] / k; }
    p.mv = { ...p.mv, [key]: { ...o, x: round(x0 + dx), y: round(y0 + dy) } }; putPieceAt(x, p.mv[key]); drawOver();
  }, () => {
    if (!moved) { if (chosen.length !== 1 || chosen[0] !== p.id) choose([p.id]); return touch(p, e); }
    if (isOver(p)) p.over = 1; else delete p.over; redraw(p); stack_(); $("pop").dataset.key = "";
    const low = Math.max(...piecesOf(p, nodeOf(p.id)).map((q) => q.e.getBoundingClientRect().bottom)), a = art.getBoundingClientRect(), end = (low - a.top) / zoom + 40; if (p.over && end > page().h) { page().h = round(end); setZoom(); }
  });
  return true;
}
function pieceSnap() { return null; }
function pieceHandles(f) { // one handle: its size
  const p = get(inner.id), el = pieceNode(inner); if (!el || p.lock) return; f.classList.add("bit_"); const g = make("i", { className: "grip" }); g.style.cssText = "left:100%;top:100%;cursor:nwse-resize"; const r = el.getBoundingClientRect(), key = inner.piece, s0 = p.mv?.[key]?.s || 1;
  g.addEventListener("pointerdown", (e) => follow(e, (m) => { const s = clamp(s0 * Math.max((r.width + m.clientX - e.clientX) / r.width, (r.height + m.clientY - e.clientY) / r.height), 0.3, 5); p.mv = { ...p.mv, [key]: { ...p.mv?.[key], s: Math.round(s * 100) / 100 } }; putPieceAt({ e: el }, { s: p.mv[key].s }); drawOver(); }, () => { redraw(p); stack_(); $("pop").dataset.key = ""; })); f.append(g);
}
function pieceBar(p) { // in the popup and in the side bar
  const key = inner.piece, o = p.mv?.[key] || {}, el = pieceNode(inner), set = (k, v, end) => { p.mv = { ...p.mv, [key]: { ...p.mv?.[key], [k]: v } }; if (v === undefined) delete p.mv[key][k]; redraw(p); stack_(); drawOver(); end ? keep() : keepSoon(); };
  const now = el ? getComputedStyle(el) : null, c = make("input", { type: "color", value: o.c || (now ? hexOf(now.color) : "#15181a"), ariaLabel: t("Colour") }), b = make("input", { type: "color", value: o.b || "#ffffff", ariaLabel: t("Background") }); c.addEventListener("input", () => set("c", c.value)); b.addEventListener("input", () => set("b", b.value));
  const box = make("div", { className: "boxbar_" }, slide(t("Size"), Math.round((o.s || 1) * 100), 30, 300, 1, (v) => set("s", v / 100))); box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation()));
  const first = word(t("First place"), () => { delete p.mv[key]; if (!Object.keys(p.mv).length) delete p.mv; redraw(p); if (p.over && !isOver(p)) delete p.over; stack_(); keep(); refresh(); }, "say_"), all_ = word(t("Everything in its place"), () => allBack(p), "say_");
  return make("div", { className: "piecebar_" }, make("div", { className: "pcells_" }, make("label", {}, t("Colour"), c), make("label", {}, t("Background"), b)), box, make("div", { className: "pbtns_" }, ...(p.mv?.[key] ? [first] : []), ...(p.mv ? [all_] : []), word(t("Delete this element"), () => removeInner(), "say_")));
}
function allBack(p) { delete p.mv; delete p.over; inner = null; redraw(p); stack_(); keep(); refresh(); }
function nudgePiece(dx, dy) { const p = get(inner.id), key = inner.piece, o = p.mv?.[key] || {}; p.mv = { ...p.mv, [key]: { ...o, x: (o.x || 0) + dx, y: (o.y || 0) + dy } }; const x = piecesOf(p, nodeOf(p.id)).find((q) => q.key === key); if (x) putPieceAt(x, p.mv[key]); drawOver(); keepSoon(); }
// The whole part is pulled by this small square
function mover(f, p) { const b = make("i", { className: "mover_", title: t("Move everything"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>' }); b.addEventListener("pointerdown", (e) => { const s = point(e), x = p.x, y = p.y; follow(e, (m) => { const n = point(m); p.x = round(x + n.x - s.x); p.y = round(y + n.y - s.y); place(nodeOf(p.id), p); drawOver(); }); }); f.append(b); }
// ----- How see-through a thing is: a whole part, several parts, one element inside a part, or a picture of the notebook -----
function opacityBar(list) {
  if (inner?.side || inner?.mi || inner?.shot !== undefined) return null;
  if (!list.length || list.every((p) => p.zero)) return null; const one = list.length === 1 && list[0], bit = one && inner?.bit ? one.pages?.flatMap((g) => g.b).find((b) => b.id === inner.bit) : null, key = one && !bit && inner?.piece, now = bit ? bit.o : key ? one.mv?.[key]?.o : list[0].o;
  const box = make("div", { className: "boxbar_ seebar_" }, slide(t("Opacity"), Math.round((now ?? 1) * 100), 0, 100, 1, (v) => {
    document.querySelectorAll(".see_ input").forEach((i) => { if (i !== document.activeElement) i.value = v; }); const o = v / 100; if (bit) { bit.o = o; redraw(one); } else if (key) { one.mv = { ...one.mv, [key]: { ...one.mv?.[key], o } }; redraw(one); stack_(); } else list.forEach((p) => { p.o = o; const e = nodeOf(p.id); if (e) place(e, p); }); drawOver(); keepSoon();
  })); box.firstChild.classList.add("see_"); box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation())); return box;
}
