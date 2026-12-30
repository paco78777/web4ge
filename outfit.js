// ---------- A model and the clothes on it: a click on the model opens its outfit ----------
// wears: [ids of products], on an image of the page or on an image of the notebook
const wearsAll = (x) => (x?.wears || []).map(productOf).filter(Boolean);
const everyModel = () => site.pages.flatMap((g) => g.items).flatMap((p) => [...(p.wears ? [{ m: p, photo: p.key ? p : null }] : []), ...(p.pages || []).flatMap((g) => g.b.filter((b) => b.wears).map((b) => ({ m: b, photo: b.photo })))]);
const outfitWith = (q) => { const l = everyModel().filter((x) => x.m.wears.includes(q.id)), x = l.find((y) => y.photo?.key) || l[0]; return x ? { photo: x.photo, wears: x.m.wears, tone: x.m.tone } : null; };
// The big version of a model, for the zoom (twice as many points). It is made once, quietly, while the website is edited
let sharping = false, lastMove = 0;
["pointermove", "pointerdown", "keydown", "wheel"].forEach((k) => addEventListener(k, () => { lastMove = performance.now(); }, { passive: true, capture: true }));
const busy_ = () => performance.now() - lastMove < 3000 || !$("show").hidden || cleaning || drag || editing || writing; // someone works, or looks at the website: the sharpening waits
async function sharpModels() {
  if (sharping || only) return; sharping = true; let was_ = null; const watch = setInterval(() => { const b = Boolean(busy_()); if (b !== was_) CUTOUT.rest?.((was_ = b)); }, 120), free_ = async () => { while (busy_()) await new Promise((ok) => setTimeout(ok, 400)); };
  try {
    for (let n = 0; n < 40; n++) {
      const x = everyModel().find(({ photo: o }) => o?.key && o.k !== "slot" && o.bigOf !== o.key && o.noBig !== o.key && /^[^/]+\/[^/]+$/.test(o.key)); if (!x) break; const o = x.photo, was = o.key, all = (f) => { everyModel().forEach(({ photo: y }) => { if (y?.key === was) f(y); }); steps[at] = JSON.stringify(site); store(); };
      await free_();
      try {
        const c = asCanvas(await loadPhoto(o.hd && o.hdOf === was ? o.hd : was)); if (Math.max(c.width, c.height) >= 2300 || Math.max(c.width, c.height) < 200) { all((y) => { y.noBig = was; }); continue; } // already big
        was_ = null; const b = await CUTOUT.bigger(c, 2, true); await free_(); const key = b && (await saveCanvas(b, 0.9)); all((y) => { if (key) Object.assign(y, { big: key, bigOf: was }); else y.noBig = was; });
      } catch (e) { console.warn(e); all((y) => { y.noBig = was; }); }
    }
  } finally { clearInterval(watch); sharping = false; }
}
// The window: the model on the left, each piece on the right with its sizes; the whole outfit goes in the bag in one click
function openOutfit(p, o, room = "") {
  const list = filled(wearsOf(o), hasPhoto); if (!list.length) return; closeWindow(true);
  const st = { f1: p.f1 || "Inter", f2: p.f2 || "Inter", c1: "#15181a", words: p.words }, rows = [], main = make("button", { type: "button", className: "w_add" }), bag = make("button", { type: "button", className: "w_link", textContent: t("See my bag"), hidden: true });
  const total = () => { const on = rows.filter((r) => r.on()); main.disabled = !on.length; main.replaceChildren(`${t(on.length === rows.length ? "Add the whole outfit" : "Add what is ticked")} · `, make("span", { textContent: money(cents(on.reduce((n, r) => n + priceOf(r.q), 0))) })); };
  const model = make("div", { className: `o_model${o.photo?.key && !o.photo.clear && !o.photo.cut ? " o_full" : ""}` }, pic(o.photo, t("Image"))), kind_ = p.sc || outfitLook().sc || ""; // a photo with its own background fills all its side
  if (o.photo?.big && o.photo.bigOf === o.photo.key) loadPhoto(o.photo.big).then((e) => { const m = model.querySelector("img"); if (m) m.src = e.src; }).catch(() => {}); // the sharp one takes its place as soon as it is there
  const pieces = list.map((q) => {
    const sold = isSold(q), tick = make("input", { type: "checkbox", checked: !sold, disabled: sold, ariaLabel: q.name }), pick = sizePick(q, st), ph = make("button", { type: "button", className: "o_shot", title: t("See the product"), ariaLabel: q.name }, pic(q.front, t("Image"))), vary = varPick(q, st, true, (k) => slideTo(ph.querySelector(":scope>:is(img,video,.hole):not(.going_)"), pic(shotOf(q, k), t("Image"))), (i) => { closeWindow(true); openProduct(i); });
    ph.addEventListener("click", () => { if (shop.host) return; closeWindow(true); openProduct(q.id); }); tick.addEventListener("change", total); rows.push({ q, on: () => tick.checked, pick, vary });
    const row_ = make("div", { className: "o_piece" }, ph, make("div", {}, make("label", { className: "o_name" }, tick, make("b", { textContent: q.name }), priced(q, make("em", { textContent: money(priceOf(q)) }))), ...(sold ? [make("p", { className: "w_sold", textContent: t("Sold out") })] : [...vary.rows, ...(q.sizes.length ? [pick.sizes, pick.miss] : [])])));
    return row_;
  });
  main.addEventListener("click", () => {
    const on = rows.filter((r) => r.on()), ok = on.map((r) => { const a = r.vary.ok(), b = r.pick.has(); return a && b; }); if (!ok.every(Boolean)) return;
    on.forEach((r) => putInBag(r.q.id, r.pick.size() || "", r.vary.text(), r.vary.shot())); main.textContent = `${t("Added")} ✓`; bag.hidden = Boolean(shop.host); win.classList.add("w_done"); setTimeout(() => { win.classList.remove("w_done"); total(); }, 1500);
  }); total(); bag.addEventListener("click", () => { closeWindow(); openBag(p); });
  const shut = make("button", { type: "button", className: "w_shut", ariaLabel: t("Close"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>' }); shut.addEventListener("click", () => closeWindow());
  const card = make("div", { className: "w_card sell", role: "dialog", ariaModal: "true", ariaLabel: t("The outfit") }, model, make("div", { className: "o_side" }, make("h3", { textContent: t(kind_ === "chain" ? "Worn here" : "The outfit") }), make("div", { className: "o_list" }, ...pieces), make("div", { className: "w_buy" }, main, bag)), shut), win = make("div", { className: `win_ w_outfit o_in_${kind_ || "plain"}` }, card);
  win.style.cssText = styleOf(st); win.style.setProperty("--ground", o.tone || room || "#dfe5e8"); if (p.wf) win.style.setProperty("--hand", family(p.wf)); win.addEventListener("pointerdown", (e) => { if (e.target === win) closeWindow(); });
  (shop.host || $("show")).append(win); win.getBoundingClientRect(); win.classList.add("on"); shut.focus({ preventScroll: true });
}
const outfitLook = () => { const s = site.pages.flatMap((g) => g.items).find((p) => p.k === "scene" || p.k === "grid"); return { f1: s?.f1, f2: s?.f2, wf: s?.wf, sc: s?.sc || "" }; };
// In the side bar, like the models of the runway: hat, top, trousers, shoes, each with all the settings of its product
const wornRows = (x) => {
  const done = () => { redrawAll(); keep(); $("pop").dataset.key = ""; refresh(); };
  return make("div", { className: "worn_" }, make("p", { className: "hint", textContent: t("People see them when they click on the model.") }), ...KINDS.map((k) => {
    const q = wornAs(x, k), pick_ = select([["", "None"], ...site.products.map((y) => [y.id, y.name])], q?.id || "", (v) => { wearsOf(x).forEach((y) => { y.type = kindIn(x, y); }); x.wears = (x.wears || []).filter((i) => i !== q?.id && i !== v); if (v) { productOf(v).type = k; x.wears.push(v); } done(); });
    return itemRow(q?.front, t(KIND_NAMES[k]), q ? q.name : "", openWear === k, (o) => { if (o) openWear = k; else if (openWear === k) openWear = null; }, () => [row(t("Product"), pick_), ...(q ? productFields(q, "look") : [word(t("New product"), () => { wear(x, k); done(); })])]);
  }));
};
function wornAgain() { // the small window follows what was changed, but never while someone writes in it
  const e = $("pop").querySelector(".outbar_"); if (!e?.again || (e.contains(document.activeElement) && document.activeElement.matches("input:not([type=checkbox]),textarea,select"))) return; e.again();
}
function swapWorn(x, a, b) { // a photo pulled on another place: the two change places
  wearsOf(x).forEach((q) => { q.type = kindIn(x, q); }); const p = wornAs(x, a), o = wornAs(x, b), names = [t(KIND_NAMES[a]), t(KIND_NAMES[b])]; if (!p) return;
  p.type = b; if (o) o.type = a; if (p.name === names[0]) p.name = names[1]; if (o && o.name === names[1]) o.name = names[0]; redrawAll(); keep(); $("pop").dataset.key = ""; refresh();
}
// ----- In the editor: which clothes are on this model -----
function outfitBar(x, after) {
  const box = make("div", { className: "outbar_" }), draw = () => {
    box.replaceChildren(make("div", { className: "bar_ many_" }, ...sortable(KINDS.map((k) => wearBox(null, x, k)), (i) => Boolean(wornAs(x, KINDS[i])), (a, b) => swapWorn(x, KINDS[a], KINDS[b])))); box.dataset.worn = x.wears?.length || ""; // hat, top, trousers, shoes: a photo in each
  }; draw(); box.again = () => { const top_ = $("pop").scrollTop; draw(); $("pop").scrollTop = top_; }; return box;
}
const bigDemo = (d) => { const m = /^runway:models\/([12478])\.webp$/.exec(d); return m ? { big: `templates/runway/models/${m[1]}-big.webp`, bigOf: demoPhoto(d).key } : {}; };
// The pages of the notebook of a template: numbers become its products, words are written down, photos are in the example only
function templateBook(p, products, demo) {
  const rows_ = (i) => { let n = 1, w = 0; for (const x of products[i].name.split(" ")) { if (w && w + 1 + x.length > 14) { n++; w = x.length; } else w += (w ? 1 : 0) + x.length; } return n; }; // how many lines a name takes
  p.pages = p.pages.map((g) => ({ ...g, id: newId(), b: g.b.map((b) => { const n = { ...b, id: newId() }; if (b.under !== undefined) { n.y = b.y + rows_(b.under) * 40; delete n.under; } if (b.q !== undefined) n.q = products[b.q].id; if (b.wears) n.wears = b.wears.map((i) => products[i].id); if (b.say) { n.key = `n:${n.id}`; p.words = { ...p.words, [n.key]: t(b.say) }; if (b.size) p.ts = { ...p.ts, [n.key]: { size: b.size } }; delete n.say; delete n.size; } if (b.demo) { if (demo) n.photo = { ...demoPhoto(b.demo), ...bigDemo(b.demo) }; delete n.demo; } return n; }) }));
}
