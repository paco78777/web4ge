"use strict";
// ---------- On a phone, the editor shows the phone version of the page: the same as the preview, full size ----------
// #art, the computer version, stays under it, unseen: every change is made there, as on a computer. #mini is drawn again from it after each change (phonePage, phone.js).
// Pulling a thing or making it bigger changes its place on the phone only (p.mob). Two buttons at the top: phone or computer.
Object.assign(WORDS, {
  "Phone version": ["Version téléphone", "نسخة الهاتف"], "Computer version": ["Version ordinateur", "نسخة الحاسوب"], "On the phone": ["Sur le téléphone", "على الهاتف"], "Its first place": ["Sa place de départ", "مكانه الأول"], "Hide it here": ["Cacher ici", "إخفاء هنا"], "Show what is hidden on the phone ({n})": ["Montrer ce qui est caché sur le téléphone ({n})", "إظهار المخفي على الهاتف ({n})"],
  "Hidden on the phone. The background of the page brings it back.": ["Caché sur le téléphone. Touchez le fond de la page pour le remettre.", "مخفي على الهاتف. المس خلفية الصفحة لإعادته."], "This page is empty": ["Cette page est vide", "هذه الصفحة فارغة"], "Name of the page": ["Nom de la page", "اسم الصفحة"], "Rename the page": ["Renommer la page", "إعادة تسمية الصفحة"], "Save_": ["Enregistrer", "حفظ"],
  "This part is empty": ["Cette partie est vide", "هذا الجزء فارغ"], "Removing the background… The first time takes longer.": ["Détourage de la photo… La première fois est plus longue.", "جارٍ إزالة الخلفية… المرة الأولى أطول."], "The background of this photo could not be removed.": ["Le fond de cette photo n’a pas pu être enlevé.", "تعذّرت إزالة خلفية هذه الصورة."],
});
Object.assign(ENGLISH_, { "Save_": "Save" });
{
  const hold = $("hold"), wanted = () => !only && !example && isPhone() && prefs().edit !== "computer" && !inStudio() && openMain !== "Draw_";
  let mini = null, high = 0, z = 1, timer = 0, page_ = "", last = 0, fly = null;
  // A custom page is cut in three on the phone too: the header, the body and the footer (zones.js). What is empty keeps a place, with its button. "Powered by" is always at the bottom of the screen, or lower
  let bands_ = [];
  function bands(q, el, end) {
    const seen = desk.clientHeight / (desk.clientWidth / PHONE) - SIGN; bands_ = []; if (!q.free) return stretchPhone(q, el, end, seen);
    const kids = () => [...el.children].filter((n) => n.dataset.id), of = (z) => { const ids = new Set(zoneThings(z, q).map((p) => p.id)); return kids().filter((n) => ids.has(n.dataset.id)); }, down_ = (y, by) => { [...el.children].forEach((n) => { const v = parseFloat(n.style.top); if (v >= y - 1) n.style.top = `${v + by}px`; }); end += by; }, foot_ = (l) => Math.max(...l.map((n) => n.offsetTop + n.offsetHeight));
    const H = of("Header"), B = of("Body"), D = of("Footer"); let a = 96; if (H.length) a = Math.round(foot_(H) + 10); else down_(0, a); if (!B.length) { if (D.length) down_(a, 300); else end = Math.max(end, a + 300); } else if (H.length) { const y = Math.min(...B.map((n) => n.offsetTop)); if (y < a) a = Math.max(0, y); }
    let c = D.length ? Math.min(...D.map((n) => n.offsetTop)) - 10 : end + (B.length ? 24 : 0); if (!D.length) end = c + 110; const more = seen - end; if (more > 0) { if (D.length) down_(c, more); else end += more; c += more; }
    bands_ = [["Header", 0, a, H.length], ["Body", a, c, B.length], ["Footer", c, end, D.length]]; return end;
  }
  const bandMarks = () => (page().free ? bands_ : []).map(([name, a, b, full]) => {
    const go = (n, f) => { n.addEventListener("pointerdown", (e) => e.stopPropagation()); n.addEventListener("click", (e) => { e.stopPropagation(); f(); }); return n; }, tab = go(make("button", { type: "button", className: "mz_tab", textContent: t(name) }), () => { choose([]); openMain = name; drawSide(); });
    const e = make("div", { className: "mz_" }, tab); e.style.top = `${a * z}px`; e.style.height = `${(b - a) * z}px`; if (chosen.length) tab.hidden = true;
    if (!full) e.append(make("div", { className: "mz_none" }, make("p", { textContent: t("This part is empty") }), go(make("button", { type: "button", textContent: t(name === "Body" ? "Add a section" : `Ready-made ${name.toLowerCase()}`) }), () => zoneReady(name)))); return e;
  });
  const box_ = () => hold.getBoundingClientRect(), num = (v) => Math.round(v * 100) / 100;
  const pageItem = (i) => items().find((p) => p.id === i);
  Object.assign(MINI, {
    node: (i) => [mini, floats].map((e) => e?.querySelector(`.it[data-id="${CSS.escape(i)}"]`)).find(Boolean) || null,
    get z() { return z; },
    soon() { if (!MINI.on || timer) return; timer = setTimeout(MINI.draw, Math.max(30, 140 - (performance.now() - last))); },
    size() { if (!MINI.on || !mini) return; z = desk.clientWidth / PHONE; mini.style.transform = `scale(${z})`; hold.style.width = `${desk.clientWidth}px`; hold.style.height = `${high * z}px`; },
    sync() { // phone or computer version
      const on = wanted(); document.body.classList.toggle("mini_on", on); buttons(); if (on === MINI.on) { if (on && page_ !== page().id) MINI.draw(); return; }
      MINI.on = on; if (on) { MINI.draw(); desk.scrollLeft = 0; } else { mini?.remove(); mini = null; floats.replaceChildren(); clearTimeout(timer); timer = 0; if (!editing && !writing) drawPage(); setZoom(); }
    },
    draw() {
      clearTimeout(timer); timer = 0; if (!MINI.on) return; if (editing || writing || fly || drag) { timer = setTimeout(MINI.draw, 250); return; }
      const q = page(), old = mini, el = make("div", { className: "art tiny mini_", id: "mini" }); el.style.visibility = "hidden"; hold.insertBefore(el, over); mini = el;
      const body_ = phonePage(q, el, (p) => { const e = drawPart(p), own = pageItem(p.id); e.k_ = own?.size ? p.size / own.size : 1; return e; }); const low_ = bands(q, el, body_); high = Math.round(low_ + SIGN); el.append(signLine(q, low_, true)); el.querySelectorAll("img").forEach((i) => { i.decoding = "sync"; });
      el.style.background = q.bg; el.style.height = `${high}px`; const w = q.wall && wallLayer({ long: high > 2200, ...q.wall }); if (w) el.append(w);
      if (!q.free && !shownIn(q).length) { const b = word(t("Add a section"), () => openSections(), "dark"); el.append(make("div", { className: "mempty_" }, make("p", { textContent: t("This page is empty") }), b)); }
      if (page_ !== q.id) desk.scrollTop = 0; page_ = q.id; MINI.size(); const top = desk.scrollTop; el.style.visibility = ""; old?.remove(); desk.scrollTop = top; drawFloat(); last = performance.now(); drawOver(); const id = chosen[0]; if (id && old && !old.querySelector(`.it[data-id="${CSS.escape(id)}"]`)) aboveBox($("pop"));
    },
    over() { // the frames, around what is seen
      const a = box_(), list = parts(); [mini, floats].forEach((x) => x?.querySelectorAll(".held_").forEach((e) => e.classList.remove("held_", "tall_")));
      over.replaceChildren(...bandMarks(), ...list.map((p) => {
        const n = MINI.node(p.id); if (!n) return ""; n.classList.add("held_"); if (tall(n)) n.classList.add("tall_"); if (isFloat(p)) return ""; const r = n.getBoundingClientRect(), f = make("div", { className: `frame${p.lock ? " locked" : ""}${editing === p.id ? " writing" : ""}` });
        f.style.cssText = `left:${r.left - a.left}px;top:${r.top - a.top}px;width:${r.width}px;height:${r.height}px`;
        if (list.length === 1 && !p.lock && !inner) { const b = make("i", { className: "grip mgrip_" }); b.addEventListener("pointerdown", (e) => bigger(e, p, n)); f.append(b); }
        return f;
      }));
      const seen = innerNode(); if (seen && inner.look === undefined) { const r = seen.getBoundingClientRect(), f = make("div", { className: "frame thin" }); f.style.cssText = `left:${r.left - a.left - 4}px;top:${r.top - a.top - 2}px;width:${r.width + 8}px;height:${r.height + 4}px`; over.append(f); }
      requestAnimationFrame(() => putFloat(items().find((p) => isFloat(p) && !p.hide)));
    },
    // Where a point of the screen is on the computer version: next to the same neighbour
    point(e) {
      const a = box_(), x = (e.clientX - a.left) / z, y = (e.clientY - a.top) / z, l = flat(); let y_ = y * 1.4;
      const on = l.filter((n) => y >= n.y && y <= n.y + n.h).sort((m, n) => m.h - n.h)[0], up = l.filter((n) => n.y + n.h < y).sort((m, n) => n.y + n.h - m.y - m.h)[0];
      if (on) y_ = on.p.y + ((y - on.y) / Math.max(on.h, 1)) * on.p.h; else if (up) y_ = up.p.y + up.p.h + (y - up.y - up.h); return { x: (x / PHONE) * WIDE, y: y_ };
    },
    middle() { const d = desk.getBoundingClientRect(), p = MINI.point({ clientX: d.left + d.width / 2, clientY: d.top + d.height / 2 }); return { x: WIDE / 2, y: Math.max(20, Math.min(p.y, Math.max(20, page().h - 40))) }; },
    show(list) { const n = list.map((p) => MINI.node(p.id)).find(Boolean); if (n) n.scrollIntoView({ block: "center", behavior: "smooth" }); },
    move: down, bar: (p) => (isFloat(p) ? "" : phoneBlock(p)), float: () => { const p = parts()[0]; if (!isFloat(p)) return false; putFloat(p); return true; }, hidden: hiddenBlock,
  });
  // The WhatsApp button stays on the screen while the page goes down, as in the preview: it is over the page, and it can be pulled anywhere
  const floats = make("div", { className: "mfloats_", id: "mfloats" }); desk.prepend(floats);
  const isFloat = (p) => p?.k === "tool" && p.tl === "wa" && p.at !== "page", floatHigh = () => { const pop = $("pop"); return Math.max(120, (!pop.hidden && isFloat(parts()[0]) ? pop.getBoundingClientRect().top - desk.getBoundingClientRect().top - 8 : desk.clientHeight)); };
  function putFloat(p) { const e = floats.firstElementChild; if (!e || !p) return; const [x, y] = waAt(p), W = desk.clientWidth, H = floatHigh(); e.style.left = `${x * (W - e.offsetWidth)}px`; e.style.top = `${y * (H - e.offsetHeight)}px`; e.firstElementChild.classList.toggle("wa_right", x > 0.5); e.firstElementChild.classList.toggle("wa_left", x <= 0.5); }
  function drawFloat() {
    const own = items().find((p) => isFloat(p) && !p.hide), p = own || site.pages.filter((g) => g.role !== "studio").flatMap((g) => g.items).find((x) => isFloat(x) && !x.hide); if (!p) return void floats.replaceChildren();
    const f = waFace(p), e = make("div", { className: "it" }, f); f.classList.add("wa_float"); Object.assign(f.style, { position: "relative", inset: "auto", translate: "none" }); needFont(p.f2); f.style.fontFamily = family(p.f2); if (own) e.dataset.id = p.id; else e.style.pointerEvents = "none"; floats.replaceChildren(e); putFloat(p);
  }
  function pullFloat(e, p) {
    const n = MINI.node(p.id), r = n.getBoundingClientRect(), d = desk.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, to = (v) => Math.max(0, Math.min(1, v || 0)); fly = p.id; $("pop").hidden = true;
    const go = (m) => { p.fx = to((m.clientX - dx - d.left) / Math.max(1, desk.clientWidth - r.width)); p.fy = to((m.clientY - dy - d.top) / Math.max(1, desk.clientHeight - r.height)); putFloat(p); };
    const stop = () => { for (const [k, f] of [["pointermove", go], ["pointerup", stop], ["pointercancel", stop]]) removeEventListener(k, f); fly = null; p.x = Math.round(p.fx * (WIDE - p.w)); const o = nodeOf(p.id); if (o) place(o, p); popShut = true; keep(); MINI.draw(); };
    addEventListener("pointermove", go); addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
  }
  const flat = () => [...(mini?.querySelectorAll(":scope>.it") || [])].map((n) => ({ n, p: pageItem(n.dataset.id), x: n.offsetLeft, y: n.offsetTop, w: n.offsetWidth, h: n.offsetHeight })).filter((n) => n.p);
  const shownIn = (q) => q.items.filter((p) => !p.hide && !isFloat(p) && !p.mob?.hide && !p.hdr && (p.k !== "slot" || emptyPlace(q, p)));

  // ----- With a finger: a tap chooses, pulling scrolls. What is chosen is pulled at once, the rest after a long press -----
  function down(e) {
    if (e.target.closest(".grip,.mempty_ button,.mz_ button")) return true; if (editing && MINI.node(editing)?.contains(e.target)) return true;
    if (document.activeElement !== document.body) document.activeElement?.blur?.();
    const hit = aim(e), n = hit && MINI.node(hit), mine = hit && chosen.length === 1 && chosen[0] === hit; let long = 0, on = false;
    const x0 = e.clientX, y0 = e.clientY, far = (m) => Math.hypot(m.clientX - x0, m.clientY - y0);
    const lift = () => { long = 0; if (on || !n || get(hit)?.lock) return; if (!mine) { choose([hit]); popShut = true; $("pop").hidden = true; } on = true; navigator.vibrate?.(12); pull(e, hit); };
    if (n && !get(hit)?.lock && !(mine && !tall(n))) long = setTimeout(lift, 380);
    const go = (m) => { if (on) return; const d = far(m); if (mine && !tall(n) && d > 5) { clearTimeout(long); lift(); } else if (d > 9) { clearTimeout(long); long = 0; stop(); } };
    const stop = () => { clearTimeout(long); for (const [k, f] of [["pointermove", go], ["pointerup", end], ["pointercancel", stop]]) removeEventListener(k, f); };
    const end = (m) => { stop(); if (on || far(m) > 9) return; if (!hit) { choose([]); return groundTap(m); } const same = mine ? { ...inner } : null; if (!mine) choose([hit]); const p = get(hit); if (!p) return;
      if (LIVE[p.k]) { touch(p, e); if (same?.tx && inner?.tx === same.tx) { const w = innerNode(); if (w) writeOn(p, w); } } else if (mine && p.k === "text") write_(p, e); };
    for (const [k, f] of [["pointermove", go], ["pointerup", end], ["pointercancel", stop]]) addEventListener(k, f); if (e.pointerType === "mouse") e.preventDefault(); return true;
  }
  const tall = (n) => n.getBoundingClientRect().height > desk.clientHeight * 0.4; // a big thing (a form, a grid) lets the page scroll under the finger: it is pulled after a long press
  function groundTap() { $("pop").dataset.key = ""; pageAt = [0, 0]; drawPop(); }
  desk.addEventListener("touchmove", (e) => { if (fly && e.cancelable) e.preventDefault(); }, { passive: false });
  desk.addEventListener("contextmenu", (e) => { if (MINI.on) e.preventDefault(); });

  function pull(e, id) {
    if (isFloat(pageItem(id))) return pullFloat(e, pageItem(id)); const n = MINI.node(id), ids = []; if (!n) return; (function all(x) { ids.push(x.dataset.id); x.kids_?.forEach((i) => { const k = MINI.node(i); if (k) all(k); }); })(n);
    const from = ids.map((i) => ({ i, e: MINI.node(i), m: { ...pageItem(i)?.mob } })), x0 = e.clientX, y0 = e.clientY, top = desk.scrollTop, left = n.offsetLeft, w = n.offsetWidth; let now = null, at = { clientX: x0, clientY: y0 }, frame = 0;
    fly = id; $("pop").hidden = true; over.replaceChildren(); n.classList.add("mfly_"); if (!n.kids_?.length) n.style.zIndex = 900;
    const line = make("div", { className: "mline_", hidden: true }); over.append(line);
    const put = () => {
      let dx = (at.clientX - x0) / z, dy = (at.clientY - y0 + desk.scrollTop - top) / z, stick = null; for (const [stop, where_] of [[PHONE / 2 - (left + w / 2), PHONE / 2], [SIDE - left, SIDE], [PHONE - SIDE - (left + w), PHONE - SIDE]]) if (Math.abs(dx - stop) < 6) { dx = stop; stick = where_; break; }
      line.hidden = stick === null; if (stick !== null) line.style.left = `${stick * z}px`; if (Math.hypot(dx, dy) < 1) return;
      now = from.map((f) => ({ ...f, m: { ...f.m, x: Math.round((f.m.x || 0) + dx), y: Math.round((f.m.y || 0) + dy) } })); now.forEach((f) => byHand(f.e, f.m));
    };
    const edge = () => { const d = desk.getBoundingClientRect(), by = at.clientY > d.bottom - 56 ? 9 : at.clientY < d.top + 48 ? -9 : 0; if (by) { desk.scrollTop += by; put(); } frame = requestAnimationFrame(edge); }; frame = requestAnimationFrame(edge);
    const go = (m) => { at = m; put(); };
    const stop = () => { cancelAnimationFrame(frame); for (const [k, f] of [["pointermove", go], ["pointerup", stop], ["pointercancel", stop]]) removeEventListener(k, f); fly = null; n.classList.remove("mfly_"); line.remove(); if (now) { now.forEach((f) => setMob(f.i, f.m)); keep(); } popShut = true; MINI.draw(); };
    addEventListener("pointermove", go); addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
  }
  function setMob(i, m) { const p = pageItem(i); if (!p) return; if (m && (m.x || m.y || m.hide || (m.s && m.s !== 1))) p.mob = m; else delete p.mob; }
  function bigger(e, p, n) { // the round handle: bigger or smaller, on the phone only
    e.preventDefault(); e.stopPropagation(); const r = n.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d0 = Math.hypot(e.clientX - cx, e.clientY - cy), m = { ...p.mob }, s0 = m.s || 1; fly = p.id; $("pop").hidden = true;
    const go = (k) => { m.s = num(Math.max(0.3, Math.min(3, (s0 * Math.hypot(k.clientX - cx, k.clientY - cy)) / d0))); byHand(n, m); MINI.over(); };
    const stop = () => { for (const [k, f] of [["pointermove", go], ["pointerup", stop], ["pointercancel", stop]]) removeEventListener(k, f); fly = null; setMob(p.id, m); keep(); popShut = true; MINI.draw(); };
    addEventListener("pointermove", go); addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
  }

  // ----- In the settings of a thing: its size and its place on the phone -----
  function phoneBlock(p) {
    const set = (m) => { setMob(p.id, m); keep(); MINI.draw(); $("pop").dataset.key = ""; drawPop(); }, size = (by) => () => set({ ...p.mob, s: num(Math.max(0.3, Math.min(3, (p.mob?.s || 1) * by))) });
    const first = word(t("Its first place"), () => { const n = MINI.node(p.id); (n?.kids_ || []).forEach((i) => setMob(i, null)); set(null); }, "say_"); first.disabled = !p.mob;
    return make("section", { className: "pblock_ mbar_" }, make("h4", { textContent: t("On the phone") }), make("div", { className: "prow_" }, make("div", { className: "pstep_" }, iconButton("less", t("Smaller"), size(1 / 1.1)), make("span", { textContent: `${Math.round((p.mob?.s || 1) * 100)}%` }), iconButton("more", t("Bigger"), size(1.1))), word(t("Hide it here"), () => { setMob(p.id, { ...p.mob, hide: 1 }); choose([]); keep(); MINI.draw(); say(t("Hidden on the phone. The background of the page brings it back.")); }, "say_"), first));
  }
  function hiddenBlock() { const l = items().filter((p) => p.mob?.hide); return l.length ? word(t("Show what is hidden on the phone ({n})", { n: l.length }), () => { l.forEach((p) => setMob(p.id, { ...p.mob, hide: 0 })); keep(); MINI.draw(); $("pop").dataset.key = ""; drawPop(); }, "wide") : ""; }

  // ----- Phone or computer, at the top -----
  function buttons() {
    const bar = document.querySelector(".zoom"); if (!isPhone()) { bar.querySelector(".mduo_")?.remove(); return; } let d = bar.querySelector(".mduo_");
    if (!d) { d = make("span", { className: "mduo_" }, ...[["phone", "Phone version"], ["computer", "Computer version"]].map(([k, l]) => { const b = iconButton("more", t(l), () => { setPref("edit", k); if (openMain === "Draw_" && k === "phone") { stopInk(false); openMain = null; } choose([]); MINI.sync(); drawSide(); }); b.dataset.k = k; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${k === "phone" ? "M8 3h8v18H8zM11 18h2" : "M3 5h18v11H3zM9 20h6M12 16v4"}"/></svg>`; return b; })); bar.append(d); }
    d.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.k === "phone") === wanted())));
  }
  addEventListener("resize", () => { MINI.sync(); MINI.size(); if (MINI.on) drawOver(); });
  document.fonts.addEventListener("loadingdone", () => MINI.soon());
  if (!only) MINI.sync();
}
