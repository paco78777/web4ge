"use strict";
// ---------- Each order and each visit of the website goes to its dashboard (shopdata.js) ----------
// It counts in the preview of the editor, in "See the website", and in a downloaded website opened on this computer. On the internet, each visitor has his own browser: a service is needed there
{
  const out_ = window.WF_OUT, here_ = !example && (!out_ || location.protocol === "file:"), counts = here_ && (only ? window === top || window.name === "website" : true); let visit = null;
  if (here_ && only && !out_) try { localStorage.setItem(`goods-${site.id}`, JSON.stringify((site.products || []).map((q) => { const k = (x) => (x?.key ? { key: x.key } : undefined); return { id: q.id, name: q.name, price: q.price, sale: q.sale, text: String(q.text || "").slice(0, 300), sizes: q.sizes || [], out: q.out, off: q.off, vars: q.vars, front: k(q.front), side: k(q.side), back: k(q.back), more: q.more?.map(k) }; }))); } catch {} // for the list of a new order
  if (here_) {
    const was = thankYou; thankYou = (lines, who, many) => { // eslint-disable-line no-func-assign
      try { const l = lines.map((x) => { const q = productOf(x.id); return q && { pid: q.id, name: q.name, opt: lineSays(x), size: x.size || undefined, img: linePhoto(x)?.key, price: priceOf(q), count: x.count }; }).filter(Boolean), goods = l.reduce((n, x) => n + x.price * x.count, 0); if (l.length) SHOPDATA.add(site.id, { who, lines: l, ship: goods >= FREE ? 0 : SHIP, src: visit?.src || SHOPDATA.source(), cc: visit?.cc || SHOPDATA.country() }); } catch (e) { console.error(e); }
      return was(lines, who, many);
    };
  }
  if (counts) {
    const open_ = openShow; openShow = (i, ...more) => { const r = open_(i, ...more), g = site.pages[i]; if (g && (only || !$("show").hidden)) { visit ??= SHOPDATA.visit(site.id); if (visit.last !== g.id) { visit.last = g.id; visit.page(g.name); } } return r; }; // eslint-disable-line no-func-assign
    if (!only) { const shut_ = closeShow; closeShow = (...a) => { visit?.end(); visit = null; return shut_(...a); }; } // eslint-disable-line no-func-assign
    if (only && !$("show").hidden && site.pages[shown]) { visit = SHOPDATA.visit(site.id); visit.last = site.pages[shown].id; visit.page(site.pages[shown].name); } // its first page was there before this file
  }
}
