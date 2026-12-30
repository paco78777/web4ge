"use strict";
// ---------- "Copy the style" and "Paste the style", in the popups: another thing of the same kind gets the same design, colours, text style and animation. Its words, its photos, its place and its size stay ----------
for (const [k, v] of Object.entries({ "Copy the style": ["Copier le style", "انسخ المظهر"], "Paste the style": ["Coller le style", "الصق المظهر"], "CS_ok": ["Style copié", "نُسخ المظهر"] })) WORDS[k] ??= v;
Object.assign(ENGLISH_, { CS_ok: "Style copied" });
// What is not its look: what it is, what it says, where it is
const NOT_STYLE = new Set("id k x y sec grp dy lock hide name mob role go menu net back zero kept hdr mi logo demo to ids take html fit380 one one_ key raw cut clear tint ratio hd hdOf from fine px py wears looks shots words tx own say msg at fx fy rv mz arr mv off pid end label kind sc tl sound loop pages pics vb s m pan word top page deco art form cat obj bb sl dir fly spots kids mute".split(" ")), MORE_NOT = { table: ["rows", "cols", "cells"], icon: ["n"], album: ["n"], slot: ["photo"], text: ["fit"], scene: ["pets"], image: ["photo"], video: ["photo"] };
const PHOTOS_ = new Set(["image", "slot", "video"]), kindOfStyle = (p) => (!p ? "" : p.k === "text" ? (aloneBtn(p) ? "button" : "text") : PHOTOS_.has(p.k) && p.kind !== "t" ? "photo" : p.k === "tool" ? (typeof SHOPT !== "undefined" && SHOPT[p.tl] ? `tool:${p.tl}` : `tool:${TOOLS[p.tl]?.[3]}`) : p.k === "scene" ? `scene:${p.sc}` : p.k);
let styleClip = null; // what was copied: it stays until something else is copied, on every page
const GRID_TOO = new Set(["ratio", "form"]); // the height of the photos of the products, and how they are shown
const NO_SIZE = new Set(["scene", "walk", "rope", "plates", "dish", "gallery", "buy", "thanks", "band"]); // they fill their page: their size is not a style
const TEXTY = ["font", "size", "color", "weight", "it", "ul", "align"], NOT_BIT = new Set(["photo", "wears", "word", "pose", "x", "y", "mx", "my", "gone", "w"]);
// ----- One product: how its box, its words and its photo are, as they are seen. p.one: { product: { card, name, price, about, photo } }: only this product looks so in this part -----
const CARD_ = ["background-color", "border", "border-radius", "box-shadow"], WORD_ = ["font-family", "font-size", "font-weight", "font-style", "color", "letter-spacing", "text-transform", "text-decoration-line", "text-align", "background-color"], SHOT_ = ["border-radius", "object-fit"], WORDS_OF = { name: "name", price: "price", about: "text" };
const cssOf = (e, list) => { const c = getComputedStyle(e); return Object.fromEntries(list.map((k) => [k, c.getPropertyValue(k)]).filter(([, v]) => v)); };
const signOf = (p, id, k) => JSON.stringify(k === "card" ? [p.pt?.card, p.pt?.[`card@${id}`], productOf(id)?.cell] : k === "photo" ? [p.pt?._photo, p.rad] : [p.ts?.[k], p.pt?.[k], p.pt?.[`${k}@${id}`], p.f1, p.f2, p.c1, p.zoom]); // changed by hand after that: the hand wins
const outerOf = (e) => { const u = e?.parentElement; return u && !u.matches(".it,.s_stage") && Math.abs(u.offsetWidth - e.offsetWidth) + Math.abs(u.offsetHeight - e.offsetHeight) < 5 && getComputedStyle(u).position === "absolute" ? u : null; }; // the frame around the photo, with its name
function seenProduct(p, id) { // the look of a product in a part
  const node = nodeOf(p.id), all = [...node.querySelectorAll(`[data-product="${CSS.escape(id)}"]`)], out = {}, card = all.find((e) => e.querySelector("img,video,.hole")) || all[0], shot = card?.querySelector("img,video,.hole"); if (card) { out.card = cssOf(card, CARD_); out.size = [card.offsetWidth, card.offsetHeight, getComputedStyle(card).position, [...card.children].map((x, i) => (getComputedStyle(x).position === "absolute" && !x.matches("img,video,.hole") && !x.querySelector("img,video,.hole") ? [i + 1, x.offsetLeft, x.offsetTop] : null)).filter(Boolean), outerOf(card) ? 1 : 0, shot ? shot.offsetHeight / Math.max(1, shot.offsetWidth) : 0]; } if (shot) out.photo = cssOf(shot, SHOT_);
  for (const [k, w] of Object.entries(WORDS_OF)) { const e = node.querySelector(`[data-tx="p:${CSS.escape(id)}:${w}"]`); if (e) out[k] = cssOf(e, WORD_); } return out;
}
function onesPart(p) {
  const name = `one_${p.id}`, old = document.getElementById(name), me = `[data-id="${p.id}"]`.repeat(6), out = [], css = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}!important`).join(";");
  for (const [id, o] of Object.entries(p.one || {})) { if (!productOf(id)) { delete p.one[id]; continue; } const at = `[data-product="${id}"]`;
    for (const [k, v] of Object.entries(o)) { if (k === "sg") continue; if (k !== "size" && o.sg?.[k] !== signOf(p, id, k)) { delete o[k]; continue; }
      if (k === "card") out.push(`${me} ${at}:has(img,video,.hole){${css(v)}}`); else if (k === "photo") out.push(`${me} ${at} :is(img,video,.hole){${css(v)}}`); else if (k === "size") out.push(...(v[3] ? [`.art:not(.tiny) ${me} [style*="width"]:not(.s_stage):has(>${at}){width:${v[0]}px!important;height:${v[1]}px!important}`] : []), `.art:not(.tiny) ${me} ${at}:has(img,video,.hole){width:${v[0]}px!important;height:${v[1]}px!important}`, ...(v[2] || []).map(([n, x, y]) => `.art:not(.tiny) ${me} ${at}:has(img,video,.hole)>:nth-child(${n}){left:${x}px!important;top:${y}px!important;right:auto!important;bottom:auto!important}`)); else out.push(`${me} [data-tx="p:${id}:${WORDS_OF[k]}"]{${css(v)}}`); } }
  if (p.one && !Object.keys(p.one).length) delete p.one; if (!out.length) return old?.remove(); const sheet = old || Object.assign(document.createElement("style"), { id: name }); sheet.textContent = out.join("\n"); if (!old) document.head.append(sheet);
}
// ----- What is selected: a whole thing, or something inside it -----
function bitOf(p) {
  if (!inner || inner.id !== p.id) return null; if (inner.tx) return { kind: "text", key: inner.tx }; if (inner.product && !inner.bit) return { kind: "product", key: inner.product }; if (inner.shot !== undefined) return { kind: "shot", key: inner.shot, from: p.shots?.[inner.shot] || {} }; if (inner.look !== undefined) return { kind: "look", key: inner.look, from: p.looks?.[inner.look] }; if (inner.piece) return { kind: "piece", key: inner.piece, from: p.mv?.[inner.piece] || {} }; return inner.pic !== undefined || inner.bit ? { kind: "none" } : null;
}
function copyStyle(b) {
  const p = parts()[0]; if (!p) return; const bit = bitOf(p);
  if (bit?.kind === "none") return; if (bit?.kind === "text") styleClip = { kind: "text", now: { ...target()?.now }, inside: `${p.id}|${bit.key}` };
  else if (bit?.kind === "product") { const id = bit.key, end = `@${id}`; styleClip = { kind: "product", id, of: p.id, seen: seenProduct(p, id), cell: productOf(id)?.cell, pt: Object.entries(p.pt || {}).filter(([k]) => k.endsWith(end)).map(([k, v]) => [k.slice(0, -end.length), v]), mv: structuredClone(p.mv?.[`tile:${id}`]), sort: p.k, alone: aloneProduct(p) ? structuredClone(p) : null, one: structuredClone(p.one?.[id]) }; }
  else if (bit) styleClip = { kind: bit.kind, inside: `${p.id}|${bit.key}`, from: structuredClone(bit.from) }; else styleClip = { kind: kindOfStyle(p), from: structuredClone(p), of: p.id };
  const w = b.lastChild; w.textContent = t("CS_ok"); setTimeout(() => { if (b.isConnected) w.textContent = t("Copy the style"); }, 1500); const paste = b.parentElement?.querySelector(".pastest_"); if (paste) paste.disabled = !canPaste(parts());
}
const inPage = (p) => { const x = round(clamp(p.x, Math.min(p.x, 0), Math.max(0, WIDE - p.w))); if (x !== p.x) { p.x = x; const e = nodeOf(p.id); if (e) place(e, p); } }; // longer words stay on the page
const aloneProduct = (p) => p.k === "grid" && productsOf(p).length === 1; // a product that is alone in its place
const pasteOn = (list) => list.filter((p) => !p.lock && p.id !== styleClip.of && kindOfStyle(p) === styleClip.kind);
function canPaste(list) {
  if (!styleClip || !list.length) return false; const p = list[0], bit = list.length === 1 ? bitOf(p) : null; if (!bit) return pasteOn(list).length > 0; if (p.lock || bit.kind !== styleClip.kind) return false;
  return bit.kind === "product" ? !(styleClip.id === bit.key && styleClip.of === p.id) : bit.kind === "text" ? styleClip.inside !== `${p.id}|${bit.key}` && Boolean(target()) : styleClip.inside !== `${p.id}|${bit.key}`;
}
function putProduct(p, id) {
  const c = styleClip, q = productOf(id), seen = structuredClone(c.seen), size = seen.size, here = nodeOf(p.id), card = [...here.querySelectorAll(`[data-product="${CSS.escape(id)}"]`)].find((e) => e.querySelector("img,video,.hole")); if (!q) return; delete seen.size;
  if (c.cell) q.cell = c.cell; else delete q.cell; const pt = Object.fromEntries(Object.entries(p.pt || {}).filter(([k]) => !k.endsWith(`@${id}`))); c.pt.forEach(([k, v]) => { pt[`${k}@${id}`] = v; }); if (Object.keys(pt).length) p.pt = pt; else delete p.pt;
  if (p.k === "grid" && c.sort === "grid") { const key = `tile:${id}`, o = { ...c.mv }, was = p.mv?.[key] || {}; delete o.x; delete o.y; if (was.x || was.y) Object.assign(o, { x: was.x, y: was.y }); if (Object.keys(o).length) p.mv = { ...p.mv, [key]: o }; else if (p.mv) { delete p.mv[key]; if (!Object.keys(p.mv).length) delete p.mv; } }
  const lone = aloneProduct(p), frames = lone ? [] : [...here.querySelectorAll("[data-product]:has(img,video,.hole)")].map((e) => `${e.offsetWidth}x${e.offsetHeight}`), free_ = size?.[2] === "absolute" || c.of !== p.id;
  if (lone && c.alone) { // both are alone: everything of the place, its size too
    for (const k of new Set([...Object.keys(c.alone), ...Object.keys(p)])) { if (["pt", "mv"].includes(k) || (NOT_STYLE.has(k) && !GRID_TOO.has(k))) continue; if (c.alone[k] === undefined) delete p[k]; else p[k] = structuredClone(c.alone[k]); }
    for (const k of Object.keys(p.pt || {})) if (!k.includes("@")) delete p.pt[k]; for (const [k, v] of Object.entries(c.alone.pt || {})) if (!k.includes("@")) p.pt = { ...p.pt, [k]: structuredClone(v) };
    const o = c.one ? structuredClone(c.one) : null; if (o) { o.sg = Object.fromEntries(Object.keys(o).filter((k) => k !== "sg").map((k) => [k, signOf(p, id, k)])); p.one = { [id]: o }; } else delete p.one;
    p.x = round(clamp(p.x, Math.min(p.x, 0), Math.max(0, WIDE - p.w))); redrawAll(); redraw(p); return;
  }
  if (lone && size) { p.w = round(Math.max(80, Math.min(WIDE, size[0]))); if (size[5]) p.ratio = Math.round(Math.max(0.4, Math.min(2.5, size[5])) * 1e4) / 1e4; p.x = round(clamp(p.x, Math.min(p.x, 0), Math.max(0, WIDE - p.w))); }
  else if (size && free_ && card && getComputedStyle(card).position === "absolute" && new Set(frames).size > 1 && Math.abs(card.offsetWidth - size[0]) + Math.abs(card.offsetHeight - size[1]) > 2) seen.size = [size[0], size[1], c.of === p.id ? size[3] : [], outerOf(card) ? 1 : 0]; // where each product has its own size
  seen.sg = Object.fromEntries(Object.keys(seen).map((k) => [k, signOf(p, id, k)])); p.one = { ...p.one, [id]: seen }; redrawAll(); redraw(p);
}
function pasteStyle() {
  const list = parts(), p = list[0]; if (!canPaste(list)) return; const bit = list.length === 1 ? bitOf(p) : null, now = styleClip.now || styleClip.from;
  if (!bit) pasteOn(list).forEach(putStyle);
  else if (bit.kind === "text") { const g = target(); TEXTY.forEach((k) => { if (now[k] !== undefined && now[k] !== "") g.set(k, now[k], true); }); }
  else if (bit.kind === "product") putProduct(p, bit.key);
  else { const was = bit.kind === "shot" ? ((p.shots ??= [])[bit.key] ??= {}) : bit.kind === "look" ? p.looks[bit.key] : { ...p.mv?.[bit.key] }, no = (k) => NOT_BIT.has(k) || (bit.kind !== "piece" && NOT_STYLE.has(k)); for (const k of new Set([...Object.keys(now), ...Object.keys(was)])) { if (no(k)) continue; if (now[k] === undefined) delete was[k]; else was[k] = structuredClone(now[k]); } if (bit.kind === "piece") p.mv = { ...p.mv, [bit.key]: was }; redraw(p); }
  keep(); stack_(); $("pop").dataset.key = ""; refresh();
}
const targetBefore = target; target = function () { // the words of a product that was given its own look are changed by hand: the hand wins
  const g = targetBefore(), p = inner?.tx && g ? get(inner.id) : null; if (!p?.one) return g; const set = g.set; return { ...g, set(...a) { set(...a); onesPart(p); } };
};
function putStyle(p) {
  const b = styleClip, from = b.from || { k: "text", ...b.now }, photo = b.kind === "photo", no = (k) => (NOT_STYLE.has(k) && !(p.k === "grid" && GRID_TOO.has(k))) || MORE_NOT[p.k]?.includes(k) || MORE_NOT[from.k]?.includes(k);
  if (b.inside) { TEXTY.forEach((k) => { if (b.now[k] !== undefined) p[k] = b.now[k]; }); }
  else if (p.k === "draw") { const a = from.s?.[0]; if (a) p.s = p.s.map((x) => { const n = { ...x }; for (const k of ["c", "w", "o", "dash", "cap", "f"]) if (k === "f" && !(x.f && a.f)) continue; else if (a[k] === undefined) delete n[k]; else n[k] = structuredClone(a[k]); return n; }); }
  else for (const k of new Set([...Object.keys(from), ...Object.keys(p)])) { if (no(k) || (["w", "h"].includes(k) && NO_SIZE.has(p.k)) || (photo && from.k !== p.k && ["none", "tone", "bg", "fit", "color"].includes(k))) continue; if (from[k] === undefined) delete p[k]; else p[k] = structuredClone(from[k]); }
  if (p.k === "draw" && !b.inside) { for (const k of ["w", "h", "r", "st"]) if (from[k] === undefined) delete p[k]; else p[k] = structuredClone(from[k]); p.o = from.o; if (from.an) p.an = structuredClone(from.an); else delete p.an; }
  if (p.k === "tool") p.tl = from.tl; p.x = round(clamp(p.x, Math.min(p.x, 0), Math.max(0, WIDE - p.w)));
  if (p.k === "text" && /style=/.test(p.html || "")) { const d = make("div", { innerHTML: p.html }); d.querySelectorAll("[style]").forEach((s) => { for (const [css] of Object.values(CSS_OF)) s.style[css] = ""; if (!s.getAttribute("style")) s.removeAttribute("style"); }); p.html = d.innerHTML; }
  redraw(p); if (p.font) { restyle(p); inPage(p); needFont(p.font).then(() => document.fonts.load(`20px "${p.font}"`)).then(() => { measure([p]); inPage(p); drawOver(); }); }
  const e = nodeOf(p.id); if (e && !matchMedia("(prefers-reduced-motion:reduce)").matches) e.animate([{ opacity: 0.35 }, { opacity: getComputedStyle(e).opacity }], { duration: 450, easing: "ease-out" });
}
// The two buttons, in every popup: "paste" is grey when there is nothing to paste there
const everyBefore = everyBar; everyBar = function (list) {
  const bar = everyBefore(list); if (!list.length || inStudio() || inner?.arrow || inner?.side || inner?.mi) return bar;
  const one = (icon, text, click) => { const b = make("button", { type: "button", className: "say_ plain_", innerHTML: svg(icon) }, make("span", { textContent: t(text) })); b.addEventListener("click", () => click(b)); return b; }, box = bar || make("div", { className: "bar_ every_" }), copy = one("copy", "Copy the style", copyStyle), paste = one("draw_", "Paste the style", pasteStyle); copy.classList.add("copyst_"); paste.classList.add("pastest_"); paste.disabled = !canPaste(list); copy.disabled = list.length === 1 && bitOf(list[0])?.kind === "none"; box.append(copy, paste); return box;
};

// ---------- What is under the mouse: its kind, in a tiny black label next to it ----------
for (const [k, v] of Object.entries({ "Photo_": ["Photo", "صورة"], "Drawing_": ["Dessin", "رسم"], "Text_": ["Texte", "نص"], "Product_": ["Produit", "منتج"], "Video_k": ["Vidéo", "فيديو"] })) WORDS[k] ??= v;
Object.assign(ENGLISH_, { "Photo_": "Photo", "Drawing_": "Drawing", "Text_": "Text", "Product_": "Product", "Video_k": "Video" });
const kindTip = make("div", { className: "kindtip_", hidden: true }); kindTip.ariaHidden = "true"; document.body.append(kindTip); let tipAt = 0;
function kindUnder(e) {
  const i = !e.target.closest(".quick,.grip,.turn,.stools_,.plus_,.send_,.zn_tab,button") && aim(e), p = i && get(i); if (!p) return "";
  if (LIVE[p.k]) { const f = findIn(e), d = f.hot?.dataset; if (f.text) return t("Text_"); if (d?.pic !== undefined) return picName(p, Number(d.pic)); if (d?.shot !== undefined) return t("Photo_"); if (d?.look !== undefined) return t("Model"); if (d?.product) return t("Product_"); }
  return p.k === "image" ? t("Photo_") : p.k === "video" ? t("Video_k") : p.k === "draw" ? t("Drawing_") : p.k === "slot" ? t(p.kind === "i" ? "Placeholder" : p.label || "Placeholder") : t(titleOf(p) || "") || nameOf(p);
}
const noTip = () => { cancelAnimationFrame(tipAt); kindTip.hidden = true; };
desk.addEventListener("pointermove", (e) => { cancelAnimationFrame(tipAt); if (e.pointerType === "touch" || drag || e.buttons || editing || writing) return noTip(); tipAt = requestAnimationFrame(() => { const w = kindUnder(e); kindTip.hidden = !w; if (!w) return; kindTip.textContent = w; const r = kindTip.getBoundingClientRect(); kindTip.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - r.width - 6)}px,${Math.min(e.clientY + 18, innerHeight - r.height - 6)}px)`; }); });
desk.addEventListener("pointerleave", noTip); desk.addEventListener("pointerdown", noTip, true); desk.addEventListener("wheel", noTip, { passive: true, capture: true }); addEventListener("keydown", noTip, true);
