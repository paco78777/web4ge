// ---------- The popup, put in order: a title, then one block for each subject, always in the same order ----------
const popOpen = new Set(); // the blocks that people unfolded
const shut_ = () => { const b = iconButton("shut", t("Close"), () => choose([])); b.classList.add("pshut_"); return b; }; // it closes, and nothing is selected any more
function orderPopup(list, nodes) {
  const one = list.length === 1 && list[0], bars = nodes.flat().filter((n) => n && n.nodeType === 1), m = (cls, ...kids) => make("div", { className: cls }, ...kids);
  const q = inner?.product && productOf(inner.product), name = inner?.shot !== undefined ? `${t("Image")} ${inner.shot + 1}` : inner?.side ? smName() : inner?.mi ? t("Link_") : inner?.arrow ? t("Arrow") : inner?.tx ? t("Text") : inner?.piece && !q ? t("Element") : q ? q.name : inner?.pic !== undefined && one ? picName(one, inner.pic) : inner?.look !== undefined && one ? `${t("Model")} ${inner.look + 1}` : one ? t(titleOf(one) || "") || nameOf(one) : t("{n} parts selected", { n: list.length });
  const got = { words: [], text: [], images: [], count: [], price: [], more: [], act: [], layer: [], window: [], colour: [], tint: [] }, head = [], plain = (n) => /^(bar_\s*(crowd_)?)$/.test(n.className.trim());
  const title_ = (b) => b.title || b.ariaLabel || "", isHead = (b) => b.matches?.("button.icon") && [t("Duplicate"), t("Delete")].includes(title_(b));
  const sort = (bar) => { // the pieces of a line go to their block
    const kids = [...bar.children], left = []; let textRow = bar.querySelector(":scope>.pick_") ? [] : null;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i];
      if (isHead(k)) { head.push(k); continue; }
      if (k.matches(".bookin_")) { got.images.push(k); continue; } if (k.matches(".booktools_")) { got.count.push(k); continue; }
      if (k.matches(".lab_") && kids[i + 1]?.matches(".icon") && kids[i + 2]?.matches(".count_")) { got.count.push(m("pline_", k, m("pstep_", kids[i + 1], kids[i + 2], kids[i + 3]))); i += 3; continue; }
      if (k.matches(".say_")) { const w = k.textContent; if (w === t("Behind") || w === t("In front")) got.layer.push(k); else if (bar.matches(".crowd_") && w === t("More photos of this product")) got.images.push(k); else got[bar.matches(".crowd_") ? "count" : "act"].push(k); continue; }
      if (textRow && k.matches(".pick_,.icon,input,.tog,.opts")) { textRow.push(k); continue; }
      if (k.matches("label.lab_")) { got.colour.push(k); continue; }
      left.push(k);
    }
    if (textRow?.length) { const colour = textRow.find((x) => x.matches("[type=color]")), [pick, less, size, more, ...rest] = textRow.filter((x) => x !== colour); got.text.push(m("prow_", ...[pick, colour].filter(Boolean)), m("prow_", m("pstep_", less, size, more), m("pbiu_", ...rest.filter((x) => x.matches(".tog"))), ...rest.filter((x) => !x.matches(".tog")))); }
    if (left.length) got.more.push(m("pmix_", ...left));
  };
  for (const n of bars) {
    if (n.matches(".wbar_,.netbar_")) got.words.push(n);
    else if (n.matches(".many_")) got.images.unshift(n);
    else if (n.matches(".tell")) { const at = got.images.findIndex((x) => x.matches(".many_")); if (at > -1) got.images.splice(at + 1, 0, n); else got.more.push(n); }
    else if (n.matches(".pricebar_")) got.price.push(n);
    else if (n.matches(".piecebar_")) got.piece = [n];
    else if (n.matches(".bitpic_")) got.bitpic = [n];
    else if (n.matches(".decos_")) got.hold = [n];
    else if (n.matches(".placebar_")) got.place = [n];
    else if (n.matches(".varbar_")) got.vars = [n];
    else if (n.matches(".sizebar_")) got.sizes = [n];
    else if (n.matches(".outbar_")) got.outfit = [n];
    else if (n.matches(".cornerbar_")) got.corners = [n];
    else if (n.matches(".seebar_")) got.see = [n];
    else if (n.matches(".borderbar_")) got.edge = [n];
    else if (n.matches(".tabbar_")) got.table = [n];
    else if (n.matches(".btncol_")) got.btncol = [n];
    else if (n.matches(".slook_")) got.slook = [n];
    else if (n.matches(".shotbar_,.sldbar_")) got.hold = [n];
    else if (n.matches(".shown_")) got.window.push(n);
    else if (n.matches(".ground_bar")) got.tint.push(n);
    else if (n.matches(".cellbar_")) { const b = [...n.querySelectorAll(":scope>button")]; got.colour.push(...n.querySelectorAll(":scope>label")); if (b.length) got.colour.push(m("pbtns_", ...b)); }
    else if (plain(n)) sort(n);
    else got.more.push(n);
  }
  const block = (key, title, kids, folds) => {
    const list_ = kids.filter(Boolean); if (!list_.length) return null;
    if (!folds) return make("section", { className: `pblock_ p_${key}` }, title ? make("h4", { textContent: t(title) }) : null, ...list_);
    const d = make("details", { className: `pblock_ p_${key}`, open: popOpen.has(key) }, make("summary", {}, make("span", { textContent: t(title) }), make("i", { className: "tip", innerHTML: svg("down") })), ...list_); d.addEventListener("toggle", () => { d.open ? popOpen.add(key) : popOpen.delete(key); drawOver(); setTimeout(drawOver, 180); setTimeout(drawOver, 420); }); return d;
  };
  const cells = got.colour.filter((x) => x.matches("label")), btns = got.colour.filter((x) => !x.matches("label")), many = got.tint.reduce((n, g) => n + g.querySelectorAll(".gcell_").length, 0) + cells.length;
  const wear = got.images.length && bars.some((n) => n.matches(".wear_")); if (wear) { got.more.push(...got.images); got.images = []; } // the clothes of a model stay with their title
  const out = [
    make("header", { className: "phead_" }, make("strong", { textContent: name }), m("pacts_", ...head, shut_())),
    block("place", "", got.place || []), block("words", "", got.words), block("bitpic", "Image", got.bitpic || []), block("hold", "", got.hold || []), block("text", "", got.text), block("btncol", "Colours", got.btncol || []), block("see", "", got.btncol ? got.see || [] : []), block("slook", "", got.slook || []), block("images", "Images", got.images), block("piece", got.words.length || got.images.length ? "This element" : "", got.piece || []), block("count", "", got.count),
    block("outfit", "Its outfit", got.outfit || [], !got.outfit?.[0].dataset.worn), block("corners", "Shape_", got.corners || []), block("edge", "Border", got.edge || [], !got.corners), block("table", "", got.table || []), block("price", "Price", got.price), block("sizes", "Sizes", got.sizes || []), block("vars", "Colours and other choices", got.vars || [], !got.vars?.[0].dataset.show), block("more", "", got.more), block("window", "In its window", got.window, true),
    block("see", "", got.btncol ? [] : got.see || []),
    block("act", "", [got.act.length ? m("pbtns_", ...got.act) : null, got.layer.length ? m("pline_", make("span", { className: "lab_", textContent: t("Layer") }), m("pbtns_ ptwo_", ...got.layer)) : null, one && !inner && !inStudio() ? word(t("See the layers"), openLayers, "say_") : null, list.length > 1 && !inStudio() && !isPhone() ? word(t("Put in the same layer"), () => { openMain = "Layers"; layJoin(list); }, "say_") : null]),
    block("colour", got.slook ? "SM_icon" : "Colours", [cells.length ? m("pcells_", ...cells) : null, ...btns, ...got.tint], many > 4),
  ].filter(Boolean);
  // What opens under a button (a link, a list) stays under the buttons
  const under = out.find((x) => x.matches(".p_more")), acts = out.find((x) => x.matches(".p_act")); if (under && acts) { const o = [...under.children].filter((x) => x.matches(".linkbar_,.menubox_")); const words_ = out.find((x) => x.matches(".p_text")); o.forEach((x) => { if (!x.matches(".mlist_") || !words_) return acts.append(x); out.splice(out.indexOf(words_) + 1, 0, make("section", { className: "pblock_ p_mlist" }, x)); }); if (!under.children.length) out.splice(out.indexOf(under), 1); }
  return out;
}
