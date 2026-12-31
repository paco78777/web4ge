"use strict";
// ---------- Ready order forms, in "Insert": cash on delivery, card, or both. The customer fills it in and the order goes to the dashboard ----------
// p.pay: cash, card or both; p.pid: one product, or nothing: the customer chooses. site.paylink: the payment page of the shop (its bank or its payment service)
// The number of a card is never asked here: the customer pays on the page of the bank
Object.assign(WORDS, {
  "Forms": ["Formulaires", "النماذج"], "Order form": ["Formulaire de commande", "نموذج الطلب"], "OF_cash": ["Paiement à la livraison", "الدفع عند التسليم"], "OF_card": ["Paiement par carte", "الدفع بالبطاقة"], "OF_both": ["Livraison ou carte", "عند التسليم أو بالبطاقة"],
  "How do you want to pay?": ["Comment voulez-vous payer ?", "كيف تريد الدفع؟"], "Cash on delivery": ["À la livraison", "عند التسليم"], "By card": ["Par carte", "بالبطاقة"], "Product_": ["Produit", "المنتج"], "Quantity_": ["Quantité", "الكمية"],
  "You pay on delivery.": ["Vous payez à la livraison.", "تدفع عند التسليم."], "OF_link": ["Après la commande, la page de paiement sécurisée s’ouvre.", "بعد الطلب، تُفتح صفحة الدفع الآمنة."], "OF_open": ["Payez sur la page sécurisée qui s’est ouverte.", "ادفع في الصفحة الآمنة التي فُتحت."], "OF_nolink": ["La boutique vous envoie un lien de paiement sécurisé.", "يرسل لك المتجر رابط دفع آمنًا."],
  "Payment": ["Paiement", "الدفع"], "The customer chooses": ["Le client choisit", "العميل يختار"], "Your payment link": ["Votre lien de paiement", "رابط الدفع الخاص بك"], "OF_hint": ["Le lien donné par votre banque ou votre service de paiement. Sans lien, vous l’envoyez vous-même au client.", "الرابط الذي يعطيه بنكك أو خدمة الدفع. بدون رابط، ترسله بنفسك إلى العميل."],
  "OF_bad": ["Le lien doit commencer par https://", "يجب أن يبدأ الرابط بـ https://"], "Card, not paid yet": ["Carte, pas encore payé", "بطاقة، لم تُدفع بعد"],
});
Object.assign(ENGLISH_, { OF_cash: "Cash on delivery", OF_card: "Card payment", OF_both: "Delivery or card", Product_: "Product", Quantity_: "Quantity", OF_link: "After the order, the secure payment page opens.", OF_open: "Pay on the secure page that has opened.", OF_nolink: "The shop sends you a secure payment link.", OF_hint: "The link given by your bank or your payment service. Without a link, you send it to the customer yourself.", OF_bad: "The link must start with https://" });
{
  const payUrl = () => { try { const u = new URL(site.paylink); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
  LIVE.payform = (p, box, live) => {
    const list = site.products.filter((q) => !isSold(q)), all = list.length ? list : site.products, fixed = all.find((q) => q.id === p.pid); let q = fixed || all[0], count = 1, how = p.pay === "card" ? "card" : "cash", size = null;
    box.classList.add("sell", "payform_"); if (p.solid !== 0) box.classList.add("solid"); const bg_ = HEX.test(p.bg) ? p.bg : "#ffffff", ink_ = HEX.test(p.c1) ? p.c1 : "#15181a", seen_ = Math.abs(lightIs_(bg_) - lightIs_(ink_)) > 0.32 ? p : { ...p, c1: lightIs_(bg_) > 0.5 ? "#15181a" : "#ffffff" }; // words of the colour of their paper cannot be read
    box.style.cssText += `;${styleOf(seen_)};background:${p.bg || "#ffffff"}`;
    const top = make("div", { className: "ofm_top" }), sums_ = () => box.querySelector(".sums")?.replaceChildren(...sums(lines(), p)), lines = () => (q ? [{ id: q.id, size: size?.size?.() || "", opt: "", shot: "", count }] : []);
    const choose_ = make("select", { ariaLabel: t("Product_") }, ...all.map((x) => make("option", { value: x.id, textContent: x.name }))); choose_.addEventListener("input", () => { q = all.find((x) => x.id === choose_.value); fill(); sums_(); });
    const n = make("b", { textContent: "1" }), step = (by, label, sign) => { const b = make("button", { type: "button", ariaLabel: t(label), textContent: sign }); b.addEventListener("click", () => { count = Math.max(1, Math.min(99, count + by)); n.textContent = count; sums_(); }); return b; };
    function fill() {
      if (!q) return top.replaceChildren(make("p", { textContent: t("Product_") })); size = q.sizes?.length ? sizePick(q, p) : null; size?.sizes.addEventListener("click", () => requestAnimationFrame(sums_));
      top.replaceChildren(make("div", { className: "ofm_one" }, make("div", { className: "ofm_pic" }, pic(q.front, q.name)), make("div", {}, fixed || all.length < 2 ? make("strong", { textContent: q.name }) : choose_, make("span", { className: "ofm_price", textContent: money(priceOf(q)) })), make("div", { className: "many_of" }, step(-1, "Less", "−"), n, step(1, "More", "+"))), ...(size ? [size.sizes, size.miss] : []));
    }
    fill(); const note = make("p", { className: "ofm_note" }), tell = () => { note.textContent = how === "cash" ? words(p, "You pay on delivery.") : t(payUrl() ? "OF_link" : "OF_nolink"); };
    const form = orderForm(p, lines, live, (who) => { const u = how === "card" && payUrl(); if (u) open(u, "_blank", "noopener"); thankYou(lines(), { ...who, pay: how }, false); }, () => Boolean(q) && (!size || size.has())), send = form.querySelector(".add");
    form.querySelector(":scope>p:last-child")?.replaceWith(note);
    if (p.pay === "both") { const ways = make("div", { className: "ofm_ways", role: "radiogroup", ariaLabel: t("How do you want to pay?") }, ...[["cash", "Cash on delivery"], ["card", "By card"]].map(([k, l]) => { const b = make("button", { type: "button", role: "radio", ariaChecked: String(k === how), textContent: t(l) }); b.addEventListener("click", () => { how = k; [...ways.children].forEach((x) => x.setAttribute("aria-checked", String(x === b))); tell(); }); return b; })); send.before(make("p", { className: "ofm_ask", textContent: t("How do you want to pay?") }), ways); }
    tell(); box.append(said(p, "h3", "Order now"), top, form); return {};
  };
  // The thank-you page says how this customer pays
  const thx_ = LIVE.thanks; LIVE.thanks = (p, box, live, ...more) => {
    const r = thx_(p, box, live, ...more); if (live && shop.order?.who.pay === "card") { const w = document.createTreeWalker(box, 4), was = t("You pay on delivery."); while (w.nextNode()) if (w.currentNode.nodeValue.includes(was)) w.currentNode.nodeValue = w.currentNode.nodeValue.replace(was, t(payUrl() ? "OF_open" : "OF_nolink")); } return r;
  };
  AUTO.add("payform"); EXTRA.payform = { w: 520, h: 760, pay: "both", bg: "#ffffff" }; LIVING["Payment form"] = "payform"; PIECES_ROWS();
  function PIECES_ROWS() { WORDS["Payment form"] ??= ["Formulaire de commande", "نموذج الطلب"]; ENGLISH_["Payment form"] = "Order form"; }

  // ----- In "Insert" -----
  const face = (pay) => `<svg viewBox="0 0 120 84" aria-hidden="true"><path class="pfb" d="M22 4h76v76H22z"/><path d="M32 16h34" stroke-width="3"/><path opacity=".45" d="M32 27h56M32 36h56"/>${pay === "both" ? '<path d="M32 45h26v11H32zM62 45h26v11H62z"/><path d="M39 50.500h12"/><path d="M67 48.500h16M67 52.500h7"/>' : pay === "card" ? '<path d="M46 43h28v15H46z"/><path d="M46 48h28" stroke-width="3"/><path d="M50 54h8"/>' : '<path d="M44 44h32v13H44z"/><circle cx="60" cy="50.500" r="3.500"/>'}<path class="pfk" d="M32 64h56v9H32z"/></svg>`;
  const kinds = (then, now) => make("div", { className: "pfkinds_" }, ...["cash", "card", "both"].map((k) => then(make("button", { type: "button", className: "pfkind_", ariaPressed: String(k === now), innerHTML: face(k) }, make("span", { textContent: t(`OF_${k}`) })), k)));
  INSERT.push(["Forms", "forms_"]); const row_ = partRow;
  partRow = function ([what, icon]) { // eslint-disable-line no-func-assign
    if (what !== "Forms") return row_([what, icon]);
    const d = make("details", { className: "prow", open: openRow === what }, make("summary", { innerHTML: svg("table") }, make("span", { textContent: t("Forms") }), make("i", { className: "tip", innerHTML: svg("down") }))), fill = () => { if (d.childElementCount < 2) d.append(kinds((b, k) => pullable(b, "Payment form", { pay: k }))); };
    if (d.open) fill(); d.addEventListener("toggle", () => { openRow = d.open ? what : null; }); d.firstChild.addEventListener("click", fill); return d;
  };
  // A click puts it at the end of the page, just before the footer, which goes down to make room: it never covers anything
  const add_ = add; add = function (what, spot, look) { // eslint-disable-line no-func-assign
    if (what !== "Payment form" || spot || inStudio()) return add_(what, spot, look); const g = page(), foot = footOf(g) ?? g.h - 20, had = new Set(g.items), y = foot + 50;
    const q_ = quiet; quiet = true; try { add_(what, { x: WIDE / 2, y: g.h + 2000 }, look); } finally { quiet = q_; } /* nothing else moves while it takes its height */ const p = g.items.find((x) => !had.has(x)); if (!p) return; const by = p.h + 100;
    g.items.forEach((x) => { if (x !== p && x.y >= foot - 2) { x.y += by; const e = nodeOf(x.id); if (e) place(e, x); } }); p.y = Math.round(y); place(nodeOf(p.id), p); g.h = Math.round(g.h + by); setZoom(); keep(); refresh(); if (!MINI.on) desk.scrollTo({ top: p.y * zoom - 60, behavior: "smooth" });
  };
  // ----- Its settings: the same in the popup and in the side bar -----
  const fields = (p) => {
    const again = () => { redraw(p); keep(); $("pop").dataset.key = ""; refresh(); }, who = select([["", "The customer chooses"], ...site.products.map((q) => [q.id, q.name])], p.pid || "", (v) => { p.pid = v; again(); });
    const link_ = make("input", { type: "url", dir: "ltr", placeholder: "https://", value: site.paylink || "" }), bad = make("p", { className: "tell pfbad_", textContent: t("OF_bad"), hidden: !site.paylink || Boolean(payUrl()) }); link_.addEventListener("keydown", (e) => e.stopPropagation());
    link_.addEventListener("change", () => { site.paylink = link_.value.trim(); bad.hidden = !site.paylink || Boolean(payUrl()); redrawAll((x) => x.k === "payform"); keep(); });
    return make("div", { className: "pfset_" }, kinds((b, k) => { b.addEventListener("click", () => { p.pay = k; again(); }); return b; }, p.pay), make("label", { className: "stf_" }, make("span", { textContent: t("Product_") }), who), p.pay === "cash" ? "" : make("label", { className: "stf_" }, make("span", { textContent: t("Your payment link") }), link_), p.pay === "cash" ? "" : bad, p.pay === "cash" ? "" : make("p", { className: "tell", textContent: t("OF_hint") }));
  };
  const colours = (p) => ["c1", "bg"].map((k) => { const i = make("input", { type: "color", value: HEX.test(p[k]) ? p[k] : k === "bg" ? "#ffffff" : "#15181a", ariaLabel: t(k === "bg" ? "Background" : "Colour") }); i.addEventListener("input", () => { p[k] = i.value; redraw(p); drawOver(); keepSoon(); }); return make("label", { className: "lab_ zcol_" }, t(k === "bg" ? "Background" : "Colour"), i); });
  const pop_ = popup; popup = function (list) { // eslint-disable-line no-func-assign
    const p = list.length === 1 && list[0]; if (p?.k !== "payform" || inner) return pop_(list);
    return [make("div", { className: "bar_" }, ...colours(p), iconButton("copy", t("Duplicate"), duplicate), iconButton("bin", t("Delete"), remove)), fields(p)];
  };
  const side_ = settings; settings = function (list) { return list.length === 1 && list[0].k === "payform" && !inner ? [group("", fields(list[0])), letters(list[0], (k, v) => { list[0][k] = v; redraw(list[0]); keepSoon(); })] : side_(list); }; // eslint-disable-line no-func-assign
}
