// ---------- The colours and the other choices of a product: next to each other; a click on one opens it just under ----------
// Each one can have its image: when people choose it, this image slides in, on the same page
let linking = null; // the choice that is open
const choicesAgain = (but) => document.querySelectorAll(".vars_").forEach((b) => b !== but && b.again?.());
function varFields(q) {
  const box = make("div", { className: "vars_" }), soon = () => { redrawAll(); keepSoon(); }, done = () => { redrawAll(); keep(); fill(); choicesAgain(box); };
  const typed = (value, holder, label, then) => { const i = change(make("input", { value, placeholder: holder, maxLength: 30, ariaLabel: label }), then); i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") i.blur(); }); i.addEventListener("change", () => choicesAgain(box)); return i; };
  const seen = (o) => { const other = o.go?.[0] === "#" && productOf(o.go.slice(1)); return other ? other.front : o.go ? shotOf(q, o.go) : null; };
  const addTo = (v) => { const h = HUES.find(([, x]) => !v.list.some((o) => o.hex === x)) || ["", "#888888"], o = v.c ? { n: h[0] && t(h[0]), hex: h[1], go: "" } : { n: "", go: "" }; v.list.push(o); linking = o; done(); if (!v.c) box.querySelector(".vopen_ input")?.focus({ preventScroll: true }); };
  const open_ = (v, o) => { // what is just under: its colour, its name, its image
    const c = v.c && make("input", { type: "color", value: o.hex || "#ffffff", ariaLabel: t("Colour") }); if (c) { c.addEventListener("input", () => { o.hex = c.value; soon(); const i = box.querySelector(".vtile_[aria-expanded=true] i"); if (i) i.style.background = c.value; }); c.addEventListener("change", () => choicesAgain(box)); }
    const name = typed(o.n, t(v.c ? "Name of the colour" : "Cotton, long, logo…"), t("Name"), (x) => { o.n = x; soon(); const e = box.querySelector(".vtile_[aria-expanded=true] span"); if (e) e.textContent = x || "…"; });
    const one = (s, go, label) => { const b = make("button", { type: "button", className: "vimg_", title: label, ariaLabel: label, ariaPressed: String((o.go || "") === go) }); if (s?.key) b.append(pic(s, "")); else b.innerHTML = svg("less"); b.append(make("small", { textContent: label })); b.addEventListener("click", () => { o.go = go; done(); }); return b; };
    const add = make("button", { type: "button", className: "vimg_ vplus_", title: t("Add a photo"), innerHTML: svg("more") }, make("small", { textContent: t("New_") })); add.addEventListener("click", () => pick("image", (m) => { const k = freeShot(q); putShot(q, k, photoOf(m)); o.go = k; redrawAll(); keep(); refresh(); choicesAgain(); }, true));
    const other = o.go?.[0] === "#" && productOf(o.go.slice(1));
    return make("div", { className: "vopen_" }, make("div", { className: "vline_" }, c ? make("label", {}, make("span", { textContent: t("Colour") }), c) : null, make("label", {}, make("span", { textContent: t("Name") }), name)),
      make("span", { className: "vsay_", textContent: t(v.c ? "Its image: it slides in when people click this colour" : "Its image: it slides in when people click this choice") }), make("div", { className: "vimgs_" }, one(null, "", t("None")), other ? one(other.front, o.go, other.name) : null, ...shotsOf(q).map(({ i, k, s }) => one(s, k, shotName(i))), add),
      word(t(v.c ? "Delete this colour" : "Delete this choice"), () => { v.list.splice(v.list.indexOf(o), 1); linking = null; if (!v.list.length) q.vars = q.vars.filter((x) => x !== v); if (!q.vars.length) delete q.vars; done(); }, "vdel_"));
  };
  const tile = (v, o) => { const s = seen(o), b = make("button", { type: "button", className: `vtile_${v.c ? "" : " vword_"}`, ariaExpanded: String(linking === o), title: o.n || "" }, v.c ? make("i", { style: `background:${o.hex || "#ffffff"}` }) : null, make("span", { textContent: o.n || "…" }), s?.key ? pic(s, "") : null); b.setAttribute("aria-expanded", String(linking === o)); b.addEventListener("click", () => { linking = linking === o ? null : o; fill(); }); return b; };
  const fill = () => {
    const vars = q.vars || [];
    box.replaceChildren(...vars.map((v) => {
      const plus = make("button", { type: "button", className: `vtile_ vplus_${v.c ? "" : " vword_"}`, title: t(v.c ? "Add a colour" : "Add a choice"), innerHTML: svg("more") }, make("span", { textContent: t("Add") })); plus.addEventListener("click", () => addTo(v)); const now = v.list.find((o) => o === linking);
      return make("div", { className: "vgroup_" }, v.c ? make("div", { className: "vhead_" }, make("b", { textContent: t("Colours") })) : make("div", { className: "vhead_" }, typed(v.n, t("Material, length, print…"), t("Name of the choice"), (x) => { v.n = x; soon(); }), iconButton("bin", t("Delete"), () => { q.vars = q.vars.filter((x) => x !== v); if (!q.vars.length) delete q.vars; done(); })),
        make("div", { className: "vtiles_" }, ...v.list.map((o) => tile(v, o)), plus), now ? open_(v, now) : v.list.length ? make("p", { className: "vsay_", textContent: t(v.c ? "Click a colour to change it or give it an image." : "Click a choice to change it or give it an image.") }) : null);
    }), make("div", { className: "chips_" }, ...[vars.some((v) => v.c) ? null : ["Colours", () => { const o = { n: t("Black"), hex: "#15181a", go: q.front?.key ? "front" : "" }; q.vars = [{ id: newId(), n: t("Colour"), c: 1, list: [o] }, ...(q.vars || [])]; linking = o; done(); }], ["Another choice (material, length…)", () => { const o = { n: "", go: "" }; q.vars = [...(q.vars || []), { id: newId(), n: "", list: [o] }]; linking = o; done(); }]].filter(Boolean).map(([l, f]) => { const b = make("button", { type: "button", innerHTML: svg("more") }, make("span", { textContent: t(l) })); b.addEventListener("click", f); return b; })));
  };
  fill(); box.again = () => { if (!(box.contains(document.activeElement) && document.activeElement.matches("input"))) fill(); }; return make("div", {}, box);
}
const varBar = (q) => (isOff(q, "vars") ? null : make("div", { className: "varbar_" }, varFields(q)));
// The + next to the colours, on the page itself
function colourFromPage(e) {
  const b = e.target.closest(".addcolour_"); if (!b) return false; e.preventDefault(); const q = productOf(b.dataset.of), id_ = b.closest("[data-id]").dataset.id, v = q?.vars?.find((x) => x.id === b.dataset.v); if (!v) return true;
  const h = HUES.find(([, x]) => !v.list.some((o) => o.hex === x)) || ["", "#888888"], o = v.c ? { n: h[0] && t(h[0]), hex: h[1], go: "" } : { n: t("Choice"), go: "" }; v.list.push(o); linking = o; popOpen.add("vars"); redrawAll(); keep(); chosen = [id_]; inner = null; $("pop").dataset.key = ""; refresh(); return true;
}
// On the page where people order: a click on the sizes or on the colours opens them in the small window
function choiceBars(list, made_) {
  const p = list.length === 1 && list[0], q = p && ["buy", "dish"].includes(p.k) && nowProduct(), piece = inner?.piece || "", size = /^sizes/.test(piece) || /:size:/.test(inner?.tx || ""), vary = /^var/.test(piece); if (!q || (inner && !size && !vary)) return made_;
  const flat = made_.flat().filter(Boolean), has = (c) => flat.some((n) => n.matches?.(c)), out = [...made_], put = (n, open) => { if (n) { if (open) n.dataset.show = 1; out.push(n); } };
  if (!vary && !has(".sizebar_") && !q.plate) put(sizeBar(q)); if (!size && !has(".varbar_") && (vary || !q.plate)) put(varBar(q), vary || linking); return out;
}
