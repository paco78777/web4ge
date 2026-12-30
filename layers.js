"use strict";
// ---------- The layers: all that is on the page, the first of the list is over the others. Pulled up or down, hidden, locked, see-through ----------
for (const [w, l] of Object.entries({
  "Layers": ["Calques", "الطبقات"], "Pull the dots to change the order. Stop on another line to put both in the same layer.": ["Tirez les points pour changer l’ordre. Arrêtez-vous sur une autre ligne pour mettre les deux dans le même calque.", "اسحب النقاط لتغيير الترتيب. توقف فوق سطر آخر لوضعهما في نفس الطبقة."],
  "New layer": ["Nouveau calque", "طبقة جديدة"], "Layer {n}": ["Calque {n}", "طبقة {n}"], "Put in the same layer": ["Mettre dans le même calque", "ضع في نفس الطبقة"], "Take out of the layer": ["Sortir du calque", "أخرج من الطبقة"], "Undo the layer": ["Séparer le calque", "فك الطبقة"], "Same layer": ["Même calque", "نفس الطبقة"], "Pull to move": ["Tirer pour déplacer", "اسحب للنقل"], "Pull things here": ["Tirez des éléments ici", "اسحب العناصر إلى هنا"], "Open_": ["Ouvrir", "فتح"], "Close_": ["Fermer", "إغلاق"],
  "Over everything": ["Tout devant", "فوق الكل"], "Under everything": ["Tout derrière", "تحت الكل"], "One step up": ["Monter", "إلى الأعلى"], "One step down": ["Descendre", "إلى الأسفل"], "Hide_": ["Cacher", "إخفاء"], "Show_": ["Afficher", "إظهار"], "See the layers": ["Voir les calques", "عرض الطبقات"],
  "It is under now. You can take it again in Layers.": ["Il est dessous maintenant. Vous le retrouvez dans Calques.", "أصبح في الأسفل. تجده في الطبقات."], "Background of the page": ["Fond de la page", "خلفية الصفحة"], "Name of the layer": ["Nom du calque", "اسم الطبقة"],
})) WORDS[w] ??= l;
const DRAW_MORE = { layers: "M12 4l8.500 4.500L12 13 3.500 8.500zM3.500 12.500L12 17l8.500-4.500M3.500 16.300L12 20.800l8.500-4.500", eyeoff: "M4 4l16 16M9.900 5.700A9.600 9.600 0 0 1 12 5.500c5 0 8.300 4 9.300 6.500a11 11 0 0 1-2.600 3.700M6.300 7.500A11.500 11.500 0 0 0 2.700 12c1 2.500 4.300 6.500 9.300 6.500a9.400 9.400 0 0 0 4-.9M10 10a2.800 2.800 0 0 0 4 4", unlock: "M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 6.700-1.400" };
const layerIcon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const layerList = () => items().filter((p) => !p.behind_ && p.k !== "forge");
// A layer with many things: page().lays [{ id, n: its name, shut }]; the things have p.lay. In the list a unit is a thing alone, or such a layer
const laysOf = () => (page().lays ??= []), layOf = (p) => laysOf().find((g) => g.id === p.lay), layName = (g) => g.n || t("Layer {n}", { n: laysOf().indexOf(g) + 1 });
let layTap = ["", 0]; // two quick clicks on a line: its name is written
const layTwice = (id) => { const two = layTap[0] === id && performance.now() - layTap[1] < 380; layTap = two ? ["", 0] : [id, performance.now()]; if (two) { layFocus = true; drawSide(); } return two; };
let layFold = null; // the line whose settings were closed
let laySel = null, layFocus = false; // the layer that is selected; its name is ready to be written
const layIn = (g) => layerList().reverse().filter((p) => p.lay === g.id), laySelOn = (g) => { const l = layIn(g); return laySel === g.id && l.length === chosen.length && l.every((p) => chosen.includes(p.id)); };
function layUnits() { // from the top
  const out = [], seen = new Set(), top = layerList().reverse(); laysOf().forEach((g) => { if (!top.some((p) => p.lay === g.id)) out.push({ g, list: [] }); });
  for (const p of top) { const g = layOf(p); if (!g) out.push({ p, list: [p] }); else if (!seen.has(g)) { seen.add(g); out.push({ g, list: top.filter((q) => q.lay === g.id) }); } } return out;
}
// The new order goes on the page. A thing under a slideshow of models stands behind the models, over its wall
function layerPut(units, moved = []) {
  const top = units.flatMap((u) => u.list), low = items().filter((q) => !top.includes(q)); let l = [...low, ...top.reverse()];
  for (const p of moved) {
    const base_ = l.findLastIndex((q) => q !== p && q.zero && meet(q, p)); if (!p.zero && base_ > l.indexOf(p)) { l.splice(l.indexOf(p), 1); l.splice(base_, 0, p); } // an empty section stays under what is on it
    const w = !LIVE[p.k] && walkOf(p, l); if (w) { if (l.indexOf(p) < l.indexOf(w)) { l = l.filter((q) => q !== p); l.splice(l.indexOf(w) + 1, 0, p); p.mid = 1; } else delete p.mid; } if (p.k === "image") delete p.over;
  }
  page().items = l; l.forEach((q) => { const e = nodeOf(q.id); if (e) art.append(e); }); const s = art.querySelector(":scope>.sign_"); if (s) art.append(s); keep(); $("pop").dataset.key = "";
  const was = new Map([...$("side").querySelectorAll("[data-lay]")].map((e) => [e.dataset.lay, e.getBoundingClientRect().top])); drawOver(); drawSide(); // the lines glide to their new place
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) $("side").querySelectorAll("[data-lay]").forEach((e) => { const a = was.get(e.dataset.lay), by = a - e.getBoundingClientRect().top; if (a !== undefined && Math.abs(by) > 1 && Math.abs(by) < 900) e.animate({ transform: [`translateY(${by}px)`, "none"] }, { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" }); });
}
function layerMove(p, to) { // among its neighbours: in its layer, or in the page
  const units = layUnits(), u = units.find((x) => x.list.includes(p)); if (u.g) { u.list.splice(u.list.indexOf(p), 1); u.list.splice(to, 0, p); } else { units.splice(units.indexOf(u), 1); units.splice(clamp(to, 0, units.length), 0, u); } layerPut(units, [p]);
}
function layMove(g, to) { const units = layUnits(), u = units.find((x) => x.g === g); units.splice(units.indexOf(u), 1); units.splice(clamp(to, 0, units.length), 0, u); layerPut(units, u.list); }
function layJoin(list, g) { // these things go in this layer, or in a new one, where the first of them is
  list = layerList().reverse().filter((p) => list.includes(p) && !p.zero); if (!g) { g = { id: newId() }; const n = laysOf().reduce((m, x) => Math.max(m, x.no || 0), 0) + 1; g.no = n; g.n = t("Layer {n}", { n }); laysOf().push(g); laySel = g.id; layFocus = true; }
  const units = layUnits(), home_ = units.find((u) => u.g === g && u.list.length) || units.find((u) => list.some((p) => u.list.includes(p))), at = units.indexOf(home_), all = [...list, ...layIn(g).filter((p) => !list.includes(p))]; delete g.shut;
  const next = []; units.forEach((u, i) => { if (i === at) { const rest = u.list.filter((p) => !all.includes(p)); if (u.g === g || !u.g) next.push({ g, list: all }); else next.push({ g, list: all }, { ...u, list: rest }); return; } if (u.g === g) return; const l = u.list.filter((p) => !all.includes(p)); if (l.length || u.g) next.push({ ...u, list: l }); });
  if (at < 0) next.unshift({ g, list: all }); all.forEach((p) => { p.lay = g.id; }); chosen = all.map((p) => p.id); inner = null; laySel = g.id; layClean(); layerPut(next, list);
}
function layClean(more) { page().lays = laysOf().filter((g) => g.fresh || g.id === more || items().some((p) => p.lay === g.id)); }
function layOut(p) { const units = layUnits(), u = units.find((x) => x.list.includes(p)); u.list.splice(u.list.indexOf(p), 1); units.splice(units.indexOf(u), 0, { p, list: [p] }); delete p.lay; layClean(); layerPut(units.filter((x) => x.list.length || x.g), [p]); }
function layUndo(g) { items().forEach((p) => { if (p.lay === g.id) delete p.lay; }); page().lays = laysOf().filter((x) => x !== g); laySel = null; keep(); drawOver(); drawSide(); }
function layNew() { const list = parts(); if (list.length > 1) return layJoin(list); const n = laysOf().reduce((m, x) => Math.max(m, x.no || 0), 0) + 1, g = { id: newId(), no: n, n: t("Layer {n}", { n }), fresh: 1 }; laysOf().push(g); chosen = []; laySel = g.id; layFocus = true; keep(); drawOver(); drawSide(); }
function layerFace(p) {
  const f = make("span", { className: "lay_face" });
  if (p.k === "image" && p.key) f.append(pic(p, "")); else if (p.k === "album" && p.shots?.find((s) => s?.key)) f.append(pic(p.shots.find((s) => s?.key), "")); else if (p.k === "draw") f.innerHTML = inkSvg(p); else if (p.k === "icon") { f.innerHTML = iconSvg(p.n, 1.8); f.classList.add("lay_icon"); } else if (p.k === "box" && !p.zero) f.style.background = p.color; else f.innerHTML = svg(DRAW[p.k] ? p.k : "wall");
  return f;
}
const DOTS6 = `<svg viewBox="0 0 12 20" aria-hidden="true">${[4, 10, 16].map((y) => `<circle cx="3" cy="${y}" r="1.6"/><circle cx="9" cy="${y}" r="1.6"/>`).join("")}</svg>`;
function layerRows() {
  if (layFocus) layFold = null; const units = layUnits(), box = make("div", { className: "lays_" }), rows = []; // rows: { el, p, g, child }
  const little = (icon, label, on, f) => { const b = make("button", { type: "button", className: "icon", title: t(label), ariaLabel: t(label), innerHTML: layerIcon(icon) }); if (on) b.classList.add("on_"); b.addEventListener("click", (e) => { e.stopPropagation(); f(); }); return b; };
  const eyeLock = (list) => { const hid = list.length > 0 && list.every((p) => p.hide), shut = list.length > 0 && list.every((p) => p.lock); return [little(hid ? DRAW_MORE.eyeoff : DRAW.eye, hid ? "Show_" : "Hide_", hid, () => { list.forEach((p) => { if (hid) delete p.hide; else p.hide = 1; redraw(p); }); keep(); drawOver(); drawSide(); }), little(shut ? DRAW.lock : DRAW_MORE.unlock, shut ? "Unlock" : "Lock", shut, () => { list.forEach((p) => { p.lock = shut ? 0 : 1; }); keep(); drawOver(); drawSide(); })]; };
  const fold_ = (id) => { layFold = layFold === id ? null : id; drawSide(); }, shutter = () => { const b = little("M7 7l10 10M17 7L7 17", "Close_", true, () => fold_(laySel || chosen[0])); b.classList.add("lay_close"); return b; };
  const nameField = (now, set, label) => { const n = make("input", { className: "lay_input", value: now, maxLength: 40, ariaLabel: t("Name of the layer") }); n.addEventListener("input", () => { set(n.value.trim()); label.textContent = n.value.trim() || now; keepSoon(); }); n.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" || e.key === "Escape") n.blur(); }); return make("label", { className: "row lay_named" }, make("span", { textContent: t("Name") }), n, shutter()); };
  const more_ = (list, named, i, last, move, ...others) => {
    const step = (label, to, off) => { const b = word(t(label), () => move(to), "say_"); b.disabled = off || Boolean(list[0]?.zero); return b; };
    return make("div", { className: "lay_more" }, named, list.length ? slide(t("Opacity"), Math.round((list[0].o ?? 1) * 100), 0, 100, 1, (v) => { list.forEach((p) => { p.o = v / 100; const e = nodeOf(p.id); if (e) place(e, p); }); document.querySelectorAll(".quick .see_ input").forEach((x) => { x.value = v; }); keepSoon(); }) : null, make("div", { className: "pbtns_" }, step("One step up", i - 1, i === 0), step("One step down", i + 1, i === last), step("Over everything", 0, i === 0), step("Under everything", last, i === last), ...others.filter(Boolean)));
  };
  const click = (el, f) => { el.lay_click = f; };
  const go = (list) => { if (MINI.on) return MINI.show(list); const y1 = Math.min(...list.map((p) => p.y)) * zoom, y2 = Math.max(...list.map((p) => p.y + p.h)) * zoom; if (y2 < desk.scrollTop + 40 || y1 > desk.scrollTop + desk.clientHeight - 40) desk.scrollTo({ top: Math.max(0, y1 - 120), behavior: "smooth" }); };
  const line = (top, on, id, cls = "") => { const el = make("div", { className: `lay_${on ? " lay_on" : ""}${cls}` }, top); el.dataset.lay = id; return el; }, grab = () => make("span", { className: "lay_dots", title: t("Pull to move"), innerHTML: DOTS6 });
  const lit = (top, list) => { top.addEventListener("pointerenter", () => list.forEach((p) => nodeOf(p.id)?.classList.add("lit"))); top.addEventListener("pointerleave", () => list.forEach((p) => nodeOf(p.id)?.classList.remove("lit"))); };
  const thing = (p, i, all, child) => {
    const on = chosen.includes(p.id) && !(layOf(p) && laySelOn(layOf(p))), name = make("span", { className: "lay_name", textContent: p.nm || nameOf(p) }), top = make("div", { className: "lay_top" }, grab(), layerFace(p), name, ...eyeLock([p])), el = line(top, on, p.id, `${p.hide ? " lay_off" : ""}${child ? " lay_child" : ""}`);
    if (on && chosen.length === 1 && layFold !== p.id) el.append(more_([p], nameField(p.nm || nameOf(p), (v) => { if (v && v !== nameOf(p)) p.nm = v; else delete p.nm; }, name), i, all - 1, (to) => layerMove(p, to), child ? word(t("Take out of the layer"), () => layOut(p), "say_ lay_wide") : null));
    click(top, (m) => { if (layTwice(p.id)) return; laySel = null; const many = m.ctrlKey || m.shiftKey || m.metaKey; if (on && chosen.length === 1 && !many) return fold_(p.id); layFold = null; choose(many ? (chosen.includes(p.id) ? chosen.filter((k) => k !== p.id) : [...chosen, p.id]) : [p.id]); go([p]); }); lit(top, [p]); rows.push({ el, top, p, child }); return el;
  };
  units.forEach((u, i) => {
    if (!u.g) return box.append(thing(u.p, i, units.length, null));
    const g = u.g, on = laySel === g.id && (!u.list.length ? !chosen.length : laySelOn(g)), name = make("span", { className: "lay_name", textContent: layName(g) }), turn = little(DRAW.down, g.shut ? "Open_" : "Close_", false, () => { if (g.shut) delete g.shut; else g.shut = 1; keep(); drawSide(); }); turn.classList.add("lay_turn");
    const top = make("div", { className: "lay_top" }, grab(), turn, name, make("small", { textContent: u.list.length }), ...eyeLock(u.list)), el = line(top, on, g.id, ` lay_group${g.shut ? " lay_shut" : ""}`);
    if (on && layFold !== g.id) el.append(more_(u.list, nameField(layName(g), (v) => { g.n = v; }, name), i, units.length - 1, (to) => layMove(g, to), word(t("Undo the layer"), () => layUndo(g), "say_ lay_wide")));
    click(top, () => { if (layTwice(g.id)) return; if (on) return fold_(g.id); layFold = null; laySel = g.id; choose(u.list.map((p) => p.id)); if (u.list.length) go(u.list); }); lit(top, u.list); rows.push({ el, top, g }); box.append(el);
    if (!g.shut) { if (!u.list.length) box.append(make("p", { className: "lay_none", textContent: t("Pull things here") })); u.list.forEach((p, k) => box.append(thing(p, k, u.list.length, g))); }
  });
  rows.forEach((r) => r.top.addEventListener("pointerdown", (e) => layPull(e, r, rows, box)));
  if (!units.length) box.append(make("p", { className: "hint", textContent: t("Nothing here yet.") }));
  const under = make("button", { type: "button", className: "lay_page" }, make("span", { className: "lay_face", style: `background:${page().bg}` }), make("span", { className: "lay_name", textContent: t("Background of the page") })); under.addEventListener("click", () => { chosen = []; openMain = "Page"; drawOver(); drawSide(); setTimeout(() => $("side").querySelector(".bgrow_")?.scrollIntoView({ block: "nearest" })); }); box.append(under);
  if (layFocus) { layFocus = false; setTimeout(() => { const n = $("side").querySelector(".lay_on .lay_input"); n?.focus({ preventScroll: true }); n?.select(); }, 40); }
  return [make("p", { className: "hint", textContent: t("Pull the dots to change the order. Stop on another line to put both in the same layer.") }), word(t(chosen.length > 1 && !laySel ? "Put in the same layer" : "New layer"), layNew, "wide lay_new"), box];
}
// A line is pulled: it follows the hand, and the others make room for it at the same time
function layPull(e, r, rows, box) {
  if (e.button || e.target.closest("button,input") || (e.pointerType === "touch" && !e.target.closest(".lay_dots"))) return; getSelection().removeAllRanges();
  const side = $("side"), x0 = e.clientX, y0 = e.clientY; let y = y0, on = false, wait = 0, list = [], me = 0, high = 0, from = 0, scroll0 = 0, base = 0, over_ = null, timer = 0, join = null;
  const start = () => {
    on = true; if (r.p?.zero) { on = false; return false; } document.activeElement?.blur?.(); const was = r.el.getBoundingClientRect().top; box.classList.add("lay_going"); if (r.g) box.classList.add("lay_whole"); side.scrollTop += r.el.getBoundingClientRect().top - was; base = was - r.el.getBoundingClientRect().top; // only the lines stay, and this one stays under the hand
    list = rows.filter((q) => q.el.offsetParent); me = list.indexOf(r); high = r.el.offsetHeight; from = r.el.offsetTop; scroll0 = side.scrollTop; list.forEach((q) => { q.mid = q.el.offsetTop + q.el.offsetHeight / 2; q.by = 0; }); r.el.classList.add("lay_up"); document.body.classList.add("lay_pull"); edge(); return true;
  };
  const by_ = () => y - y0 + base + side.scrollTop - scroll0;
  const see = () => {
    const c = from + high / 2 + by_(), band = 8; r.el.style.transform = `translate(${join ? 26 : 0}px,${by_()}px)`; let hit = null;
    list.forEach((q, i) => { if (q === r) return; const down = i > me; if (down) q.by = q.by ? (c < q.mid - high - band ? 0 : -high) : c > q.mid + band ? -high : 0; else q.by = q.by ? (c > q.mid + high + band ? 0 : high) : c < q.mid - band ? high : 0; q.el.style.transform = q.by ? `translateY(${q.by}px)` : ""; if (!r.g && Math.abs(c - q.mid - q.by) <= band + 3 && !q.p?.zero && !(r.child && (q.g === r.child))) hit = q; });
    if (hit !== over_) { clearTimeout(timer); join?.el.classList.remove("lay_join"); r.el.classList.remove("lay_over"); if (join) r.el.style.transform = `translateY(${by_()}px)`; join = null; over_ = hit; if (hit && !(r.child && r.child === hit.child)) timer = setTimeout(() => { join = hit; hit.el.classList.add("lay_join"); r.el.classList.add("lay_over"); r.el.dataset.tip = `${t("Same layer")} : ${hit.top.querySelector(".lay_name").textContent.slice(0, 22)}`; r.el.style.transform = `translate(26px,${by_()}px)`; }, 260); }
  };
  const edge = () => { const b = side.getBoundingClientRect(), by = y < b.top + 50 ? -8 : y > b.bottom - 90 ? 8 : 0; if (by) { side.scrollTop += by; see(); } wait = requestAnimationFrame(edge); };
  const go = (m) => { y = m.clientY; if (!on) { if (Math.hypot(m.clientX - x0, y - y0) < 4) return; if (!start()) return stop({ type: "none" }); } see(); };
  const stop = (m) => {
    removeEventListener("pointermove", go); removeEventListener("pointerup", stop); removeEventListener("pointercancel", stop); cancelAnimationFrame(wait); clearTimeout(timer); document.body.classList.remove("lay_pull"); if (!on) { if (m.type === "pointerup") r.top.lay_click(m); return; }
    const off = m.type !== "pointerup", rest = list.filter((q) => q !== r), at = off ? me : rest.filter((q) => (list.indexOf(q) < me ? !q.by : q.by)).length, target = off || !join ? null : join; if (off) list.forEach((q) => { q.by = 0; if (q !== r) q.el.style.transform = ""; });
    const end = target ? target.mid + target.by - high / 2 - from : list.reduce((s, q, i) => (q === r ? s : s + (i > me && q.by ? q.el.offsetHeight : i < me && q.by ? -q.el.offsetHeight : 0)), 0); r.el.classList.add("lay_land"); r.el.style.transform = `translateY(${end}px)`; if (target) r.el.style.opacity = 0;
    setTimeout(() => { if (off || (!target && at === me)) return drawSide(); target ? layDropOn(r.p, target) : layDrop(r, rest, at); }, 170);
  };
  addEventListener("pointermove", go); addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
}
function layDropOn(p, q) { // on another line: both are in the same layer
  const g = q.g || q.child, old = layOf(p); if (g) { delete g.fresh; return layJoin([p], g); } if (old) delete p.lay; layJoin([p, q.p]);
}
function layDrop(r, rest, at) {
  const units = layUnits(), prev = rest[at - 1], next = rest[at], unit = (q) => units.find((u) => (q.g ? u.g === q.g : u.list.includes(q.p)));
  if (r.g) { const u = unit(r), to = next && unit(next); units.splice(units.indexOf(u), 1); units.splice(to ? units.indexOf(to) : units.length, 0, u); return layerPut(units, u.list); }
  const p = r.p, u = unit(r), last = prev && (prev.child || (prev.g && !prev.g.shut && prev.g)), g = last && ((next && next.child === last) || last === r.child || (prev.g && !next?.child && !unit(prev).list.length)) ? last : null; // between two things of a layer: it goes in it
  u.list.splice(u.list.indexOf(p), 1); if (!u.g) units.splice(units.indexOf(u), 1);
  if (g) { const v = units.find((x) => x.g === g), k = next?.child === g ? v.list.indexOf(next.p) : prev.child === g ? v.list.length : 0; v.list.splice(k, 0, p); p.lay = g.id; delete g.fresh; }
  else { delete p.lay; const to = next && unit(next); units.splice(to ? units.indexOf(to) : units.length, 0, { p, list: [p] }); }
  laySel = null; layClean(); layerPut(units.filter((x) => x.list.length || layOfUnit(x)), [p]);
}
const layOfUnit = (u) => u.g && laysOf().includes(u.g);
const layersOn = () => openMain === "Layers" && !inner && !editing && !inStudio() && !isPhone();
function openLayers() { openMain = "Layers"; inner = null; drawOver(); drawSide(); }
// After the side bar is drawn, the line of what is selected is in view
function layerSeen() { const r = $("side").querySelector(".lay_on"); if (!r) return; const a = $("side").getBoundingClientRect(), b = r.getBoundingClientRect(); if (b.top < a.top + 10 || b.bottom > a.bottom - 60) r.scrollIntoView({ block: "center" }); }
