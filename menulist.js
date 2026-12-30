"use strict";
// ---------- The list that drops under a text of the header: the same lines as in the menu on the side. Its things are chosen, pulled, renamed and removed on the page ----------
for (const [w, l] of Object.entries({ "ML_list": ["Ce qu’il y a dans la liste", "ما في القائمة"], "ML_off": ["Enlever la liste", "احذف القائمة"], "ML_all": ["Toute la liste", "القائمة كلها"] })) WORDS[w] ??= l;
const menuIds = (l) => l.forEach((m) => { m.id ??= newId(); if (m.sub) menuIds(m.sub); });
const menuChanged = (p) => { if (!p.menu?.length) { delete p.menu; inner = null; } sameList(p); redraw(p); drawOver(); };
function menuLine(p, key, list = p.menu || []) { for (const l of list) { if (l.id === key) return { l, list }; const x = l.sub && menuLine(p, key, l.sub); if (x) return x; } return null; }
const menuHost = (p) => { menuIds(p.menu || []); return { list: () => p.menu || [], changed: () => { menuIds(p.menu || []); menuChanged(p); }, open: (l) => { menuOpen.add(l.id); } }; };
const menuCards = (p) => sideFields("menu", null, menuHost(p));
const menuCell = (p, label, key, now) => { const i = make("i"), c = make("input", { type: "color", value: p[key] || now, ariaLabel: t(label) }); i.style.background = c.value; c.addEventListener("input", () => { i.style.background = p[key] = c.value; menuChanged(p); keepSoon(); }); return make("label", { className: "bcell_" }, i, make("span", { textContent: t(label) }), c); };
function menuBox(p) { // in the popup and in the side bar
  return make("div", { className: "bar_ menubox_ mlist_" }, make("h4", { className: "stitle_", textContent: t("ML_list") }), menuCards(p), make("div", { className: "scells_" }, menuCell(p, "SM_bg", "mbg", "#ffffff"), menuCell(p, "SM_ink", "mink", "#15181a")), word(t("ML_off"), () => { menuOff(p); }, "splus_"));
}
function menuOff(p) { delete p.menu; menuChanged(p); keep(); refresh(); }
function menuOn(p) { p.menu = [{ name: t("SM_men"), go: "" }, { name: t("SM_women"), go: "" }]; p.mid = newId(); menuIds(p.menu); redraw(p); keep(); refresh(); }
const menuNode = (i) => seenNode(i.id)?.querySelector(`[data-mi="${i.mi}"]`) || null;
function menuBar(p) { // one thing of the list, in its popup
  const f = menuLine(p, inner.mi); if (!f) return null; return make("div", { className: "smbar_" }, make("div", { className: "smone_" }, sideFields("one", [f.list, f.l], menuHost(p))), make("div", { className: "smacts_" }, word(t("ML_all"), () => { inner = null; refresh(); }, "splus_"), word(t("Delete"), () => menuRemove(), "splus_")));
}
function menuRemove() { const p = get(inner.id), f = menuLine(p, inner.mi); inner = null; if (f) { f.list.splice(f.list.indexOf(f.l), 1); if (!f.list.length && f.list !== p.menu) { const up = (l) => l.forEach((x) => { if (x.sub === f.list) delete x.sub; else if (x.sub) up(x.sub); }); up(p.menu); } } menuChanged(p); keep(); refresh(); }
document.addEventListener("pointerdown", (e) => {
  const b = !e.button && e.target.closest?.("#art .menu_.open_ [data-mi]"); if (!b || smWriting || e.target.isContentEditable) return; e.stopPropagation(); e.preventDefault(); document.activeElement?.blur?.(); if (editing) stopEdit();
  const p = get(b.closest(".it").dataset.id), key = b.dataset.mi, f = p && menuLine(p, key); if (!f) return; if (e.target.closest("svg") && f.l.sub) { menuOpen.has(key) ? menuOpen.delete(key) : menuOpen.add(key); redraw(p); }
  chosen = [p.id]; inner = { id: p.id, mi: key }; f.list.forEach((x) => sideShown.delete(x)); sideShown.add(f.l); $("pop").dataset.key = ""; drawOver(); drawSide(); const n = menuNode(inner); let moved = false;
  follow(e, (m) => { const dy = (m.clientY - e.clientY) / zoom; if (!moved && Math.abs(m.clientY - e.clientY) < 4) return; if (!moved) { moved = true; $("pop").hidden = true; n.classList.add("ml_up"); } n.style.translate = `0 ${dy}px`; drawOver(); }, () => {
    n.classList.remove("ml_up"); if (!moved) return; const r = n.getBoundingClientRect(), mid = r.top + r.height / 2, rest = f.list.filter((l) => l !== f.l), at = rest.filter((l) => { const o = menuNode({ id: p.id, mi: l.id })?.getBoundingClientRect(); return o && o.top + o.height / 2 < mid; }).length; rest.splice(at, 0, f.l); f.list.splice(0, f.list.length, ...rest); menuChanged(p); $("pop").dataset.key = "";
  });
}, true);
document.addEventListener("dblclick", (e) => { // its words are written right there
  const b = e.target.closest?.("#art .menu_.open_ [data-mi]"), p = b && get(b.closest(".it").dataset.id), f = p && menuLine(p, b.dataset.mi), w = f && b.querySelector(".ml_t"); if (!w) return; e.stopPropagation(); smWriting = true; $("pop").hidden = true; w.contentEditable = "plaintext-only"; w.focus(); getSelection().selectAllChildren(w);
  w.addEventListener("keydown", (k) => { k.stopPropagation(); if (k.key === "Escape" || k.key === "Enter") { k.preventDefault(); w.blur(); } }); w.addEventListener("blur", () => { smWriting = false; f.l.name = w.textContent.trim() || f.l.name; menuChanged(p); keep(); refresh(); }, { once: true });
}, true);
