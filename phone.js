// ---------- The phone version of a website, made by itself from the computer version ----------
// The page is cut into bands and columns where it is empty, then everything is placed again, one under the other, on a screen 390 wide.
// What lies on something bigger (a text on a photo, on a colour) stays on it.
const PHONE = 390, SIDE = 18;
const isPhone = () => document.documentElement.clientWidth < 700;
const middleOf = (p) => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 });
function phonePage(q, art_, build) {
  // A button made of a colour and of words on it is one thing here
  const oneButton = (l) => { const gone = new Set(), out = new Map(); for (const b of l) { if (!b.btn || b.k !== "box") continue; const on = l.filter((p) => p !== b && middleOf(p).x > b.x && middleOf(p).x < b.x + b.w && middleOf(p).y > b.y && middleOf(p).y < b.y + b.h && p.w <= b.w + 2), words_ = on.find((p) => p.k === "text" && !p.arrow); if (!words_) continue; on.forEach((p) => gone.add(p)); const size = words_.size, pad = Math.max(8, (b.h - size * 1.3) / 2); out.set(b, { ...words_, x: b.x, y: b.y, w: b.w, h: b.h, role: "Button", bg: b.color, rad: b.rad, css: b.css, pad, lh: 1.3, align: "center", auto: 1, o: b.o, go: b.go || words_.go }); } return out.size ? l.filter((p) => !gone.has(p)).map((p) => out.get(p) || p) : l; };
  const every_ = oneButton(q.items).filter((p) => !p.hide && !(p.k === "tool" && p.tl === "wa" && p.at !== "page") && (p.k !== "slot" || emptyPlace(q, p)) && (moving_ || !p.mob?.hide || p.k === "forge") && !p.deco && !(p.k === "box" && p.w < 5 && p.h > 12) && !(p.hdr && p.role === "Button")).map((p, z) => ({ p: structuredClone(p), z, kids: [] })), head = every_.filter((a) => a.p.hdr), all = every_.filter((a) => !a.p.hdr);
  const sky_ = every_.find((a) => a.p.k === "scene" && a.p.top && String(a.p.sc).startsWith("n_"))?.p.bg; // a special of the shops gives its colour to the header
  for (const { p } of every_) if (p.top && ["scene", "dish"].includes(p.k)) { p.y += p.top; p.h -= p.top; delete p.top; } // the header was over it: here it comes first
  // The three lines of the side menu stay in the corner
  const lines_ = every_.find((a) => a.p.k === "burger"); for (const l of [every_, head, all]) { const i = l.indexOf(lines_); if (i >= 0 && l !== every_) l.splice(i, 1); }
  const hold = new Set(["image", "video", "walk", "box", "album", "gallery"]);
  // Who lies on whom
  for (const a of all) {
    const m = middleOf(a.p), under_ = all.filter((b) => b !== a && hold.has(b.p.k) && b.p.h > 60 && b.p.w > 60 && (b.p.w * b.p.h > a.p.w * a.p.h * 1.8 || (b.p.k === "box" && a.p.grp && a.p.grp === b.p.grp && b.p.w * b.p.h > a.p.w * a.p.h && a.p.x > b.p.x - 4 && a.p.y > b.p.y - 4 && a.p.x + a.p.w < b.p.x + b.p.w + 4 && a.p.y + a.p.h < b.p.y + b.p.h + 90)) && m.x > b.p.x && m.x < b.p.x + b.p.w && m.y > b.p.y && m.y < b.p.y + b.p.h);
    a.on = under_.sort((x, y) => x.p.w * x.p.h - y.p.w * y.p.h)[0];
  }
  all.forEach((a) => a.on?.kids.push(a));
  const put = (a) => { a.e = build(a.p); a.e.style.zIndex = a.z; art_.append(a.e); return a.e; };
  const move = (a, x, y) => { a.p.x = x; a.p.y = y; a.e.style.left = `${x}px`; a.e.style.top = `${y}px`; };
  const smaller = (s) => (s <= 20 ? Math.max(s, 12) : Math.round(20 + (s - 20) * 0.42));
  const guess = (a) => (a.p.k === "text" ? (a.p.w * smaller(a.p.size)) / a.p.size : a.p.k === "bag" ? 44 : a.p.k === "forge" ? 204 : a.p.w);
  // Where a thing stands in its column: on the left, in the middle or on the right
  const stand = (p, ref) => { const m = middleOf(p).x, c = ref.x + ref.w / 2; if (Math.abs(m - c) < ref.w * 0.04 && (ref.w > 900 || p.x - ref.x > 8)) return "center"; if (p.x - ref.x > ref.w * 0.55) return "right"; return "left"; };
  const lay = (a, how, x, w, wide) => ({ left: x, center: x + (w - wide) / 2, right: x + w - wide })[how];

  function text(a, x, w, how) {
    const p = a.p, was = p.size;
    if (p.st) { const k = Math.min(smaller(was) / was, w / p.w); p.size = was * k; p.pad *= k; p.w *= k; p.h *= k; p.html = p.html.replace(/font-size:\s*([\d.]+)px/g, (_, v) => `font-size:${Math.round(v * k)}px`); put(a); return { w: p.w, h: p.h, x: lay(a, how, x, w, p.w) }; } // stretched by hand: it keeps its shape
    p.size = smaller(was); if (was >= 150) p.size = Math.max(40, Math.min(p.size * 1.3, Math.floor(w / (Math.max(p.html.replace(/<[^>]*>/g, "").length, 2) * (p.font === "Fraunces" && p.weight > 700 ? 0.72 : 0.6)))));
    const need = (p.w * p.size) / was;
    if (p.auto && need > w && need < w * 1.7 && p.size > 22) p.size = Math.max(18, Math.floor((p.size * w * 0.98) / need));
    const k = p.size / was;
    p.html = p.html.replace(/font-size:\s*([\d.]+)px/g, (_, v) => `font-size:${Math.round(v * k)}px`);
    if (p.auto && (p.w * k <= w + 1)) { const e = put(a); return { w: e.offsetWidth, h: e.offsetHeight, x: lay(a, how, x, w, e.offsetWidth) }; }
    p.auto = 0; p.w = w;
    const e = put(a);
    return { w, h: e.offsetHeight, x };
  }
  // One thing, with what lies on it. x, w: the room it has. Gives the y under it
  function one(a, x, w, y, ref) {
    const p = a.p, k = p.k, how = stand(p, ref), from = { ...p }, touches = p.x <= 6 || p.x + p.w >= WIDE - 6, page_ = w >= PHONE - 2 * SIDE, full = page_ && ((touches && p.w > 380) || (p.w > 1200 && !((p.grp || p.mi) && k === "grid" && !touches)));
    if (full && k !== "text") { x = 0; w = PHONE; }
    p.r = Math.abs(p.r || 0) > 20 && k === "text" ? 0 : p.r;
    if (k === "text") { const r = text(a, x, w, p.role === "Button" && how === "right" ? "left" : how); move(a, r.x, y); return y + r.h; }
    if (k === "box" && p.h > 60 && a.kids.length) { // a colour with things on it
      p.w = w; put(a);
      const pad = full ? SIDE : 16, end = flow(a.kids, x + pad, w - 2 * pad, y + 30, { x: from.x, w: from.w }) + 30;
      p.h = end - y; a.e.style.width = `${w}px`; a.e.style.height = `${p.h}px`; move(a, x, y);
      return end;
    }
    if (k === "band") { p.w = w; p.h = Math.max(44, p.h * 0.55); p.size = Math.max(15, p.size * 0.5); }
    else if (k === "bag") { p.w = p.h = 44; }
    else if (k === "table") { p.w = w; p.size = Math.max(13, Math.min(p.size, 17)); }
    else if (k === "forge") { p.w = 204; }
    else if (k === "box") { if (p.w > w) { p.h = p.h > 60 ? Math.max(60, p.h * 0.5) : p.h; p.w = w; } else if (p.h > 60) { p.h = (p.h * w) / p.w; p.w = w; } }
    else if (k === "walk") { p.w = w; p.h = 600; p.spread = Math.max((p.spread ?? 0.42) * 2, 0.6); p.ws = (p.ws ?? 1) * 1.15; }
    else if (k === "rope") { p.w = w; p.ph = Math.min(p.ph || 310, 250); p.h = p.ph + 122; }
    else if (k === "grid") { p.w = w; p.split = 0; p.cols = Math.min(p.cols, p.form === "rows" ? 1 : 2); p.gx = Math.min(p.gx, 12); p.gy = Math.min(p.gy, 32); }
    else if (k === "tool") { p.w = Math.min(p.w, w); if (p.tl === "rev" && ["r5", "r6", "r8"].includes(p.sk)) p.h = Math.max(p.h, 460); }
    else if (k === "scene") { p.w = w; p.h = { wheel: 700, book: 400, rail: 640, room: 700, ring: 560, reel: 760, stairs: 560, counter: 620, n_toss: 640, n_layers: 700, n_lean: 560, n_field: 640, n_verbs: 740, n_signs: 660, n_pack: 800, n_steps: 620, n_bento: 760, n_fill: 340, n_pets: 560, n_bowl: 830, n_museum: 620, n_torch: 600, n_room: 600, n_zoom: 1700, n_sacks: 560, n_view: 640, n_tapes: 610, n_strip: 1900, n_soil: 560, n_shelf: 640, n_riot: 610, n_rise: 2100, n_tilt: 470, n_heat: 560, n_press: 610, n_halves: 2200, n_rack: 470, n_load: 772, n_lens: 640, n_wick: 640, n_plinth: 600, n_screen: 640, n_wash: 720, n_hang: 640, n_real: 620, n_files: 640, n_word: 560, n_oswin: 720, n_need: 690, n_grid: 660, n_waist: 730, n_buckle: 700, n_sol: 620, n_hours: 760, n_twice: 800, n_snip: 680, n_cloth: 850, n_span: 760, n_drift: 700, n_rip: 800, n_peel: 730, n_fall: 760, n_slice: 780, n_crate: 740, n_pinup: 720, n_unroll: 640, n_pile: 620, n_film: 790, n_bits: 400, n_mist: 660, n_level: 720, n_tumble: 680, n_blot: 690, n_engrave: 930, n_notes: 900, n_veil: 520, n_sheet: 620, n_master: 640, n_brew: 850, n_map: 2900, n_lines: 720, n_mpage: 4300, n_opening: 640, n_reels: 620, n_orbit: 1800, n_facts: 1900, n_decks: 14 + Math.ceil(Math.min(40, productsOf(p).length) / 2) * 201 }[p.sc] || 600; }
    else if (k === "plates") { p.w = w; p.ps = 292; p.step = 286; }
    else if (k === "dish") p.w = w;
    else if (k === "html") { p.w = from.w > 700 ? PHONE : w; if (p.w === PHONE) x = 0; delete p.tall; }
    else if (p.logo) { const f = Math.min(1, 180 / p.w); p.w *= f; p.h *= f; }
    else if (k === "gallery") { p.h = p.look === "tiles" ? w * Math.min(p.h / p.w, 1.2) : w * 1.08; p.w = w; }
    else if (k === "buy" || k === "thanks") p.w = w;
    else if (p.w > 150 || p.w > w) { p.h = Math.min((p.h * w) / p.w, w * 1.5); p.w = w; }
    if (k !== "walk" && !(k === "html" && p.w === PHONE)) p.w = Math.min(p.w, w);
    const e = put(a);
    if (k === "plates") e.living?.tall?.();
    if (k === "thanks") { e.style.height = "auto"; e.style.minHeight = "640px"; }
    if (AUTO.has(k) || k === "thanks" || k === "dish") p.h = e.offsetHeight;
    move(a, k === "html" && p.w === PHONE ? 0 : lay(a, how, x, w, p.w), y);
    // What lies on it keeps its place on it
    let under = y + p.h; const asIs = a.kids.map((c) => structuredClone(c.p));
    for (const c of a.kids) {
      if (k === "walk" && c.p.k === "text" && middleOf(c.p).y > from.y + from.h * 0.75) { under = one(c, SIDE, PHONE - 2 * SIDE, under + 18, ref); continue; } // the small photos are there: the words go under
      const m = middleOf(c.p), fx = (m.x - from.x) / from.w, fy = (m.y - from.y) / from.h, left = c.p.x - from.x < from.w * 0.12, right = from.x + from.w - c.p.x - c.p.w < from.w * 0.12, room = p.w - 28;
      let ww, hh;
      if (c.p.k === "text") { const r = text(c, p.x + 14, room, "left"); ww = r.w; hh = r.h; }
      else { const f = c.p.k === "bag" || c.p.k === "forge" ? 1 : Math.min((p.w / from.w) * (from.w > 900 ? 1.7 : 1), room / c.p.w); if (c.p.k === "bag") c.p.w = c.p.h = 44; else { c.p.w *= f; c.p.h *= f; } const e = put(c); ww = c.p.w; hh = AUTO.has(c.p.k) ? e.offsetHeight : c.p.h; }
      const cx = left && ww < room ? p.x + 14 : right ? p.x + p.w - 14 - ww : p.x + p.w * fx - ww / 2;
      let cy = p.y + p.h * fy - hh / 2; if (k === "walk") cy = fy < 0.12 ? p.y + 14 + (44 - hh) / 2 : cy;
      move(c, Math.max(p.x + 8, Math.min(cx, p.x + p.w - ww - 8)), Math.max(p.y + 6, Math.min(cy, p.y + p.h - hh - 6)));
    }
    // On a photo that is too small now, the texts would pile up: they come one under the other, and the photo is as tall as they need
    if (["image", "video"].includes(k) && p.fit !== "contain" && !p.st && !p.r && a.kids.length > 1) {
      const over_ = (q, z, m) => Math.min(q.x + q.w, z.x + z.w) - Math.max(q.x, z.x) > m && Math.min(q.y + q.h, z.y + z.h) - Math.max(q.y, z.y) > m, spot = (c) => ({ x: c.p.x, y: c.p.y, w: c.e.offsetWidth, h: c.e.offsetHeight });
      if (a.kids.some((c, i) => a.kids.some((d, j) => j > i && !over_(asIs[i], asIs[j], 2) && over_(spot(c), spot(d), 5)))) {
        a.kids.forEach((c, i) => { c.e.remove(); c.e = undefined; c.p = asIs[i]; }); const pad = p.w >= PHONE - 2 ? SIDE : 14, end = flow(a.kids, p.x + pad, p.w - 2 * pad, y + 34, { x: from.x, w: from.w }) + 30;
        p.h = Math.max(p.h, end - y); a.e.style.height = `${p.h}px`; under = y + p.h;
      }
    }
    return under;
  }
  // The empty lanes between things, across (y) or down (x)
  function lanes(list, at_, size) {
    const s = [...list].sort((a, b) => a.p[at_] - b.p[at_]), out = []; let end = -1e9, group = [];
    for (const a of s) { if (group.length && a.p[at_] >= end - 6) { out.push({ gap: Math.max(a.p[at_] - end, 0), group }); group = []; } group.push(a); end = Math.max(end, a.p[at_] + a.p[size]); }
    return { cuts: out.map((o) => o.gap), groups: [...out.map((o) => o.group), group] };
  }
  const bounds = (g) => { const x = Math.min(...g.map((a) => a.p.x)), w = Math.max(...g.map((a) => a.p.x + a.p.w)) - x; return { x, w }; };
  const space = (gap, big = 52) => (gap < 4 ? 0 : Math.max(8, Math.min(gap * 0.55, big)));
  function flow(list, x, w, y, ref) {
    if (!list.length) return y;
    if (list.length === 1) return one(list[0], x, w, y, ref);
    const rows = lanes(list, "y", "h"), cols = lanes(list, "x", "w"), gy = rows.cuts.length ? Math.max(...rows.cuts) : -1, gx = cols.cuts.length ? Math.max(...cols.cuts) : -1;
    if (gy < 0 && gx < 0) { let end = y; for (const a of [...list].sort((a, b) => a.p.y - b.p.y || a.p.x - b.p.x)) end = one(a, x, w, end, ref) + 12; return end - 12; }
    if (gx < 0 || (gy >= 0 && gy * 1.3 >= gx)) {
      const i = rows.cuts.indexOf(gy), end = flow(rows.groups.slice(0, i + 1).flat(), x, w, y, ref);
      return flow(rows.groups.slice(i + 1).flat(), x, w, end + space(gy), ref);
    }
    // Side by side
    let groups = [cols.groups[0]]; cols.cuts.forEach((g, i) => { if (g >= gx * 0.18 || g < 4) groups.push(cols.groups[i + 1]); else groups[groups.length - 1] = [...groups[groups.length - 1], ...cols.groups[i + 1]]; });
    const wides = groups.map((g) => Math.max(...g.map(guess))), low = groups.every((g) => g.length === 1 && g[0].p.h < 90), sum = wides.reduce((a, b) => a + b, 0) + 14 * (groups.length - 1);
    if (low && sum <= w) { // it fits on one line: the first on the left, the last on the right
      const was = groups.map((g) => ({ ...g[0].p })), near = gx < 60, first = stand(was[0], ref), ends = [];
      let at_ = near ? lay(0, first === "right" ? "right" : first, x, w, sum) : x;
      groups.forEach((g, i) => {
        ends.push([g[0], one(g[0], x, w, y, ref)]);
        const wide = g[0].e.offsetWidth, how = near ? null : stand(was[i], ref);
        move(g[0], near ? at_ : groups.length === 2 && i ? x + w - wide : lay(0, i === 0 && how !== "center" ? "left" : how, x, w, wide), y); at_ += wide + 14;
      });
      if (!near && groups.length > 1) { const [a, b] = [ends[0][0], ends[1][0]]; if (a.p.x + a.e.offsetWidth > b.p.x - 6) move(a, x, y); }
      const high = Math.max(...ends.map(([, v]) => v)) - y;
      ends.forEach(([a, v]) => move(a, a.p.x, y + (high - (v - y)) / 2));
      return y + high;
    }
    const half = (w - 14) / 2, media = groups.every((g) => g.length <= 3 && g.some((a) => ["image", "video"].includes(a.p.k))) && groups.length > 1 && groups.every((g) => bounds(g).w < 520), text_ = groups.length > 2 && groups.filter((_, i) => wides[i] <= half * 1.3).length >= groups.length - 1 && groups.every((g) => g.every((a) => ["text", "image", "icon", "forge", "box"].includes(a.p.k)));
    if (media || text_) { // two by two
      let end = y; for (let i = 0; i < groups.length; i += 2) { const lone = i === groups.length - 1, a = flow(groups[i], x, lone && !media ? w : half, end, bounds(groups[i])), b = lone ? a : flow(groups[i + 1], x + half + 14, half, end, bounds(groups[i + 1])); end = Math.max(a, b) + (media ? 14 : 28); }
      return end - (media ? 14 : 28);
    }
    // One under the other; a photo next to products comes first
    if (groups.length === 2 && groups[1].length === 1 && groups[1][0].p.k === "image" && groups[0].some((a) => a.p.k === "grid")) groups = groups.reverse();
    let end = y; groups.forEach((g, i) => { end = flow(g, x, w, end, g.length > 1 ? bounds(g) : ref) + (i < groups.length - 1 ? space(gx, 28) : 0); });
    return end;
  }
  // The header: its message on the strip, the name and the bag on one line, the links under them
  let head_ = 0;
  if (head.length) {
    const strip = head.find((a) => (a.p.k === "box" || a.p.k === "band") && a.p.w > 1200 && a.p.y < 2 && a.p.h > 12 && a.p.h < 60), told = strip && head.filter((a) => a.p.k === "text" && middleOf(a.p).y < strip.p.y + strip.p.h), texts = head.filter((a) => a.p.k === "text" && !told?.includes(a)), name = [...texts].sort((a, b) => b.p.size - a.p.size)[0], links = texts.filter((a) => a !== name).sort((a, b) => a.p.x - b.p.x), rule = head.find((a) => a.p.k === "box" && a.p.h < 6);
    const line = (a, size) => { a.p.size = size; a.p.auto = 1; const e = put(a); e.style.width = "max-content"; return e; };
    if (strip) { strip.p.w = PHONE; strip.p.h = 34; strip.p.size = 13; put(strip); move(strip, 0, 0); head_ = 34; told.forEach((a) => { const e = line(a, 13); move(a, (PHONE - e.offsetWidth) / 2, (34 - e.offsetHeight) / 2); }); }
    const bag_ = head.find((a) => a.p.k === "bag"); if (bag_) { bag_.p.w = bag_.p.h = 44; put(bag_); move(bag_, PHONE - 58, head_ + 8); }
    if (name) { const e = line(name, Math.min(name.p.size, 27)); if (e.offsetWidth > 250) e.style.fontSize = `${(name.p.size * 250) / e.offsetWidth}px`; move(name, name.p.align === "center" ? (PHONE - e.offsetWidth) / 2 : lines_ ? 62 : SIDE, head_ + (60 - e.offsetHeight) / 2); }
    head_ += 60;
    if (links.length) { const es = links.map((a) => line(a, 15)); let row = [], wide = 0; const rows = []; links.forEach((a, i) => { const w = es[i].offsetWidth; if (row.length && wide + w + 18 * row.length > PHONE - 2 * SIDE) { rows.push(row); row = []; wide = 0; } row.push([a, es[i]]); wide += w; }); rows.push(row); for (const list of rows) { const links = list.map((q) => q[0]), es = list.map((q) => q[1]), sum = es.reduce((v, e) => v + e.offsetWidth, 0), gap = Math.min(26, (PHONE - 2 * SIDE - sum) / Math.max(links.length - 1, 1)); let x = (PHONE - sum - gap * (links.length - 1)) / 2; links.forEach((a, i) => { move(a, x, head_ + 2); x += es[i].offsetWidth + gap; }); head_ += rows.length > 1 ? 32 : 38; } }
    if (rule) { rule.p.w = PHONE; put(rule); move(rule, 0, head_ - 1); }
    const under_ = !head.some((a) => a.p.k === "box" && a !== strip && a.p.w > 1200 && a.p.h >= 60) && all.find((a) => a.p.back && a.p.k === "box" && a.p.w > 1200 && a.p.y < 2 && a.p.h > 200), top_c = under_ && String(under_.p.color).match(/#[0-9a-f]{6}|rgba?\([^)]*\)/i); // the menu lies over a banner: it takes its colour
    if (!top_c && sky_ && !head.some((a) => a.p.k === "box")) head.push({ p: { id: "sky", k: "box", x: 0, y: 0, w: WIDE, h: 100, color: sky_ }, z: 0, kids: [] });
    if (top_c) head.push({ p: { ...structuredClone(under_.p), id: `${under_.p.id}h`, color: top_c[0], css: "", rad: 0, bw: 0, h: 100 }, z: 0, kids: [] });
    const ground = head.find((a) => a.p.k === "box" && a !== strip && a.p.w > 1200 && a.p.h >= 60); if (ground) { const top = strip ? 34 : 0, whole = ground.p.x < 2; if (!whole) ground.p.rad = Math.min(ground.p.rad, 26); ground.p.w = whole ? PHONE : PHONE - 16; ground.p.h = head_ - top - (whole ? 0 : 12); put(ground); move(ground, whole ? 0 : 8, top + (whole ? 0 : 6)); }
    head.filter((a) => a.p.k === "box" && a.e === undefined).forEach((a) => { if (name && a.p.w < 400 && a.p.h > 40 && a.p.w > 100) { a.p.w = name.e.offsetWidth + 24; a.p.h = 44; put(a); move(a, name.p.x - 12, name.p.y + name.e.offsetHeight / 2 - 22); } else a.e = null; });
    const others = head.filter((a) => a.e === undefined && a.p.k !== "box"); others.forEach((a) => { const f = Math.min(1, 44 / a.p.h, 150 / a.p.w); a.p.w *= f; a.p.h *= f; put(a); move(a, SIDE, head_ - 52); });
  }
  // A bag alone in the corner stays in the corner, over the page
  const corner = all.find((a) => a.p.k === "bag" && !a.on && a.p.y < 80 && !all.some((b) => b !== a && b.p.y < 100 && b.p.h < 120));
  if (corner) { corner.p.w = corner.p.h = 44; put(corner).style.zIndex = 999; move(corner, PHONE - 58, 10); }
  if (lines_) { lines_.p.w = lines_.p.h = 44; put(lines_).style.zIndex = 999; move(lines_, 8, 8); }
  const top_ = all.filter((a) => !a.on && a !== corner), first = Math.min(...top_.map((a) => a.p.y), 1e9);
  const last = Math.max(...top_.map((a) => a.p.y + a.p.h), 0), rest = q.h - last;
  const end = top_.length ? flow(top_, SIDE, PHONE - 2 * SIDE, head.length ? head_ + (first > 170 ? 16 : 0) : first < 6 ? 0 : lines_ ? 58 : Math.min(first, 16), { x: 0, w: WIDE }) : 0;
  const laid = every_.filter((a) => a.e); let low_ = 0;
  // What was moved by hand on the phone goes from its own place
  for (const a of laid) { a.e.auto_ = { x: a.p.x, y: a.p.y }; a.e.kids_ = a.kids.map((k) => k.p.id); const m = a.p.mob; if (!m) continue; a.p.x += m.x || 0; a.p.y += m.y || 0; byHand(a.e, m); low_ = Math.max(low_, a.p.y + a.e.offsetHeight + 20); }
  stackUp(laid.map((a) => Object.assign(a.p, { w: a.e.offsetWidth, h: a.e.offsetHeight })), (p) => laid.find((a) => a.p === p).e);
  laid.forEach((a) => { if (a.p.mob && (a.p.mob.x || a.p.mob.y) && !a.kids.length && !a.p.mid && a.p.k !== "walk") a.e.style.zIndex = 500 + a.z; }); // over what it was put on
  return Math.max(low_, end + Math.min(Math.max(rest, 0), 40), 300);
}

// ---------- Moving things on the phone version, by hand ----------
// p.mob: { x, y (how far from its automatic place), s (size), hide }. The computer version does not change.
// It happens in the frame of the preview; each change is sent to the editor, which keeps it.
let moving_ = false, held_ = null; const back_ = [];
function byHand(e, m = {}) { e.style.left = `${e.auto_.x + (m.x || 0)}px`; e.style.top = `${e.auto_.y + (m.y || 0)}px`; e.style.scale = m.s && m.s !== 1 ? m.s : ""; e.style.opacity = m.hide ? 0.25 : e.dataset.o ?? ""; }
function phoneMode(on) {
  const s = $("show"); if (moving_ === on) return; moving_ = on; held_ = null; s.classList.toggle("pmove_", on); const top = s.scrollTop; openShow(shown); s.scrollTop = top; phoneBar();
}
const itemsOn = () => site.pages[shown].items, phoneNode = (i) => $("show").querySelector(`.it[data-id="${i}"]`);
function phoneSave(changes, undo = true) { // changes: { id: mob or null }
  if (undo) back_.push({ page: shown, list: Object.fromEntries(Object.keys(changes).map((i) => [i, structuredClone(itemsOn().find((p) => p.id === i)?.mob || null)])) });
  for (const [i, m] of Object.entries(changes)) { const p = itemsOn().find((x) => x.id === i); if (!p) continue; if (m && (m.x || m.y || m.hide || (m.s && m.s !== 1))) p.mob = m; else delete p.mob; }
  parent.postMessage({ phone: "set", page: site.pages[shown].id, list: changes }, "*");
  const art_ = $("show").querySelector(".art"), low = Math.max(...[...art_.querySelectorAll(":scope>.it")].map((e) => e.offsetTop + e.offsetHeight)) + 20; if (low > art_.offsetHeight) { art_.style.height = `${low}px`; art_.parentElement.style.height = `${low * (art_.getBoundingClientRect().width / PHONE)}px`; }
}
function phoneHold(i) { held_ = i; $("show").querySelectorAll(".pheld_").forEach((e) => e.classList.remove("pheld_")); if (i) phoneNode(i)?.classList.add("pheld_"); phoneBar(); }
function phoneBar() {
  $("show").querySelector(".pbar_")?.remove(); if (!moving_) return;
  const p = held_ && itemsOn().find((x) => x.id === held_), m = p?.mob || {}, b = (text, click, label, off) => { const x = make("button", { type: "button", textContent: text, disabled: Boolean(off) }); if (label) x.ariaLabel = x.title = label; x.addEventListener("click", click); return x; };
  const size = (by) => () => { const s = Math.round(Math.max(0.3, Math.min(3, (m.s || 1) * by)) * 100) / 100; phoneSave({ [p.id]: { ...m, s } }); byHand(phoneNode(p.id), { ...m, s }); phoneBar(); };
  const undo = b(t("Undo"), () => { const o = back_.pop(); if (!o) return; if (o.page !== shown) openShow(o.page); phoneSave(o.list, false); const top = $("show").scrollTop; openShow(shown); $("show").scrollTop = top; phoneHold(null); }, "", !back_.length);
  $("show").append(make("div", { className: "pbar_" }, ...(p ? [b("−", size(1 / 1.1), t("Smaller")), b("+", size(1.1), t("Bigger")), p.k === "forge" ? "" : b(t(m.hide ? "Show" : "Hide it"), () => { phoneSave({ [p.id]: { ...m, hide: m.hide ? 0 : 1 } }); byHand(phoneNode(p.id), p.mob || {}); phoneBar(); }), b(t("Put it back"), () => { phoneSave({ [p.id]: null }); byHand(phoneNode(p.id)); phoneBar(); }, "", !p.mob)] : [make("span", { textContent: t("Click a thing, then pull it where you want.") })]), undo));
}
function phoneMover() {
  const s = $("show"), inBar = (e) => e.target.closest?.(".pbar_"), art_ = () => s.querySelector(".art");
  const at = (e) => { const list = [...new Set(document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest?.("#show .it")).filter(Boolean))]; if (!list.length) return null; const mine = list.find((n) => n.dataset.id === held_), area = (n) => n.offsetWidth * n.offsetHeight; return mine || list.slice(1).find((n) => area(n) < area(list[0]) * 0.4) || list[0]; };
  let far = false;
  s.addEventListener("click", (e) => { if (!moving_ || inBar(e)) return; e.stopPropagation(); e.preventDefault(); }, true);
  for (const k of ["pointerup", "pointermove", "pointerenter", "pointerover"]) s.addEventListener(k, (e) => { if (moving_ && !inBar(e)) e.stopPropagation(); }, true);
  s.addEventListener("pointerdown", (e) => {
    if (!moving_ || inBar(e) || e.button) return; e.stopPropagation(); far = false;
    const n = at(e); if (!n) return phoneHold(null); if (e.pointerType === "touch" && n.dataset.id !== held_) return phoneHold(n.dataset.id); // with a finger: first a tap, then it can be pulled
    e.preventDefault(); if (n.dataset.id !== held_) phoneHold(n.dataset.id);
    const z = art_().getBoundingClientRect().width / PHONE, ids = []; (function all(x) { ids.push(x.dataset.id); x.kids_?.forEach((i) => { const k = phoneNode(i); if (k) all(k); }); })(n);
    const from = ids.map((i) => ({ i, e: phoneNode(i), m: structuredClone(itemsOn().find((p) => p.id === i)?.mob || {}) })), x0 = e.clientX, y0 = e.clientY, top = s.scrollTop, left = n.offsetLeft, w = n.offsetWidth; let now = null;
    const go = (m) => {
      let dx = (m.clientX - x0) / z, dy = (m.clientY - y0 + s.scrollTop - top) / z; if (!far && Math.hypot(dx, dy) < 4) return; far = true;
      for (const stop of [PHONE / 2 - (left + w / 2), SIDE - left, PHONE - SIDE - (left + w)]) if (Math.abs(dx - stop) < 5) { dx = stop; break; } // it stops at the middle and at the sides
      now = from.map((f) => ({ ...f, m: { ...f.m, x: Math.round((f.m.x || 0) + dx), y: Math.round((f.m.y || 0) + dy) } })); now.forEach((f) => byHand(f.e, f.m)); if (!n.kids_?.length) n.style.zIndex = 900;
      if (m.clientY > innerHeight - 40) s.scrollTop += 12; else if (m.clientY < 40) s.scrollTop -= 12;
    };
    const stop = () => { removeEventListener("pointermove", go, true); removeEventListener("pointerup", stop, true); removeEventListener("pointercancel", stop, true); if (now) { phoneSave(Object.fromEntries(now.map((f) => [f.i, f.m]))); phoneBar(); } };
    addEventListener("pointermove", go, true); addEventListener("pointerup", stop, true); addEventListener("pointercancel", stop, true);
  }, true);
  addEventListener("message", (e) => { if (e.source === parent && e.data?.phone === "mode") phoneMode(Boolean(e.data.move)); });
  parent.postMessage({ phone: "ready" }, "*");
}
