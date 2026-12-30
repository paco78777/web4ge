"use strict";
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

// ---------- Products that already have their own look (p.one) keep it; what is changed by hand wins ----------
const WORDS_OF = { name: "name", price: "price", about: "text" };
const signOf = (p, id, k) => JSON.stringify(k === "card" ? [p.pt?.card, p.pt?.[`card@${id}`], productOf(id)?.cell] : k === "photo" ? [p.pt?._photo, p.rad] : [p.ts?.[k], p.pt?.[k], p.pt?.[`${k}@${id}`], p.f1, p.f2, p.c1, p.zoom]); // changed by hand after that: the hand wins
function onesPart(p) {
  const name = `one_${p.id}`, old = document.getElementById(name), me = `[data-id="${p.id}"]`.repeat(6), out = [], css = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}!important`).join(";");
  for (const [id, o] of Object.entries(p.one || {})) { if (!productOf(id)) { delete p.one[id]; continue; } const at = `[data-product="${id}"]`;
    for (const [k, v] of Object.entries(o)) { if (k === "sg") continue; if (k !== "size" && o.sg?.[k] !== signOf(p, id, k)) { delete o[k]; continue; }
      if (k === "card") out.push(`${me} ${at}:has(img,video,.hole){${css(v)}}`); else if (k === "photo") out.push(`${me} ${at} :is(img,video,.hole){${css(v)}}`); else if (k === "size") out.push(...(v[3] ? [`.art:not(.tiny) ${me} [style*="width"]:not(.s_stage):has(>${at}){width:${v[0]}px!important;height:${v[1]}px!important}`] : []), `.art:not(.tiny) ${me} ${at}:has(img,video,.hole){width:${v[0]}px!important;height:${v[1]}px!important}`, ...(v[2] || []).map(([n, x, y]) => `.art:not(.tiny) ${me} ${at}:has(img,video,.hole)>:nth-child(${n}){left:${x}px!important;top:${y}px!important;right:auto!important;bottom:auto!important}`)); else out.push(`${me} [data-tx="p:${id}:${WORDS_OF[k]}"]{${css(v)}}`); } }
  if (p.one && !Object.keys(p.one).length) delete p.one; if (!out.length) return old?.remove(); const sheet = old || Object.assign(document.createElement("style"), { id: name }); sheet.textContent = out.join("\n"); if (!old) document.head.append(sheet);
}
const targetBefore = target; target = function () { // the words of a product that was given its own look are changed by hand: the hand wins
  const g = targetBefore(), p = inner?.tx && g ? get(inner.id) : null; if (!p?.one) return g; const set = g.set; return { ...g, set(...a) { set(...a); onesPart(p); } };
};
