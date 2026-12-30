"use strict";
// ---------- Events: "when this happens, do that". Made by the person in the side bar, played on the website ----------
// site.acts: [{ id, on: { k, v }, do: [{ k, to, v }], stay }]. on.v: a product, an element or a page ("" = any). to: the element that changes
const WHEN_ = { product: "A product is chosen", front: "A product comes in front", over: "The mouse is on a product", click: "An element is clicked", hover: "The mouse is on an element", see: "People arrive at an element", page: "A page opens", bag: "A product goes in the bag" };
const THEN_ = { number: "The scale shows a number", photo: "A photo changes", show: "A section shows a product", unhide: "An element appears", hide: "An element disappears", color: "A colour changes", move: "An element moves", scroll: "Go to an element", go: "Open a page", open: "Open a product" };
for (const [w, l] of Object.entries({
  "Events": ["Événements", "الأحداث"], "A product is chosen": ["Un produit est choisi", "اختيار منتج"], "A product comes in front": ["Un produit passe devant", "منتج يظهر في الأمام"], "The mouse is on a product": ["La souris est sur un produit", "الفأرة على منتج"], "An element is clicked": ["On clique sur un élément", "النقر على عنصر"], "The mouse is on an element": ["La souris est sur un élément", "الفأرة على عنصر"], "People arrive at an element": ["On arrive à un élément", "الوصول إلى عنصر"], "A page opens": ["Une page s’ouvre", "فتح صفحة"], "A product goes in the bag": ["Un produit va dans le panier", "منتج يدخل السلة"],
  "The scale shows a number": ["La balance montre un chiffre", "الميزان يعرض رقمًا"], "A photo changes": ["Une photo change", "صورة تتغير"], "A section shows a product": ["Une section montre un produit", "قسم يعرض منتجًا"], "An element appears": ["Un élément apparaît", "عنصر يظهر"], "An element disappears": ["Un élément disparaît", "عنصر يختفي"], "A colour changes": ["Une couleur change", "لون يتغير"], "An element moves": ["Un élément s’anime", "عنصر يتحرك"], "Go to an element": ["Aller à un élément", "الذهاب إلى عنصر"], "Open a page": ["Ouvrir une page", "فتح صفحة"], "Open a product": ["Ouvrir un produit", "فتح منتج"],
  "When_": ["Quand", "عندما"], "Then_": ["Alors", "عندها"], "Any product": ["N’importe quel produit", "أي منتج"], "Any page": ["N’importe quelle page", "أي صفحة"], "The same product": ["Le même produit", "المنتج نفسه"], "Choose it on the page": ["Le choisir sur la page", "اختره من الصفحة"], "Now click on the page": ["Cliquez maintenant sur la page", "انقر الآن على الصفحة"], "Add an event": ["Ajouter un événement", "أضف حدثًا"], "Add an action": ["Autre action", "إجراء آخر"], "Try it_": ["Essayer", "جرّب"], "Its own weight": ["Son propre poids", "وزنه الخاص"], "Number_": ["Chiffre", "الرقم"], "Its photo goes on the scale": ["Sa photo va sur la balance", "صورته توضع على الميزان"], "The product does not open": ["Le produit ne s’ouvre pas", "المنتج لا يُفتح"], "Another photo": ["Une autre photo", "صورة أخرى"], "Not chosen yet": ["Pas encore choisi", "لم يُختر بعد"],
  "When something happens, something else changes. For example: a product is chosen, the scale shows its weight.": ["Quand quelque chose se passe, autre chose change. Par exemple : un produit est choisi, la balance montre son poids.", "عندما يحدث شيء يتغير شيء آخر. مثلًا: يُختار منتج فيعرض الميزان وزنه."], "Click the element on the page. You can change the page first.": ["Cliquez l’élément sur la page. Vous pouvez d’abord changer de page.", "انقر العنصر على الصفحة. يمكنك تغيير الصفحة أولًا."], "There is no scale on this website. Add the section “How heavy is it?”.": ["Il n’y a pas de balance sur ce site. Ajoutez la section « Ça pèse combien ? ».", "لا يوجد ميزان في هذا الموقع. أضف قسم «كم يزن؟»."], "Kilos": ["Kilos", "كيلوغرامات"], "The numbers of the scale": ["Les chiffres de la balance", "أرقام الميزان"], "Colour of the number": ["Couleur du chiffre", "لون الرقم"],
})) WORDS[w] ??= l;

const ACTS = (() => {
  const all = () => site.acts || [], partOf_ = (id) => { for (const g of site.pages) { const p = g.items.find((x) => x.id === id); if (p) return [p, g]; } return []; }, nodes = (id) => [...document.querySelectorAll(`#show .sheet [data-id="${id}"],#show .sidehead_ [data-id="${id}"]`)].filter((e) => !e.closest(".oldsheet_"));
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), slow = { duration: 700, easing: "cubic-bezier(.3,0,.2,1)" };
  let kept = new Map(), said_at = {}; // what was changed stays changed when people come back to the page
  // A text or a photo inside a section: a.sub says which one
  const inner = (e, a) => (!a.sub ? [e] : [...e.querySelectorAll(a.sub[0] === "#" ? `[data-evpic="${a.sub.slice(1)}"]` : `[data-tx="${CSS.escape(a.sub)}"]`)]);
  const keyOf = (a) => `${a.to}${a.sub || ""}:${["hide", "unhide"].includes(a.k) ? "seen" : a.k}`;
  const scales = () => site.pages.flatMap((g) => g.items.filter((p) => p.sc === "n_load"));
  const thing = (a, pid) => (a.v && a.v !== "same" ? a.v : pid), swap = (e, run) => { if (calm.matches) return run(); e.animate({ opacity: [1, 0] }, { duration: 300, easing: "ease" }).onfinish = () => { run(); e.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease" }); }; };
  const DO = {
    number(e, a, q) { const v = a.v === "" || a.v == null ? kiloOf(q) : Number(String(a.v).replace(",", ".")); if (v !== null) e.living?.weigh?.(v, a.pic === 0 ? null : q); },
    show(e, a, q) { if (!q) return; const p = partOf_(a.to)[0], i = filled(productsOf(p), hasPhoto).findIndex((x) => x.id === q.id); if (i > -1) { busy = 1; try { (e.living?.near || (() => {}))(i, true); } finally { setTimeout(() => { busy = 0; }, 1600); } } },
    photo(e, a, q, now) { const s = a.photo?.key && a.v === "own" ? a.photo : q?.front, old = e.querySelector(":scope>:is(img,video,.hole)"); if (!old && a.sub) return void (s?.key && e.append(pic(s, ""))); if (!s?.key || !old) return; const n = pic(s, "", old.className); n.style.cssText = old.style.cssText; if (now) return old.replaceWith(n); const go = () => { n.style.position = "absolute"; n.style.inset = "0"; old.after(n); n.animate({ opacity: [0, 1] }, slow).onfinish = () => { old.remove(); n.style.position = ""; n.style.inset = ""; }; }; n.complete && n.src ? go() : ((n.onload = go), setTimeout(() => n.isConnected || go(), 900)); },
    unhide(e, a, q, now) { e.classList.remove("ev_off"); if (!now && !calm.matches) e.animate({ opacity: [0, 1] }, slow); },
    hide(e, a, q, now) { if (now || calm.matches) return e.classList.add("ev_off"); e.animate({ opacity: [1, 0] }, slow).onfinish = () => e.classList.add("ev_off"); },
    color(e, a) { const c = a.v || "#f0790f"; e.classList.add("ev_soft"); const p = partOf_(a.to)[0]; if (p?.k === "text" || (a.sub && a.sub[0] !== "#")) { const w = e.querySelector(":scope>.words") || e; w.classList.add("ev_soft"); w.style.color = c; w.querySelectorAll("*").forEach((x) => { x.style.color = "inherit"; }); } else if (p?.k === "icon" || p?.k === "draw") e.style.color = c; else e.style.background = c; },
    move(e, a) { MOTION.arrive(e, { ...partOf_(a.to)[0], an: { in: a.v || "up" } }); },
  }, STAY = ["number", "show", "photo", "unhide", "hide", "color"];
  let busy = 0;
  function play(r, pid, again = 0) {
    for (const a of r.do || []) {
      const id = thing(a.k === "number" ? {} : a, pid) || pid, q = productOf(a.k === "photo" && a.v === "own" ? pid : id);
      if (a.k === "go") { if (a.to) setTimeout(() => goTo(`#${a.to}`), 60); continue; }
      if (a.k === "open") { if (q) setTimeout(() => openProduct(q.id), 60); continue; }
      const [p, g] = partOf_(a.to); if (!p) continue;
      if (a.k === "scroll") { const there = nodes(p.id)[0]; if (!there && !again) { openShow(site.pages.indexOf(g), true); setTimeout(() => play({ do: [a] }, pid, 1), 700); } else if (there) glide(there); continue; }
      if (STAY.includes(a.k)) { const key = keyOf(a); kept.delete(key); kept.set(key, [a, q?.id]); }
      nodes(p.id).flatMap((e) => inner(e, a)).forEach((e) => DO[a.k]?.(e, a, q));
    }
  }
  function glide(e) { const s = $("show"), side = s.classList.contains("sideways_"), r = e.getBoundingClientRect(), from = side ? s.scrollLeft : s.scrollTop, room = side ? innerWidth : innerHeight, size = side ? r.width : r.height, to = Math.max(0, from + (side ? r.left : r.top) - Math.max(0, (room - size) / 2)), t0 = performance.now(), ms = calm.matches ? 1 : Math.min(2200, 900 + Math.abs(to - from) * 0.3); const run = (n) => { const k = Math.min(1, (n - t0) / ms), v = from + (to - from) * (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2); side ? (s.scrollLeft = v) : (s.scrollTop = v); if (k < 1 && e.isConnected) requestAnimationFrame(run); }; requestAnimationFrame(run); }
  // Something happened. True: the product must not open
  function fire(k, id) {
    if ($("show").hidden || busy && k === "front") return false; const now = performance.now(), key = `${k}:${id}`; if (now - (said_at[key] || -1e4) < 250) return all().some((r) => r.on.k === k && r.stay && (!r.on.v || r.on.v + (r.on.sub || "") === id)); said_at[key] = now;
    const list = all().filter((r) => r.on.k === k && (!r.on.v || r.on.v + (r.on.sub || "") === id)); list.forEach((r) => play(r, ["product", "front", "over", "bag"].includes(k) ? id : "")); return k === "product" && list.some((r) => r.stay);
  }
  // A page is on the screen: f its sheet
  function start(q, f, s) {
    if (!s || s.id !== "show") return; const mine = all(); if (!mine.length) return;
    // An element that an event brings is hidden until then
    mine.forEach((r) => (r.do || []).forEach((a) => { if (a.k === "unhide" && !kept.has(keyOf(a))) [...f.querySelectorAll(`[data-id="${a.to}"]`)].flatMap((e) => inner(e, a)).forEach((e) => e.classList.add("ev_off")); }));
    for (const [a, id] of kept.values()) [...f.querySelectorAll(`[data-id="${a.to}"]`)].flatMap((e) => inner(e, a)).forEach((e) => DO[a.k]?.(e, a, productOf(id), true));
    mine.forEach((r) => { if (!["click", "hover", "see"].includes(r.on.k) || !r.on.v) return; [...f.querySelectorAll(`[data-id="${r.on.v}"]`)].flatMap((e) => inner(e, r.on)).forEach((e) => {
      const id = r.on.v + (r.on.sub || ""); if (r.on.k === "click") { e.classList.add("goes"); e.style.pointerEvents = "auto"; e.addEventListener("click", (x) => { if (r.on.sub) x.stopPropagation(); fire("click", id); }); } else if (r.on.k === "hover") e.addEventListener("pointerenter", (x) => x.pointerType === "mouse" && fire("hover", id)); else { const eye = new IntersectionObserver(([x]) => { if (x.isIntersecting) { eye.disconnect(); fire("see", id); } }, { root: s, threshold: 0.35 }); eye.observe(e); } }); });
    if (mine.some((r) => r.on.k === "over")) f.addEventListener("pointerover", (e) => { const x = e.pointerType === "mouse" && e.target.closest("[data-product]"); if (x && !x.contains(e.relatedTarget)) fire("over", x.dataset.product); });
    if (mine.some((r) => r.on.k === "page")) requestAnimationFrame(() => fire("page", q.id));
  }
  return { fire, start, play, partOf: partOf_, scales, forget: () => { kept = new Map(); said_at = {}; }, front: (p, i) => { if (!all().some((r) => r.on.k === "front")) return; const l = filled(productsOf(p), hasPhoto); if (l.length) fire("front", l[((i % l.length) + l.length) % l.length].id); } };
})();

// ---------- In the side bar ----------
let evPick_ = null; // the element that is being chosen on the page
function eventRows() {
  (site.acts || []).forEach((r) => { r.do = (r.do || []).filter((a) => a.k !== "text"); }); // (a text cannot be linked)
  const acts = (site.acts ??= []), done = () => { keep(); drawSide(); }, opt = (list, now, then, label) => { const s = make("select", { ariaLabel: label }, ...list.map(([v, w]) => make("option", { value: v, textContent: w }))); s.value = now ?? ""; if (s.selectedIndex < 0) s.selectedIndex = 0; s.addEventListener("change", () => { then(s.value); done(); }); return s; };
  const products = (first) => [first, ...(site.products || []).map((q, i) => [q.id, q.name || `${t("Product")} ${i + 1}`])];
  const called = (id, sub) => { const [p, g] = ACTS.partOf(id); if (!p) return t("Not chosen yet"); if (sub && sub[0] === "#") return `${t("Image")} ${Number(sub.slice(1)) + 1} · ${t(SCENES[p.sc]?.[0] || "Image")} (${g.name})`; if (sub) { const w = nodeOf(id)?.querySelector(`[data-tx="${CSS.escape(sub)}"]`)?.textContent.trim().slice(0, 40); return `${w || t("Text")} (${g.name})`; } return `${p.k === "scene" && SCENES[p.sc] ? t(SCENES[p.sc][0]) : nameOf(p)} (${g.name})`; };
  const target = (o, key) => { const on = evPick_?.o === o, b = word(on ? t("Now click on the page") : o[key] ? called(o[key], o.sub) : t("Choose it on the page"), () => { evPick_ = on ? null : { o, key, need: { photo: "photo", show: "section" }[o.k] || "" }; document.body.classList.toggle("evpick_", Boolean(evPick_)); drawSide(); }, "wide evto_"); if (on) b.setAttribute("aria-pressed", "true"); if (o[key] && !on) { const light = (yes) => nodeOf(o[key])?.classList.toggle("evlight_", yes); b.addEventListener("pointerenter", () => light(true)); b.addEventListener("pointerleave", () => light(false)); } return b; };
  const card = (r, n) => {
    const k = r.on.k, aboutProduct = ["product", "front", "over", "bag"].includes(k), same = aboutProduct ? [["same", t("The same product")]] : [];
    const act = (a) => {
      const s = ACTS.scales(), del = iconButton("bin", t("Delete"), () => { r.do = r.do.filter((x) => x !== a); done(); }), top = make("div", { className: "evline_" }, opt(Object.entries(THEN_).map(([v, w]) => [v, t(w)]), a.k, (v) => { const keepTo = !["go", "open", "number"].includes(v) && !["go", "open"].includes(a.k); a.k = v; a.v = v === "color" ? "#f0790f" : v === "move" ? "up" : v === "photo" || v === "show" || v === "open" ? (aboutProduct ? "same" : site.products?.[0]?.id || "") : ""; if (!keepTo || ["show", "photo", "number"].includes(v)) { a.to = v === "number" ? s[0]?.id || "" : ""; delete a.sub; } }, t("Then_")), del), kids = [];
      const write = (hint, type = "text") => { const i = make("input", { type, value: a.v ?? "", placeholder: hint, ariaLabel: hint, step: "any" }); i.addEventListener("keydown", (e) => e.stopPropagation()); i.addEventListener("input", () => { a.v = i.value; keepSoon(); }); return i; };
      if (a.k === "number") { if (!s.length) kids.push(make("p", { className: "hint", textContent: t("There is no scale on this website. Add the section “How heavy is it?”.") })); else { a.to ||= s[0].id; if (s.length > 1) kids.push(opt(s.map((p) => [p.id, called(p.id)]), a.to, (v) => { a.to = v; }, t("The scale shows a number"))); kids.push(make("label", { className: "evnum_" }, make("span", { textContent: `${t("Number_")} (kg)` }), write(aboutProduct ? t("Its own weight") : "0", "text"))); if (aboutProduct) kids.push(onOff(t("Its photo goes on the scale"), a.pic !== 0, (v) => { a.pic = v ? 1 : 0; keep(); })); } }
      else if (a.k === "go") kids.push(opt([["", t("Not chosen yet")], ...site.pages.filter((g) => g.role !== "studio").map((g) => [g.id, g.name])], a.to, (v) => { a.to = v; }, t("Open a page")));
      else if (a.k === "open") kids.push(opt([...same, ...products(["", t("Not chosen yet")]).slice(1)], a.v, (v) => { a.v = v; }, t("Open a product")));
      else { kids.push(target(a, "to"));
        if (a.k === "show") kids.push(opt([...same, ...products(["", ""]).slice(1)], a.v, (v) => { a.v = v; }, t("Products_")));
        if (a.k === "photo") { kids.push(opt([...same, ["own", t("Another photo")], ...products(["", ""]).slice(1)], a.v, (v) => { a.v = v; }, t("Image"))); if (a.v === "own") kids.push(word(a.photo ? t("Change the photo") : t("Another photo"), () => pick("image", (m) => { a.photo = photoOf(m); done(); }), "wide")); }
        if (a.k === "color") kids.push(colour(t("Colour"), a.v || "#f0790f", (v) => { a.v = v; keepSoon(); }));
        if (a.k === "move") kids.push(opt(Object.entries(ARRIVE).filter(([x, [, who]]) => x && who === "all").map(([x, [w]]) => [x, t(w)]), a.v || "up", (v) => { a.v = v; }, t("Animation"))); }
      return make("div", { className: "evact_" }, top, ...kids);
    };
    const what = aboutProduct ? opt(products(["", t("Any product")]), r.on.v, (v) => { r.on.v = v; }, t("Products_")) : k === "page" ? opt([["", t("Any page")], ...site.pages.filter((g) => g.role !== "studio").map((g) => [g.id, g.name])], r.on.v, (v) => { r.on.v = v; }, t("Page")) : target(r.on, "v");
    const test = word(t("Try it_"), () => { const first = (r.do || []).find((a) => a.to && !["go"].includes(a.k)), g = first && ACTS.partOf(first.to)[1]; openShow(g ? site.pages.indexOf(g) : site.now); setTimeout(() => { if (first) ACTS.play({ do: [{ k: "scroll", to: first.to }] }); setTimeout(() => ACTS.play(r, aboutProduct ? r.on.v || (site.products || []).find((q) => q.front)?.id || site.products?.[0]?.id : ""), 1300); }, 500); }, "wide dark");
    return make("section", { className: "evcard_" }, make("div", { className: "evline_ evtop_" }, make("b", { textContent: `${t("When_")}` }), iconButton("bin", t("Delete"), () => { site.acts = acts.filter((x) => x !== r); done(); })), opt(Object.entries(WHEN_).map(([v, w]) => [v, t(w)]), k, (v) => { const pro = ["product", "front", "over", "bag"]; if (!(pro.includes(v) && pro.includes(r.on.k)) && !(["click", "hover", "see"].includes(v) && ["click", "hover", "see"].includes(r.on.k))) r.on.v = ""; r.on.k = v; }, t("When_")), what, k === "product" ? onOff(t("The product does not open"), r.stay, (v) => { r.stay = v ? 1 : 0; keep(); }) : null, make("b", { textContent: t("Then_") }), ...(r.do || []).map(act), make("div", { className: "evline_" }, word(t("Add an action"), () => { r.do.push({ k: "photo", to: "", v: "same" }); done(); }, "wide"), test));
  };
  return [make("p", { className: "hint", textContent: evPick_ ? t("Click the element on the page. You can change the page first.") : t("When something happens, something else changes. For example: a product is chosen, the scale shows its weight.") }), ...acts.map(card), word(t("Add an event"), () => { const s = ACTS.scales()[0]; acts.push({ id: newId(), on: { k: "product", v: "" }, do: [s ? { k: "number", to: s.id, v: "" } : { k: "photo", to: "", v: "same" }] }); done(); requestAnimationFrame(() => document.querySelector(".evcard_:last-of-type")?.scrollIntoView({ block: "nearest" })); }, "wide dark")];
}
addEventListener("DOMContentLoaded", () => {
  const box = $("art"); if (!box) return; const stop = (e) => { if (!evPick_) return; const node = e.target.closest?.("#art>.it,#art .it,#mini .it"), id = node?.dataset.id; e.preventDefault(); e.stopImmediatePropagation(); if (e.type !== "click" || !id) return; const p = items().find((x) => x.id === id), under = document.elementsFromPoint(e.clientX, e.clientY).filter((x) => node.contains(x)), shot = under.map((x) => x.closest("[data-evpic]")).find(Boolean), need = evPick_.need;
    const sub = need === "photo" && shot ? `#${shot.dataset.evpic}` : "";
    if ((p?.k === "text" && !p.bg) || (need === "photo" && !["image", "slot", "video"].includes(p?.k) && !sub) || (need === "section" && !LIVE[p?.k])) return node.animate({ outlineColor: ["#d3261c", "transparent"], outlineStyle: ["solid", "solid"], outlineWidth: ["4px", "4px"] }, 700); // not the right thing: the person goes on choosing
    evPick_.o[evPick_.key] = id; if (sub) evPick_.o.sub = sub; else delete evPick_.o.sub; evPick_ = null; document.body.classList.remove("evpick_"); openMain = "Events"; keep(); drawSide(); };
  for (const k of ["pointerdown", "pointerup", "mousedown", "dblclick", "click"]) $("desk").addEventListener(k, stop, true);
  document.addEventListener("keydown", (e) => { if (evPick_ && e.key === "Escape") { evPick_ = null; document.body.classList.remove("evpick_"); drawSide(); } }, true);
});
