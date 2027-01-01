"use strict";
// ---------- A published shop (shop.html): its orders and its visits go to its owner, through supabase/shops.sql. Last file of shop.pack.js ----------
Object.assign(WORDS, {
  "Sending your order…": ["Envoi de votre commande…", "جارٍ إرسال طلبك…"], "Your order was not sent.": ["Votre commande n’est pas partie.", "لم يُرسل طلبك."], "Check your internet and try again.": ["Vérifiez votre connexion et réessayez.", "تحقق من الإنترنت وحاول مرة أخرى."],
  "This shop is closed for now.": ["Cette boutique est fermée pour le moment.", "هذا المتجر مغلق حاليًا."], "Too many orders at once. Wait a few minutes.": ["Trop de commandes à la fois. Attendez quelques minutes.", "طلبات كثيرة دفعة واحدة. انتظر بضع دقائق."], "This product is no longer in the shop. Refresh the page.": ["Ce produit n’est plus dans la boutique. Actualisez la page.", "هذا المنتج لم يعد في المتجر. حدّث الصفحة."], "Try again": ["Réessayer", "حاول مرة أخرى"], "Not now": ["Pas maintenant", "ليس الآن"],
});
if (WF_OUT.shop) { // (not in the closed frame of the editor)
  const { url, key, name } = WF_OUT.shop, send = (fn, body, last) => fetch(`${url}/rest/v1/rpc/${fn}`, { method: "POST", keepalive: Boolean(last), headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify(body) }), newId = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).slice(0, 20);
  // The thank-you page only comes once the order has really arrived
  const was = thankYou; let sending = false;
  thankYou = async (lines, who, many) => { // eslint-disable-line no-func-assign
    if (sending) return; sending = true; const o = { id: newId(), who, src: visit.s, cc: visit.c, lines: lines.map((x) => { const q = productOf(x.id); return { pid: x.id, count: x.count, opt: lineSays(x) || "", size: x.size || "", img: q && linePhoto(x)?.key }; }) };
    const box = make("div", { className: "sending_" }), card = make("div", {}); box.setAttribute("role", "alertdialog"); box.append(card); document.body.append(box);
    const end = () => { sending = false; box.remove(); };
    const go = async () => {
      card.replaceChildren(make("i"), make("p", { textContent: t("Sending your order…") })); let why = "Check your internet and try again.";
      try { const c = new AbortController(), late = setTimeout(() => c.abort(), 20000), r = await fetch(`${url}/rest/v1/rpc/shop_order`, { method: "POST", signal: c.signal, headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ n: name, o }) }); clearTimeout(late); if (r.ok) { end(); return was(lines, who, many); } const j = await r.json().catch(() => ({})); why = { shop_closed: "This shop is closed for now.", too_many: "Too many orders at once. Wait a few minutes.", bad_order: "This product is no longer in the shop. Refresh the page." }[j.message] || why; } catch {}
      const again = make("button", { type: "button", textContent: t("Try again") }), no = make("button", { type: "button", textContent: t("Not now") }); again.addEventListener("click", go); no.addEventListener("click", () => { end(); if (many) { shop.bag = lines; showCount(); } }); // the bag comes back as it was
      card.replaceChildren(make("b", { textContent: t("Your order was not sent.") }), make("p", { textContent: t(why) }), make("div", {}, no, again)); again.focus();
    };
    go();
  };
  // The visit: the pages seen, where the person comes from, the country
  let v = ""; try { v = localStorage.getItem("visitor") || newId(); localStorage.setItem("visitor", v); } catch {}
  const visit = { i: newId(), v, a: Date.now(), e: Date.now(), p: [], s: SHOPDATA.source(), c: SHOPDATA.country(), d: innerWidth < 700 ? 1 : 0 }; let soon = 0, last = "";
  const tell = (over) => { clearTimeout(soon); soon = 0; visit.e = Date.now(); if (over) visit.o = 1; else delete visit.o; if (visit.p.length) send("shop_visit", { n: name, v: visit }, over).catch(() => {}); };
  const page = (g) => { if (!g || g.id === last) return; last = g.id; visit.p.push(String(g.name).slice(0, 40)); if (visit.p.length > 80) visit.p.splice(1, 1); soon ||= setTimeout(tell, 2500); };
  const open_ = openShow; openShow = (i, ...more) => { const r = open_(i, ...more); page(site.pages[i]); return r; }; // eslint-disable-line no-func-assign
  page(site.pages[shown]); setInterval(() => { if (!document.hidden) tell(); }, 30000); document.addEventListener("visibilitychange", () => { if (document.hidden) tell(true); });
  document.getElementById("boot_")?.remove();
}
