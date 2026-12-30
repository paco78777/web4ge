// ---------- The thank you pages. Each shop has its own: an invitation, a kitchen ticket, a sign on the counter, a letter, a label, a race number, a road sign, a gift box ----------
// p.look says which one. They fill the screen, whatever was bought
const THX_ = { stage: "Fashion show", receipt: "Kitchen ticket", easel: "Counter sign", letter: "Notebook letter", label: "Hanging label", bib: "Race number", sign: "Road sign", gift: "Gift box", steam: "Steamy mirror", air: "End of the programme", post: "Postcard", signs: "Field of signs", slab: "Tall card", moon: "Moon and clouds", pets: "Hungry pets", museum: "Night at the museum", house: "Painted room", posy: "Photos in little piles", tape: "Books in a fan", farm: "Circle of photos", manga: "Volumes and speed lines", hot: "Hill of chillies", tea: "Actor and tea", gym: "On the gym floor", lens: "Glasses in a row", wick: "By candlelight", clay: "Clay and sand", paper: "Photo in watercolour", mobil: "Phones on wires", ordi: "Windows on a desktop", belt: "Blue card on graph paper", sunny: "Photos on red", meuble: "Sofas on cut paper", homme: "Bottles that float", femme: "Bottles that fall", fruit: "Fruit that lands", tapis: "Photos on pins", street: "Posters on a wall" };
const isThx = (p) => p.k === "thanks" && Boolean(THX_[p.look]);
// d: { name, phone, lines: [{ name, small, price, photo }], hi, call, after, sums: [nodes], more: node, extra }. The same drawing serves the editor and the first template
function thanksPicture(box, look, d) {
  const el = (cls, ...kids) => { const e = document.createElement("div"); e.className = cls; e.append(...kids.filter((k) => k != null)); return e; }, five = d.lines.slice(0, look === "letter" ? 3 : look === "gift" ? 3 : 4);
  const hook = '<svg class="tx_hook" viewBox="0 0 200 84" aria-hidden="true"><path d="M100 52V24q0-15 13-15 12 0 12 12M100 48 18 80h164L100 48"/></svg>';
  const goods = el("tx_goods", ...five.map((l, i) => { const f = el("tx_item"); if (look === "label") f.innerHTML = hook; if (typeof BOOK3 !== "undefined" && BOOK3.looks.includes(look) && l.photo) { f.classList.add("tx_book"); f.append(book3(l.photo, { title: String(l.name?.textContent ?? l.name ?? ""), t: BOOK3.thin.includes(look) ? 0.105 : 0.12, float: 1 })); } else f.append(l.photo); f.style.setProperty("--i", i); return f; })); goods.dataset.n = five.length;
  const list = document.createElement("ul"); list.className = "tx_list"; d.lines.forEach((l) => { const li = document.createElement("li"), a = document.createElement("span"); a.append(l.name, l.small || ""); li.append(a, l.price); list.append(li); });
  const ink = el("tx_ink", d.hi, d.call, d.after, list, el("tx_sums", ...d.sums), d.more), card = el("tx_card", ink), back = el("tx_back", ...["d1", "d2"].map((c) => Object.assign(document.createElement("i"), { className: c })));
  if (look === "stage") back.append(Object.assign(document.createElement("b"), { className: "tx_word", textContent: d.word, ariaHidden: "true" }));
  if (look === "bib") { const n = el("tx_num"); n.textContent = String(d.count).padStart(2, "0"); ink.prepend(n); card.append(...[0, 1, 2, 3].map((i) => el(`tx_pin p${i}`))); }
  if (look === "sign") card.prepend(el("tx_post"), el("tx_post two"));
  if (look === "label") card.prepend(el("tx_string"));
  if (look === "steam") { const s = el("tx_steam"); s.textContent = d.hi.textContent; s.setAttribute("aria-hidden", "true"); back.append(s); requestAnimationFrame(() => { const r = (box.closest(".tiny") ? 300 : 660) / s.scrollWidth; if (r < 1) s.style.fontSize = `${parseFloat(getComputedStyle(s).fontSize) * r}px`; }); }
  if (look === "air") { const w = el("tx_air"), c = el("tx_card_", Object.assign(document.createElement("b"), { textContent: d.hi.textContent })); c.setAttribute("aria-hidden", "true"); w.append(TV_.set({ w: 630, h: 430, tone: "#b9e8b4", photo: c })); back.append(w); }
  if (look === "post") { const s = el("tx_stamp", d.stamp), m = el("tx_mark"), y = new Date(); m.textContent = `${y.getDate()}.${y.getMonth() + 1}.${y.getFullYear()}`; card.append(m, s); }
  if (look === "receipt") back.append(el("tx_slot"));
  if (look === "gift") { const g = el("tx_gift", el("tx_lid"), el("tx_box")); goods.prepend(g); }
  box.classList.add("thx_", `t_${look}`); box.append(back, goods, card);
  // What is long gets a little smaller, so that all of it is seen
  const fit = () => { if (box.closest(".tiny") || !card.clientHeight) return; ink.style.zoom = 1; const s = getComputedStyle(card), H = card.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom); if (ink.offsetHeight > H + 1) ink.style.zoom = Math.max(0.5, H / ink.offsetHeight).toFixed(3); };
  requestAnimationFrame(fit); document.fonts?.ready.then(fit);
}
if (typeof LIVE !== "undefined") { // in the editor and on the websites
  const plain_ = LIVE.thanks;
  LIVE.thanks = (p, box, live) => {
    if (!isThx(p)) return plain_(p, box, live);
    const first = nowProduct(), o = (live && shop.order) || { lines: first ? [{ id: first.id, size: first.sizes?.[1] || "", count: 1 }] : [], who: { name: "Amal", phone: "22 333 444" } }, lines = o.lines.filter((l) => productOf(l.id)), n = o.who.name.trim().split(/\s+/)[0];
    box.style.cssText += `;${styleOf(p)};--room:${p.fix || p.bg || "#e6e6ea"};--paper_:${p.paper || "#ffffff"};--c2:${p.c2 || "#15181a"}`; if (p.wf) box.style.setProperty("--hand", family(p.wf)); if (p.cover) box.style.setProperty("--cover", p.cover);
    const more = said(p, "button", "Keep shopping", { type: "button", className: "tx_more" }); more.addEventListener("click", () => live && openShow(0));
    thanksPicture(box, p.look, {
      hi: said(p, "h2", "Thank you, {n}.", { className: "tx_hi", textContent: words(p, "Thank you, {n}.").replace("{n}", n) }), word: words(p, "Thank you, {n}.").split(/[,،\s]/)[0], count: lines.reduce((k, l) => k + l.count, 0),
      call: make("p", { className: "tx_call" }, said(p, "span", "We will call you on"), " ", tx(p, make("bdi", { dir: "ltr", textContent: o.who.phone }), "phone")), after: said(p, "p", "to confirm your order. You pay on delivery.", { className: "tx_after" }),
      lines: lines.map((l) => { const q = productOf(l.id); return { photo: pic(linePhoto(l, q), ""), name: tx(p, make("b", { textContent: q.name }), `p:${l.id}:name`, "name"), small: make("small", { textContent: lineSays(l, l.count > 1 ? ` × ${l.count}` : "") }), price: make("span", { textContent: money(cents(priceOf(q) * l.count)) }) }; }), sums: sums(o.lines, p), more, stamp: p.look === "post" ? (p.pics?.[0]?.key ? pic(p.pics[0], "") : make("i")) : null,
    });
    if (live) box.classList.add("tx_in"); return {};
  };
}
