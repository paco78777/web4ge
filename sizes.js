// ---------- The sizes of a product: one box for each, a + for another one, and ready lists ----------
const SIZE_SETS = [["Clothes_", ["S", "M", "L", "XL", "2XL"]], ["Trousers_", ["36", "38", "40", "42", "44", "46"]], ["Shoes_", ["38", "39", "40", "41", "42", "43", "44"]], ["One size", ["TU"]]], SIZE_WORDS_ = ["2XS", "XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
function nextSize(l) { // what probably comes after
  const a = l.at(-1), b = l.at(-2), n = Number(a), i = SIZE_WORDS_.indexOf(a); let v = i > -1 ? SIZE_WORDS_[i + 1] : a && !Number.isNaN(n) ? String(n + (b && !Number.isNaN(Number(b)) && n > Number(b) ? n - Number(b) : 1)) : l.length ? "" : "S"; if (!v || l.includes(v)) { v = t("Size_"); for (let k = 2; l.includes(v); k++) v = `${t("Size_")} ${k}`; } return v;
}
const outsAgain = (q) => { q.out = (q.out || []).filter((x) => q.sizes.includes(x)); if (!q.out.length) delete q.out; document.querySelectorAll(`[data-outs="${q.id}"]`).forEach((e) => { e.replaceChildren(...outChips(q)); e.parentElement.hidden = !q.sizes.length; }); };
function sizeBoxes(q) {
  const box = make("div", { className: "sizeboxes_" }), show = (end) => { outsAgain(q); redrawAll(); end ? keep() : keepSoon(); }, draw = (focus) => {
    const all = q.sizes.map((s, i) => {
      const inp = make("input", { value: s, maxLength: 16, ariaLabel: `${t("Size_")} ${i + 1}` }), fit = () => { inp.style.width = `${Math.max(3, inp.value.length + 1.5)}ch`; }; fit(); inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); inp.blur(); } });
      inp.addEventListener("input", () => { fit(); const v = inp.value.trim(), was = q.sizes[i]; if (!v || q.sizes.some((x, k) => k !== i && x === v)) return; if (q.out) q.out = q.out.map((x) => (x === was ? v : x)); q.sizes[i] = v; show(); });
      inp.addEventListener("change", () => { if (!inp.value.trim()) q.sizes.splice(i, 1); show(true); draw(); });
      const off = make("button", { type: "button", className: "szoff_", title: t("Delete"), ariaLabel: `${t("Delete")} ${s}`, innerHTML: svg("shut") }); off.addEventListener("click", () => { q.sizes.splice(i, 1); show(true); draw(); }); return make("span", { className: "szbox_" }, inp, off);
    });
    const plus = make("button", { type: "button", className: "szplus_", title: t("Add a size"), ariaLabel: t("Add a size"), innerHTML: svg("more") }); plus.addEventListener("click", add);
    box.replaceChildren(make("p", { className: "vsay_", textContent: t("Click a box to write in it, + to add one.") }), make("div", { className: "szrow_" }, ...all, plus), make("div", { className: "szsets_" }, make("span", { textContent: t("Ready lists:") }), ...SIZE_SETS.map(([n, l]) => { const b = make("button", { type: "button", textContent: t(n), title: l.join(" ") }); b.addEventListener("click", () => { q.sizes = l.map((x) => (x === "TU" ? t("One size") : x)); show(true); draw(); }); return b; })));
    if (focus) { const i = box.querySelectorAll("input"), last = i[i.length - 1]; last?.focus({ preventScroll: true }); last?.select(); }
  };
  function add() { q.sizes = [...q.sizes, nextSize(q.sizes)]; show(true); draw(true); }
  draw(); return box;
}
const sizeBar = (q) => (isOff(q, "sizes") ? null : make("div", { className: "sizebar_" }, sizeBoxes(q)));
// The + at the end of the sizes, on the page itself
function sizeFromPage(e) {
  const b = e.target.closest(".addsize_"); if (!b) return false; e.preventDefault(); const q = productOf(b.dataset.of), id_ = b.closest("[data-id]").dataset.id; if (!q) return true;
  q.sizes = [...q.sizes, nextSize(q.sizes)]; const key = `p:${q.id}:size:${q.sizes.length - 1}`; redrawAll(); keep(); chosen = [id_]; inner = { id: id_, tx: key, ts: "sizes" }; $("pop").dataset.key = ""; refresh(); const w = $("pop").querySelector(".words_"); w?.focus({ preventScroll: true }); w?.select(); return true;
}
