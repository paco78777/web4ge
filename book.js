// ---------- The notebook of "Special": its pages and everything that lies on them can be moved, added and removed ----------
// p.pages: [{ id, plain (no lines), bg, auto, b: [bits] }]. Without p.pages the notebook makes its pages alone; the first click in the editor writes them down.
// A bit: { id, k, x, y, w, h, r } and q (its product), which (the photo of the product), key (its words), photo (an image of your own), bare (no white paper around)
const BOOK = (() => {
  const PW = 540, PH = 640, isBook = (p) => p?.k === "scene" && p.sc === "book", empty = (g) => !g.b.length;
  // An even number of pages, always: a blank one closes the notebook
  const even = (p) => { const l = p.pages; if (l.length % 2) { if (l.at(-1).auto && empty(l.at(-1))) l.pop(); else l.push({ id: newId(), auto: 1, b: [] }); } while (l.length < 2) l.push({ id: newId(), auto: 1, b: [] }); };
  // The pages that are shown, for a list of products
  const shownPages = (p, list) => (p.pages || []).map((g) => ({ g, bits: g.b.filter((b) => !b.q || list.some((q) => q.id === b.q)) })).filter((x) => empty(x.g) || x.bits.length);
  const missing = (p, list) => list.filter((q) => !p.pages.some((g) => g.b.some((b) => b.q === q.id)));
  function drawBit(p, b, kit) {
    const q = b.q && productOf(b.q), at = (e) => { e.dataset.bit = b.id; e.style.cssText += `;left:${b.x}px;top:${b.y}px;${b.w ? `width:${b.w}px;` : ""}${b.h ? `height:${b.h}px;` : ""}rotate:${b.r || 0}deg${b.o !== undefined && b.o < 1 ? `;opacity:${b.o}` : ""}`; return e; };
    const held = (e) => { if (b.d) e.classList.add(`d_${b.d}`); if (b.card) e.style.setProperty("--card", b.card); if (b.in !== undefined) e.style.setProperty("--in", `${b.in}%`); return at(e); };
    if (b.k === "snap") { const e = kit.photo(q, b); delete e.dataset.hang; return held(e); }
    if (b.k === "photo") { const e = make("div", { className: `s_snap s_mine${b.bare ? " s_bare" : ""}` }, pic(b.photo, t("Image")), b.bare && b.d !== "mount" ? "" : make("i", { className: "s_tape" })); if (wearsAll(b).length) e.dataset.dress = 1; return held(e); }
    const e = b.k === "name" ? kit.name(q) : b.k === "about" ? kit.about(q) || said(p, "p", "Write one sentence here.", { className: "s_text" }) : b.k === "price" ? kit.price(q) : b.k === "go" ? null : b.k === "line" ? make("i", { className: "s_line" }) : said(p, b.cls?.includes("s_title") ? "h2" : "p", b.key, { className: b.cls || "s_own" });
    return at(make("div", { className: "s_bit" }, e));
  }
  const drawPage = (p, x, kit) => { const e = make("div", { className: `s_page${x.g.plain ? "" : " s_lined"}` }, ...x.bits.filter((b) => b.k !== "go").map((b) => drawBit(p, b, kit))); e.dataset.leaf = x.g.id; if (x.g.bg) e.style.background = x.g.bg; return e; };
  // Writes down the pages as they are seen now
  function write(p) {
    const node = nodeOf(p.id); if (!node) return false; const loose = [...node.querySelectorAll(".s_page:not([data-leaf])")]; if (p.pages && !loose.length && node.querySelectorAll(".s_page").length === p.pages.length) return true;
    const spot = (e, page_) => { let x = 0, y = 0; for (let n = e; n && n !== page_; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x: Math.round(x), y: Math.round(y) }; };
    const read = (page_) => {
      const g = { id: newId(), b: [] }, put = (e, k, more = {}) => g.b.push({ id: newId(), k, ...spot(e, page_), ...more }), id = page_.dataset.of; if (page_.dataset.pad) g.auto = 1;
      page_.querySelectorAll(".s_snap").forEach((e) => put(e, "snap", { q: e.dataset.product, which: e.dataset.photo, w: e.offsetWidth, h: e.offsetHeight, r: parseFloat(e.style.rotate) || 0 }));
      const w = page_.querySelector(".s_write"); if (w) [...w.children].forEach((e) => { const k = e.matches(".s_go") ? "go" : e.matches(".s_name") ? "name" : e.matches(".s_text") ? "about" : "price"; put(e, k, { q: id, ...(["name", "about"].includes(k) ? { w: w.clientWidth } : {}) }); });
      page_.querySelectorAll(":scope>.s_title,:scope>.s_note").forEach((e) => put(e, "said", { key: e.dataset.tx, cls: e.className, w: e.offsetWidth })); page_.querySelectorAll(":scope>.s_line").forEach((e) => put(e, "line", { w: e.offsetWidth, h: 3 })); return g;
    };
    // in the order of the notebook
    p.pages = [...node.querySelectorAll(".s_page")].sort((a, b) => a.dataset.n - b.dataset.n).map((e) => p.pages?.find((g) => g.id === e.dataset.leaf) || read(e)); even(p); redraw(p); return true;
  }
  const find = (p, i) => { for (const g of p.pages || []) { const b = g.b.find((x) => x.id === i); if (b) return { g, b }; } return {}; }, leaf = (p) => p.pages?.find((g) => g.id === inner?.leaf) || (inner?.bit ? find(p, inner.bit).g : null);
  const node = (p, i) => nodeOf(p.id)?.querySelector(`[data-bit="${i}"]`), living = (p) => nodeOf(p.id)?.living, indexOf_ = (p, g) => p.pages.indexOf(g);
  const done = (p) => { redraw(p); keep(); $("pop").dataset.key = ""; refresh(); };
  const settle = (p) => { const gone = missing(p, productsOf(p)); if (gone.length) p.ids = productsOf(p).filter((q) => !gone.includes(q)).map((q) => q.id); even(p); };
  const see = (p, g) => { const i = indexOf_(p, g); state[p.id] = Math.max(0, Math.floor(i / 2)); };
  const turnTo = (p, by) => { const l = living(p)?.link; if (!l) return; l.to(Math.max(0, Math.min(l.n - 1, Math.round(l.at()) + by))); inner = null; $("pop").dataset.key = ""; drawOver(); drawSide(); setTimeout(() => { $("pop").dataset.key = ""; drawOver(); }, 760); };
  const over_ = (p, e, what) => { for (const n of document.elementsFromPoint(e.clientX, e.clientY)) { const x = n.closest?.(what); if (x && nodeOf(p.id)?.contains(x)) return x; if (n.closest?.(".s_page") && what !== ".s_page") return null; } return null; };
  // A click in the notebook (in the editor): the arrows turn, a thing or a page is chosen
  function touched(p, e) {
    const arr = [...(nodeOf(p.id)?.querySelectorAll(".s_arr") || [])].find((x) => { const r = x.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); // (buttons do not feel the mouse in the editor)
    if (arr) { turnTo(p, arr.parentNode.firstChild === arr ? -1 : 1); return true; }
    write(p); const bit = over_(p, e, "[data-bit]"), page_ = over_(p, e, ".s_page"); if (!page_) return false;
    const x = bit?.closest("[data-tx]") || (bit && findIn(e).text), tx_ = x && bit.contains(x) ? x : bit?.querySelector("[data-tx]");
    inner = bit ? { id: p.id, bit: bit.dataset.bit, ...(tx_ ? { tx: tx_.dataset.tx, ts: tx_.dataset.ts } : {}), ...(bit.dataset.product ? { product: bit.dataset.product, photo: bit.dataset.photo } : {}) } : { id: p.id, leaf: page_.dataset.leaf };
    $("pop").dataset.key = ""; drawOver(); drawSide(); return true;
  }
  // Pulling a thing of a page: it can go on the other page too
  function grab(e) {
    const p = parts().length === 1 && parts()[0]; if (!isBook(p) || p.lock || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || aim(e) !== p.id) return false;
    let el = over_(p, e, ".s_snap,.s_bit,.s_write>*,.s_page>.s_title,.s_page>.s_note,.s_page>.s_line"); if (!el) return false; if (e.pointerType === "touch" && inner?.bit !== el.dataset.bit) return false;
    if (!el.dataset.bit) { write(p); el = over_(p, e, "[data-bit]"); if (!el) return false; }
    const { b, g } = find(p, el.dataset.bit); if (!b) return false; let home = g, moved = false; const x0 = b.x, y0 = b.y, k = el.closest(".s_page").getBoundingClientRect().width / PW, i = indexOf_(p, g), side_ = p.pages[i ^ 1], left0 = i % 2 ? PW : 0;
    follow(e, (m) => {
      const dx = (m.clientX - e.clientX) / k, dy = (m.clientY - e.clientY) / k; if (!moved && Math.hypot(dx, dy) * k < 4) return; if (!moved) { moved = true; inner = { id: p.id, bit: b.id }; $("pop").hidden = true; }
      const w = el.offsetWidth, h = el.offsetHeight, x = left0 + x0 + dx, mid = x + w / 2, right = mid > PW ? 1 : 0, now_ = p.pages[(i & ~1) + right];
      if (now_ && now_ !== home) { home.b.splice(home.b.indexOf(b), 1); now_.b.push(b); delete now_.auto; home = now_; nodeOf(p.id).querySelector(`[data-leaf="${now_.id}"]`)?.append(el); }
      b.x = Math.round(Math.max(20 - w, Math.min(PW - 20, x - right * PW))); b.y = Math.round(Math.max(20 - h, Math.min(PH - 20, y0 + dy))); el.style.left = `${b.x}px`; el.style.top = `${b.y}px`; drawOver();
    }, () => { if (!moved) return touched(p, e); if (!["snap", "photo"].includes(b.k)) { const w = el.offsetWidth; if (w < PW - 20) b.x = Math.max(10, Math.min(PW - 10 - w, b.x)); } redraw(p); // (a text stays whole)
      const n = node(p, b.id), x = n?.querySelector("[data-tx]"); inner = { id: p.id, bit: b.id, ...(x ? { tx: x.dataset.tx, ts: x.dataset.ts } : {}), ...(n?.dataset.product ? { product: n.dataset.product, photo: n.dataset.photo } : {}) }; $("pop").dataset.key = ""; });
    return true;
  }
  // The handles around the thing that is chosen
  function handles(f) {
    const p = get(inner.id), { b } = find(p, inner.bit); if (!b || p.lock) return; const el = node(p, b.id), k = el.closest(".s_page").getBoundingClientRect().width / PW, photo_ = ["snap", "photo"].includes(b.k); f.classList.add("bit_");
    if (b.w) { const g = make("i", { className: "grip" }); g.style.cssText = `left:100%;top:${photo_ ? 100 : 50}%;cursor:${photo_ ? "nwse" : "ew"}-resize`; g.addEventListener("pointerdown", (e) => { const w0 = b.w, h0 = b.h, a = ((b.r || 0) * Math.PI) / 180; follow(e, (m) => { const dx = (m.clientX - e.clientX) / k, dy = (m.clientY - e.clientY) / k, u = dx * Math.cos(a) + dy * Math.sin(a), v = dy * Math.cos(a) - dx * Math.sin(a); if (photo_) { const s = Math.max(50 / Math.min(w0, h0), m.shiftKey ? 0 : Math.max((w0 + u) / w0, (h0 + v) / h0)); b.w = Math.round(m.shiftKey ? Math.max(50, w0 + u) : w0 * s); b.h = Math.round(m.shiftKey ? Math.max(50, h0 + v) : h0 * s); el.style.height = `${b.h}px`; } else b.w = Math.round(Math.max(30, w0 + u)); el.style.width = `${b.w}px`; drawOver(); }); }); f.append(g); }
    const r = make("i", { className: "turn", title: t("Rotation") }); r.addEventListener("pointerdown", (e) => { const o = el.getBoundingClientRect(), cx = o.left + o.width / 2, cy = o.top + o.height / 2, deg = (m) => (Math.atan2(m.clientY - cy, m.clientX - cx) * 180) / Math.PI, from = deg(e), r0 = b.r || 0; follow(e, (m) => { let v = r0 + deg(m) - from; v = ((v + 540) % 360) - 180; if (Math.abs(v) < 2) v = 0; b.r = Math.round(v * 10) / 10; el.style.rotate = `${b.r}deg`; drawOver(); }); }); f.append(r);
  }
  const nudge = (dx, dy) => { const p = get(inner.id), { b } = find(p, inner.bit), el = node(p, inner.bit); if (!b) return; b.x += dx; b.y += dy; el.style.left = `${b.x}px`; el.style.top = `${b.y}px`; drawOver(); keepSoon(); };
  function removeBit(p) { const { g, b } = find(p, inner.bit); if (!b) return; g.b.splice(g.b.indexOf(b), 1); settle(p); inner = { id: p.id, leaf: g.id }; done(p); }
  function copyBit(p) { const { g, b } = find(p, inner.bit), n = { ...structuredClone(b), id: newId(), x: b.x + 24, y: b.y + 24 }; if (b.key) { n.key = `n:${n.id}`; p.words = { ...p.words, [n.key]: words(p, b.key) }; if (p.ts?.[b.key]) p.ts[n.key] = { ...p.ts[b.key] }; } g.b.push(n); inner = { id: p.id, bit: n.id, ...(n.key ? { tx: n.key, ts: n.key } : {}) }; done(p); }
  function layer(p, up) { const { g, b } = find(p, inner.bit); g.b.splice(g.b.indexOf(b), 1); up ? g.b.push(b) : g.b.unshift(b); done(p); }
  const fresh = (p, g, b) => { delete g.auto; g.b.push(b); see(p, g); inner = { id: p.id, bit: b.id, ...(b.key ? { tx: b.key, ts: b.key } : {}) }; done(p); };
  function addText(p, g) { const i = newId(), key = `n:${i}`; p.words = { ...p.words, [key]: t("Write here") }; fresh(p, g, { id: i, k: "text", key, x: 70, y: Math.min(520, 90 + g.b.length * 40), w: 380 }); }
  function addImage(p, g) { const pi = p.id, gi = g.id; pick("image", (m) => { const p_ = get(pi), g_ = p_?.pages?.find((x) => x.id === gi); if (!g_) return; const f = Math.min(300 / m.size[0], 320 / m.size[1]), w = Math.round(m.size[0] * f), h = Math.round(m.size[1] * f); fresh(p_, g_, { id: newId(), k: "photo", photo: photoOf(m), bare: m.clear ? 1 : 0, x: Math.round((PW - w) / 2), y: Math.round((PH - h) / 2), w: w + (m.clear ? 0 : 24), h: h + (m.clear ? 0 : 52), r: m.clear ? 0 : -2 }); }, true); }
  function addBlank(p, g) { write(p); const n = { id: newId(), b: [] }, l = p.pages, last = l.at(-1); l.splice(g ? l.indexOf(g) + 1 : last.auto && empty(last) ? l.length - 1 : l.length, 0, n); even(p); see(p, n); inner = { id: p.id, leaf: n.id }; done(p); }
  function copyPage(p, g) { const n = structuredClone(g); n.id = newId(); delete n.auto; n.b.forEach((b) => { b.id = newId(); if (b.key) { const k = `n:${b.id}`; p.words = { ...p.words, [k]: words(p, b.key) }; if (p.ts?.[b.key]) p.ts[k] = { ...p.ts[b.key] }; b.key = k; } }); p.pages.splice(indexOf_(p, g) + 1, 0, n); even(p); see(p, n); inner = { id: p.id, leaf: n.id }; done(p); }
  function movePage(p, g, by) { const l = p.pages, i = l.indexOf(g), j = i + by; if (j < 0 || j >= l.length) return; l.splice(i, 1); l.splice(j, 0, g); delete g.auto; see(p, g); inner = { id: p.id, leaf: g.id }; done(p); }
  function removePage(p, g) { const l = p.pages, i = l.indexOf(g), only = g.auto && empty(g); if (only) return say(t("A notebook has an even number of pages: this blank one closes it.")); l.splice(i, 1); settle(p); see(p, l[Math.min(i, l.length - 1)]); inner = null; done(p); say(t("The page is deleted. The arrow at the top brings it back.")); }
  const nameOfPage = (p, g) => { for (const b of g.b) { const q = b.q && productOf(b.q); if (q) return q.name; } const w = g.b.find((b) => b.key); return w ? words(p, w.key) || t("Blank page") : g.b.length ? t("Image") : t("Blank page"); };
  const say_ = (icon, label, f) => { const b = make("button", { type: "button", className: "say_", innerHTML: svg(icon) }, t(label)); b.addEventListener("click", f); return b; };
  // How a photo is held: tape, a clip, a pin...
  const HOLDS = [["", "Tape"], ["tapes", "Two tapes"], ["check", "Tartan tape"], ["clip", "Paper clip"], ["pin", "Pin"], ["corners", "Photo corners"], ["none", "Nothing_"]], BARE = [["mount", "Card behind"], ["", "Nothing_"]];
  const holdBar = (p, b) => {
    const tile = ([v, l]) => { // each way is shown on a small photo
      const mini = make("div", { className: `s_snap ${b.bare ? "s_bare " : ""}${v ? `d_${v}` : b.bare ? "d_none" : ""}` }, b.bare ? "" : make("u"), make("i", { className: "s_tape" })), x = make("button", { type: "button", className: "hold_", title: t(l), ariaLabel: t(l) }, make("span", { className: "holdpic_" }, mini), make("small", { textContent: t(l) }));
      if (b.card) mini.style.setProperty("--card", b.card); x.setAttribute("aria-pressed", String((b.d || "") === v)); x.addEventListener("click", () => { if (v) b.d = v; else delete b.d; done(p); }); return x;
    };
    const list = make("div", { className: "holds_" }, ...(b.bare ? BARE : HOLDS).map(tile)); let colour_ = null;
    if (b.bare && b.d === "mount") { const c = make("input", { type: "color", value: b.card || "#d5dce0", ariaLabel: t("Colour") }); c.addEventListener("input", () => { b.card = c.value; redraw(p); keepSoon(); }); colour_ = make("label", { className: "cardcol_" }, make("span", { textContent: t("Colour of the card") }), c); }
    return make("div", { className: "decos_" }, make("h4", { textContent: t("How it is held") }), list, colour_);
  };
  // In the popup
  function bar(p) {
    const l = living(p)?.link, now_ = l ? Math.round(l.at()) : 0, g = leaf(p), { b } = find(p, inner?.bit), turn_ = make("div", { className: "bar_ leaves_" }, iconButton("back", t("Previous"), () => turnTo(p, -1)), make("b", { textContent: `${t("Pages")} ${now_ * 2 + 1} – ${now_ * 2 + 2} / ${(l?.n || 1) * 2}` }), iconButton("back", t("Next"), () => turnTo(p, 1)), say_("more", "Blank page", () => addBlank(p, g)));
    turn_.children[0].disabled = now_ <= 0; turn_.children[2].disabled = now_ >= (l?.n || 1) - 1; turn_.children[2].classList.add("flip_");
    if (b) return [make("div", { className: "bar_" }, word(t("Behind"), () => layer(p, false), "say_"), word(t("In front"), () => layer(p, true), "say_"), iconButton("copy", t("Duplicate"), () => copyBit(p)), iconButton("bin", t("Delete"), () => removeBit(p))),
      b.k === "photo" ? make("div", { className: "bitpic_" }, photoBox("Image", b.photo, (v) => { b.photo = v; done(p); }, () => { delete b.photo; done(p); }), make("div", {}, onOff(t("White paper"), !b.bare, (v) => { b.bare = v ? 0 : 1; delete b.d; done(p); }), make("p", { className: "vsay_", textContent: t("Off: only the image, without the paper around it.") }))) : null,
      ["photo", "snap"].includes(b.k) ? holdBar(p, b) : null, b.k === "photo" ? outfitBar(b, () => { redraw(p); keep(); }) : null].filter(Boolean);
    if (!g) return [turn_];
    const i = indexOf_(p, g), c = make("input", { type: "color", value: g.bg || "#fbfaf5", ariaLabel: t("Colour") }); c.addEventListener("input", () => { g.bg = c.value; delete g.auto; redraw(p); keepSoon(); });
    const less = iconButton("back", t("Move the page before"), () => movePage(p, g, -1)), more = iconButton("back", t("Move the page after"), () => movePage(p, g, 1)); more.classList.add("flip_"); less.disabled = !i; more.disabled = i === p.pages.length - 1;
    return [turn_, make("div", { className: "bar_ leaf_" }, make("b", { textContent: `${t("Page")} ${i + 1}` }), say_("text", "Text", () => addText(p, g)), say_("image", "Image", () => addImage(p, g)), less, more, iconButton("copy", t("Duplicate"), () => copyPage(p, g)), iconButton("bin", t("Delete this page"), () => removePage(p, g))),
      make("div", { className: "bar_ leaf_" }, make("label", { className: "lab_ zcol_" }, t("Page colour"), c), onOff(t("Lines"), !g.plain, (v) => { g.plain = v ? 0 : 1; delete g.auto; done(p); }))];
  }
  // In the side bar: all the pages
  const rows = (p) => [make("div", { className: "leaflist_" }, ...(p.pages || []).map((g, i) => {
    const b = make("button", { type: "button", className: "leafname_", textContent: `${i + 1}. ${nameOfPage(p, g)}` }), up = iconButton("up", t("Move the page before"), () => movePage(p, g, -1)), down = iconButton("down", t("Move the page after"), () => movePage(p, g, 1)); up.disabled = !i; down.disabled = i === p.pages.length - 1;
    b.addEventListener("click", () => { see(p, g); inner = { id: p.id, leaf: g.id }; redraw(p); $("pop").dataset.key = ""; refresh(); }); return make("div", { ariaCurrent: String(leaf(p) === g) }, b, up, down, iconButton("bin", t("Delete this page"), () => removePage(p, g)));
  })), word(t("Add a blank page"), () => addBlank(p, leaf(p)), "wide dark")];
  return { isBook, shownPages, missing, drawPage, write, touched, grab, handles, nudge, removeBit, copyBit, removePage, leaf, node, bar, rows };
})();

// ---------- "Links" in the side bar: the logos of the networks, and your own ----------
// site.nets: { tiktok: what was written, ..., own: [{ id, photo, w, h, url }] }. A logo on a page keeps p.net
const NETS = [["tiktok", "TikTok", "brand-tiktok", "https://www.tiktok.com/@"], ["facebook", "Facebook", "brand-facebook", "https://www.facebook.com/"], ["whatsapp", "WhatsApp", "brand-whatsapp", "https://wa.me/"], ["instagram", "Instagram", "brand-instagram", "https://www.instagram.com/"], ["x", "X (Twitter)", "brand-x", "https://x.com/"],
  ["youtube", "YouTube", "brand-youtube", "https://www.youtube.com/@"], ["snapchat", "Snapchat", "brand-snapchat", "https://www.snapchat.com/add/"], ["messenger", "Messenger", "brand-messenger", "https://m.me/"], ["telegram", "Telegram", "brand-telegram", "https://t.me/"], ["linkedin", "LinkedIn", "brand-linkedin", "https://www.linkedin.com/in/"], ["pinterest", "Pinterest", "brand-pinterest", "https://www.pinterest.com/"], ["maps", "Google Maps", "brand-google-maps", "https://www.google.com/maps/search/?api=1&query="], ["spotify", "Spotify", "brand-spotify", "https://open.spotify.com/search/"], ["discord", "Discord", "brand-discord", "https://discord.gg/"]];
function netLink(k, v) { // a link, a name (@shop) or a phone number
  v = (v || "").trim(); if (!v) return ""; const n = NETS.find((x) => x[0] === k);
  if (/^https?:\/\//i.test(v)) return v; if (!n || /^www\.|\//i.test(v)) return `https://${v}`;
  if (k === "whatsapp") { const d = v.replace(/\D/g, "").replace(/^00/, ""); return d ? `${n[3]}${d.length === 8 ? `216${d}` : d}` : ""; }
  if (k === "maps" || k === "spotify") return n[3] + encodeURIComponent(v); // an address, a name: it is searched
  return n[3] + encodeURIComponent(v.replace(/^@/, "").replace(/\s+/g, ""));
}
const NET_HINT = { tiktok: "@", facebook: "facebook.com/…", whatsapp: "20 123 456", instagram: "@", x: "@", youtube: "@", snapchat: "@", messenger: "m.me/…", telegram: "@", linkedin: "linkedin.com/…", pinterest: "@", maps: "maps.app.goo.gl/…", spotify: "open.spotify.com/…", discord: "discord.gg/…" };
WORDS["Click a logo or pull it on the page. The place for its link opens."] ??= ["Cliquez sur un logo ou tirez-le sur la page. La place de son lien s’ouvre.", "انقر على شعار أو اسحبه إلى الصفحة. يفتح مكان رابطه."];
let netFocus = false; // a logo has just been put: its link is ready to be written
// The link of a logo that is on the page: the same for all the logos of this network
function netField(p) {
  const own = site.nets?.own?.find((o) => o.id === p.net), n = NETS.find((x) => x[0] === p.net); if (!own && !n) return null; const read = () => (own ? own.url : site.nets?.[p.net]) || "", hint = `${t("Your link")} (${own ? "https://…" : NET_HINT[p.net]})`;
  const i = make("input", { value: read(), placeholder: hint, ariaLabel: hint, spellcheck: false, dir: "ltr" }); i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" || e.key === "Escape") i.blur(); });
  i.addEventListener("input", () => { const was = netLink(p.net, read()); if (own) own.url = i.value; else (site.nets ??= {})[p.net] = i.value; const go = netLink(p.net, i.value); site.pages.forEach((g) => g.items.forEach((q) => { if (q.net === p.net && (q === p || (q.go || "") === was)) q.go = go; })); document.querySelectorAll(".netfield_ input").forEach((x) => { if (x !== i) x.value = i.value; }); keepSoon(); });
  return make("label", { className: "netfield_" }, make("span", { textContent: own ? t("Your logo") : n[1] }), i);
}
function netBar(p) { const f = netField(p); if (!f) return null; if (netFocus) { netFocus = false; setTimeout(() => $("pop").querySelector(".netfield_ input")?.focus({ preventScroll: true }), 30); } return make("div", { className: "netbar_" }, f); }
function linkRows() {
  const nets = () => (site.nets ??= {}), tile = (k, name, face) => { const b = make("button", { type: "button", className: "netlogo_", title: name, ariaLabel: `${t("Add")}: ${name}` }); typeof face === "string" ? (b.innerHTML = face) : b.append(face); return pullable(b, "Net_", { net: k }); };
  const own = (nets().own || []).map((o) => { const x = iconButton("shut", t("Delete"), () => { nets().own = nets().own.filter((q) => q !== o); keep(); drawSide(); }); x.classList.add("netoff_"); return make("div", { className: "net_ mine_" }, tile(o.id, t("Your logo"), pic(o.photo, "")), x); });
  return [make("p", { className: "hint nethint_", textContent: t("Click a logo or pull it on the page. The place for its link opens.") }), make("div", { className: "nets_" }, ...NETS.map(([k, name, icon]) => tile(k, name, iconSvg(icon, 1.75))), ...own), word(t("Import your logo"), () => pick("image", (m) => { const f = Math.min(110 / m.size[0], 64 / m.size[1]); nets().own = [...(nets().own || []), { id: newId(), photo: photoOf(m), clear: m.clear, w: Math.round(m.size[0] * f), h: Math.round(m.size[1] * f), url: "" }]; openMain = "Links"; keep(); choose([]); }, true), "wide netown_")];
}
// The part that a logo becomes on the page
function netPart(k) {
  const o = site.nets?.own?.find((x) => x.id === k), n = NETS.find((x) => x[0] === k);
  if (o) return { ...base("image", 0, 0, o.w, o.h), ...o.photo, fit: "contain", rad: 0, net: k, go: netLink(k, o.url) };
  return { ...base("icon", 0, 0, 48, 48), n: n[2], color: shopStyle().c1 || "#15181a", thick: 1.75, net: k, go: netLink(k, site.nets?.[k]) };
}
// Next to the last logo that is seen, so that they make a line
function netSpot() { const top_ = desk.scrollTop / zoom, l = items().filter((p) => p.net && p.y > top_ && p.y + p.h < top_ + desk.clientHeight / zoom).at(-1); return l && l.x + l.w + 72 < WIDE ? { x: l.x + l.w + 20 + 24, y: l.y + l.h / 2 } : null; }
