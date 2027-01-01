// ---------- The editor: a page of squares that people fill, move, resize, remove ----------
// A page is 1440 wide. Each part has: k (slot, text, image, video, box, or a living part of parts.js), x, y, w, h, r (rotation), o (opacity)
const $ = (id) => document.getElementById(id), WIDE = 1440;
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const clamp = (v, a, b) => Math.min(Math.max(v, a), b), round = (v) => Math.round(v * 10) / 10;
const DRAW = { layers: DRAW_MORE.layers, draw: "M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19zM14 7l3 3M11 20h9", burger: "M4 7h16M4 12h16M4 17h16", plates: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", dish: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h4", band: "M3 8h18v8H3zM7 12h10M14.500 9.800L17 12l-2.500 2.200", scene: "M12 4l2.200 5.300L20 10l-4.300 3.800L17 19.500 12 16.400 7 19.500l1.300-5.700L4 10l5.800-.7z", tool: "M4 8h9M17 8h3M4 16h3M11 16h9M15 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z", table: "M4 5h16v14H4zM4 10h16M4 14.500h16M9.500 5v14M14.700 5v14",
  code_: "M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5", motion: "M4 8h7M4 12h4M4 16h7M20 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0z", text: "M5 6V4h14v2M12 4v16M9 20h6", icon: "M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z", image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9.500h.01", video: "M4 6h11v12H4zM15 10l5-3v10l-5-3", slot: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M12 9v6M9 12h6", box: "M5 5h14v14H5z", button: "M3 8h18v8H3zM8 12h8",
  wall: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 8h.01", link: "M10 14a4 4 0 0 0 5.700 0l3.500-3.500a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0l-3.500 3.500a4 4 0 0 0 5.700 5.700L12 17.700", eraser: "M8 20h12M5 15.500l8.500-9a2 2 0 0 1 2.900 0l3.200 3.200a2 2 0 0 1 0 2.900L13 19.500H9zM9.500 10.800l6.200 6.100", move: "M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500", restart: "M4 4.500V10h5.500M4.600 10a8 8 0 1 1-.6 4.500", drop: "M12 3.500s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z", none_: "M5 5h14v14H5zM5 19L19 5", zone1: "M4 4h16v16H4zM4 9.500h16M7 6.800h5", zone2: "M4 4h16v16H4zM4 8h16M4 16h16M8 12h8", zone3: "M4 4h16v16H4zM4 14.500h16M7 17.300h5", wave: "M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0", side_: "M4 5h16v14H4zM9.500 5v14", shut: "M6 6l12 12M18 6L6 18", brush: "M4 20c0-3 1-5 4-5a2.500 2.500 0 0 1 0 5zM10 14L19 4l1.500 1.500L11.500 16", wand: "M5 19L15 9M17 3v4M15 5h4M20 11v3M18.500 12.500h3M9 4v3M7.500 5.500h3", album: "M3 7h13v13H3zM7 7V4h14v13h-5M6 17l3-4 3 3 2-2 2 2", walk: "M9 4h6v16H9zM3 7h3v10H3M21 7h-3v10h3", rope: "M2 5h20M7 5v3M4 8h6v9H4zM17 5v3M15 8h4v9h-4z", grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", gallery: "M3 5h13v14H3zM19 7v10M22 9v6", buy: "M5 4h14v16H5zM8 9h8M8 13h8M9 17h6", bag: "M5 9h14v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM9 11V7a3 3 0 0 1 6 0v4", thanks: "M4 13l5 5L20 6", forge: "M4 6l4 12 4-9 4 9 4-12", down: "M6 9l6 6 6-6", up: "M6 15l6-6 6 6", undo: "M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2", redo: "M15 7l5 5-5 5M20 12H10a5 5 0 0 0 0 10h2", less: "M6 12h12", more: "M6 12h12M12 6v12", back: "M15 5l-7 7 7 7", copy: "M8 8h12v12H8zM16 8V4H4v12h4", bin: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13", front: "M12 20V5M6 11l6-6 6 6", behind: "M12 4v15M6 13l6 6 6-6", lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3", eye: "M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 12h.01",
  left: "M4 6h16M4 12h10M4 18h13", center: "M4 6h16M7 12h10M5.500 18h13", right: "M4 6h16M10 12h10M7 18h13",
  pleft: "M4 4v16M8 8h12v8H8z", pcenter: "M12 3v18M5 8h14v8H5z", pright: "M20 4v16M4 8h12v8H4z", ptop: "M4 4h16M8 8h8v12H8z", pmiddle: "M3 12h18M8 5h8v14H8z", pbottom: "M4 20h16M8 4h8v12H8z",
};
Object.assign(DRAW, INK_ICONS);
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DRAW[n]}"/></svg>`;
const iconButton = (n, label, click) => { const b = make("button", { className: "icon", type: "button", title: label, ariaLabel: label, innerHTML: svg(n) }); b.addEventListener("click", click); return b; };

// ---------- Fonts: a file of fonts/library is loaded only when one of its fonts is needed ----------
const packs = {}, kindOf = Object.fromEntries(FONTS.map(([n, kind, pack]) => [n, { kind, pack }]));
// A font is unpacked only when it is used: a whole file of them froze a phone for two seconds
const waitingFonts = {}, ARAB_ = { unicodeRange: "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF" };
function fontPack(list) { for (const [name, faces] of list) waitingFonts[name] = faces; }
function unpack_(name) { const faces = waitingFonts[name]; if (!faces) return; delete waitingFonts[name]; for (const [sub, weight, data] of faces) document.fonts.add(new FontFace(name, Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), { weight, ...(sub === "arabic" ? ARAB_ : {}) })); settleSoon(); }
let settling_ = 0; const settleSoon = () => { if (!settling_) settling_ = requestAnimationFrame(() => { settling_ = 0; settle(); }); };
// Online: only the piece of this font (fonts.bin), kept on the device for the next time
const online_ = /^https?:$/.test(location.protocol) && (!window.WF_OUT || WF_OUT.shop) && typeof FONT_AT !== "undefined", asked_ = {};
async function piece_(name, arab) {
  const rows = FONT_AT[name].filter((r) => r[0] === arab); if (!rows.length) return; const from = rows[0][2], size = rows.reduce((n, r) => n + r[3], 0), key = `fonts/library/${encodeURIComponent(name)}-${arab}.piece`; let kept = null, data = null;
  try { kept = await caches.open(`fonts-${FONT_BIN.split("=")[1]}`); const had = await kept.match(key); if (had) data = await had.arrayBuffer(); } catch {}
  if (data?.byteLength !== size) { const r = await fetch(FONT_BIN, { headers: { Range: `bytes=${from}-${from + size - 1}` } }); if (!r.ok) throw new Error(name); data = await r.arrayBuffer(); if (r.status !== 206) data = data.slice(from, from + size); if (data.byteLength !== size) throw new Error(name); kept?.put(key, new Response(data.slice(0))).catch(() => {}); }
  for (const [, weight, start, n] of rows) document.fonts.add(new FontFace(name, data.slice(start - from, start - from + n), { weight, ...(arab ? ARAB_ : {}) })); settleSoon();
}
const loadPack = (n) => (packs[n] ??= new Promise((done) => { const s = make("script", { src: `fonts/library/${n}.js` }); s.onload = s.onerror = () => done(); document.head.append(s); }));
const fromPack_ = (name) => loadPack(kindOf[name].pack).then(() => unpack_(name));
const needFont = (name) => (!kindOf[name] ? Promise.resolve() : (asked_[name] ??= !online_ || !FONT_AT[name] ? fromPack_(name) : piece_(name, 0).then(() => { const more = () => piece_(name, 1).catch(() => {}); return lang === "ar" ? more() : void setTimeout(more, 900); }).catch(() => fromPack_(name))));
// The sections also have fonts of their own, written in their style: what is on the page is read, and its fonts are asked
function fontsOn(root) { const l = new Set(), see = (e) => { for (const n of getComputedStyle(e).fontFamily.split(",").slice(0, 2)) { const f = n.trim().replace(/^["']|["']$/g, ""); if (kindOf[f] && !asked_[f]) l.add(f); } }; if (root?.nodeType !== 1) return []; see(root); for (const e of root.querySelectorAll("*")) if (e.firstChild?.nodeType === 3 || e.matches("input,select,textarea")) see(e); return [...l].map(needFont); }
{ let news = [], due = 0; new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) news.push(n); if (news.length && !due) due = setTimeout(() => { due = 0; const all = news.filter((e) => e.isConnected); news = []; const more = all.filter((e) => !all.some((o) => o !== e && all.length < 40 && o.contains(e))).flatMap(fontsOn); if (more.length) Promise.all(more).then(() => { if (writing || editing || drag || !$("show").hidden) return; if (!only) redrawAll((p) => p.k === "scene" || p.k === "dish"); }); }, 60); }).observe(document.documentElement, { childList: true, subtree: true }); }
const family = (name) => `"${name}", Readex, Arial, sans-serif`;

// ---------- The website ----------
const escapeText = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const newId = () => Math.random().toString(36).slice(2, 9);
const TEXTS = {
  Title: { font: "Inter Tight", size: 72, weight: 600, lh: 1.05, ls: -0.03 },
  Subtitle: { font: "Inter Tight", size: 32, weight: 500, lh: 1.2, ls: -0.01 },
  Paragraph: { font: "Inter", size: 18, weight: 400, lh: 1.55, ls: 0 },
};
const EXTRA = { // the settings a living part starts with
  walk: { w: 1440, h: 810, back: 1, spread: 0.42, ws: 1, wy: 44, wls: -0.045 }, rope: { w: 1440, h: 432, ph: 310, ids: "all" }, grid: { w: 1154, h: 600, cols: 3, gx: 34, gy: 60, ratio: 1.25, pad: 9, look: "plain", align: "center", bg: "#f1f1f4", ids: "all" },
  tool: { w: 300, h: 30, tl: "line", th: 3 }, scene: { w: 1440, h: 760, sc: "wheel", ids: "all" }, plates: { w: 1440, h: 660, ps: 400, ids: "all" }, dish: { w: 1440, h: 600, bg: "#cf3f0c" }, gallery: { w: 700, h: 700, bg: "#e8eceb", pad: 9, look: "swipe" }, buy: { w: 490, h: 1000 }, bag: { w: 48, h: 48 }, burger: { w: 44, h: 44 }, thanks: { w: 1440, h: 810, look: "half", bg: "#b4d3d3" }, forge: { w: 210, h: 24 }, band: { w: 1440, h: 120, size: 54, speed: 26, bg: "#ece4d8", say: "New collection" }, album: { w: 640, h: 640, n: 4, look: "grid", gap: 10, rad: 0 },
};
const plain = { font: "Inter", size: 18, color: "#15181a", weight: 400, align: "left", ls: 0, lh: 1.4, up: 0, it: 0, ul: 0, bg: "", pad: 0, rad: 0, html: "" };
const base = (k, x, y, w, h) => ({ id: newId(), k, x, y, w, h, r: 0, o: 1 });
const mix = (hex, part) => `#${[1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * part).toString(16).padStart(2, "0")).join("")}`;
const SIZES = ["S", "M", "L", "XL", "2XL"]; let newOff = []; // newOff: what was removed from all the products is not in the new ones either
const newProduct = (n) => ({ id: newId(), name: `${t("Product")} ${n}`, price: 0, sizes: newOff.includes("sizes") ? [] : [...SIZES], text: "", ...(newOff.length ? { off: [...newOff] } : {}) });
// Products with no photo that are nowhere yet: the empty places of a new rope or of new models
function emptyProducts(c, taken = []) {
  const busy = new Set(site.pages.flatMap((g) => g.items).flatMap((p) => [...(Array.isArray(p.ids) ? p.ids : []), ...(p.looks || []).flatMap((l) => l.wears || []), ...(p.wears || []), ...(p.pages || []).flatMap((g) => g.b.flatMap((b) => [b.q, ...(b.wears || [])])), p.product, p.pid]));
  const out = site.products.filter((q) => !busy.has(q.id) && !q.front && !q.back && !q.side && !q.price && !q.text).slice(0, c);
  while (out.length < c) { const q = newProduct(site.products.length + 1); site.products.push(q); taken.push(q); out.push(q); }
  return out.map((q) => q.id);
}
const newLook = (n, l) => ({ id: newId(), word: l ? l[2][{ en: 0, fr: 1, ar: 2 }[lang]] : t("Word"), room: l ? l[0] : "#d9dedc", ink: l ? l[1] : "#b9c3c0", size: l ? l[3] : 1, wears: [] });
function exampleDish(q, o, photos_) {
  const kept = (k, more = {}) => ({ key: `templates/food/${k}`, clear: 1, fine: 6, checked: 1, tint: { room: "#eadfce", ink: "#cbb99c" }, ratio: 1, ...more });
  delete q.plate; delete q.big; q.text = t(o.text); q.ing = o.ing.map(([n, k]) => ({ n: t(n), ...(photos_ ? { photo: kept(k, { clear: 0 }) } : {}) })); if (photos_) q.front = kept(o.plate, o.big ? { big: o.big } : {});
}
const LETTER = { Fraunces: 0.6, Anton: 0.47, Michroma: 0.98, "Pinyon Script": 0.5, "Libre Caslon Display": 0.47, "Bricolage Grotesque": 0.55, Manrope: 0.62, "Gravitas One": 0.78, "Bowlby One": 0.72, "League Gothic": 0.42, Syne: 0.8, Outfit: 0.6, Urbanist: 0.56, Onest: 0.58, Jost: 0.64, "Host Grotesk": 0.6, "Instrument Sans": 0.6, "Marck Script": 0.46, "Plus Jakarta Sans": 0.62 }; // about how wide a letter is, so that a long name stays on its line
// The photo of an example store: in the folder of its template, or in the one of another
const demoPhoto = (d, ratio = 0) => ({ key: `templates/${d.includes(":") ? d.replace(":", "/") : d}`, clear: /^(closet\/(p-|fun|cap)|jewel\/p-|trip\/v-|posy\/|music\/|books\/|farm\/|manga\/|shades\/|belt\/_|sunny\/|bougie\/|clay\/|paper\/|alps\/|moon\/|museum\/(?!oval|frame))/.test(d) ? 0 : 1, ...(ratio ? { ratio } : {}) });
function fromBlank(design, shopName = "", demo = false) {
  const blank = BLANKS[design] || BLANKS.empty, products = Array.from({ length: blank.products }, (_, i) => newProduct(i + 1));
  (blank.items || []).forEach((o, i) => { const { name, cat, vars, ...rest } = structuredClone(o); Object.assign(products[i], rest, name ? { name: t(name) } : {}, typeof rest.text === "string" ? { text: t(rest.text) } : {}, rest.info ? { info: rest.info.map((x) => ({ n: t(x.n), v: t(x.v) })) } : {}, cat ? { cat: t(cat) } : {}, vars ? { vars: vars.map((v) => ({ ...v, id: newId(), n: t(v.n), list: v.list.map((c) => ({ ...c, n: t(c.n) })) })) } : {}); });
  // The example has its plates; a new website has empty places, with the names of what goes there
  (blank.items || []).forEach((o, i) => { if (o.plate) exampleDish(products[i], o, demo); });
  if (demo) (DEMO[design] || []).forEach((d, i) => [d].flat().forEach((k, j) => putShot(products[i], shotKey(j), demoPhoto(k))));
  const pages = blank.pages.map(([title, role, h, squares, bg, side, mo]) => ({ ...(side ? { side } : {}), ...(mo ? { mo } : {}),
    id: newId(), name: t(title), role, h, bg: bg || "#ffffff",
    items: squares.map(([kind, label, x, y, w, high, s]) => {
      if (!["t", "i", "b"].includes(kind)) {
        const p = { ...base(kind, x, y, w, high), ...(kind === "text" ? plain : {}), ...s };
        if (s.word) {
          const said = t(s.word).replace("{shop}", shopName || t("Shop name")); p.html = escapeText(said); p.auto = s.auto ?? 1; delete p.word;
          if (s.fit) { p.size = Math.round(Math.min(p.size, s.fit / (said.length * ((LETTER[p.font] || 0.55) + (p.ls || 0) + (p.up && !["Anton", "Michroma"].includes(p.font) ? 0.12 : 0))))); p.y += Math.round(((s.size - p.size) * p.lh) / 2); p.h = Math.round(p.size * p.lh); delete p.fit; }
          if (s.lead) { p.html = `<span style="font-family:&quot;${s.lead}&quot;">${escapeText(said.slice(0, 1))}</span>${escapeText(said.slice(1))}`; delete p.lead; }
          if (Array.isArray(s)) delete p.was;
        }
        if (p.pages) templateBook(p, products, demo);
        if (p.pics) p.pics = p.pics.map((d) => (demo ? demoPhoto(d) : { ph: 1 }));
        if (s.take) { p.ids = s.take.map((i) => products[i].id); delete p.take; }
        for (const k of ["bg", "bg2"]) if (/^mix/.test(p[k])) p[k] = mix(p[k].slice(6), Number(p[k].slice(3, 5)) / 100);
        if (p.bg === "look") p.bg = "#b4d3d3";
        if (s.looks) p.looks = s.looks.map((l, i) => ({ ...newLook(i + 1, l), wears: products.slice(i * 2, i * 2 + 2).map((q) => q.id) }));
        return p;
      }
      if (kind === "i" && s?.demo) { // an empty place with its shape; the example store has its photo
        const { demo: d, ...look } = s; if (demo && look.wears) Object.assign(look, bigDemo(d)); if (look.wears) look.wears = look.wears.map((i) => products[i].id); if (demo) return { ...base("image", x, y, w, high), ...demoPhoto(d), checked: 1, ...look };
        return { ...base("slot", x, y, w, high), kind, label, ...look };
      }
      return { ...base("slot", x, y, w, high), kind, label, ...(kind === "b" ? { back: 1 } : {}),
        ...(s ? { was: { font: s[0], size: s[1], color: s[2], weight: s[3], align: s[4], ls: s[5], lh: s[6], up: s[7] } } : {}) };
    }),
  }));
  for (const g of pages) for (const p of g.items) if (/^@/.test(p.go)) p.go = `#${(pages.find((x) => x.role === p.go.slice(1)) || pages[0]).id}`;
  const acts = (blank.acts || []).map((r) => ({ id: newId(), on: { ...r.on }, ...(r.stay ? { stay: 1 } : {}), do: r.do.map((a) => ({ ...a, to: pages.flatMap((g) => g.items).find((p) => p.sc === a.to)?.id || "" })) }));
  return { now: 0, products, pages, ...(demo ? {} : { ph: 1 }), ...(acts.length ? { acts } : {}) };
}
const asked = new URLSearchParams(location.search), example = BLANKS[asked.get("demo")] && asked.get("demo"); // example: a template shown in the dashboard, with its photos
const only = location.search === "?view" || Boolean(example); // only: the website alone, inside the dashboard. Nothing is changed or saved there
const [id, startPage] = location.hash.slice(1).split("/"), known = example ? { id: "example", design: example, profile: 0 } : SITES.list().find((s) => s.id === id);
if (only) document.body.classList.add("only"); // the tools of the editor are never seen there, even while it loads
let quiet = example || (known && !SITES.read(id) && BLANKS[known.design]?.items); // a new template is already well placed: its first measure moves nothing
let site = example ? { id: "example", name: asked.get("name") || t("Shop name"), design: example, ...fromBlank(example, asked.get("name"), true) } : known && (SITES.read(id) || { id, name: known.name, design: known.design, ...fromBlank(known.design, known.name) });
if (!site) { alert(t("This website is not in this browser.")); if (!only) location.replace("dashboard.html"); throw new Error("no website"); }
// A website that is not saved yet: its products keep the numbers they already have in the dashboard (orders, stock, SEO)
if (!example && !SITES.read(id)) try { const had = JSON.parse(localStorage.getItem(`goods-${id}`)) || []; if (had.length && had.length === site.products?.length) { let text_ = JSON.stringify(site); site.products.forEach((q, i) => { if (/^\w+$/.test(had[i].id)) text_ = text_.replaceAll(`"${q.id}"`, `"${had[i].id}"`); }); site = JSON.parse(text_); } } catch {}
// A website made before with the photos of its template: they all become empty places. The photos of the person stay (had: what was there)
if (!example && !site.ph) {
  const mine_ = (o) => !/^templates\//.test(o?.key || "");
  site.ph = 1;
  site.pages.forEach((g) => g.items.forEach((p, i) => {
    if (p.pics) p.pics = p.pics.map((o) => (mine_(o) ? o : { ph: 1, had: o.key }));
    if (p.k !== "image" || mine_(p)) return;
    const { key, raw, cut, clear, checked, ratio, hd, hdOf, ...rest } = p; g.items[i] = { ...rest, k: "slot", kind: "i", label: "Image", had: key };
  }));
}
document.documentElement.classList.toggle("ph_", Boolean(site.ph)); // the photos of the template are not on it (blank.css)
function upToDate() {
if (site.design === "studio") site.design = "street"; site.pages.forEach((g) => g.items.forEach((p) => { if (["n_studio", "n_walker", "n_fabric"].includes(p.sc)) p.sc = "n_rip"; if (p.look === "studio") p.look = "street"; if (p.stg) { delete p.stg; p.rpg = 1; } })); // the template in 3D was replaced
site.products ??= []; newOff = site.off || [];
// The model switch was taller than most screens: it is lowered once, and what was under it goes up
if ((site.v || 0) < 2) {
  site.pages.forEach((g) => g.items.forEach((p) => {
    if (p.k !== "walk" || p.h !== 810 || p.y > 5) return;
    p.h = 650; g.h -= 160; g.items.forEach((q) => { if (q !== p && q.y > 560) q.y -= 160; });
  }));
  site.v = 2;
}
// In the runway template the columns stand on the same two lines in every row: the first column is a little wider
if (site.v < 3) {
  site.pages.forEach((g) => g.items.forEach((p) => { if (p.k === "grid" && p.look === "card" && p.cols === 2 && Math.abs(p.x) < 5 && Math.abs(p.w - 983) < 8) p.split = 526 / 983; }));
  site.v = 3;
}
if (site.v < 4) { // the buttons are simple squares now
  site.pages.forEach((g) => g.items.forEach((p) => { if (p.k === "text" && (p.skin?.startsWith("z-") || (p.role === "Button" && (p.sec || p.hdr || p.grp)))) Object.assign(p, { skin: "z-sq", bg: "#ffffff", color: "#15181a", rad: 0, it: 0, up: 0, ul: 0, ls: 0, pad: 14, weight: 500, size: Math.min(p.size, 17), ...(["Cormorant Garamond", "Pinyon Script", "Anton", "Bodoni Moda"].includes(p.font) ? { font: "Inter" } : {}) }); }));
  site.v = 4;
}
if (site.v < 5) { // the models of an added slideshow have clothes to open
  site.pages.forEach((g) => g.items.forEach((p) => { if (p.k === "walk" && p.sec) p.looks.forEach((l) => { if (!l.wears?.length) l.wears = emptyProducts(2); }); }));
  site.v = 5;
}
if (site.v < 6) { // what was lost behind a slideshow comes between its colour and its models
  site.pages.forEach((g) => { g.items.filter((p) => ["text", "image"].includes(p.k) && !p.back && !p.lock).forEach((p) => { const w = walkOf(p, g.items); if (!w || g.items.indexOf(w) < g.items.indexOf(p)) return; g.items.splice(g.items.indexOf(p), 1); p.mid = 1; g.items.splice(g.items.indexOf(w) + 1, 0, p); }); });
  site.v = 6;
}
if (site.v < 7) { // the frame of an icon is as big as the icon
  site.pages.forEach((g) => g.items.forEach((p) => { if (p.k === "icon" && Math.abs(p.w - p.h) > 1) { const a = Math.min(p.w, p.h); p.x += (p.w - a) / 2; p.y += (p.h - a) / 2; p.w = p.h = a; } }));
  site.v = 7;
}
if (site.v < 8) { // the page of a dish takes one screen
  site.pages.forEach((g) => g.items.forEach((p) => { if (p.k !== "dish" || isCup(p)) return; const last = !g.items.some((q) => q !== p && q.y > p.y + 200); p.h = 600; if (last) g.h = p.y + 600; }));
  site.v = 8;
}
if (site.v < 9) { // the restaurant template: a thin header, and a menu that takes less room
  if (site.design === "food") site.pages.forEach((g) => {
    const big = g.items.find((p) => p.k === "plates" && p.ps === 640), under = g.items.find((p) => (p.k === "dish" || p.k === "thanks") && p.y === 108); if (!big && !under) return;
    g.items.filter((p) => p.y < 80 && p.y + p.h <= 116 && (p.k === "text" || p.k === "bag")).forEach((p) => { if (p.k === "bag") { p.x += (p.w - 44) / 2; p.w = p.h = 44; p.y = 10; return; } const was = p.size; p.size = Math.round(was * (was > 30 ? 0.68 : 0.85)); p.h = Math.round((p.h * p.size) / was); p.y = Math.round(32 - p.h / 2); });
    if (under) { under.y = 64; g.h -= 44; }
    if (big) {
      const name = g.items.find((p) => p.k === "text" && p.size > 90 && p.y < 300); if (name) { name.size = Math.min(200, name.size); name.y = 58 + Math.round((200 - name.size) / 2); name.h = name.size; }
      const end = big.y + big.h, by = 218 + 640 + 44 - 1530; g.items.forEach((p) => { if (p !== big && p.y >= end - 60) p.y += by; }); g.h += by; Object.assign(big, { y: 218, ps: 360, h: 640 });
    }
  });
  site.v = 9;
}
if (site.v < 10) { // the restaurant template: no header, a menu on the side, and the slideshow down to its button in one screen
  if (site.design === "food" && site.pages.some((g) => g.items.some((p) => p.k === "plates" && p.ps === 360))) {
    const links = [], said = (p) => p.html.replace(/<[^>]*>/g, "").trim();
    site.pages.forEach((g) => {
      const big = g.items.find((p) => p.k === "plates" && p.ps === 360), plate = g.items.find((p) => p.k === "dish" && p.y === 64), end_ = g.items.find((p) => p.k === "thanks" && p.y === 64); if (!big && !plate && !end_) return;
      const nav = g.items.filter((p) => p.k === "text" && p.y < 60 && p.size < 24); nav.forEach((p) => { if (!links.some((l) => l.name === said(p))) links.push({ name: said(p), go: p.go || "" }); });
      g.items = g.items.filter((p) => !nav.includes(p) && !(plate && p.k === "text" && p.y < 60));
      const lines = { ...base("burger", 34, 10, 44, 44), f1: "Fraunces", f2: "Montserrat", c1: plate ? "#fdf3e4" : "#5b1d12" }, bag = g.items.find((p) => p.k === "bag" && p.y < 60); g.items.push(lines);
      if (plate) { Object.assign(plate, { y: 0, h: 600, lx: 1 }); g.h = 600; if (bag) { Object.assign(bag, { x: 876, y: 12, c1: "#fdf3e4" }); g.items.push(g.items.splice(g.items.indexOf(bag), 1)[0]); } }
      if (big) {
        const name = g.items.find((p) => p.k === "text" && p.size > 90 && p.y < 300); if (name) { name.size = Math.min(150, name.size); name.h = name.size; name.y = 6 + Math.round((150 - name.size) / 2); }
        const end = big.y + big.h, by = 128 + 546 + 40 - (218 + 640 + 44); g.items.forEach((p) => { if (p !== big && p.y >= end - 40) p.y += by; }); g.h += by; Object.assign(big, { y: 128, ps: 270, h: 546 });
      }
    });
    site.side = { ...sideStart(), links, bg: "#f2e6d3", ink: "#5b1d12" };
  }
  site.v = 10;
}
if (site.v < 11) { // the plates of the restaurant template are bigger, still in one screen
  if (site.design === "food") site.pages.forEach((g) => {
    const big = g.items.find((p) => p.k === "plates" && p.ps === 270); if (!big) return; const end = big.y + big.h, by = 90 + 592 + 38 - (128 + 546 + 40);
    g.items.forEach((p) => { if (p !== big && p.y >= end - 40) p.y += by; }); g.h += by; Object.assign(big, { y: 90, ps: 342, h: 592 }); const name = g.items.find((p) => p.k === "text" && p.size > 60 && p.y < 90); if (name) name.y -= 16;
  });
  site.v = 11;
}
if (site.v < 12) { // on the page of a dish, only the arrow to go back stays at the top
  site.pages.forEach((g) => { const plate = g.items.find((p) => p.k === "dish" && p.lx); if (!plate) return; delete plate.lx; g.items = g.items.filter((p) => !(["burger", "bag"].includes(p.k) && p.y < 60)); });
  site.v = 12;
}
if (site.v < 13) { // the thank you page of the restaurant template has only an arrow too
  if (site.design === "food") site.pages.forEach((g) => {
    if (!g.items.some((p) => p.k === "thanks") || !g.items.some((p) => p.k === "burger")) return; const home = site.pages.find((x) => x.role === "home") || site.pages[0];
    g.items = g.items.filter((p) => !(["burger", "bag"].includes(p.k) && p.y < 60)); g.items.push({ ...base("icon", 13, 17, 34, 34), n: "chevron-left", color: "#5b1d12", thick: 1.5, go: `#${home.id}` });
  });
  site.v = 13;
}
if (site.v < 14) { // the café template: the page where people order takes one screen, and its two colours meet in the middle
  site.pages.forEach((g) => {
    const cup = g.items.find((p) => p.k === "dish" && p.look === "cafe"); if (cup?.h === 880) { cup.h = 600; g.h -= 280; }
    const [a, b] = [[0, 760], [680, 760]].map(([x, w]) => g.items.find((p) => p.k === "box" && p.x === x && p.w === w && p.h === 600)); if (!a || !b || a.y + 600 !== b.y) return;
    a.w = 720; b.x = 720; b.w = 720; g.items.forEach((p) => { if (p.w !== 460 || p.h !== 496) return; if (p.x === 150 && p.y === a.y + 52) p.x = 130; if (p.x === 830 && p.y === b.y + 52) p.x = 850; });
  });
  site.v = 14;
}
if (site.v < 15) { // the café template: the counter is seen down to its button, and the page where people order has only an arrow at the top
  site.pages.forEach((g) => {
    const top_ = g.items.find((p) => p.sc === "counter" && p.page && p.h === 760); if (top_) { top_.h = 630; g.items.forEach((p) => { if (p !== top_ && p.y >= 750) p.y -= 130; }); g.h -= 130; }
    const cup = g.items.find((p) => p.k === "dish" && p.look === "cafe" && p.top === 96); if (cup) { cup.top = 30; g.items = g.items.filter((p) => !(["text", "bag"].includes(p.k) && p.y < 80)); }
  });
  site.v = 15;
}
if (site.v < 16) { // the winter template: a product of its notebook opens the page where people order
  site.pages.forEach((g) => g.items.forEach((p) => { if (p.k === "scene" && p.sc === "book" && p.page === 0) p.page = 1; }));
  site.v = 16;
}
if (site.v < 17) { // the special sections open a window to choose and to put in the bag; the page of the product is one click further
  site.pages.forEach((g) => g.items.forEach((p) => { if (p.k === "scene" && p.page) p.page = 0; }));
  site.v = 17;
}
}
upToDate();
// What fills the top of a page (the slideshow, a big photo, the photos of a product) stays against its edges: a small slip of the mouse leaves no white strip
function dock(g) {
  return g.items.filter((p) => { if (p.r || p.h < 200 || Math.abs(p.x) > 40 || Math.abs(p.y) > 40 || (!p.x && !p.y) || !["walk", "box", "gallery", "thanks", "image", "video", "album"].includes(p.k) || !(p.w >= WIDE - 2 || (p.k === "gallery" && p.w > 600))) return false; p.x = 0; p.y = 0; return true; });
}
site.pages.forEach(dock);
site.pages.forEach((g) => { g.items = g.items.filter((p) => p.k !== "forge"); }); // it is a fixed line now
{ const i = site.pages.findIndex((g) => g.role === "studio"); if (i > -1) { if (only) site.pages.splice(i, 1); else site.now = i; } else if (!only) try { const n = site.pages.findIndex((g) => g.id === JSON.parse(sessionStorage.getItem(`view-${id}`) || localStorage.getItem(`view-${id}`))?.page); if (n > -1) site.now = n; } catch {} } // a section that was being made: it is still there. Otherwise, the page seen last on this device
const page = () => site.pages[site.now] || site.pages[(site.now = 0)];
const items = () => page().items, get = (i) => items().find((p) => p.id === i);

// ---------- Undo, and saving by itself ----------
const steps = [JSON.stringify(site)];
let gone_ = false, at = 0, saving = 0, keeping, polishing;
// The page that is open belongs to this device: it is not saved with the website (view-<id>, remember())
const written = () => JSON.stringify({ ...site, now: 0 }), kept_ = () => localStorage.getItem(`site-${id}`);
// What was only measured (the height of a text is not the same on each device) is not a change: nothing is saved for it
const fresh_ = !only && written() !== kept_(); // a new website, or one that was brought up to date while opening
let calm_ = ""; const settled = () => { steps[at] = JSON.stringify(site); if (!saving) calm_ = steps[at]; };
// An empty section (zero: 1) is on the layer zero: whatever is done, it stays under everything of its page
function ground_() {
  site.pages.forEach((g) => { const low = g.items.filter((p) => p.zero); if (!low.length || low.every((p, i) => g.items[i] === p)) return; g.items = [...low, ...g.items.filter((p) => !p.zero)]; if (g === page()) g.items.forEach((p) => { const e = nodeOf(p.id); if (e) art.append(e); }); });
}
function keep() { // after a change
  clearTimeout(keeping); keeping = 0; ground_(); MINI.soon();
  const now = JSON.stringify(site);
  if (now === steps[at]) return;
  steps.splice(at + 1, steps.length, now);
  if (steps.length > 120) steps.shift();
  at = steps.length - 1;
  drawSign(); store();
}
const keepSoon = () => { MINI.soon(); clearTimeout(keeping); keeping = setTimeout(keep, 450); };
function store() {
  clearTimeout(saving); if (page()?.role === "studio" && typeof autoStudio === "function") autoStudio();
  saving = setTimeout(write, 350); clearTimeout(polishing); polishing = setTimeout(polish, 500);
  $("undo").disabled = at === 0;
  $("redo").disabled = at === steps.length - 1;
}
function write() {
  if (only || gone_) return;
  saving = 0; if (JSON.stringify(site) === calm_ && kept_()) return; const now_ = written(); if (now_ === kept_()) return; calm_ = "";
  try { SITES.save({ ...site, now: 0 }); } catch { say(t("This browser has no room left to save.")); }
}
function travel(by) {
  if (editing) stopEdit(); if (writing) stopWriting(); inner = null; $("pop").dataset.key = "";
  keep();
  if (!steps[at + by]) return;
  at += by;
  site = JSON.parse(steps[at]);
  if (site.design === "studio") site.design = "street"; site.pages.forEach((g) => g.items.forEach((p) => { if (["n_studio", "n_walker", "n_fabric"].includes(p.sc)) p.sc = "n_rip"; if (p.look === "studio") p.look = "street"; if (p.stg) { delete p.stg; p.rpg = 1; } })); // the template in 3D was replaced
site.products ??= []; newOff = site.off || [];
  chosen = chosen.filter(get);
  drawPage(); drawTabs(); drawSide(); store();
}
// The same website is open on another device: its changes come in here, without closing anything (cloud.js)
const OPEN = {
  busy: () => Boolean(editing || writing || drag || document.querySelector("dialog[open],.fix_") || (performance.now() - typed_ < 4000 && document.activeElement?.matches("#side input,#side textarea,#pop input,#pop textarea"))),
  text: () => { keep(); return !saving && JSON.stringify(site) === calm_ ? kept_() || written() : written(); },
  take(text) {
    clearTimeout(saving); saving = 0; const here = page().id, seen = (s) => JSON.stringify({ ...s, now: 0, pages: s.pages.find((g) => g.id === here), names: s.pages.map((g) => [g.id, g.name]) }), was = seen(site);
    site = JSON.parse(text); site.products ??= []; newOff = site.off || []; site.now = Math.max(0, site.pages.findIndex((g) => g.id === here)); steps.splice(at + 1, steps.length, JSON.stringify(site)); at = steps.length - 1; $("undo").disabled = at === 0; $("redo").disabled = true;
    if (seen(site) === was) return settled(); // another page was changed: nothing moves here
    chosen = chosen.filter(get); inner = null; $("pop").dataset.key = ""; const top = desk.scrollTop; drawPage(); drawTabs(); drawSide(); desk.scrollTop = top; settled();
  },
};
let typed_ = -1e6; for (const k of ["input", "keydown", "pointerdown"]) addEventListener(k, () => { typed_ = performance.now(); }, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => document.hidden && remember());
addEventListener("pagehide", () => { if (editing) readText(); keep(); write(); remember(); });

// ---------- Photos and videos ----------
const known_ = {}; // the addresses already found, so that a photo never blinks
const links = new Map(); // key of a file: its address in this tab
async function link(key) {
  if (key?.startsWith("templates/food/m")) { // the plates are in one file, loaded when it is needed
    await (packs.plates ??= new Promise((done) => { const s = make("script", { src: "templates/food/plates.js" }); s.onload = s.onerror = done; document.head.append(s); })); return typeof PLATES === "undefined" ? "" : (known_[key] = PLATES[key.slice(15)] || "");
  }
  if (key?.startsWith("templates/") || /^(https?:|data:image)/.test(key || "")) return (known_[key] = key); // a photo of a template, or of another website (written in the code)
  if (!links.has(key)) links.set(key, SITES.getFile(key).then(async (f) => (f ? (known_[key] = URL.createObjectURL(await SITES.shown(key, f, (b) => { known_[key] = URL.createObjectURL(b); links.set(key, Promise.resolve(known_[key])); }))) : "")).catch(() => "")); // the copy for this screen
  return links.get(key);
}
// The photo itself, for the work on it
async function whole(key) { if (key?.startsWith("templates/")) return link(key); const f = await SITES.getFile(key).catch(() => null); return f ? URL.createObjectURL(f) : link(key); }
let wanted = null; // what the chosen file is for
function pick(kind, then, trim = false, person = false, many = false) {
  wanted = { kind, then, trim, person, many }; if (kind === "image" && prefs().cut !== "never") CUTOUT.warm(); // ready by the time the photo is chosen
  $("file").multiple = many; $("file").accept = `${kind}/*`;
  $("file").value = "";
  $("file").click();
}
let batch = null; // several photos at once: one waiting screen for all of them
function pickMany(then, trim = false, person = false) { pick("image", then, trim, person, true); }
$("file").addEventListener("change", async () => {
  const w = wanted, all = [...$("file").files]; if (!w?.many || !all.length) return;
  batch = loader(t("Adding the photo…")); let good = false;
  try { for (const [i, f] of all.entries()) { if (all.length > 1) batch.text(`${t("Adding the photo…").replace("…", "")} ${i + 1} / ${all.length}`); const m = await takeFile(f, w.kind, w.trim, w.person); if (m) { w.then(m, f.name); good = true; } } }
  finally { const l = batch; batch = null; l.close(good); }
});
$("file").addEventListener("change", () => { if (wanted?.many) return; const f = $("file").files[0], w = wanted; if (f && w) takeFile(f, w.kind, w.trim, w.person).then((m) => m && w.then(m)); });
async function takeFile(file, kind, trim = false, person = false) {
  if (!file.type.startsWith(`${kind}/`)) { say(t(kind === "image" ? "This file is not an image." : "This file is not a video.")); return null; }
  const save = async (f) => { const k = `${site.id}/${newId()}`; await SITES.putFile(k, f); links.set(k, Promise.resolve((known_[k] = URL.createObjectURL(f)))); return k; };
  try {
    if (kind === "image") file = await SITES.small(file); // a photo of 12 million points becomes the size of a big screen: it looks the same, and it is saved five times faster
    const l = kind === "image" && !batch ? loader(t("Adding the photo…")) : null; let good = false; try {
    const raw = `${site.id}/${newId()}`; links.set(raw, Promise.resolve((known_[raw] = URL.createObjectURL(file)))); const kept = SITES.putFile(raw, file); kept.catch(() => {}); const e = kind === "image" ? new Image() : document.createElement("video");
    const fine = await new Promise((done) => { e.onload = e.onloadedmetadata = () => done(true); e.onerror = () => done(false); e.src = known_[raw]; });
    if (!fine) { say(t(kind === "image" ? "This file is not an image." : "This file is not a video.")); return null; }
    if (kind === "video") await kept; if (kind === "video") return { kind, key: raw, size: [e.videoWidth || 800, e.videoHeight || 600] };
    const m = await prepare(e, raw, save, trim, person); await kept; await loadPhoto(m.key).catch(() => {}); good = true; return { kind, ...m };
    } finally { l?.close(good); }
  } catch { say(t("This file could not be saved.")); return null; }
}
// ---------- One photo, big: zoom and move it in its frame, erase, put back, or take a whole area of one colour away ----------
// shape: width / height of the frame (1 is 1080 x 1080). replace: chooses another photo
async function retouch(photo, trim, person, replace, shape = 1) {
  // Its background is still being removed: that photo goes first, and the window opens on the clean one
  if (!unable && toCut({ o: photo, trim, person })) {
    let left = false; const wait = make("div", { className: "fix_ wait_" }, make("p", {}, t("Removing the background…"))), no = make("button", { type: "button", className: "say_", textContent: t("Cancel") }); no.addEventListener("click", () => { left = true; }); wait.append(no); document.body.append(wait);
    first_ = photo.raw; polish(); const i = chosen.join(); while (!left && !unable && toCut({ o: photo, trim, person })) await new Promise((ok) => setTimeout(ok, 200)); first_ = null; wait.remove(); if (left || i !== chosen.join()) return;
  }
  const load = async (key) => { const e = new Image(); e.src = await whole(key); await e.decode(); return e; };
  let raw, cut; try { raw = await load(photo.raw || photo.key); cut = photo.cut ? await load(photo.cut) : photo.key !== photo.raw && !photo.frame && photo.raw ? await load(photo.key) : null; } catch { return; }
  const less = Math.min(1, 2200 / Math.max(raw.naturalWidth, raw.naturalHeight));
  const [fx, fy, W, H] = photo.from || (cut ? [0, 0, cut.naturalWidth, cut.naturalHeight] : [0, 0, Math.round(raw.naturalWidth * less), Math.round(raw.naturalHeight * less)]);
  const same = photo.from || !cut || Math.abs(cut.naturalWidth / cut.naturalHeight - raw.naturalWidth / raw.naturalHeight) < 0.01; // the whole photo can be put back
  const full = make("canvas", { width: W, height: H }), now = make("canvas", { width: W, height: H }), f = full.getContext("2d", { willReadFrequently: true }), n = now.getContext("2d", { willReadFrequently: true });
  f.drawImage(same ? raw : cut, 0, 0, W, H); if (cut) n.drawImage(cut, fx, fy); else n.drawImage(raw, 0, 0, W, H);
  const look_ = photos().find((x) => x.o === photo)?.l; let back_ = look_ ? look_.room : photo.bg || "", recoloured = false; // the colour behind: for a model, the background of the slideshow
  let tool = "frame", size = Math.round(Math.max(W, H) / 22), big = 1, touched = false, framed = Boolean(photo.frame), at_ = { z: 1, x: 0, y: 0, ...photo.frame }; const past = [];
  const step = () => { touched = true; past.push(n.getImageData(0, 0, W, H)); if (past.length > 12) past.shift(); undo_.disabled = false; };
  // ----- The frame: z is the zoom (1: the whole thing fits), x and y how far it is from the middle
  let room = null; const measure_ = () => { const c = seeThrough(now) ? cutEdges(now) : null; room = c ? [c.from[0], c.from[1], c.width, c.height] : [0, 0, W, H]; };
  const view = make("canvas", { width: 1500, height: Math.round(1500 / shape) }), v = view.getContext("2d");
  const drawIn = (c, w, h) => { const [bx, by, bw, bh] = room, k = Math.min(w / bw, h / bh) * at_.z; c.clearRect(0, 0, w, h); c.imageSmoothingQuality = "high"; if (hdNow && !touched) { const cw = cut ? cut.naturalWidth : W, ch = cut ? cut.naturalHeight : H; return c.drawImage(hdNow, w / 2 + at_.x * w - (bx + bw / 2 - (cut ? fx : 0)) * k, h / 2 + at_.y * h - (by + bh / 2 - (cut ? fy : 0)) * k, cw * k, ch * k); } c.drawImage(now, w / 2 + at_.x * w - (bx + bw / 2) * k, h / 2 + at_.y * h - (by + bh / 2) * k, W * k, H * k); };
  const seeFrame = () => { drawIn(v, view.width, view.height); };
  const zoomAt = (z, px = 0.5, py = 0.5) => { const old = at_.z; at_.z = clamp(z, 0.2, 8); const k = at_.z / old; at_.x = px - 0.5 - (px - 0.5 - at_.x) * k; at_.y = py - 0.5 - (py - 0.5 - at_.y) * k; framed = true; range.value = Math.round(Math.log2(at_.z) * 100); seeFrame(); };
  const fingers = new Map();
  view.addEventListener("pointerdown", (e) => { if (e.button) return; view.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); });
  view.addEventListener("pointermove", (e) => {
    const was = fingers.get(e.pointerId); if (!was) return; const r = view.getBoundingClientRect(), other = [...fingers].find(([k]) => k !== e.pointerId)?.[1];
    if (other) { const d = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]); zoomAt((at_.z * d([e.clientX, e.clientY])) / Math.max(d(was), 1), ((e.clientX + other[0]) / 2 - r.left) / r.width, ((e.clientY + other[1]) / 2 - r.top) / r.height); }
    else { at_.x += (e.clientX - was[0]) / r.width; at_.y += (e.clientY - was[1]) / r.height; framed = true; seeFrame(); }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  for (const k of ["pointerup", "pointercancel"]) view.addEventListener(k, (e) => fingers.delete(e.pointerId));
  view.addEventListener("dblclick", () => { at_ = { z: 1, x: 0, y: 0 }; range.value = 0; seeFrame(); });
  const frame = make("div", { className: "frame_" }, view, make("span", { textContent: shape === 1 ? "1080 × 1080" : t("The frame of the photo") }));
  let hdNow = null; if (!photo.frame && photo.hd && photo.hdOf === photo.key && (photo.cut === photo.key || !photo.cut)) load(photo.hd).then((e) => { hdNow = e; seeFrame(); }).catch(() => {}); // while zooming, the sharp version is shown
  // ----- The brush: every point is a soft disc
  const paint = (x, y) => {
    const r = size / 2, g = (c) => { const q = c.createRadialGradient(x, y, r * 0.6, x, y, r); q.addColorStop(0, "#000"); q.addColorStop(1, "transparent"); return q; };
    if (tool === "erase") { n.globalCompositeOperation = "destination-out"; n.fillStyle = g(n); n.fillRect(x - r, y - r, size, size); n.globalCompositeOperation = "source-over"; return; }
    const d = make("canvas", { width: Math.ceil(size), height: Math.ceil(size) }), c = d.getContext("2d"); c.drawImage(full, x - r, y - r, size, size, 0, 0, size, size); c.globalCompositeOperation = "destination-in"; c.translate(r - x, r - y); c.fillStyle = g(c); c.fillRect(x - r, y - r, size, size); n.drawImage(d, x - r, y - r);
  };
  const area = (x, y) => { // everything of the same colour that touches the point
    const im = n.getImageData(0, 0, W, H), d = im.data, first = clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1), o = first * 4; if (d[o + 3] < 20) return; const c = [d[o], d[o + 1], d[o + 2]], seen = new Uint8Array(W * H), stack = [first]; seen[first] = 1;
    while (stack.length) { const p = stack.pop(), a = p % W; d[p * 4 + 3] = 0; for (const q of [a ? p - 1 : -1, a < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < W * H && !seen[q]) { const i = q * 4; seen[q] = 1; if (d[i + 3] && Math.abs(d[i] - c[0]) + Math.abs(d[i + 1] - c[1]) + Math.abs(d[i + 2] - c[2]) < 54) stack.push(q); else if (d[i + 3]) d[i + 3] *= 0.45; } }
    n.putImageData(im, 0, 0);
  };
  const ring = make("i", { className: "ring_" }), sheet = make("div", { className: "sheet2" }, now, ring), stage = make("div", { className: "stage_" }, frame, sheet);
  const fit = () => {
    const k = Math.min((stage.clientWidth - 40) / W, (stage.clientHeight - 40) / H) * big; sheet.style.width = `${W * k}px`; sheet.style.height = `${H * k}px`; ring.style.width = ring.style.height = `${size * k}px`;
    const s_ = Math.min(stage.clientWidth - 40, (stage.clientHeight - 40) * shape); frame.style.width = `${s_}px`; frame.style.height = `${s_ / shape}px`;
  };
  const closer = (z, e) => { const r = sheet.getBoundingClientRect(), s_ = stage.getBoundingClientRect(), cx = e ? e.clientX : s_.left + s_.width / 2, cy = e ? e.clientY : s_.top + s_.height / 2, px = (cx - r.left) / r.width, py = (cy - r.top) / r.height; big = clamp(z, 1, 12); fit(); const q = sheet.getBoundingClientRect(); stage.scrollLeft += q.left + px * q.width - cx; stage.scrollTop += q.top + py * q.height - cy; };
  // The wheel of the mouse zooms, where the mouse is
  stage.addEventListener("wheel", (e) => { e.preventDefault(); const k = Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022); if (tool === "frame") { const r = view.getBoundingClientRect(); zoomAt(at_.z * k, clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)); } else closer(big * k, e); }, { passive: false });
  const spot = (e) => { const r = now.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  let last = null;
  now.addEventListener("pointerdown", (e) => { if (e.button) return; step(); const [x, y] = spot(e); if (tool === "area") return area(x, y); now.setPointerCapture(e.pointerId); last = [x, y]; paint(x, y); });
  sheet.addEventListener("pointermove", (e) => { const [x, y] = spot(e); ring.hidden = tool === "area" || e.pointerType === "touch"; ring.style.left = `${(x / W) * 100}%`; ring.style.top = `${(y / H) * 100}%`; if (!last) return; const far = Math.hypot(x - last[0], y - last[1]), k = Math.max(1, Math.ceil(far / (size * 0.07))); for (let i = 1; i <= k; i++) paint(last[0] + ((x - last[0]) * i) / k, last[1] + ((y - last[1]) * i) / k); last = [x, y]; });
  const up = () => { last = null; }; now.addEventListener("pointerup", up); now.addEventListener("pointercancel", up); sheet.addEventListener("pointerleave", () => { ring.hidden = true; });
  const back = () => { const o = past.pop(); if (o) n.putImageData(o, 0, 0); undo_.disabled = !past.length; if (tool === "frame") { measure_(); seeFrame(); } };
  const undo_ = iconButton("undo", t("Undo"), back); undo_.dataset.tip = t("Undo"); undo_.removeAttribute("title"); undo_.disabled = true;
  const range = make("input", { type: "range" }), said_ = make("span", {}); range.addEventListener("input", () => { if (tool === "frame") zoomAt(2 ** (Number(range.value) / 100)); else { size = Number(range.value); fit(); } });
  const choose_ = (v_) => {
    tool = v_; const fr = v_ === "frame"; frame.hidden = !fr; sheet.hidden = fr; sheet.classList.toggle("point_", v_ === "area");
    said_.textContent = range.ariaLabel = t(fr ? "Zoom" : "Size"); Object.assign(range, fr ? { min: -230, max: 300 } : { min: 6, max: Math.round(Math.max(W, H) / 5) }); range.value = fr ? Math.round(Math.log2(at_.z) * 100) : size; range.parentElement.hidden = v_ === "area";
    if (fr) { measure_(); seeFrame(); } fit();
  };
const tool_ = (icon, label, click) => { const x = iconButton(icon, label, click); x.dataset.tip = label; x.removeAttribute("title"); return x; };
  const tools = make("div", { className: "group4" }, ...[["frame", "move", "Zoom and move"], ["erase", "eraser", "Erase"], ["back", "brush", "Put back"], ["area", "wand", "Erase an area"]].map(([v_, icon, l]) => { const x = tool_(icon, t(l), () => { choose_(v_); [...tools.children].forEach((o) => o.setAttribute("aria-pressed", String(o === x))); }); x.setAttribute("aria-pressed", String(v_ === tool)); return x; }));
  const close = () => { box.remove(); removeEventListener("resize", fit); removeEventListener("keydown", keys, true); };
  const keys = (e) => { e.stopPropagation(); if (e.key === "Escape") close(); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); back(); } };
  // The colour behind the photo
  const showBack = () => { [frame, sheet].forEach((e) => { e.style.background = back_ || ""; }); };
  const button_ = (text, click, cls = "say_") => { const x = make("button", { type: "button", className: cls, textContent: text }); x.addEventListener("click", click); return x; };
  const redo_ = () => { close(); items().filter((p) => LIVE[p.k] || p.k === "image").forEach(redraw); keep(); refresh(); };
  const saveIt = async (c) => { const file_ = await new Promise((ok) => c.toBlob(ok, "image/webp", 0.94)), k = `${site.id}/${newId()}`; await SITES.putFile(k, file_); links.set(k, Promise.resolve((known_[k] = URL.createObjectURL(file_)))); return k; };
  const done = button_(t("Done"), async () => {
    if (recoloured) { if (look_) { look_.room = back_; look_.match = 0; } else if (back_) photo.bg = back_; else delete photo.bg; }
    if (!touched && !framed) { if (recoloured) redo_(); else close(); return; }
    done.disabled = true; const wait_ = loader(t("Enhancing the photo…")); await new Promise((ok) => setTimeout(ok, 40)); measure_();
    let last_ = null;
    if (touched) { last_ = (trim && cutEdges(now)) || now; photo.cut = photo.key = await saveIt(last_); photo.from = last_.from || null; photo.hand = 1; photo.fine = 6; photo.clear = 1; }
    if (framed) { // the photo is saved as it is in the frame
      const side = Math.round(clamp(Math.max(room[2] / Math.min(1, shape), room[3] * Math.max(1, shape)) / Math.max(at_.z, 1), 1080, 1800)), c = make("canvas", { width: shape >= 1 ? side : Math.round(side * shape), height: shape >= 1 ? Math.round(side / shape) : side }); drawIn(c.getContext("2d", { willReadFrequently: true }), c.width, c.height);
      last_ = c; photo.frame = { ...at_ }; photo.clear = seeThrough(c) ? 1 : 0;
      // The zoomed photo is made crisp before going back; the biggest version is for the close views
      let hd = null; try { hd = await sharpOf(photo); } catch (e) { console.warn(e); }
      if (hd) { const s_ = make("canvas", { width: Math.round(hd.width * 0.675), height: Math.round(hd.height * 0.675) }), x = s_.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(hd, 0, 0, s_.width, s_.height); [photo.key, photo.hd] = await Promise.all([saveCanvas(s_), saveCanvas(hd, 0.93)]); photo.hdOf = photo.key; photo.real = 1; delete photo.ai; }
      else photo.key = await saveIt(c);
    }
    photo.tint = tintOf(last_, person) || photo.tint; if (trim) photo.ratio = Math.round((last_.width / last_.height) * 1000) / 1000; if (photo.k === "image") photo.fit = framed ? "cover" : "contain";
    await loadPhoto(photo.key).catch(() => {}); wait_.close();
    redo_(); polish();
  }, "go");
  const again = tool_("restart", t("Start again"), () => { photo.key = photo.cut || photo.raw || photo.key; for (const k of ["frame", "hand", "fine", "hd", "hdOf", "checked"]) delete photo[k]; if (trim) photo.ratio = photo.cut && cut ? cut.naturalWidth / cut.naturalHeight : raw.naturalWidth / raw.naturalHeight; redo_(); polish(); });
  const paints = make("div", { className: "paints_", hidden: true }), own_ = make("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(back_) ? back_ : "#e8d9c8", ariaLabel: t("Colour") });
  const setBack = (c) => { back_ = c; recoloured = true; showBack(); drawPaints(); };
  const drawPaints = () => paints.replaceChildren(...[...(look_ ? [] : [""]), ...new Set([photo.tint?.room, "#ffffff", "#f1f1f4", "#e8d9c8", "#cfe0dd", "#c9d6ea", "#f0d0cc", "#15181a"].filter(Boolean))].map((c) => { const x = make("button", { type: "button", className: `paint_${c ? "" : " empty4"}`, ariaLabel: c || t("No colour"), ariaPressed: String(c === back_) }); if (c) x.style.background = c; else x.innerHTML = svg("none_"); x.addEventListener("click", () => setBack(c)); return x; }), make("label", { className: "paint_ own" }, own_));
  own_.addEventListener("input", () => { back_ = own_.value; recoloured = true; showBack(); }); own_.addEventListener("change", drawPaints);
  const drop = tool_("drop", t("Background colour"), () => { paints.hidden = !paints.hidden; drop.setAttribute("aria-pressed", String(!paints.hidden)); fit(); }); drawPaints(); showBack();
  const box = make("div", { className: "fix_", role: "dialog", ariaLabel: t("Zoom and touch up") },
    make("div", { className: "fixtop" }, tool_("shut", t("Cancel"), close), make("b", { textContent: t("Zoom and touch up") }), photo.raw ? button_(t(isCutOut(photo) ? "Put the background back" : "Remove the background"), () => { close(); setCutOut(photo, !isCutOut(photo), trim); }, "say_ cutbtn_") : "", done), stage,
    make("div", { className: "fixdock" }, paints, make("div", { className: "dock4" }, tools, make("i", {}), make("div", { className: "zoom4" }, iconButton("less", t("Zoom out"), () => (tool === "frame" ? zoomAt(at_.z / 1.2) : closer(big / 1.4))), make("label", {}, said_, range), iconButton("more", t("Zoom in"), () => (tool === "frame" ? zoomAt(at_.z * 1.2) : closer(big * 1.4)))), make("i", {}), make("div", { className: "group4" }, drop, replace ? tool_("image", t("Replace"), () => { close(); replace(); }) : null, undo_, again))));
  if (!photo.frame && photo.k === "image" && photo.fit !== "contain") at_.z = Math.max(W / H / shape, (shape * H) / W); // it starts as it is on the page: filling its place
  document.body.append(box); addEventListener("resize", fit); addEventListener("keydown", keys, true); choose_("frame");
}
// A photo is made ready once: its white background is cut out, its empty edges too, and its main colour is found
async function prepare(e, raw, save, trim, person) {
  const size = [e.naturalWidth, e.naturalHeight], white = prefs().cut !== "never" && onWhite(e), clear = white || seeThrough(e);
  let c = make("canvas", { width: size[0], height: size[1] }); c.getContext("2d", { willReadFrequently: true }).drawImage(e, 0, 0);
  let fine = 0; if ((white || (!clear && (person || (trim && prefs().cut === "all")))) && prefs().cut !== "never") { // the clean cut-out, at once
    try { const blob = await CUTOUT.cut(e); if (blob) { c = asCanvas(blob); blob.close(); fine = 6; } } catch (x) { console.warn(x); }
  }
  const cut_ = white || fine; if (white && !fine) cutWhite(c);
  const small = trim && (clear || fine) ? cutEdges(c) : null; if (small) c = small;
  let key = raw;
  if (cut_ || small) key = await save(await new Promise((done) => c.toBlob(done, "image/webp", 0.93)));
  return { key, raw, cut: cut_ ? key : undefined, fine, from: small?.from || null, clear: clear || fine ? 1 : 0, solid: !clear && !fine, tint: tintOf(c, person), size: [c.width, c.height], ratio: c.width / c.height };
}
function pixels(img, w, h) { const c = make("canvas", { width: w, height: h }), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }
const seeThrough = (img) => { const d = pixels(img, 40, 40); let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) n++; return n > 60; };
// Is the photo on a white background?
function onWhite(img) {
  const d = pixels(img, 40, 40), spots = [[1, 1], [38, 1], [1, 38], [38, 38], [20, 1], [1, 20], [38, 20]];
  return spots.filter(([a, b]) => { const i = (b * 40 + a) * 4; return d[i + 3] > 250 && Math.min(d[i], d[i + 1], d[i + 2]) > 238; }).length >= 5;
}
// The white that touches the edges goes away, and the pure white closed in between (between two legs...)
function cutWhite(c) {
  const w = c.width, h = c.height, x = c.getContext("2d", { willReadFrequently: true }), im = x.getImageData(0, 0, w, h), d = im.data, low = (p) => Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
  const edge = []; for (let i = 0; i < w; i += 3) edge.push(low(i), low((h - 1) * w + i)); edge.sort((a, b) => a - b);
  const level = edge[edge.length >> 1], limit = Math.max(level - 7, 232), seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
  const flood = (start, min) => { let n = 1, k = 0; stack[0] = start; seen[start] = 1; while (k < n) { const p = stack[k++], a = p % w; for (const q of [a ? p - 1 : -1, a < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < w * h && !seen[q] && low(q) >= min) { seen[q] = 1; stack[n++] = q; } } return n; };
  const wipe = (n) => { for (let i = 0; i < n; i++) d[stack[i] * 4 + 3] = 0; };
  for (let i = 0; i < w; i++) for (const p of [i, (h - 1) * w + i]) if (!seen[p] && low(p) >= limit) wipe(flood(p, limit));
  for (let i = 0; i < h; i++) for (const p of [i * w, i * w + w - 1]) if (!seen[p] && low(p) >= limit) wipe(flood(p, limit));
  for (let p = 0; p < w * h; p += 7) if (!seen[p] && low(p) >= level - 1 && level > 250) { const n = flood(p, level - 2); if (n > w * h * 0.0004 && n < w * h * 0.05) { let y1 = h, y2 = 0, x1 = w, x2 = 0; for (let i = 0; i < n; i += 5) { const a = stack[i] % w, b = (stack[i] / w) | 0; x1 = Math.min(x1, a); x2 = Math.max(x2, a); y1 = Math.min(y1, b); y2 = Math.max(y2, b); } if (n > (x2 - x1) * (y2 - y1) * 0.35) wipe(n); } }
  // The rim: a pixel next to the hole is half white, so it becomes half see-through and takes its real colour
  const a = new Uint8Array(w * h); for (let p = 0; p < w * h; p++) a[p] = d[p * 4 + 3] ? 1 : 0;
  for (let ring = 0; ring < 2; ring++) {
    const list = []; for (let p = w + 1; p < w * h - w - 1; p++) if (a[p] === 1 && (!a[p - 1] || !a[p + 1] || !a[p - w] || !a[p + w] || (ring && (a[p - 1] === 2 || a[p + 1] === 2 || a[p - w] === 2 || a[p + w] === 2)))) list.push(p);
    for (const p of list) { a[p] = 2; const i = p * 4, k = Math.min(Math.max((level - low(p)) / (ring ? 60 : 95), 0), 1); if (k < 1) { const f = Math.max(k, 0.12); for (let q = 0; q < 3; q++) d[i + q] = Math.max(0, Math.min(255, (d[i + q] - level * (1 - f)) / f)); d[i + 3] = Math.round(k * 255); } }
  }
  x.putImageData(im, 0, 0);
}
// A 1080 x 1080 photo often has a lot of empty room around the person or the clothes: it is cut away
function cutEdges(img) {
  const W = img.width, H = img.height, f = Math.min(400 / Math.max(W, H), 1), w = Math.round(W * f), h = Math.round(H * f), d = pixels(img, w, h);
  let x1 = w, y1 = h, x2 = 0, y2 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
  if (x2 <= x1 || (x2 - x1) * (y2 - y1) > w * h * 0.97) return null;
  const a = Math.max(x1 - 1, 0) / f, b = Math.max(y1 - 1, 0) / f, cw = Math.min((x2 + 2) / f, W) - a, ch = Math.min((y2 + 2) / f, H) - b, c = make("canvas", { width: Math.round(cw), height: Math.round(ch) });
  c.getContext("2d", { willReadFrequently: true }).drawImage(img, a, b, cw, ch, 0, 0, c.width, c.height);
  c.from = [Math.round(a), Math.round(b), W, H]; // where it was in the whole photo
  return c;
}
// The main colour of the clothes, made light for the background, and a little darker for the big word
function tintOf(img, person) {
  const d = pixels(img, 60, 60), bins = Array.from({ length: 24 }, () => [0, 0, 0]); let all = 0, strong = 0, warm = 0;
  for (let y = person ? 11 : 0; y < 60; y++) for (let x = 0; x < 60; x++) {
    const i = (y * 60 + x) * 4; if (d[i + 3] < 160) continue;
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, c = max - min;
    all++; warm += r - b; if (c < 0.05) continue;
    let h = max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4; h *= 60;
    let k = c * (l > 0.93 || l < 0.07 ? 0.2 : 1); if (person && h > 8 && h < 40 && c < 0.55 && l > 0.45) k *= 0.2; // skin
    const a = (h * Math.PI) / 180, bin = bins[Math.floor(h / 15) % 24]; bin[0] += k; bin[1] += Math.cos(a) * k; bin[2] += Math.sin(a) * k; strong += k;
  }
  if (!all) return undefined;
  const near = bins.map((b, i) => b[0] + 0.6 * (bins[(i + 1) % 24][0] + bins[(i + 23) % 24][0])), top = near.indexOf(Math.max(...near)), sum = [0, 1, 23].map((o) => bins[(top + o) % 24]).reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
  const power = strong / all, hue = power < 0.035 ? (warm > 0 ? 30 : 215) : ((Math.atan2(sum[2], sum[1]) * 180) / Math.PI + 360) % 360, sat = power < 0.035 ? 0.1 : Math.min(0.26 + power * 0.9, 0.62);
  return { room: hsl(hue, sat, 0.82), ink: hsl(hue, sat * 0.92, 0.71) };
}
const hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }; return `#${f(0)}${f(8)}${f(4)}`; };
const photoOf = (m) => ({ key: m.key, raw: m.raw, cut: m.cut, clear: m.clear, tint: m.tint, fine: m.fine, from: m.fine ? m.from : undefined, ratio: Math.round(m.ratio * 1000) / 1000 });
// Photos put before these improvements are made ready too, quietly
async function improve() {
  if (isPhone()) return; // too heavy for a phone
  const old = []; let some = false;
  site.pages.forEach((g) => g.items.forEach((p) => { p.looks?.forEach((l) => l.photo?.key && old.push([l.photo, true, true, l])); if (p.k === "image" && p.key) old.push([p, false, false]); }));
  site.products.forEach((q) => [q.front, q.back, q.side, ...(q.more || [])].forEach((s) => s?.key && old.push([s, true, false])));
  for (const [o, trim, person, l] of old) {
    if (o.tint) continue;
    const url = await link(o.key); if (!url) continue;
    try {
      const e = new Image(); await new Promise((ok, no) => { e.onload = ok; e.onerror = no; e.src = url; });
      const save = async (f) => { const k = `${site.id}/${newId()}`; await SITES.putFile(k, f); links.set(k, Promise.resolve((known_[k] = URL.createObjectURL(f)))); return k; };
      const m = await prepare(e, o.key, save, trim, person);
      Object.assign(o, { key: m.key, raw: m.raw, cut: m.cut, fine: m.fine, from: m.from, clear: m.clear, tint: m.tint, white: 0 }); if (trim) o.ratio = m.ratio;
      if (l && m.tint && BLANKS.runway.pages[0][3][0][6].looks.some((b) => b[0].toLowerCase() === l.room.toLowerCase())) Object.assign(l, m.tint);
      some = true;
    } catch {}
  }
  if (some) { const top = desk.scrollTop; drawPage(); desk.scrollTop = top; steps[at] = JSON.stringify(site); store(); }
}
// The careful cut-out: a photo is shown at once, and a few seconds later its clean version takes its place
const cleaned = new Map(); let cleaning = false, unable = false;
function photos() { // every photo of the website, with what it is for
  const out = [];
  site.pages.forEach((g) => g.items.forEach((p) => { p.looks?.forEach((l) => l.photo?.key && out.push({ o: l.photo, trim: true, person: true, l })); p.shots?.forEach((s) => s?.key && out.push({ o: s, trim: true })); if (p.k === "image" && p.key) out.push({ o: p, trim: false }); p.pics?.forEach((s) => s?.key && s.raw && (s.want || s.cut) && out.push({ o: s, trim: true })); })); Object.values(site.myPics || {}).flat().forEach((s) => s?.key && s.raw && (s.want || s.cut) && out.push({ o: s, trim: true }));
  sideFlat(site.side?.links || []).forEach((l) => l.med?.key && !l.med.vid && out.push({ o: l.med }));
  if (site.side?.logo?.key) out.push({ o: site.side.logo, trim: true });
  if (site.side?.photo?.key && !site.side.photo.vid) out.push({ o: site.side.photo });
  site.products.forEach((q) => [q.front, q.back, q.side, ...(q.more || []), ...(q.ing || []).map((x) => x.photo), ...(q.info || []).map((x) => x.photo)].forEach((s) => s?.key && !s.vid && out.push({ o: s, trim: true })));
  return out;
}
// A photo as it is in its frame. room: where the thing is in the source; shape: width / height
function inFrame(c, w, h, source, room, at_, k0 = 1) { const [bx, by, bw, bh] = room, k = Math.min(w / bw, h / bh) * at_.z; c.imageSmoothingQuality = "high"; c.drawImage(source, w / 2 + at_.x * w - (bx + bw / 2) * k, h / 2 + at_.y * h - (by + bh / 2) * k, source.width * k * k0, source.height * k * k0); }
const saveCanvas = async (c, q = 0.94) => { const f = await new Promise((ok) => c.toBlob(ok, "image/webp", q)), k = `${site.id}/${newId()}`; await SITES.putFile(k, f); links.set(k, Promise.resolve((known_[k] = URL.createObjectURL(f)))); return k; };
const loadPhoto = async (key) => { const u = await whole(key); if (!u) throw new Error("no file"); const e = new Image(); e.src = u; await e.decode(); return e; };
const asCanvas = (e) => { const c = make("canvas", { width: e.naturalWidth || e.width, height: e.naturalHeight || e.height }); c.getContext("2d", { willReadFrequently: true }).drawImage(e, 0, 0); return c; };
const shapeOf = (o) => (o.k === "image" ? o.w / o.h : 1);
async function frameAgain(o, c) { // the background changed: the same zoom, on the new version
  const s_ = shapeOf(o), f = make("canvas", { width: s_ >= 1 ? 1080 : Math.round(1080 * s_), height: s_ >= 1 ? Math.round(1080 / s_) : 1080 }), cut_ = seeThrough(c) ? cutEdges(c) : null;
  inFrame(f.getContext("2d", { willReadFrequently: true }), f.width, f.height, c, cut_ ? [...cut_.from.slice(0, 2), cut_.width, cut_.height] : [0, 0, c.width, c.height], o.frame); o.key = await saveCanvas(f); o.ratio = Math.round(s_ * 1000) / 1000;
}
// The crisp version of a zoomed photo
async function sharpOf(o, strong = false) { // strong: with the second model, slower
  const c = asCanvas(await loadPhoto(o.cut || o.raw || o.key)), cut_ = seeThrough(c) ? cutEdges(c) : null, room = cut_ ? [...cut_.from.slice(0, 2), cut_.width, cut_.height] : [0, 0, c.width, c.height], s_ = shapeOf(o), w = s_ >= 1 ? 1600 : Math.round(1600 * s_), h = s_ >= 1 ? Math.round(1600 / s_) : 1600;
  // Only the part seen in the frame is made sharp
  const k = Math.min(w / room[2], h / room[3]) * o.frame.z, left = w / 2 + o.frame.x * w - (room[0] + room[2] / 2) * k, top_ = h / 2 + o.frame.y * h - (room[1] + room[3] / 2) * k;
  const x1 = Math.max(0, Math.floor(-left / k)), y1 = Math.max(0, Math.floor(-top_ / k)), x2 = Math.min(c.width, Math.ceil((w - left) / k)), y2 = Math.min(c.height, Math.ceil((h - top_) / k)); if (x2 - x1 < 8 || y2 - y1 < 8) return null;
  const part = make("canvas", { width: x2 - x1, height: y2 - y1 }); part.getContext("2d", { willReadFrequently: true }).drawImage(c, -x1, -y1);
  if (strong) {
    const from = k > 1.4 && (await CUTOUT.bigger(part, k > 2.6 ? 4 : 2));
    if (from) { const b = await CUTOUT.crisp(from, w, h, [left + x1 * k, top_ + y1 * k, part.width * k, part.height * k], 1, 0.6); return b && asCanvas(b); }
  }
  const bitmap = await CUTOUT.crisp(part, w, h, [left + x1 * k, top_ + y1 * k, part.width * k, part.height * k], k); return bitmap && asCanvas(bitmap);
}
let first_ = null; // first_: the photo someone is waiting for
const status_ = (text) => { $("state").textContent = text; $("state").classList.toggle("loud", Boolean(text)); $("state").classList.toggle("calm_", Boolean(text)); };
const toCut = ({ o, person, trim }) => (o.fine || 0) < 6 && !o.hand && o.raw && (o.want || o.cut || (prefs().cut !== "never" && o.key === o.raw && !o.clear && (person || (trim && prefs().cut === "all"))));
const drawPhotos = () => { const top = desk.scrollTop; items().filter((p) => LIVE[p.k] || p.k === "image").forEach(redraw); desk.scrollTop = top; MINI.soon(); steps[at] = JSON.stringify(site); store(); if (!document.querySelector(".fix_")) refresh(); };
const calm = async () => { while (drag || editing || writing) await new Promise((ok) => setTimeout(ok, 400)); }; // never while someone writes or moves something
// While a photo is being worked on: a word, and a thin line that turns. When it is ready the line closes into a circle and a tick draws itself
let busy = false;
addEventListener("beforeunload", (e) => { if (busy) e.preventDefault(); });
function loader(text) {
  const words_ = make("p", { textContent: text }), box = make("div", { className: "load_", role: "status" }, make("div", { className: "disc_", innerHTML: '<svg class="ring4" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="100"/></svg><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M31 51.500l13.500 13.500L70 37.500" pathLength="100"/></svg>' }), words_);
  document.querySelector(".load_")?.remove(); document.body.append(box); busy = true; const stop = (e) => { e.preventDefault(); e.stopPropagation(); }; addEventListener("keydown", stop, true); let over = false;
  return { text: (v) => { box.querySelector("p").textContent = v; }, close: (good = true) => {
    if (over) return; over = true; busy = false; removeEventListener("keydown", stop, true); box.style.pointerEvents = "none";
    const leave = () => { box.classList.add("off_"); setTimeout(() => box.remove(), 420); }; if (!good) return leave();
    // The page takes its new photo first, then the tick is drawn, so that nothing disturbs it
    setTimeout(() => requestAnimationFrame(() => { box.classList.add("good_"); words_.textContent = t("It’s ready"); setTimeout(leave, 1050); }), 90);
  } };
}
async function finished() { if (!cleaning || unable) return; const l = loader(t("Removing the background…")); while (cleaning && !unable) await new Promise((ok) => setTimeout(ok, 200)); l.close(); }
async function polish() {
  if (cleaning || unable || only) return;
  cleaning = true;
  // Photos zoomed before their background was well removed are done again; old see-through photos are checked for white left inside
  for (const { o, trim } of photos()) {
    if (o.hand && o.frame && o.from === undefined) { delete o.hand; o.fine = 0; }
    if (prefs().cut !== "never" && trim && o.clear && !o.cut && o.raw && !o.hand && !o.checked) { o.checked = 1; try { const d = pixels(await loadPhoto(o.raw), 220, 220); let all = 0, white = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250) { all++; if (Math.min(d[i], d[i + 1], d[i + 2]) > 249) white++; } if (white > all * 0.004) o.want = 1; } catch {} }
  }
  for (;;) {
    const list = photos(), waited = list.find((x) => x.o.raw === first_ && toCut(x)), next = waited || list.find(toCut);
    try {
      if (next) {
        const { raw } = next.o, name = `${raw}${next.trim}`; if (!waited && !cleaned.has(name)) { await new Promise((ok) => setTimeout(ok, 900)); await new Promise((ok) => requestIdleCallback(ok, { timeout: 4000 })); }
        if (!cleaned.has(name)) {
          cutMarks();
          const asked_ = Boolean(next.o.want), slow_ = asked_ && setTimeout(() => status_(t(CUTOUT.works ? "Removing the background…" : "Removing the background… The first time takes longer.")), 500); let blob; try { blob = await CUTOUT.cut(await loadPhoto(raw)); } finally { if (asked_) { clearTimeout(slow_); status_(""); } } let made = null; if (!blob && asked_) say(t("The background of this photo could not be removed."));
          if (blob) { let c = asCanvas(blob); blob.close(); c = (next.trim && cutEdges(c)) || c; made = { from: c.from || null, cut: await saveCanvas(c), tint: tintOf(c, next.person), ratio: Math.round((c.width / c.height) * 1000) / 1000, canvas: c }; }
          cleaned.set(name, made);
        }
        await calm();
        const made = cleaned.get(name);
        for (const x of photos()) if (x.o.raw === raw && !x.o.hand && (x.o.fine || 0) < 6 && `${raw}${x.trim}` === name) {
          const hidden = x.o.want || x.o.frame || (x.o.cut ? x.o.key === x.o.cut : true);
          x.o.fine = 6; delete x.o.want; if (!made) continue;
          Object.assign(x.o, { from: made.from, cut: made.cut, tint: made.tint, clear: 1 }); if (x.trim) x.o.ratio = made.ratio;
          if (hidden) { x.o.key = made.cut; if (x.o.k === "image") x.o.fit = "contain"; }
          if (x.o.hd) x.o.ai = 0; // its sharp version is made again
          if (x.o.frame) { await frameAgain(x.o, made.canvas || asCanvas(await loadPhoto(made.cut))); if (x.o.k === "image") x.o.fit = "cover"; }
          if (x.l && x.l.match !== 0 && made.tint) Object.assign(x.l, made.tint);
        }
        if (made) delete made.canvas;
        drawPhotos(); continue;
      }
      break;
    } catch (e) {
      console.warn(e);
      if (!CUTOUT.works) { unable = true; status_(""); say(t("The background remover could not start. The folder cutout is missing.")); break; }
      if (next) { if (next.o.want) say(t("The background of this photo could not be removed.")); next.o.fine = 6; delete next.o.want; drawPhotos(); $("pop").dataset.key = ""; drawPop(); }
    }
  }
  // A zoomed photo is shown at once; its best version is made quietly, one at a time, and takes its place
  for (;;) {
    const x = photos().find(({ o }) => o.frame && o.hd && o.ai !== 2); if (!x || unable) break; const { o } = x, was = o.key; o.ai = 2;
    try {
      await new Promise((ok) => setTimeout(ok, 700)); await new Promise((ok) => requestIdleCallback(ok, { timeout: 4000 }));
      status_(t("Making the photo sharper…")); const hd = await sharpOf(o, true); if (!hd) { store(); continue; }
      const s_ = make("canvas", { width: Math.round(hd.width * 0.675), height: Math.round(hd.height * 0.675) }), c = s_.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(hd, 0, 0, s_.width, s_.height);
      const [key, big] = await Promise.all([saveCanvas(s_), saveCanvas(hd, 0.93)]); await loadPhoto(key); await calm();
      for (const y of photos()) if (y.o.key === was) Object.assign(y.o, { key, hd: big, hdOf: key, ai: 2, real: 1 }); drawPhotos();
    } catch (e) { console.warn(e); }
  }
  cleaning = false; if (!unable) { status_(""); sharpModels(); }
}
function say(text) { $("state").textContent = text; $("state").classList.add("loud"); setTimeout(() => { $("state").classList.remove("loud"); $("state").textContent = ""; }, 4000); }

// ---------- Drawing a part (the same in the editor and in the preview) ----------
const roundOf = (p) => (p.arch ? `${Math.round(p.w)}px ${Math.round(p.w)}px 0 0` : `${p.rad || 0}px`); // an arch, or round corners
const isNew = (p) => p.skin?.startsWith("z-");
// Shadows, glass, cut shapes, letters filled with a gradient: what a design made by the AI or a template can have
const lookOn = (e, css) => { for (const k in css) { e.style[k] = /url\(/.test(css[k]) ? OWN.urls(css[k]) : css[k]; if (k === "backdropFilter") e.style.webkitBackdropFilter = css[k]; if (k === "backgroundClip") e.style.webkitBackgroundClip = css[k]; if (/^border(Top|Right|Bottom|Left)$/.test(k)) e.style.boxSizing = "border-box"; } };
// What was stretched by its sides: p.st = [across, down]. It is drawn at its own size, then pulled
function stretch(e, p) {
  const [a, b] = p.st || [1, 1], c = p.k === "icon" ? e.querySelector(":scope>svg") : e.firstElementChild; if (!c) return;
  if (p.k === "icon") return p.st ? c.setAttribute("preserveAspectRatio", "none") : c.removeAttribute("preserveAspectRatio");
  if (p.k === "album") return holderLook(e, p); if (p.k !== "image" && p.k !== "video") return; Object.assign(c.style, p.st ? { position: "absolute", left: `${(1 - 1 / a) * 50}%`, top: `${(1 - 1 / b) * 50}%`, width: `${100 / a}%`, height: `${100 / b}%`, maxWidth: "none", transform: `scale(${a},${b})` } : { position: "", left: "", top: "", width: "", height: "", transform: "" });
}
const setStretch = (p, a, b) => { if (Math.abs(a - 1) < 0.004 && Math.abs(b - 1) < 0.004) delete p.st; else p.st = [Math.round(a * 1e4) / 1e4, Math.round(b * 1e4) / 1e4]; };
const wordsSize = (e, p) => (p.st ? [e.firstChild.offsetWidth * p.st[0], e.firstChild.offsetHeight * p.st[1]] : [e.offsetWidth, e.offsetHeight]);
function unstretch(p) { const [a, b] = p.st, w = p.w / a, h = p.h / b; p.x = round(p.x + (p.w - w) / 2); p.y = round(p.y + (p.h - h) / 2); p.w = round(w); p.h = round(h); delete p.st; redraw(p); keep(); $("pop").dataset.key = ""; refresh(); }
function dressText(d, p, name = "words") { d.style.cssText = textCss(p); if (p.st) { Object.assign(d.style, { position: "absolute", left: 0, top: 0, width: p.auto ? "max-content" : `${p.w / p.st[0]}px`, boxSizing: "border-box", transform: `scale(${p.st})${p.fan ? ` perspective(1.3em) rotateX(${p.fan}deg)` : ""}`, transformOrigin: "0 0" }); } if (p.css) lookOn(d, p.css); d.className = isNew(p) ? `${name} bt ${p.skin}${p.bw === undefined ? "" : " edged_"}${p.cn ? " corned_" : ""}` : name; OWN.bare(d, p); OWN.names(d, p); }
const textCss = (p) => `font-family:${family(p.font).replace(/"/g, "'")};font-size:${p.size}px;color:${p.color};font-weight:${p.weight};text-align:${p.align};letter-spacing:${p.ls}em;line-height:${p.lh};text-transform:${p.up ? "uppercase" : "none"};font-style:${p.it ? "italic" : "normal"};text-decoration:${p.ul ? "underline" : "none"};background:${isNew(p) ? fillOf(p) : p.bg || "none"};--c:${p.color};--b:${p.bg || p.color};--h:${/^#[0-9a-f]{6}$/i.test(p.bg || p.color) && parseInt((p.bg || p.color).slice(3, 5), 16) > 165 ? "#15181a" : "#fff"};padding:${p.pad}px ${p.pad * 1.8}px;border-radius:${p.rad}px;${p.fan ? `transform:perspective(1.3em) rotateX(${p.fan}deg);transform-origin:50% 100%;` : ""}${p.line ? `box-shadow:inset 0 0 0 1.5px ${p.line};` : ""}white-space:${p.auto ? "pre" : "pre-wrap"};${SKINS[p.skin]?.(p.color, p.bg || "#15181a") || ""}${edgeCss(p)};${cornCss(p.cn)}`;
// On the website itself, the biggest text of a page is its main title (h1), and the other big ones are the titles of its parts (h2): Google reads them
const heads_ = new Map(); function headOf(p) { const g = site.pages.find((x) => x.items.some((y) => y.id === p.id)); if (!g) return ""; if (!heads_.has(g.id)) { const plain_ = (x) => (x.html || "").replace(/<[^>]*>/g, "").trim(), l = g.items.filter((x) => x.k === "text" && !x.hide && x.role !== "Button" && x.size >= 26 && plain_(x).length > 1), top = l.filter((x) => plain_(x).split(/\s+/).length > 1 && plain_(x).length > 7).sort((a, b) => b.size - a.size || a.y - b.y)[0], m = new Map(); if (top) l.forEach((x) => { if (x === top) m.set(x.id, "h1"); else if (x.size >= Math.min(40, top.size * 0.45)) m.set(x.id, "h2"); }); heads_.set(g.id, m); } return heads_.get(g.id).get(p.id) || ""; }
const place = (e, p) => { e.style.left = `${p.x}px`; e.style.top = `${p.y}px`; e.style.width = p.k === "text" && p.auto && !p.st ? "max-content" : `${p.w}px`; e.style.height = AUTO.has(p.k) && !p.st ? "auto" : `${p.h}px`; e.style.rotate = p.r ? `${p.r}deg` : ""; e.style.opacity = p.o; if (p.o < 1) e.dataset.o = p.o; else delete e.dataset.o; };
// iconSvg: see tables.js
// ---------- Links: what a click opens ----------
const ownClick = (k, e) => { const x = k.target?.closest?.("button,a,input,select,textarea,label,summary,[role=button],[data-product],[contenteditable=true]"); return Boolean(x && x !== e && e.contains(x)); }; // a button inside a thing that has a link does its own work
const goTo = (go) => { if (!go || go === "web") return; if (go === "back") goBack(); else if (go === "bag") openBag(shopStyle()); else if (go === "side") openSideNow(); else if (go === "top") toTop(); else if (go[0] === "@") OWN.jump(go.slice(1)); else if (go[0] === "#") openShow(Math.max(site.pages.findIndex((x) => `#${x.id}` === go), 0), true); else if (/^(tel|mailto):/i.test(go)) location.href = go; else open(/^https?:\/\//i.test(go) ? go : `https://${go.replace(/^[a-z]+:/i, "")}`, "_blank", "noopener"); };
// A new page with the same header as this one, ready to be filled
function pageFrom(name) {
  const g = inStudio() ? shopPages()[0] : page(), head = structuredClone(inZone("Header", g)); if (g.free) head.push(...structuredClone(inZone("Footer", g)).map((p) => ({ ...p, y: p.y - g.h + g.free.head + 900 + g.free.foot }))); head.forEach((p) => { p.id = newId(); });
  const q = { id: newId(), name: name.slice(0, 24), h: g.free ? g.free.head + 900 + g.free.foot : 1200, bg: g.bg, items: head, ...(g.free ? { free: { ...g.free } } : {}) }; site.pages.push(q); drawTabs(); return q;
}
// The choice of what a click opens. o: what has the link (o.go); name: the name of a page made for it
function goFields(o, name, then = () => {}) {
  const web = o.go && o.go[0] !== "#" && !["back", "bag", "side", "top"].includes(o.go), opt = (value, textContent) => make("option", { value, textContent }), s = make("select", { ariaLabel: t("When clicked") }, opt("", t("Nothing")), ...shopPages().map((q) => opt(`#${q.id}`, t("Go to {page}", { page: q.name }))), opt("new", `+ ${t("Make a new page")}`), opt("web", t("Open a web address")), opt("bag", t("Open the bag")), opt("side", t("Open the side menu")), opt("top", t("Back to the top_")), opt("back", t("Go back")));
  s.value = web ? "web" : o.go || ""; if (s.selectedIndex < 0) s.value = "";
  const u = make("input", { type: "url", placeholder: "https://", value: web && o.go !== "web" ? o.go : "", hidden: !web, ariaLabel: t("Open a web address") });
  s.addEventListener("change", () => { if (s.value === "new") { const q = pageFrom((name() || t("New page")).trim()); o.go = `#${q.id}`; then(); say(t("The page {page} is ready: it is at the top.", { page: q.name })); keep(); return refresh(); } o.go = s.value; u.hidden = s.value !== "web"; if (!u.hidden) u.focus(); then(); keep(); drawOver(); });
  u.addEventListener("input", () => { o.go = u.value.trim() || "web"; then(); keepSoon(); }); u.addEventListener("keydown", (e) => e.stopPropagation());
  return [s, u];
}
// ---------- A text of the header that opens a list (Collection: hoodies, joggers...) ----------
const menuOpen = new Set(); // the lists that are open inside a list, in the editor
function menuPart(e, p, live) {
  e.classList.add("menu_"); e.style.fontSize = `${p.size}px`; e.style.color = p.color;
  e.insertAdjacentHTML("beforeend", '<svg class="arrow_" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>');
  // A line can hold a list too: a click opens it just under
  const line = (m) => {
    const b = make("button", { type: "button" }, make("span", { className: "ml_t", textContent: m.name || "…" })), row_ = make("div", { className: "ml_row" }, b); if (m.id) row_.dataset.mi = m.id;
    if (m.sub?.length) { b.classList.add("ml_more"); b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>'); row_.classList.toggle("ml_open", !live && menuOpen.has(m.id)); row_.append(make("div", { className: "ml_sub" }, make("div", {}, ...m.sub.map(line)))); if (live) b.addEventListener("click", (k) => { k.stopPropagation(); b.setAttribute("aria-expanded", row_.classList.toggle("ml_open")); }); }
    else if (live) b.addEventListener("click", (k) => { k.stopPropagation(); if (m.go && m.go !== "web") goTo(m.go); }); return row_;
  };
  const list = make("div", { className: "sub_" }, make("div", {}, ...p.menu.map(line)));
  list.style.cssText = `--m:${p.mbg || "#ffffff"};--i:${p.mink || "#15181a"};font-family:${family(p.font).replace(/"/g, "'")}; font-weight:400;font-size:${Math.max(14, Math.min(p.size, 20))}px`; e.append(list);
}
function menuLive(e, p) {
  const list = e.querySelector(".sub_"), was = e.style.zIndex; let away; e.classList.add("goes"); e.tabIndex = 0; e.setAttribute("aria-haspopup", "true");
  const show = (yes) => { clearTimeout(away); if (yes === e.classList.contains("open_")) return; e.classList.toggle("open_", yes); e.setAttribute("aria-expanded", yes); e.style.zIndex = yes ? 990 : e.dataset.z || was; if (yes) { list.style.left = ""; const r = list.getBoundingClientRect(), z = r.width / list.offsetWidth || 1, over_ = r.right - document.documentElement.clientWidth + 10; if (over_ > 0) list.style.left = `${-18 - over_ / z}px`; } };
  e.addEventListener("pointerenter", (k) => k.pointerType === "mouse" && show(true)); e.addEventListener("pointerleave", (k) => { if (k.pointerType === "mouse") away = setTimeout(() => show(false), 180); });
  e.addEventListener("click", (k) => { if (k.target.closest(".sub_")) return; if (k.pointerType === "mouse" && p.go && p.go !== "web") return goTo(p.go); show(k.pointerType === "mouse" || !e.classList.contains("open_")); });
  e.addEventListener("keydown", (k) => { if (k.target !== e) return; if (k.key === "Enter") show(!e.classList.contains("open_")); if (k.key === "Escape") show(false); });
  const out = (k) => { if (!e.isConnected) return document.removeEventListener("pointerdown", out); if (!e.contains(k.target)) show(false); }; document.addEventListener("pointerdown", out);
}
// In the popup: the lines of the list
let popMore = "";
// The same list on the other pages follows
function sameList(p) { p.mid ??= newId(); site.pages.forEach((g) => g.items.forEach((q) => { if (q !== p && q.mid === p.mid) { if (p.menu?.length) q.menu = structuredClone(p.menu); else delete q.menu; q.mbg = p.mbg; q.mink = p.mink; } })); }
// A new link in the header, written like the others, after the last one
function addLink(name, menu) {
  const texts = inZone("Header").filter((p) => p.k === "text" && !p.bg), small = texts.length > 1 ? Math.min(...texts.map((p) => p.size)) : 0, links = texts.filter((p) => p.size < small * 1.25 + 1 && p.size <= 24).sort((a, b) => a.x - b.x), like = links.at(-1), st = shopStyle();
  const p = { ...base("text", 0, 30, 10, 10), ...plain, font: st.f2 || "Inter", size: 16, weight: 400, color: st.c1 || "#15181a", ...(like ? structuredClone(like) : {}), id: newId(), html: escapeText(name), auto: 1, align: "left", role: "Link_" }; for (const k of ["go", "menu", "mbg", "mink"]) delete p[k];
  if (inZone("Header").some((q) => q.hdr)) p.hdr = 1; delete p.mid; if (menu) { p.menu = menu; p.mid = newId(); } p.x = -900; items().push(p); art.append(drawPart(p)); measure([p]);
  const line = like ? links.filter((q) => Math.abs(q.y - like.y) < 14) : [], gap = 44;
  if (line.length) {
    const first = line[0].x, last = like.x + like.w, middle = line.length > 1 && Math.abs((first + last) / 2 - WIDE / 2) < 60, others = inZone("Header").filter((q) => q !== p && !line.includes(q) && q.k !== "box" && q.y < like.y + like.h && q.y + q.h > like.y);
    p.y = like.y; const by = middle ? (gap + p.w) / 2 : 0, hit = (a, b) => others.some((q) => q.x < b + 12 && q.x + q.w > a - 12);
    if (by && !hit(first - by, last + by)) { line.forEach((q) => { q.x = round(q.x - by); place(nodeOf(q.id), q); }); p.x = round(last - by + gap); }
    else if (!hit(last + gap, last + gap + p.w) && last + gap + p.w < WIDE - 20) p.x = round(last + gap); else if (!hit(first - gap - p.w, first - gap) && first - gap - p.w > 20) p.x = round(first - gap - p.w); else p.x = round(last + gap);
  } else p.x = round((WIDE - p.w) / 2);
  place(nodeOf(p.id), p); needFont(p.font).then(() => { measure([p]); drawOver(); }); keep(); popMore = menu ? "menu" : "link"; const open_ = popMore; choose([p.id]); popMore = open_; refresh();
}
function drawPart(p, live = false) {
  const e = make("div", { className: `it ${p.k === "icon" ? "icon_" : p.k}` }); // (.icon is a small button of the editor)
  e.dataset.id = p.id;
  place(e, p);
  if (p.k === "html") { const d = OWN.block(p, live); e.append(d); if (p.cid && d.firstElementChild && !d.querySelector(`[data-cid="${p.cid}"]`)) d.firstElementChild.dataset.cid = p.cid; if (p.tall) { e.style.height = `${p.h}px`; d.style.height = "100%"; } }
  if (p.k === "text") { needFont(p.font); usedFonts(p).forEach(needFont); const d = make(p.tag || (OWN.coded() ? OWN.tagOf(p) : (live && only && headOf(p)) || "div"), { className: "words", dir: "auto", innerHTML: p.html }); if (d.type) d.type = "button"; dressText(d, p); e.append(d); if (p.menu?.length) menuPart(e, p, live); }
  if (p.k === "icon") { e.style.color = p.color; e.innerHTML = iconSvg(p.n, p.thick); if (p.st) stretch(e, p); iconTile(e, p); }
  if (p.k === "draw") e.innerHTML = inkSvg(p);
  if (p.mute) e.classList.add("mute_"); if (p.hide) e.style.display = "none"; if (p.zero && !live) e.classList.add("zero_");
  if (p.k === "box") e.style.cssText += `;background:${p.color};border-radius:${p.rad || 0}px${p.bw ? `;border:${p.bw}px solid ${p.bc || "#15181a"};box-sizing:border-box` : ""}`;
  if (p.art && DRAWINGS.has(p.art)) { drawOn(e, p.art); if (p.flipx) e.style.scale = "-1 1"; }
  if (p.clip && CLIPS[p.clip]) e.style.clipPath = CLIPS[p.clip];
  if (p.k === "image" || p.k === "video") {
    const m = make(p.k === "image" ? "img" : "video", p.k === "image" ? { alt: "", draggable: false } : { muted: !live || !p.sound, loop: p.loop !== 0, autoplay: true, playsInline: true });
    const file_ = p.hd && p.hdOf === p.key ? p.hd : p.key; if (known_[file_]) m.src = known_[file_]; else link(file_).then((u) => { m.src = u; });
    m.alt = p.alt || ""; OWN.names(m, p); m.style.cssText = `object-fit:${p.fit || "cover"};object-position:${p.px ?? 50}% ${p.py ?? 50}%;border-radius:${roundOf(p)};background:${p.bg || "none"}`;
    e.append(m); if (p.st) stretch(e, p); if (p.bw) edgeOn(e, p);
  }
  if (LIVE[p.k]) { [p.f1, p.f2, p.wf].forEach((f) => f && needFont(f)); e.classList.add("alive"); if (p.k === "dish") needFont(p.f3 || "DM Mono"); if (p.back) e.classList.add("wall"); e.living = LIVE[p.k](p, e, live); }
  if (!["text", "image", "video", "html"].includes(p.k) && (p.cid || p.cls)) OWN.names(e, p);
  if (p.own && ["image", "video"].includes(p.k)) { const m = e.firstElementChild.style; if (!p.rad) m.removeProperty("border-radius"); if (!p.bg) m.removeProperty("background"); if ((p.fit || "cover") === "cover") m.objectFit = ""; }
  if (p.an?.mix) e.style.mixBlendMode = p.an.mix;
  if (p.fond && p.k !== "icon") e.style.background = p.fond;
  if (p.off && LIVE[p.k]) offPlaces(p, e);
  if (p.css && p.k !== "text") lookOn(e, p.css);
  if (p.photo) backPhoto(p, e);
  if (PAINTS[paintsOf(p)]) paintPart(p);
  if (LIVE[p.k]) cornPart(p); if (p.one || document.getElementById(`one_${p.id}`)) onesPart(p); // the products that have their own look: kindtip.js
  if (p.mv && LIVE[p.k]) placePieces(p, e, live && isPhone());
  if (p.white) e.classList.add("white");
  if (p.k === "slot") {
    e.style.borderRadius = roundOf(p); if (p.back) e.classList.add("back"); if (p.none) { e.classList.add("none_"); e.style.color = p.none; } if (p.tone) { e.style.background = p.tone; e.style.boxShadow = "none"; }
    if (p.label === "Big word") e.classList.add("far"); // its name is written at the top: the models hide its middle
    if (p.w > 44 && p.h > 15) { const l = make("span", { textContent: t(p.label) }); l.style.fontSize = `${clamp(Math.min(p.h * 0.5, p.w / 7), 10, 22)}px`; if (p.kind === "i" && p.w > 110 && p.h > 80) l.append(make("small", { textContent: "Image 1080 × 1080" })); e.append(l); }
  }
  return e;
}
const paintsOf = (p) => (isCup(p) ? "cafe" : isThx(p) ? "thx" : p.k);
const usedFonts = (p) => [...(p.html || "").matchAll(/font-family:\s*(?:&quot;|"|')?([^;"',&]+)/g)].map((m) => m[1].trim());
const art = $("art"), over = $("over"), desk = $("desk");
let openRow = null, openRows = new Set(["outfit", "smlook", "smlinks", "mlist", "icback"]), openProductRow = null; // what is unfolded in the side bar
const nodeOf = (i) => art.querySelector(`[data-id="${i}"]`);
// On a phone the page that is seen is the phone version (phoneedit.js); #art is under it
const MINI = { on: false, soon() {}, sync() {}, size() {} }, seenNode = (i) => (MINI.on ? MINI.node(i) : nodeOf(i));
let zoom = 1, fitted = true, chosen = [], editing = null, tab = "add";
// "Powered by WebForge": one fixed line on the right of the bottom of every page, on the colour that is there. It is not a part: nobody can move it or remove it
const SIGN = 56, HEX = /^#[0-9a-f]{6}$/i, lightIs_ = (c) => [0.3, 0.59, 0.11].reduce((n, k, i) => n + (parseInt(c.slice(1 + i * 2, 3 + i * 2), 16) * k) / 255, 0);
const boxAt = (g, y) => g.items.findLast((q) => q.k === "box" && !q.r && (q.o ?? 1) > 0.5 && HEX.test(q.color) && q.x <= 1160 && q.x + q.w >= 1400 && q.y <= y && q.y + q.h >= y + 24);
// On the page of a dish, the line at the bottom takes the colour of the dish that is shown
const dishAt = (g) => { const p = g.items.find((x) => x.k === "dish" && !isCup(x) && x.y + x.h >= g.h - 12), c = p && (nowProduct()?.cell || p.bg); return HEX.test(c) ? c : ""; };
const bottomOf = (g) => { if (dishAt(g)) return dishAt(g); const q = boxAt(g, g.h - 26), w = g.items.find((p) => p.k === "thanks" && p.y + p.h >= g.h - 4); return q?.color || (HEX.test(w?.bg) ? w.bg : HEX.test(g.bg) ? g.bg : "#ffffff"); };
function signSpot(g) {
  if (banded_(g)) return null; // next to the last small words of the page; when something is already on the right, the page gets a little longer
  const last = g.items.filter((p) => ["text", "slot"].includes(p.k) && p.h < 44 && p.y > g.h - 110 && p.y + p.h <= g.h).sort((a, b) => b.y - a.y)[0];
  const side = last && last.x >= 20 && last.x <= 120 ? last.x : 40, to = WIDE - side; // as far from the edge as the words on the left
  for (const y of [last && last.y + last.h / 2 > g.h - 42 && last.y + last.h / 2 - 12, g.h - 36]) { // low in the footer, next to the last words only when they are as low
    if (!y || y + 24 > g.h) continue;
    const on = boxAt(g, y); if (!g.items.some((p) => p !== on && p.x < to + 2 && p.x + p.w > to - 212 && p.y < y + 28 && p.y + p.h > y - 4 && !(p.k === "box" && on && g.items.indexOf(p) < g.items.indexOf(on)))) return { y, side, color: on?.color || (HEX.test(g.bg) ? g.bg : "#ffffff") };
  }
  return { y: g.h - 36, side: 40, color: boxAt(g, g.h - 36)?.color || (HEX.test(g.bg) ? g.bg : "#ffffff") }; // it stays there, over what was put on it
}
// Only a few templates were made with a band under the page. Nothing that is moved or added makes one appear
const BANDS_ = { manga: ["shop"], posy: ["home"], badhabit: ["thanks"], rekto: ["home"], gym: ["shop"], food: ["product"], tape: ["shop"], trip: ["home"], sencha: ["shop"], tech: ["home"], meuble: ["home"] };
const banded_ = (g) => !g.free && Boolean(BANDS_[site.design]?.includes(g.role)), signRoom = (g) => (banded_(g) ? SIGN : 0);
// On a phone, a short page: its footer and "Powered by" go down to the bottom of the screen
function stretchPhone(g, el, end, least) {
  const by = Math.round(least - end); if (!(by > 0)) return end; const f = footOf(g); if (f !== null) { const low = new Set(g.items.filter((p) => p.y >= f - 1).map((p) => p.id)); [...el.children].forEach((n) => { if (low.has(n.dataset.id)) n.style.top = `${parseFloat(n.style.top) + by}px`; }); } return end + by;
}
function signLine(g, end = g.h, phone = false) {
  const at_ = phone ? null : signSpot(g), color = at_?.color || bottomOf(g), e = make("div", { className: "sign_" }); LIVE.forge({ c1: lightIs_(color) < (dishAt(g) ? 0.648 : 0.45) ? "#ffffff" : "#15181a" }, e);
  e.style.paddingInline = `${phone ? 18 : at_?.side ?? 40}px`; e.style.top = `${at_ ? at_.y : end - 1}px`; e.style.height = `${at_ ? 24 : SIGN + 1}px`; if (!at_ && (phone || g.wall || color !== g.bg)) e.style.background = color; return e;
}
function drawSign() { art.querySelector(":scope>.sign_")?.remove(); art.append(signLine(page())); setZoom(); }
function drawPage() {
  editing = null;
  art.style.background = page().bg; OWN.units(art, WIDE, 810); OWN.style(page());
  art.replaceChildren(...items().filter((p) => !only || AUTO.has(p.k)).map((p) => drawPart(p))); drawWall(); // the website alone: only what gives its height is drawn here, nobody sees it
  measure(); drawSign(); MINI.soon(); window.CODE?.drawn();
}
const redrawAll = (kind) => { const top = desk.scrollTop; items().filter((p) => (kind ? kind(p) : LIVE[p.k])).forEach(redraw); desk.scrollTop = top; drawOver(); };
function drawWall() { art.querySelector(":scope>.wall_")?.remove(); const w = wallLayer({ long: page().h > 2200, ...page().wall }); if (w && page().wall) art.append(w); }
function redraw(p) { const old = nodeOf(p.id); if (!old || editing === p.id) return restyle(p); old.replaceWith(drawPart(p)); measure([p]); stack_(); }
function restyle(p) { const e = nodeOf(p.id); if (!e) return; place(e, p); if (p.k === "text") dressText(e.firstChild, p); measure([p]); }
// The size of a text comes from its words
function measure(list = items()) {
  for (const p of list) if (p.hide) continue; else if (p.k === "text") {
    const e = nodeOf(p.id); if (!e) continue;
    const [w, h] = wordsSize(e, p).map((v) => (p.st ? round(v) : v));
    if (p.auto && Math.abs(w - p.w) > 1) { if (!p.flow) p.x = round(p.x + (p.w - w) * ({ center: 0.5, right: 1 }[p.align] || 0)); p.w = w; e.style.left = `${p.x}px`; }
    p.h = h; if (p.st) place(e, p);
  } else if (AUTO.has(p.k)) {
    const e = nodeOf(p.id); if (p.k === "plates") e?.living?.tall?.(); const h = e?.offsetHeight; if (!h) continue;
    if (p.tall) continue; const more = p.k === "html" ? 0 : h - p.h; p.h = h;
    if (more && !drag && !quiet) push(p, more);
  }
}
// A grid that grows or shrinks takes what is under it along
function push(p, more) {
  const from = p.y + p.h - more - 6;
  if (p.grp) for (const q of items()) if (q.grp === p.grp && q.k === "box" && q.h > 90 && q.y <= p.y && q.y + q.h > p.y + 20 && q.x <= p.x + 4 && q.x + q.w >= p.x + p.w - 4) { q.h = round(q.h + more); const e = nodeOf(q.id); if (e) place(e, q); } // the colour behind grows with it
  for (const q of items()) if (q !== p && q.y >= from && q.x < p.x + p.w && q.x + q.w > p.x) { q.y = round(q.y + more); const e = nodeOf(q.id); if (e) place(e, q); }
  page().h = Math.max(400, round(page().h + more));
  setZoom();
}
// A font that arrives changes the width of its words: that is saved, but it is not a step to undo
function settle() {
  if (drag || !art.childElementCount) return;
  measure(); drawOver(); settled();
}
document.fonts.addEventListener("loadingdone", settle);
const sideWide = () => (innerWidth < 1000 ? 236 : 300); // the side bar is narrower on a tablet (editor.css)
function setZoom(z) {
  if (z) { zoom = clamp(z, 0.1, 3); fitted = false; }
  else if (fitted && document.body.classList.contains("coding_")) zoom = Math.max((desk.clientWidth - 24) / WIDE, 0.1); // next to the code (codemode.js)
  else if (fitted) zoom = Math.max(((isPhone() ? desk.clientWidth : document.documentElement.clientWidth - sideWide() - (document.body.classList.contains("chat_") ? 420 : 0) - (desk.offsetWidth - desk.clientWidth)) - (isPhone() ? 16 : 64)) / WIDE, 0.1); // the same size with the side bar or without it
  art.style.transform = `scale(${zoom})`;
  const long_ = page().h + signRoom(page()); art.style.height = `${long_}px`; art.querySelector(":scope>.sign_")?.replaceWith(signLine(page()));
  $("hold").style.width = `${WIDE * zoom}px`;
  $("hold").style.height = `${long_ * zoom}px`;
  $("fit").textContent = `${Math.round(zoom * 100)}%`; MINI.size();
  drawOver();
}
let small_ = isPhone(); addEventListener("resize", () => { if (small_ !== isPhone()) { small_ = !small_; $("pop").dataset.key = ""; drawSide(); } setZoom(); });
new ResizeObserver(() => document.body.style.setProperty("--low", `${$("side").offsetHeight}px`)).observe($("side"));

// ---------- What is selected ----------
// The popup opens with a click. While something is pulled, and after, it stays closed
let press_ = null, popShut = false;
// What is changed in the side bar shows in the popup too: its size, its colour
document.addEventListener("change", (e) => { if ($("side").contains(e.target) && !$("pop").hidden && chosen.length) requestAnimationFrame(() => { $("pop").dataset.key = ""; drawPop(); }); });
// While somebody works in the popup or in the side bar, the popup stays where it is, whatever changes on the page
let popHold = null;
document.addEventListener("pointerdown", (e) => { const pop = $("pop"); popHold = !pop.hidden && chosen.length && (pop.contains(e.target) || $("side").contains(e.target)) ? { of: chosen.join(), left: parseFloat(pop.style.left), top: parseFloat(pop.style.top) } : null; }, true);
document.addEventListener("pointerdown", (e) => { press_ = $("pop").contains(e.target) ? null : { x: e.clientX, y: e.clientY, moved: false, desk: desk.contains(e.target) }; }, true);
document.addEventListener("pointermove", (e) => { if (press_ && !press_.moved && Math.hypot(e.clientX - press_.x, e.clientY - press_.y) >= 4) press_.moved = true; }, true);
for (const w of ["pointerup", "pointercancel"]) document.addEventListener(w, () => { const q = press_; setTimeout(() => { if (press_ !== q) return; press_ = null; if (!q?.desk) return; popShut = q.moved && !(q.net && chosen.length > 1); drawPop(); }); }, true);
function choose(list, side = true) {
  if (mbox_?.list && (list.length !== mbox_.list.length || list.some((k) => !mbox_.list.some((q) => q.id === k)))) closeMove();
  if (editing && !(list.length === 1 && list[0] === editing)) stopEdit();
  inner = null; bgOpen = false; popMore = "";
  chosen = list; if (!press_) popShut = false; else if (press_.moved && !press_.net) popShut = true;
  drawOver();
  if (side) drawSide();
}
const parts = () => chosen.map(get).filter(Boolean);
const HANDLES = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const stack_ = () => { stackUp(items(), (p) => nodeOf(p.id), editing); liftOver(items(), (p) => nodeOf(p.id)); };
function drawOver() {
  if (inner?.shot !== undefined) nodeOf(inner.id)?.living?.show?.(inner.shot); // the image of the slides that is chosen is the one that is seen
  sideBoard(); document.body.classList.toggle("ml_on", chosen.length === 1 && Boolean(get(chosen[0])?.menu?.length));
  stack_();
  art.querySelectorAll(".held_").forEach((e) => e.classList.remove("held_")); parts().forEach((p) => p.h * zoom < desk.clientHeight * 0.8 && nodeOf(p.id)?.classList.add("held_"));
  if (MINI.on) { MINI.over(); return drawPop(); }
  over.replaceChildren(...parts().map((p) => {
    const f = make("div", { className: `frame${p.lock ? " locked" : ""}${editing === p.id ? " writing" : ""}` });
    f.style.cssText = `left:${p.x * zoom}px;top:${p.y * zoom}px;width:${p.w * zoom}px;height:${p.h * zoom}px;rotate:${p.r}deg`;
    if (chosen.length === 1 && !p.lock && inner?.shot === undefined) {
      const tiny = p.w * zoom < 26 || p.h * zoom < 26;
      for (const [hx, hy] of HANDLES) {
        if (AUTO.has(p.k) && !hx && p.k !== "text") continue;
        if (AUTO.has(p.k) && p.k !== "text" && hy) continue;
        if (p.k === "tool" && !SHOPT[p.tl] && ((p.h * zoom < 48 && !hx) || (p.w * zoom < 48 && !hy))) continue; // so that the middle of a thin bar can be pulled
        if (tiny && p.k !== "tool" && !(hx === 1 && hy === 1) && !(hx === 1 && hy === 0) && !(hy === 1 && hx === 0)) continue;
        const b = make("i", { className: "grip" });
        b.style.cssText = `left:${(hx + 1) * 50}%;top:${(hy + 1) * 50}%;cursor:${!hy ? "ew" : !hx ? "ns" : hx === hy ? "nwse" : "nesw"}-resize`;
        b.addEventListener("pointerdown", (e) => resize(e, p, hx, hy));
        f.append(b);
      }
      const turn = make("i", { className: "turn", title: t("Rotation") });
      turn.addEventListener("pointerdown", (e) => rotate(e, p));
      if (p.k === "table") tableGrips(f, p); f.append(turn); if (FREE_.has(p.k)) mover(f, p);
    }
    return f;
  }));
  const seen = innerNode();
  if (seen && inner.look === undefined) { const r = seen.getBoundingClientRect(), a = art.getBoundingClientRect(), f = make("div", { className: "frame thin" }); f.style.cssText = `left:${r.left - a.left - 4}px;top:${r.top - a.top - 2}px;width:${r.width + 8}px;height:${r.height + 4}px`; if (inner.bit) { f.style.cssText = `left:${r.left - a.left}px;top:${r.top - a.top}px;width:${r.width}px;height:${r.height}px`; BOOK.handles(f); } else if (inner.piece) pieceHandles(f); else if (inner.side) smHandles(f); else if (inner.shot !== undefined) shotHandles(f); over.append(f); }
  if (chosen.length > 1) groupFrame();
  drawPop();
  // The open part of the page (header, body or footer) is framed, with its name
  if (typeof drawZones === "function" && freeOn()) return drawZones();
  const z = !chosen.length && !isPhone() && ZONES.includes(openMain) && zoneBand(openMain);
  if (z) { const e = make("div", { className: "zone_" }, make("span", { textContent: t(openMain) })); e.style.cssText = `top:${z[0] * zoom}px;height:${(z[1] - z[0]) * zoom}px`; over.append(e); }
}
// ---------- What is clicked inside a living part: a text, a model, a product ----------
let inner = null; // { id, tx, ts } a text, { id, look } a model, { id, product, photo } a product
const innerNode = () => { const e = inner && seenNode(inner.id); return !e ? null : inner.shot !== undefined ? e.holder_?.[inner.shot] || null : inner.bit ? e.querySelector(`[data-bit="${inner.bit}"]`) : inner.leaf ? e.querySelector(`[data-leaf="${inner.leaf}"]`) : inner.side ? smNode(inner.side) : inner.mi ? menuNode(inner) : inner.piece ? pieceNode(inner) : inner.arrow ? e.querySelector(arrowOf().at) : inner.tx ? e.querySelector(`[data-tx="${CSS.escape(inner.tx)}"]`) : inner.pic !== undefined ? e.querySelector(`.hot[data-pic="${inner.pic}"]`) : inner.product ? e.querySelector(`.hot[data-product="${inner.product}"]${inner.photo ? `[data-photo="${inner.photo}"]` : ""}`) : inner.look !== undefined ? e.querySelector(`.model[data-look="${inner.look}"]`) : null; };
function findIn(e) { // (the big words of the other models are there too, but they are not seen)
  for (const n of document.elementsFromPoint(e.clientX, e.clientY)) { if (!n.closest?.("#art,#mini")) continue; const x = n.closest("[data-tx]"), h = n.closest(".hot"); if (x && !(Number(x.closest(".word")?.style.opacity ?? 1) < 0.5)) return { text: x }; if (x) continue; if (h) { const m = h.matches(".model") && h.querySelector(".sharp"); if (m && !solidAt(m, e)) continue; return { hot: h }; } }
  return {};
}
function touch(p, e) { touchIn(p, e); const x = LOOSE_[paintsOf(p)] && !inner?.arrow && pieceUnder(e); if (x && x.p === p && !(p.k === "grid")) { inner = { ...(inner?.id === p.id ? inner : { id: p.id }), piece: x.key }; $("pop").dataset.key = ""; drawOver(); drawSide(); } }
function touchIn(p, e) {
  if (BOOK.isBook(p) && BOOK.touched(p, e)) return;
  const { text, hot: spot } = findIn(e), part = seenNode(p.id)?.living, d = spot?.dataset;
  inner = null;
  if (text) inner = { id: p.id, tx: text.dataset.tx, ts: text.dataset.ts };
  else if (d?.look !== undefined) { part.near(Number(d.look)); state[p.id] = Number(d.look); inner = { id: p.id, look: Number(d.look) }; }
  else if (d?.by) { part.by(Number(d.by)); inner = { id: p.id, look: part.now() }; }
  else if (d?.pic !== undefined) { if (p.pics) p.pics = picsOf(p); inner = { id: p.id, pic: Number(d.pic) }; }
  else if (d?.shot !== undefined) inner = { id: p.id, shot: Number(d.shot) };
  else if (d?.product) { if (d.hang !== undefined) part.near(Number(d.hang)); if (d.photo && part.show) { part.show(d.photo); state[p.id] = d.photo; } inner = { id: p.id, product: d.product, photo: d.photo }; }
  drawOver(); drawSide();
  if (d?.hang !== undefined) setTimeout(drawOver, 520);
}
// Where a photo goes when it is dropped, or chosen with a double click
function photoSpot(e) {
  const spot = findIn(e).hot; if (!spot) return null;
  const p = get(spot.closest(".it").dataset.id), d = spot.dataset;
  if (d.look !== undefined) return setLook(p, Number(d.look));
  if (d.shot !== undefined) return setPic(p, Number(d.shot));
  if (d.pic !== undefined) return setPicOf(p, Number(d.pic));
  const q = d.product && productOf(d.product); if (!q) return null;
  return setShot(q, d.photo || (p.k === "rope" && q.front ? "side" : "front"));
}
const setShot = (q, key) => (m) => { putShot(q, key, photoOf(m)); redrawAll(); keep(); refresh(); };
// The round thing under the cards: one of the five, or a photo of your own
function objectBar(p) {
  const set = (o) => { delete p.own; Object.assign(p, o); redraw(p); keep(); refresh(); };
  // Your own wheels stay in the list, for every wheel of the website
  const id_ = p.id, own = make("button", { type: "button", className: "say_ mywheel_", innerHTML: svg("more") }, t("Add your wheel")); own.addEventListener("click", () => pick("image", (m) => { const o = photoOf(m), q = get(id_); (site.wheels ??= []).push(o); if (!q) return keep(); q.own = structuredClone(o); redraw(q); keep(); refresh(); if (Math.min(...m.size) < 900) say(t("This image is small, so it can look blurry. 1500 × 1500 or more is best.")); }, true, true));
  if (p.own?.key && !(site.wheels || []).some((o) => o.key === p.own.key)) (site.wheels ??= []).push(structuredClone(p.own)); // the one that was put before
  const mine_ = (site.wheels || []).map((o) => { const b = make("button", { type: "button", title: t("Your wheel"), ariaLabel: t("Your wheel"), ariaPressed: String(p.own?.key === o.key) }, pic(o, "")), x = make("i", { className: "wheelbin_", title: t("Delete"), innerHTML: svg("shut") }); x.addEventListener("click", (e) => { e.stopPropagation(); site.wheels = site.wheels.filter((w) => w !== o); site.pages.forEach((g) => g.items.forEach((q) => { if (q.own?.key === o.key) delete q.own; })); redrawAll(); keep(); refresh(); }); b.append(x); b.addEventListener("click", () => { p.own = structuredClone(o); redraw(p); keep(); refresh(); }); return b; });
  return make("div", { className: "bar_ objs_" }, ...Object.entries(OBJECTS).map(([k, l]) => { const b = make("button", { type: "button", title: t(l), ariaLabel: t(l), ariaPressed: String(!p.own && (p.obj || "wheel") === k) }, make("img", { src: `media/objects/${k}.webp`, alt: "", draggable: false })); b.addEventListener("click", () => set({ obj: k, obj_: 1 })); return b; }), ...mine_, own, make("p", { className: "tell", textContent: t("A round image without background, 1500 × 1500 or more.") }));
}
// As many models as wanted in the slideshow
const nextLook = (p) => newLook(p.looks.length + 1, BLANKS.runway.pages[0][3][0][6].looks[p.looks.length % 8]);
function moreModels(p, n) {
  while (p.looks.length < n) p.looks.push(nextLook(p));
  if (p.looks.length > n) { const empty = p.looks.findLastIndex((l) => !l.photo?.key); p.looks.splice(empty < 0 ? p.looks.length - 1 : empty, 1); }
  const i = p.looks.length - 1; state[p.id] = i; redraw(p); inner = { id: p.id, look: i }; keep(); refresh();
}
function manyModels(p) { const i_ = p.id; pickMany((m) => { const q = get(i_); if (!q) return; let i = q.looks.findIndex((l) => !l.photo?.key); if (i < 0) i = q.looks.push(nextLook(q)) - 1; inner = { id: i_, look: i }; setLook(q, i)(m); }, true, true); }
const setLook = (p, i) => (m) => { p.looks[i].photo = photoOf(m); state[p.id] = i; if (m.tint && p.looks[i].match !== 0) Object.assign(p.looks[i], m.tint); redraw(p); keep(); refresh(); };
const setPic = (p, i) => (m) => { if (p.sl) state[`${p.id}sl`] = Math.min(i, p.n - Math.min(p.see || 1, p.n)); p.shots = [...(p.shots || [])]; p.shots[i] = { ...shotStyle(p.shots[i]), ...photoOf(m) }; redraw(p); keep(); refresh(); };
const refresh = () => { $("pop").dataset.key = ""; drawOver(); drawSide(); };

// Delete, when a model, a text or a product is selected inside a part: only that goes away
// The arrow of the rope: it is chosen and pulled alone
// Two arrows can be moved: the one of the rope, and the one to go back on the page of a product
const arrowOf = () => (inner?.arrow === "back" ? { k: "bk", at: ".leave", look: backLook, s: 26, min: 14, max: 120, t: 1.5, on: "leave" } : { k: "arr", at: ".ropearrow_", look: arrowLook, s: 158, min: 40, max: 500, t: 2.2, on: "arrow" });
function arrowUnder(e) { const list = document.elementsFromPoint(e.clientX, e.clientY), first = list.find((n) => n.closest?.("#art .it,#mini .it")), a = first?.closest(".ropearrow_") || [...art.querySelectorAll(".it .leave")].find((n) => { const r = n.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); return a && !get(a.closest(".it").dataset.id)?.lock ? a : null; }
function pullArrow(e, a) {
  if (editing) stopEdit(); document.activeElement?.blur?.(); const p = get(a.closest(".it").dataset.id); chosen = [p.id]; inner = { id: p.id, arrow: a.matches(".leave") ? "back" : 1 }; refresh();
  const from = point(e), A = arrowOf(), o = { x: 0, y: 0, ...p[A.k] }, node = innerNode(), b = node.getBoundingClientRect(), box = nodeOf(p.id).getBoundingClientRect(); let moved = false;
  follow(e, (m) => { const now = point(m); let dx = now.x - from.x, dy = now.y - from.y; if (!moved && Math.hypot(dx, dy) * zoom < 4) return; moved = true; if (m.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0);
    if (A.k === "arr") { dx = clamp(dx, (box.left - b.left) / zoom, (box.right - b.right) / zoom); dy = clamp(dy, (box.top - b.top) / zoom - 14, (box.bottom - b.bottom) / zoom + 14); } else { nodeOf(p.id).classList.add("loose_"); nodeOf(p.id).style.zIndex = 880; } p[A.k] = { ...p[A.k], x: round(o.x + dx), y: round(o.y + dy) }; A.look(node, p); drawOver(); }, () => {
    if (moved && A.k === "bk") { const r = node.getBoundingClientRect(), a = art.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, out_ = cx < box.left || cx > box.right || cy < box.top || cy > box.bottom;
      if (out_) { const v = p.bk, s = Math.round((v.s || 26) * 1.15), n = { ...base("icon", round((cx - a.left) / zoom - s / 2), round((cy - a.top) / zoom - s / 2), s, s), n: "chevron-left", color: v.c || inkAt(r, node), thick: v.t || 1.5, r: v.r || 0, go: "back" }; p.leave = 0; delete p.bk; items().push(n); art.append(drawPart(n)); redraw(p); stack_(); inner = null; chosen = [n.id]; }
      else stack_(); }
    if (moved) keep(); refresh(); });
}
function arrowFields(p, small) { // its colour, its size, its lines and its direction
  const A = arrowOf(), set = (k, v) => { p[A.k] = { ...p[A.k], [k]: v }; const a = nodeOf(p.id)?.querySelector(A.at); if (a) A.look(a, p); drawOver(); keepSoon(); }, o = p[A.k] || {}, now = o.c || (HEX.test(p.c1) ? p.c1 : "#15181a");
  const rows = [slide(t("Size"), o.s || A.s, A.min, A.max, 1, (v) => set("s", v)), slide(t("Thickness"), o.t || A.t, 0.5, 10, 0.1, (v) => set("t", v)), slide(t("Rotation"), o.r || 0, -180, 180, 1, (v) => set("r", v))];
  return small ? [now, set, rows] : [colour(t("Colour"), now, (v) => set("c", v)), ...rows];
}
function arrowBar(p) {
  const [now, set, rows] = arrowFields(p, true), c = make("input", { type: "color", value: now, ariaLabel: t("Colour") }); c.addEventListener("input", () => set("c", c.value));
  const box = make("div", { className: "boxbar_" }, ...rows); box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation())); for (const e of [box, c]) e.addEventListener("change", () => drawSide());
  return [make("div", { className: "bar_" }, make("label", { className: "lab_ zcol_" }, t("Colour"), c), p[arrowOf().k] ? word(t("First place"), () => { delete p[arrowOf().k]; redraw(p); keep(); $("pop").dataset.key = ""; refresh(); }, "say_") : null, iconButton("bin", t("Delete"), removeInner)), box];
}
function removeInner() {
  if (inner.side) return smRemove(); if (inner.mi) return menuRemove(); if (inner.bit) return BOOK.removeBit(get(inner.id)); if (inner.leaf) return BOOK.removePage(get(inner.id), BOOK.leaf(get(inner.id)));
  const p = get(inner.id), { tx: key, look, product, photo } = inner;
  if (inner.shot !== undefined && p.k === "album") { if (p.shots?.[inner.shot]?.key) { p.shots[inner.shot] = null; return shotAgain(p); } return shotLess(p, inner.shot); }
  if (inner.piece) { p.mv = { ...p.mv, [inner.piece]: { ...p.mv?.[inner.piece], gone: 1 } }; }
  else if (inner.pic !== undefined) { const l = picsOf(p); l[inner.pic] = null; p.pics = l; }
  else if (inner.arrow) p[arrowOf().on] = 0;
  else if (product && photo && shotOf(productOf(product), photo)) putShot(productOf(product), photo, null);
  else if (look !== undefined) { p.looks.splice(look, 1); state[p.id] = Math.max(look - 1, 0); }
  else if (product && ["rope", "grid", "plates", "scene"].includes(p.k)) p.ids = productsOf(p).map((q) => q.id).filter((i) => i !== product);
  else if (key?.startsWith("look:")) p.looks[key.slice(5)].word = "";
  else if (key?.startsWith("p:")) { const [, i, field, n] = key.split(":"), q = productOf(i); if (field === "size") q.sizes.splice(n, 1); else if (field !== "price") q[field] = ""; }
  else if (key && key !== "phone") p.words = { ...p.words, [key]: "" };
  inner = null; redrawAll(); keep(); refresh();
}

// ---------- The popup next to what is selected ----------
// What a text control changes: the selected texts, or the text clicked inside a part
function target() {
  if (inner?.tx) {
    const p = get(inner.id), e = inner.bit ? innerNode()?.querySelector("[data-tx]") : inner.piece ? nodeOf(inner.id)?.querySelector(`[data-tx="${CSS.escape(inner.tx)}"]`) : innerNode(); if (!p || !e) return null;
    const c = getComputedStyle(e), word_ = inner.ts === "word", l = word_ && p.looks[Number(inner.tx.slice(5))];
    return { now: { font: c.fontFamily.split(",")[0].replace(/["']/g, ""), size: Math.round(parseFloat(c.fontSize)), color: hexOf(c.color), weight: Number(c.fontWeight), it: c.fontStyle === "italic" ? 1 : 0, ul: c.textDecorationLine.includes("underline") ? 1 : 0, align: c.textAlign },
      set(key, v, soon) {
        const old = parseFloat(getComputedStyle(innerNode()).fontSize);
        if (word_ && key === "size") p.ws = ((p.ws ?? 1) * v) / old; else if (word_ && key === "color") { l.ink = v; l.match = 0; } else if (word_ && key === "font") p.wf = v; else p.ts = { ...p.ts, [inner.ts]: { ...p.ts?.[inner.ts], [key]: v } };
        const done = () => { if (word_ && !writing) redraw(p); else nodeOf(p.id).querySelectorAll(`[data-ts="${CSS.escape(inner?.ts || "")}"]`).forEach((n) => dress(n, word_ ? { [key]: v } : p.ts[inner.ts])); measure([p]); drawOver(); };
        done(); if (key === "font") needFont(v).then(done);
        soon ? keepSoon() : keep();
      } };
  }
  const list = parts(); if (!list.length || !list.every((p) => p.k === "text")) return null;
  return { now: list[0], set: (key, v, soon) => style(key, v, soon) };
}
const hexOf = (c) => `#${(c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
let pageAt = null; // where the empty page was clicked
// On a phone the settings are at the bottom: the page goes up when they are over what was chosen
let tapped_ = { y: 0, at: 0 }; document.addEventListener("pointerdown", (e) => { if (desk.contains(e.target)) tapped_ = { y: e.clientY, at: performance.now() }; }, true);
function aboveBox(pop) { requestAnimationFrame(() => { if (MINI.on && MINI.float()) return;
  if (performance.now() - tapped_.at < 1500) { const low = pop.getBoundingClientRect().top - 60; if (!pop.hidden && tapped_.y > low) desk.scrollBy({ top: tapped_.y - low, behavior: "smooth" }); return; } // it was touched on the page: the page stays there, it only goes up when the settings hide the place that was touched
  const r = (innerNode() || (chosen[0] && seenNode(chosen[0])))?.getBoundingClientRect(), d = desk.getBoundingClientRect(), low = pop.getBoundingClientRect().top - 14, high = d.top + 14; if (!r || pop.hidden || !r.height) return; const by = r.height > low - high ? (r.top > high && r.top < low - 90 && r.bottom < low ? 0 : r.top - high) : r.bottom > low ? r.bottom - low : r.top < high ? r.top - high : 0; if (Math.abs(by) > 4) desk.scrollBy({ top: by, behavior: "smooth" }); }); }
function drawPop() {
  const pop = $("pop"), list = parts();
  if (!drag && list.length) { art.querySelectorAll(".menu_.open_").forEach((e) => { if (list.length !== 1 || e.dataset.id !== chosen[0]) { e.classList.remove("open_"); e.style.zIndex = e.dataset.z || ""; } }); if (list.length === 1 && list[0].menu) { const e = nodeOf(list[0].id); e.classList.add("open_"); e.style.zIndex = 990; } } // the list is seen while it is changed
  if (list.length && (popShut || (press_?.desk && (press_.moved || pop.dataset.of !== chosen.join())))) { pop.hidden = true; return; }
  pop.dataset.of = chosen.join();
  if (!drag && !list.length && pageAt) { // a click on the empty page: its colour
    if (pop.dataset.key !== "page") { pop.dataset.key = "page"; pagePop(pop); }
    pop.hidden = false; if (isPhone()) { pop.style.cssText = ""; return void pop.classList.add("up"); } pop.classList.remove("up"); pop.style.left = `${clamp(pageAt[0] + 10, 4, art.offsetWidth * zoom - pop.offsetWidth - 8)}px`; pop.style.top = `${pageAt[1] + 10}px`; { const b = pop.getBoundingClientRect(), low = b.bottom - innerHeight + 12, side_ = b.right - innerWidth + 24; if (low > 0) pop.style.top = `${pageAt[1] + 10 - Math.min(low, b.top - 66)}px`; if (side_ > 0) pop.style.left = `${parseFloat(pop.style.left) - side_}px`; } return;
  }
  pop.classList.remove("bgpop_"); if (drag || !list.length) { pop.hidden = true; if (!list.length) pop.dataset.key = ""; return; }
  if (roundOpen && (!roundPart(list) || list[0].id !== roundOpen || inner)) roundOpen = null;
  if (roundOpen) { if (pop.dataset.key !== "round") { pop.dataset.key = "round"; pop.classList.remove("org_"); pop.replaceChildren(roundBar(list[0])); } }
  const key = roundOpen ? "round" : [chosen.join(), list[0].obj, list[0].own?.key, inner?.arrow, list[0].to, list[0].tl, Boolean(list[0].arr), Boolean(list[0].bk), inner?.piece, inner?.side, inner?.mi, inner?.shot, inner?.shot !== undefined && list[0].shots?.[inner.shot]?.key, Boolean(list[0].mv), placeKey(list), popMore, list[0].menu?.length, Boolean(list[0].go), bgOpen, inner?.tx, inner?.look, inner?.pic, inner?.product, inner?.photo, paintAll, list[0].k, list[0].k === "gallery" ? list[0].n : "", list[0].k === "grid" ? `${productsOf(list[0]).length}/${list[0].cols}` : "", list[0].k === "album" ? `${list[0].n}${list[0].look}` : ""].join("|");
  const who_ = JSON.stringify([chosen, inner && [inner.id, inner.tx, inner.product, inner.look, inner.side, inner.arrow, inner.piece]]), stays_ = isPhone() && !pop.hidden && pop.dataset.who === who_ ? pop.scrollTop : -1; pop.dataset.who = who_;
  const held_ = popHold?.of === chosen.join() && popMore !== "menu" && !roundOpen && Number.isFinite(popHold.left) ? popHold : null, down_ = held_ ? pop.scrollTop : 0;
  const fresh_ = pop.dataset.key !== key; if (fresh_) { pop.dataset.key = key; const made_ = choiceBars(list, [placeBar(list), ...popup(list), buttonColours(list), iconColours(list), cornerBar(list), borderBar(list), opacityBar(list)]), neat = !bgOpen; pop.classList.toggle("org_", neat); pop.replaceChildren(...(neat ? orderPopup(list, made_) : made_.filter(Boolean))); const same = everyBar(list); if (same) neat && pop.firstChild ? pop.firstChild.after(same) : pop.append(same); }
  pop.hidden = false; if (held_ && down_) pop.scrollTop = down_;
  if (isPhone()) { pop.style.cssText = ""; pop.classList.add("up"); if (fresh_) { if (MINI.on && list.length === 1 && !roundOpen) pop.append(MINI.bar(list[0])); if (stays_ >= 0) pop.scrollTop = stays_; else { pop.scrollTop = 0; aboveBox(pop); } } return; } // on a phone it sits at the bottom (editor.css)
  const n = roundOpen ? nodeOf(roundOpen)?.querySelector(".f_disc.f_words") : smBurger() && board ? board : list.length === 1 && list[0].menu && !editing ? nodeOf(list[0].id)?.querySelector(".sub_>div") : innerNode(), a = art.getBoundingClientRect(), r = n?.getBoundingClientRect();
  const x1 = r ? r.left - a.left : Math.min(...list.map((p) => p.x)) * zoom, y1 = r ? r.top - a.top : Math.min(...list.map((p) => p.y)) * zoom, x2 = r ? r.right - a.left : Math.max(...list.map((p) => p.x + p.w)) * zoom, y2 = r ? r.bottom - a.top : Math.max(...list.map((p) => p.y + p.h)) * zoom;
  const h = pop.offsetHeight, w = pop.offsetWidth, topEdge = desk.scrollTop - $("hold").offsetTop, seen = topEdge + desk.clientHeight, y = y1 - h - 14 > topEdge ? y1 - h - 14 : y2 + h + 20 < seen ? y2 + 14 : topEdge + 14;
  pop.style.top = `${y}px`;
  pop.style.left = `${clamp((x1 + x2) / 2 - w / 2, 4 - $("hold").offsetLeft + desk.scrollLeft, desk.scrollLeft + desk.clientWidth - $("hold").offsetLeft - w - 8)}px`;
  if (h > 90 && (!target() || (y1 - h - 14 <= topEdge && y2 + h + 20 >= seen))) { // a tall popup stands next to the thing, not over it
    let l = x1, e = x2; if (inner?.look !== undefined) { const m = (nodeOf(inner.id).offsetWidth / 2 + parts()[0].x) * zoom, half = Math.min(((n?.offsetWidth || 200) * zoom) / 2, 260); l = m - half; e = m + half; }
    const first = desk.scrollLeft - $("hold").offsetLeft + 8, last = first + desk.clientWidth - w - 16;
    pop.style.left = `${e + 14 <= last ? e + 14 : l - w - 14 >= first ? l - w - 14 : last}px`;
    pop.style.top = `${clamp(inner?.look !== undefined ? parts()[0].y * zoom + 90 : y1, topEdge + 14, Math.max(topEdge + 14, seen - h - 14))}px`;
  }
  if (held_) { const left_ = desk.scrollLeft - $("hold").offsetLeft; pop.style.left = `${clamp(held_.left, left_ + 4, Math.max(left_ + 4, left_ + desk.clientWidth - w - 8))}px`; pop.style.top = `${clamp(held_.top, topEdge + 14, Math.max(topEdge + 14, seen - h - 14))}px`; return; }
  const list_ = popMore === "menu" && nodeOf(chosen[0])?.querySelector(".sub_"); if (list_) { const under = y2 + list_.offsetHeight * zoom + 10; if (under + h < seen) pop.style.top = `${under}px`; } // under the list, so that it stays seen
  pop.classList.toggle("up", y + h + 330 > seen);
}
// How see-through a colour block or a section is, its corners and its border
const boxLook = (p, set) => [slide(t("Round corners"), p.rad || 0, 0, 400, 1, (v) => set("rad", v)), slide(t("Border"), p.bw || 0, 0, 40, 1, (v) => set("bw", v))];
function boxBar(p) { // the same, in the small window
  const set = (k, v) => { p[k] = v; redraw(p); keepSoon(); }, b = make("div", { className: "boxbar_" }, ...boxLook(p, set)), c = make("input", { type: "color", value: p.bc || "#15181a", title: t("Border colour"), ariaLabel: t("Border colour") });
  c.addEventListener("input", () => { if (!p.bw) { p.bw = 2; b.lastChild.querySelectorAll("input:not([type=color])").forEach((i) => { i.value = 2; }); } set("bc", c.value); }); b.lastChild.append(c);
  b.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation())); b.addEventListener("change", () => drawSide()); return b;
}
// The background of anything: what its colour is now, and how to change it
const pageGround = () => ({ now: page().bg, set(v) { const g = page(); g.bg = v; if (g.wall) { Object.assign(g.wall, { mode: "plain", c1: v }); delete g.wall.fo; } art.style.background = v; drawWall(); drawSign(); drawOver(); keepSoon(); } });
function groundOf(p) {
  const q = nowProduct(), show = () => { redraw(p); drawOver(); keepSoon(); }, by = (k, more = {}) => ({ now: p[k], none: true, set(v) { p[k] = v; Object.assign(p, more); show(); } });
  if (p.k === "box" || p.k === "video" || p.k === "draw" || (p.k === "image" && !p.cut && p.fit !== "contain")) return null; // a colour block has its own colour; a photo that fills its frame hides what is behind
  if (isIcon(p)) return iconFond([p]);
  if (p.k === "text") return aloneBtn(p) ? buttonFill([p]) : { now: p.bg, none: true, set: (v) => style("bg", v, true) };
  if (p.k === "dish" && ["note", "box", "mirror", "tv", "desk"].includes(p.look)) { const e = nodeOf(p.id)?.querySelector(".c_left"); return { now: p.pt?.wall || (e && seenColour(getComputedStyle(e).backgroundColor)) || "#ffffff", none: true, set(v) { p.pt = { ...p.pt }; if (v) p.pt.wall = v; else delete p.pt.wall; paintPart(p); keepSoon(); } }; } // there, the wall is the same for every product
  if (p.k === "grid" && ["color", "round"].includes(boxOf(p)) && !p.gx && !p.gy && !p.pad_) return { now: p.bg, none: true, set(v) { p.bg = p.bg2 = v; p.match = 0; show(); } }; // its boxes touch: they are the background
  if (p.k === "scene" && ["counter", "reel"].includes(p.sc)) return by("bg", { dark: 0 });
  if (p.k === "scene" && /^trip/.test(p.sc)) return { now: p.bg, none: true, set(v) { p.bg = v; if (v && p.pics) p.flat = 1; else delete p.flat; show(); } }; // the colour takes the place of the big photo
  if (p.k === "dish") return { now: q?.cell || p.bg, set(v) { if (q) q.cell = v; else p.bg = v; redrawAll(); drawSign(); keepSoon(); } };
  if (p.k === "thanks") return { now: p.fix || p.bg, set(v) { p.bg = p.fix = v; p.match = 0; show(); drawSign(); } };
  if (p.k === "gallery") return { ...by("fix"), now: p.fix || p.bg };
  if (p.k === "walk") return { now: p.wall?.mode === "plain" ? p.wall.c1 : p.looks[state[p.id] || 0]?.room, set(v) { p.wall = { c2: "#ffffff", ...p.wall, mode: "plain", c1: v }; show(); } };
  return by({ scene: "bg", band: "bg", image: "bg", slot: "tone" }[p.k] || "fond");
}
// The colour of each element of a part: only those that are on the page
let paintAll = false; // a grid: this card only, or all the cards
const seenColour = (c) => { if (!c || /^rgba\(.*, 0\)$/.test(c) || c === "transparent") return ""; const n = (c.match(/-?[\d.]+/g) || []).slice(0, 3).map(Number); return `#${n.map((v) => Math.round(clamp(c.startsWith("color(") ? v * 255 : v, 0, 255)).toString(16).padStart(2, "0")).join("")}`; };
const PART_GROUPS = ["Texts", "Buttons", "Decor"], partGroup = (k, kind) => (/^(btn|add|arrow|tab|dot|mint|navc|bar|icon)/.test(k) ? "Buttons" : kind === "t" && !/^(d\d|dk\d|mark|tick)/.test(k) ? "Texts" : "Decor"); // the colours are sorted: the words, the buttons, the rest
function elementsOf(p) {
  const node = nodeOf(p.id), who = p.k === "grid" && !paintAll && inner?.product ? inner.product : "", from = who ? node?.querySelector(`.tile[data-product="${who}"]`) : node;
  return (PAINTS[paintsOf(p)] || []).map(([k, label, to, kind, prop, first_, only_]) => {
    if (only_ && !only_.split(" ").some((x) => x === p.sc || x === p.look || x === p.form)) return null;
    if (k === "card" && !p.tb && ["color", "round"].includes(boxOf(p))) return null; // there, the colour of the box is the card
    const e = k === "card" && who ? from : to ? from?.querySelector(to) : from; if (!e) return null;
    const key = who && k !== "tab" ? `${k}@${who}` : k, cs = getComputedStyle(e);
    return [label, { in_: partGroup(k, kind), now: p.pt?.[key] || (first_ ? first_ : seenColour({ b: cs.backgroundColor, s: cs.stroke, f: cs.fill, r: cs.borderTopColor }[kind] || cs.color) || (kind === "b" ? "#ffffff" : "")), none: true, mine: Boolean(p.pt?.[key]), set(v) {
      p.pt = { ...p.pt }; if (!who) for (const x of Object.keys(p.pt)) if (x.startsWith(`${k}@`)) delete p.pt[x];
      if (v) p.pt[key] = v; else delete p.pt[key]; paintPart(p); if (kind === "x") redraw(p); keepSoon();
    } }];
  }).filter(Boolean);
}
const cardChoice = (p) => (p.k === "grid" && inner?.product ? choice([["one", t("This card")], ["all", t("All the cards")]], paintAll ? "all" : "one", (v) => { paintAll = v === "all"; $("pop").dataset.key = ""; refresh(); }) : null);
// The colours in the small window: the background, the elements, and the page
function groundBar(p) {
  let into = null; const line = make("div", { className: "bar_ cellbar_ ground_bar" }), part_ = (title) => { into = make("section", { className: "gpart_" }, make("h4", { textContent: t(title) })); line.append(into); }, one = (label, o) => {
    const c = make("input", { type: "color", value: HEX.test(o.now) ? o.now : "#ffffff", title: t(label), ariaLabel: t(label) }), cell = make("span", { className: "gcell_" }, make("label", { className: "lab_" }, c, make("span", { textContent: t(label) }))); c.classList.toggle("empty_", !o.now);
    const off = () => { const b = iconButton("bin", t("mine" in o ? "Back to the first colour" : "No background"), () => { o.set(""); keep(); $("pop").dataset.key = ""; refresh(); }); b.classList.add("off_"); b.style.visibility = "hidden"; cell.append(b); return b; }, bin_ = o.none && off();
    c.addEventListener("input", () => { c.classList.remove("empty_"); o.set(c.value); }); c.addEventListener("change", () => { drawSide(); if (bin_) bin_.style.visibility = ""; }); if (bin_ && ("mine" in o ? o.mine : o.now)) bin_.style.visibility = ""; (into || line).append(cell);
  };
  const own = p && groundOf(p), many = p && cardChoice(p); if (many) line.append(make("div", { className: "which_" }, many));
  if (!p || (!inner && btnLike(p))) return null; // (a button has its own palette) the colour of the page is in its own window, and in "Pages"
  part_("Background"); if (own) one(LIVE[p.k] ? "Background_" : "Colour", own);
  if (p.k === "dish") one("Ticket", { now: p.paper || "#fdf6e8", set(v) { p.paper = v; redraw(p); keepSoon(); } });
  if (takesPhoto(p)) into.append(make("span", { className: "gphoto_" }, word(t(p.photo?.vid ? "Change the background video" : "Add a background video"), () => askVideo(p, () => { $("pop").dataset.key = ""; refresh(); }), "say_")));
  if (takesPhoto(p)) into.append(make("span", { className: "gphoto_" }, word(t(p.photo?.key && !p.photo.vid ? "Change the background photo" : "Add a background photo"), () => askBack(p, () => { $("pop").dataset.key = ""; refresh(); }), "say_")));
  const list = elementsOf(p); for (const g of PART_GROUPS) { const l = list.filter(([, o]) => o.in_ === g); if (l.length) { part_(g); l.forEach(([label, o]) => one(label, o)); } }
  line.querySelectorAll(".gpart_").forEach((g) => { if (g.childElementCount < 2) g.remove(); }); return line.childElementCount ? line : null;
}
function popup(list) {
  if (inner?.side && list.length === 1) return [smBar()]; if (inner?.mi && list.length === 1) return [menuBar(list[0])]; if (inner?.arrow && list.length === 1) return arrowBar(list[0]);
  if (list.length === 1 && list[0].k === "tool") return [...toolBar(list[0]), groundBar(list[0])];
  if (inner?.piece && list.length === 1 && !inner.tx && !inner.product) return [pieceBar(list[0])];
  if (inner?.shot !== undefined && list.length === 1 && list[0].k === "album") return shotBar(list[0]);
  if (inner?.pic !== undefined && list.length === 1) return picPopup(list[0]);
  const one = list.length === 1 && list[0], book_ = BOOK.isBook(one); if (book_ && inner?.bit && !inner.tx && !inner.product) return BOOK.bar(one);
  const out = popupOf(list); if (book_) out.unshift(...BOOK.bar(one));
  if (inner?.piece && one) out.push(pieceBar(one));
  if (one?.k === "scene" && !inner?.tx && !inner?.product && !inner?.bit && !inner?.leaf) out.push(picsBar(one)); // its animals, its photos behind
  if (one?.k === "table") out.push(tableBar(one));
  if (one && !one.zero && !inner?.tx && inner?.look === undefined && !bgOpen) out.push(groundBar(one));
  return out;
}
// The two icons at the top of the popup of a product, the same in every section: they act on this product only
function productIcons(p, q) {
  const ids = () => productsOf(p).map((x) => x.id), after = () => { inner = ids().includes(q.id) ? { id: p.id, product: q.id } : null; redrawAll(); keep(); refresh(); };
  return [iconButton("copy", t("Duplicate"), () => { if (p.k === "grid" && ids().length === 1) return twinProduct(p); const n = { ...structuredClone(q), id: newId() }, l = ids(); site.products.splice(site.products.indexOf(q) + 1, 0, n); l.splice(l.indexOf(q.id) + 1, 0, n.id); p.ids = l; after(); }), iconButton("bin", t("Delete"), () => { p.ids = ids().filter((i) => i !== q.id); after(); })];
}
function popupOf(list) {
  const one = list.length === 1 && list[0], g = target(), row_ = make("div", { className: "bar_" }), out = [row_];
  const q = inner?.product && productOf(inner.product);
  const paint = () => { const c = make("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(one.color) ? one.color : "#ffffff", ariaLabel: t("Colour") }); c.addEventListener("input", () => { one.color = c.value; redraw(one); keepSoon(); }); c.addEventListener("change", () => drawSide()); return make("label", { className: "lab_ zcol_" }, t("Colour"), c); };
  if (one?.zero) { row_.append(paint(), iconButton("copy", t("Duplicate"), duplicate), iconButton("bin", t("Delete"), remove)); out.push(boxBar(one)); return out; } // an empty section: its colour, that is all
  if (one?.k === "html") { const b = make("button", { type: "button", className: "say_ codego_", innerHTML: svg("code_") }, t("Change the code")); b.addEventListener("click", () => CODE.enter(one)); row_.append(b); }
  if (one?.k === "box") { row_.append(paint()); out.push(boxBar(one)); }
  if (bgOpen && one?.k === "walk") { // the background of the model switch, in the popup
    row_.append(iconButton("back", t("Back"), () => { bgOpen = false; refresh(); }), make("b", { className: "bgname_", textContent: t("Background") }));
    out.push(make("div", { className: "bgbox_" }, ...bgFields(one))); return out;
  }
  if (one?.k === "walk" && !g) { // how many models; or many photos at once
    const b = make("button", { type: "button", className: "say_", innerHTML: svg("image") }, t("Add several photos")); b.addEventListener("click", () => manyModels(one));
    out.unshift(make("div", { className: "bar_ blurbar_" }, onOff(t("Blur the models on the sides"), one.blur !== 0, (v) => { one.blur = v ? 1 : 0; redraw(one); drawOver(); drawSide(); keep(); })));
    out.unshift(make("div", { className: "bar_ crowd_" }, ...counter("Models", one.looks.length, 1, 500, (v) => moreModels(one, v)), b));
  }
  if (one?.k === "scene" && one.sc === "wheel" && !g) out.unshift(objectBar(one));
  if (["rope", "plates", "scene"].includes(one?.k) && !g) out.unshift(make("div", { className: "bar_ crowd_" }, ...counter("Products_", productsOf(one).length, 1, 1000, (v) => moreOnRope(one, v)), isBook3(one) ? bookTools(one) : manyButton(() => manyOnRope(one))));
  if (g) { row_.append(...textBar(g)); const w = list.length === 1 && textBox(); if (w) out.unshift(w); }
  else if (one?.k === "gallery" && nowProduct()) { // the photos of a product: how many places, and each place
    const p = one, now_ = productOf(inner?.product) || nowProduct(), n = shotsIn(p, now_);
    out.push(make("div", { className: "bar_ crowd_" }, manyButton(() => manyShots(now_))));
    row_.append(...counter("Images", n, 1, 200, (v) => { if (v < n && now_.more?.length > v - 3) now_.more.length = Math.max(0, v - 3); p.n = v; if (inner) inner.photo = undefined; redraw(p); keep(); refresh(); }), iconButton("copy", t("Duplicate"), duplicate), iconButton("bin", t("Delete"), remove));
    out.push(make("div", { className: "bar_ many_" }, ...Array.from({ length: n }, (_, i) => { const k = shotKey(i), b = photoBox(i < 3 ? shotName(i) : `${i + 1}`, shotOf(now_, k), null, () => { putShot(now_, k, null); redrawAll(); keep(); refresh(); }, setShot(now_, k)); b.classList.toggle("lit_", inner?.photo === k); return b; }), plusTile(() => { p.n = n + 1; redraw(p); keep(); refresh(); })), make("p", { className: "tell", textContent: t("Images 1080 × 1080.") }));
    return out;
  }
  else if (one?.k === "grid" && !inner?.look) { // a grid of products: how many, on how many columns, and the photo of each one
    const p = one, list_ = productsOf(p), after = () => { inner = q && productsOf(p).includes(q) ? { id: p.id, product: q.id } : null; redrawAll(); keep(); refresh(); };
    row_.append(...counter("Images", list_.length, 1, 60, (v) => {
      if (v < list_.length) p.ids = list_.slice(0, v).map((x) => x.id);
      else { let next = site.products.find((x) => !list_.includes(x)); if (!next) site.products.push((next = newProduct(site.products.length + 1))); if (p.ids !== "all") p.ids = [...list_.map((x) => x.id), next.id]; }
      after();
    }), ...counter("Columns", p.cols, 1, 8, (v) => { p.cols = v; redraw(p); keep(); refresh(); }), ...(q ? productIcons(p, q) : [iconButton("copy", t("Duplicate"), duplicate), iconButton("bin", t("Delete"), remove)]));
    if (q) out.push(make("div", { className: "bar_ many_" }, ...photoPlaces(q, inner?.photo)), make("p", { className: "tell", textContent: t("Images 1080 × 1080. Image 2 shows when the mouse is on it.") }), priceBar(q), boxColour(p, q)), out.push(sizeBar(q), varBar(q));
    else out.push(make("div", { className: "bar_ many_" }, ...sortable(list_.map((x, i) => photoBox(`${i + 1}`, x.front, null, () => { putShot(x, "front", null); redrawAll(); keep(); refresh(); }, setShot(x, "front"))), () => true, (from, to) => { const ids = list_.map((x) => x.id); ids.splice(to, 0, ids.splice(from, 1)[0]); p.ids = ids; after(); })), make("p", { className: "tell", textContent: t("Images 1080 × 1080.") }), boxColour(p), make("div", { className: "bar_ pick_boxes" }, boxLooks([p])));
    return out;
  }
  else if (one && (one.k === "album" || (one.k === "slot" && one.kind !== "t"))) { // how many photos, how they are shown, and each photo
    const many = one.k === "album" ? one.n : 1, set = (k, v) => { one[k] = v; redraw(one); keep(); refresh(); };
    row_.append(...counter("Images", many, 1, 200, (v) => split(one, v)));
    if (many > 1) row_.append(choice([["grid", t("Together")], ["swipe", t("One by one")]], one.look, (v) => { if (v === "swipe") one.sl = 1; set("look", v); }));
    else row_.append(...[["text", "Text"], ["video", "Video"]].map(([k, l]) => { const b = make("button", { type: "button", className: "say_", innerHTML: svg(k) }, t(l)); b.addEventListener("click", () => fillSlot(one, k)); return b; }));
    row_.append(iconButton("copy", t("Duplicate"), duplicate), iconButton("bin", t("Delete"), remove));
    if (one.k === "album" && one.look === "swipe" && many > 1) out.push(slideBar(one));
    out.push(make("div", { className: "bar_ many_" }, ...(one.k === "slot" ? [photoBox("Image", null, null, null, (m) => putMedia(one, m))] : Array.from({ length: many }, (_, i) => photoBox(`${i + 1}`, one.shots?.[i], null, () => { one.shots[i] = null; redraw(one); keep(); refresh(); }, setPic(one, i))))), make("p", { className: "tell", textContent: t("Images 1080 × 1080.") }));
    return out;
  }
  else if (one?.k === "burger") { const b = make("button", { type: "button", className: "say_", innerHTML: svg("eye") }, t("See the side menu")); b.addEventListener("click", () => { openShow(site.now); openSide(one); }); row_.append(b); if (!inner) out.push(sideLook("pop")); }
  else if (one?.k === "slot") row_.append(...[["text", "Text"], ["image", "Image"], ["video", "Video"]].map(([k, l]) => { const b = make("button", { type: "button", className: "say_", innerHTML: svg(k) }, t(l)); b.addEventListener("click", () => fillSlot(one, k)); return b; }));
  else if (q || inner?.look !== undefined) {
    const p = get(inner.id), l = p.looks?.[inner.look];
    const boxes = l ? [photoBox("Photo", l.photo, null, () => { delete l.photo; redraw(p); keep(); refresh(); }, setLook(p, inner.look), true)]
      : [];
    if (!l) out.unshift(make("div", { className: "bar_ many_" }, ...photoPlaces(q, inner?.photo)));
    row_.append(...boxes); if (q && !l && !inner.bit && ["rope", "plates", "scene"].includes(p.k)) row_.append(...productIcons(p, q));
    if (l) { // the word behind the model, right here
      const w = make("input", { value: l.word, maxLength: 24, placeholder: t("Word") }), c = make("input", { type: "color", value: l.ink, title: t("Colour of the word"), ariaLabel: t("Colour of the word") }), r = make("input", { type: "color", value: l.room, title: t("Background"), ariaLabel: t("Background") });
      w.addEventListener("input", () => { l.word = w.value; redraw(p); keepSoon(); });
      c.addEventListener("input", () => { l.ink = c.value; l.match = 0; redraw(p); keepSoon(); }); r.addEventListener("input", () => { l.room = r.value; l.match = 0; redraw(p); keepSoon(); });
      row_.append(make("div", { className: "behind_" }, make("label", {}, t("Text behind"), w), make("div", { className: "bar_" }, make("label", {}, t("Word"), c), make("label", {}, t("Background"), r))));
    }
    if (l) { // the clothes of the model: what opens when people click on it
      row_.append(iconButton("bin", t("Delete"), removeInner));
      const see = make("button", { type: "button", className: "say_", innerHTML: svg("eye") }, t("See")); see.addEventListener("click", () => { openShow(site.now); $("show").querySelector(`[data-id="${p.id}"]`)?.living.look(l.id); });
      const wall_ = make("button", { type: "button", className: "say_", innerHTML: svg("wall") }, t("Background")); wall_.addEventListener("click", () => { bgOpen = true; refresh(); });
      out.push(make("div", { className: "bar_ wear_" }, make("span", { className: "lab_", textContent: t("Its clothes") }), make("span", { className: "bar_" }, wall_, see)), make("div", { className: "bar_ many_" }, ...KINDS.map((k) => wearBox(p, l, k))));
      return out;
    }
    out.push(make("p", { className: "tell", textContent: l ? t("A model without background, 1080 × 1080.") : p.k === "rope" ? t(q.front && (q.side || q.back) ? "2 images: the clothes turn." : "2 images, 1080 × 1080: the front, then the side or the back. With only one, the clothes don’t turn.") : p.k === "grid" ? t("Images 1080 × 1080. Image 2 shows when the mouse is on it.") : t("Images 1080 × 1080. People swipe from one to the next.") }));
    if (q && !l && (p.k === "plates" || p.k === "dish")) { out.pop(); if (p.k === "plates") out.push(shownBar(p, q)); if (isBookNow(p)) out.push(make("div", { className: "bar_ crowd_" }, bookFields(q))); out.push(ingBar(q), priceBar(q)); if (q.sizes.length) out.push(sizeBar(q), varBar(q)); return out; }
    if (q && !l) { out.splice(out.length - 1, 0, make("div", { className: "bar_ crowd_" }, manyButton(() => manyShots(q), "More photos of this product"))); if (isBook3(p)) out.push(make("div", { className: "bar_ crowd_" }, bookFields(q))); if (p.k === "grid" && p.b3) out.push(make("div", { className: "bar_ crowd_" }, bookTools(p))); out.push(priceBar(q), sizeBar(q), varBar(q)); if (p.k === "scene" || p.k === "rope") out.push(shownBar(p, q)); }
    return out;
  } else if (one && (one.k === "image" || one.k === "video")) { const b = make("button", { type: "button", className: "say_", innerHTML: svg(one.k) }, t("Replace")); b.addEventListener("click", () => pick(one.k, (m) => putMedia(one, m))); row_.append(b);
    if (one.k === "image") {
      row_.prepend(...counter("Images", 1, 1, 24, (v) => split(one, v)));
      const z = make("button", { type: "button", className: "say_", innerHTML: svg("brush") }, t("Zoom and touch up")); z.addEventListener("click", () => retouch(one, false, false, () => pick("image", (m) => putMedia(one, m)), one.w / one.h)); row_.append(z);
    } }
  if (one?.k === "draw" && !inner) { const b = make("button", { type: "button", className: "say_", innerHTML: svg("draw_") }, t("Go on drawing")); b.addEventListener("click", () => goInk(one)); row_.append(b); out.push(make("div", { className: "boxbar_ inkbar_" }, ...inkLook(one, () => drawSide()))); }
  if (one?.st && !inner) row_.append(word(t("Take off the stretch"), () => unstretch(one), "say_"));
  if (one?.k === "icon" && inner) { const c = make("input", { type: "color", value: one.color, title: t("Colour"), ariaLabel: t("Colour") }); c.addEventListener("input", () => { one.color = c.value; redraw(one); keepSoon(); }); row_.append(make("label", { className: "lab_" }, t("Colour"), c)); }
  if (!inner && one?.k === "text" && !one.bg && inZone("Header").includes(one)) { const b = make("button", { type: "button", className: "say_", innerHTML: svg("image") }, t("Put a logo")); b.addEventListener("click", () => logoFrom(one)); row_.append(b); }
  if (!inner && one?.logo && one.text_) row_.append(word(t("Back to the text"), () => textAgain(one), "say_"));
  if (!inner && one && !LIVE[one.k]) row_.append(...[["Behind", false], ["In front", true]].map(([l, f]) => { const b = make("button", { type: "button", className: "say_ plain_", textContent: t(l) }); const w_ = walkOf(one, items()); if (w_) b.setAttribute("aria-pressed", String(f ? !one.mid : Boolean(one.mid))); b.addEventListener("click", () => order(f)); return b; }));
  if (!inner && one?.net) { const f = netBar(one); if (f) out.unshift(f); }
  if (!inner && one && one.k !== "slot" && !LIVE[one.k] && !one.net) { // where a click goes, and the list under a text
    if (one.k === "text" && !one.bg) { const m = make("button", { type: "button", className: "say_ plain_", innerHTML: svg("down"), ariaPressed: String(Boolean(one.menu)) }, t("SM_sub")); m.addEventListener("click", () => (one.menu?.length ? menuOff(one) : menuOn(one))); row_.append(m); }
    if (one.menu) out.push(menuBox(one));
  }
  if (!inStudio() && !inner && one && (one.k === "image" || (one.k === "slot" && one.kind === "i"))) out.push(outfitBar(one, () => keep()));
  if (!inner) row_.append(iconButton("copy", t("Duplicate"), duplicate), iconButton("bin", t("Delete"), remove));
  if (!g && one?.k === "slot" && one.kind === "t") { // an empty text: writing in the popup fills it
    const box = make("textarea", { className: "words_", rows: 1, placeholder: t("Write here"), ariaLabel: t("Text"), spellcheck: false }); box.addEventListener("keydown", (e) => e.stopPropagation());
    box.addEventListener("input", (e) => { if (e.isComposing || !box.value.trim()) return; fillSlot(one, "text", box.value); const b = $("pop").querySelector(".words_"); if (b) { b.focus({ preventScroll: true }); b.setSelectionRange(b.value.length, b.value.length); } }); out.unshift(make("div", { className: "bar_ wbar_" }, box));
  }
  return out;
}
// One of the four places of a look: hat, top, trousers, shoes
const wornAs = (l, kind) => wearsOf(l).find((q) => kindIn(l, q) === kind);
function wear(l, kind) { // the product of this place; a new one if it is empty
  l.wears ??= [];
  wearsOf(l).forEach((q) => { q.type = kindIn(l, q); });
  let q = wornAs(l, kind); if (q) return q;
  q = { ...newProduct(site.products.length + 1), name: t(KIND_NAMES[kind]), type: kind }; if (kind === "hat" || kind === "shoes") q.sizes = kind === "hat" ? [] : ["38", "39", "40", "41", "42", "43"];
  site.products.push(q); l.wears.push(q.id); return q;
}
function unwear(l, q) { wearsOf(l).forEach((x) => { x.type = kindIn(l, x); }); l.wears = l.wears.filter((i) => i !== q.id); redrawAll(); keep(); refresh(); }
function wearBox(p, l, kind) {
  const q = wornAs(l, kind), b = photoBox(KIND_NAMES[kind], q?.front, null, () => unwear(l, q), (m) => setShot(wear(l, kind), "front")(m));
  if (!q || q.front?.key) return b;
  const x = iconButton("bin", t("Delete"), () => unwear(l, q)); x.classList.add("off"); return make("div", { className: "boxed" }, b, x);
}
// One place, several photos: its square is cut in as many parts as there are photos, and it is one photo again when only one is left
const PHOTO = ["key", "raw", "cut", "clear", "tint", "fine", "from", "hand", "frame", "hd", "hdOf", "real", "ai", "checked", "want", "white", "ratio", "bg"];
const take_ = (o) => Object.fromEntries(PHOTO.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
function split(p, n) {
  if (p.k === "album" && n > 1) p.n = n;
  else if (p.k === "album") {
    const first = (p.shots || []).find((x) => x?.key), { id: i_, x, y, w, h, r: turn, o, rad, slot } = p, kept = { id: i_, x, y, w, h, r: turn, o, ...(slot ? { slot } : {}) };
    items()[items().indexOf(p)] = p = first ? { ...kept, ...take_(first), k: "image", fit: first.clear ? "contain" : "cover", rad: rad || 0 } : { ...kept, k: "slot", kind: "i", label: slot?.label || "Image", back: slot?.back, was: slot?.was };
  } else {
    const was = p.k === "image" ? take_(p) : null, slot = p.slot || (p.k === "slot" ? slotOf(p) : { kind: "i", label: "Image", w: p.w, h: p.h }), rad = p.rad || 0;
    for (const k of [...PHOTO, "fit", "px", "py", "kind", "label", "was", "back"]) delete p[k];
    Object.assign(p, structuredClone(EXTRA.album), { k: "album", w: p.w, h: p.h, n, rad, slot, shots: was ? [was] : [] });
  }
  replaceNode(p); keep(); $("pop").dataset.key = ""; choose([p.id]);
}
// A text of the header becomes a logo, on every page where the same text is there; the logo can become the text again
function logoFrom(p) {
  const said_ = p.html, g0 = page().id, id_ = p.id; pick("image", (m) => {
    site.pages.forEach((g) => { const head = inZone("Header", g); g.items = g.items.map((q) => {
      if (q.k !== "text" || !head.includes(q) || q.html !== said_) return q;
      const h = Math.round(Math.min(64, Math.max(40, q.h * 1.15), (260 * m.size[1]) / m.size[0])), w = Math.round((h * m.size[0]) / m.size[1]), mid = q.x + q.w / 2, x = Math.abs(mid - WIDE / 2) < 60 ? WIDE / 2 - w / 2 : mid > WIDE * 0.7 ? q.x + q.w - w : q.x;
      return { ...base("image", round(x), round(Math.max(4, q.y + q.h / 2 - h / 2)), w, h), id: q.id, ...photoOf(m), fit: "contain", rad: 0, logo: 1, text_: structuredClone(q), ...(q.go ? { go: q.go } : {}), ...(q.hdr ? { hdr: q.hdr } : {}), ...(q.sec ? { sec: q.sec } : {}) };
    }); });
    drawPage(); keep(); $("pop").dataset.key = ""; if (page().id === g0) choose([id_]); say(t("The logo is on all the pages."));
  }, true);
}
function textAgain(p) {
  const key = p.key; site.pages.forEach((g) => { g.items = g.items.map((q) => (q.logo && q.key === key && q.text_ ? { ...q.text_, id: q.id, ...(q.go ? { go: q.go } : {}) } : q)); }); drawPage(); keep(); $("pop").dataset.key = ""; choose([p.id]);
}
// The words of what is clicked, in the popup: they change on the page while they are written
const unitsOf = (d) => { const out = [], walk = (n) => { for (const c of n.childNodes) { if (c.nodeType === 3) for (let i = 0; i < c.data.length; i++) out.push([c.data[i], c, i]); else if (c.tagName === "BR") out.push(["\n", c]); else { if (/^(DIV|P)$/.test(c.tagName) && out.length) out.push(["\n", c, "in"]); walk(c); } } }; walk(d); return out; };
const wordsIn = (d) => unitsOf(d).map((u) => u[0]).join("").replace(/\u00a0/g, " ");
function setWords(d, v) { // only what changed is replaced, so letters with their own colour or font keep it
  if (!d.querySelector("*:not(br)")) { d.innerHTML = escapeText(v).replace(/\n/g, "<br>"); return; }
  const u = unitsOf(d), old = wordsIn(d); let a = 0, b = 0;
  while (a < old.length && a < v.length && old[a] === v[a]) a++;
  while (b < old.length - a && b < v.length - a && old[old.length - 1 - b] === v[v.length - 1 - b]) b++;
  const g = document.createRange(), after = (x) => (x[1].nodeType === 3 ? g.setStart(x[1], x[2] + 1) : x[2] === "in" ? g.setStart(x[1], 0) : g.setStartAfter(x[1])), last = u[u.length - 1 - b];
  if (a) after(u[a - 1]); else if (u[0]?.[1].nodeType === 3) g.setStart(u[0][1], 0); else g.setStart(d, 0);
  if (last && a < u.length - b) { if (last[1].nodeType === 3) g.setEnd(last[1], last[2] + 1); else if (last[2] === "in") g.setEnd(last[1], 0); else g.setEndAfter(last[1]); } else g.collapse(true);
  g.deleteContents(); const add_ = v.slice(a, v.length - b); if (add_) g.insertNode(document.createRange().createContextualFragment(escapeText(add_).replace(/\n/g, "<br>"))); d.querySelectorAll("span").forEach((x) => { if (!x.textContent) x.remove(); }); d.normalize();
}
let field_ = null; // { box, read }: what is written on the page itself is copied in the popup too
art.addEventListener("input", () => { if (field_?.box.isConnected && document.activeElement !== field_.box) field_.box.value = field_.read(); });
function textBox() {
  const p = inner?.tx ? get(inner.id) : parts()[0], key = inner?.tx; if (!p || key === "phone") return null;
  const node = () => (key ? nodeOf(p.id)?.querySelector(`[data-tx="${CSS.escape(key)}"]`) : nodeOf(p.id)?.firstChild), price = key?.endsWith(":price");
  const read = () => (price ? String(priceOf(productOf(key.split(":")[1]))) : key ? node().textContent.trim() : wordsIn(node()).replace(/\n$/, ""));
  const box = make("textarea", { className: "words_", rows: 1, value: read(), placeholder: t("Write here"), ariaLabel: t("Text"), spellcheck: false }); let good = box.value;
  if (price) box.inputMode = "decimal";
  box.addEventListener("focus", () => { if (editing) stopEdit(); if (writing) { const w = writing; writing = null; w.e.contentEditable = "false"; w.e.oninput = w.e.onkeydown = null; storeWords(w.p, w.key, w.e.innerText.trim()); getSelection().removeAllRanges(); box.focus({ preventScroll: true }); } });
  const put = (v) => { const e = node(); if (!e) return; if (key) { if (v.trim()) storeWords(p, key, v.trim()); if (price) e.textContent = money(priceOf(productOf(key.split(":")[1]))); else nodeOf(p.id).querySelectorAll(`[data-tx="${CSS.escape(key)}"]`).forEach((n) => { n.textContent = v; }); } else { setWords(e, v); p.html = e.innerHTML; } measure([p]); drawOver(); };
  box.addEventListener("input", () => { if (box.value.trim()) good = box.value; put(box.value); keepSoon(); });
  box.addEventListener("change", () => { if (!box.value.trim()) { box.value = good; put(good); } if (key) redrawAll(); keep(); });
  box.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape" || (e.key === "Enter" && key && !key.endsWith(":text"))) { e.preventDefault(); box.blur(); } });
  field_ = { box, read };
  return make("div", { className: "bar_ wbar_" }, box);
}
// The colour behind a product (q), or behind all the products of a grid
function boxColour(p, q) {
  // (a grid of a section keeps the colours of its boxes for itself; the others follow the product)
  const own = (v) => { if (p.clean) { p.cells = { ...p.cells }; if (v) p.cells[q.id] = v; else delete p.cells[q.id]; } else if (v) q.cell = v; else delete q.cell; }, noOwn = () => { if (p.clean) delete p.cells; else productsOf(p).forEach((x) => { delete x.cell; }); };
  const node = nodeOf(p.id), cell = q ? node?.querySelector(`.tile[data-product="${q.id}"],.hot[data-product="${q.id}"]`) : node?.querySelector(".tile"), seen = cell && getComputedStyle(cell).getPropertyValue("--cell").trim(), known = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : null);
  const c = make("input", { type: "color", value: known(p.clean ? p.cells?.[q?.id] : q?.cell) || known(seen) || known(p.bg) || "#ffffff", ariaLabel: t("Box colour"), title: t("Box colour") });
  const visible = () => { if (["free", "line"].includes(boxOf(p))) p.box = p.look === "card" ? "color" : "under"; };
  c.addEventListener("input", () => { visible(); if (q) own(c.value); else { p.match = 0; p.bg = p.bg2 = c.value; noOwn(); } redrawAll(); keepSoon(); });
  const row = make("div", { className: "bar_ cellbar_" }, make("label", { className: "lab_" }, t(p.tb ? "Behind the photo" : "Box colour"), c));
  if (q) row.append(word(t("All the boxes"), () => { visible(); const v = c.value; p.match = 0; p.bg = p.bg2 = v; noOwn(); redrawAll(); keep(); }, "say_"));
  else { const w = make("input", { type: "color", value: known(p.c1) || "#15181a", ariaLabel: t("Text colour"), title: t("Text colour") }); w.addEventListener("input", () => { p.c1 = w.value; redraw(p); keepSoon(); }); row.append(make("label", { className: "lab_" }, t("Text colour"), w)); }
  row.append(word(t("Like the photo"), () => { if (q) own(""); else noOwn(); p.match = 1; redrawAll(); keep(); refresh(); }, "say_"));
  return row;
}
// − a number +
function counter(label, now, min, max, set) {
  const less = iconButton("less", `${t(label)}: ${t("Fewer")}`, () => set(now - 1)), more = iconButton("more", `${t(label)}: ${t("More_")}`, () => set(now + 1));
  less.disabled = now <= min; more.disabled = now >= max;
  return [make("span", { className: "lab_", textContent: t(label) }), less, make("b", { className: "count_", textContent: now }), more];
}
// Font, size, colour, bold, italic, underline, alignment
function textBar(g) {
  const n = g.now, f = make("button", { type: "button", className: "pick_", title: t("Font") }, make("span", { textContent: n.font }), make("i", { className: "tip", innerHTML: svg("down") }));
  needFont(n.font); f.firstChild.style.fontFamily = family(n.font);
  f.addEventListener("click", () => { const old = $("pop").querySelector(".fpop"); if (old) return old.remove(); const box = make("div", { className: "fpop" }); box.append(...fontPick(n.font, (v) => { n.font === v || target()?.set("font", v); f.firstChild.textContent = v; f.firstChild.style.fontFamily = family(v); }, box)); (f.closest(".pblock_") || $("pop")).append(box); box.querySelector("input").focus({ preventScroll: true }); });
  const size = number(n.size, (v) => target()?.set("size", v, true), { min: 4, max: 2000 }); size.ariaLabel = t("Size");
  const step = (by, i, l) => iconButton(i, l, () => { size.value = Math.max(4, Math.round(size.valueAsNumber * (by > 0 ? 1.1 : 1 / 1.1) + by)); target()?.set("size", size.valueAsNumber, true); });
  const c = make("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(n.color) ? n.color : "#000000", title: t("Colour"), ariaLabel: t("Colour") }); c.addEventListener("input", () => target()?.set("color", c.value, true));
  return [f, step(-1, "less", t("Smaller")), size, step(1, "more", t("Bigger")), ...(!editing && !inner && chosen.length && parts().every(aloneBtn) ? [] : [c]), toggle(t("Bold"), n.weight >= 600, (v) => target()?.set("weight", v ? 700 : 400), "<b>B</b>"), toggle(t("Italic"), n.it, (v) => target()?.set("it", v ? 1 : 0), "<i>I</i>"), toggle(t("Underline"), n.ul, (v) => target()?.set("ul", v ? 1 : 0), "<u>U</u>"),
    choice([["left", t("Left"), svg("left")], ["center", t("Centre"), svg("center")], ["right", t("Right"), svg("right")]], n.align, (v) => target()?.set("align", v))];
}
desk.addEventListener("pointerdown", (e) => { if (!$("pop").contains(e.target)) { pageBusy = Boolean(chosen.length || editing || writing || mbox_ || !$("pop").hidden); pageFrom_ = [e.clientX, e.clientY]; pageAt = null; if (!chosen.length) $("pop").hidden = true; } }, true);
desk.addEventListener("click", (e) => { if (chosen.length || drag || pageBusy || Math.hypot(e.clientX - pageFrom_[0], e.clientY - pageFrom_[1]) > 5 || e.target.closest(".addshot_") || $("pop").contains(e.target)) return; const a = art.getBoundingClientRect(); if (e.clientX < a.left || e.clientX > a.right || e.clientY < a.top || e.clientY > a.bottom) return; pageAt = [e.clientX - a.left, e.clientY - a.top]; drawPop(); });
$("pop").addEventListener("pointerdown", (e) => { e.stopPropagation(); if ((editing || writing) && e.target.closest("button")) e.preventDefault(); });

// ---------- Writing on a text inside a part ----------
let writing = null; // { p, key, e }
function writeOn(p, e) {
  if (writing?.e === e) return;
  if (writing) stopWriting();
  const key = e.dataset.tx; if (key === "phone") return say(t("The phone number of the customer comes here."));
  const [kind_, id_, field] = key.split(":");
  if (kind_ === "p" && field === "price") e.textContent = priceOf(productOf(id_));
  writing = { p, key, e }; inner = { id: p.id, tx: key, ts: e.dataset.ts };
  e.contentEditable = "plaintext-only"; if (e.contentEditable !== "plaintext-only") e.contentEditable = "true";
  e.focus({ preventScroll: true }); getSelection().selectAllChildren(e);
  e.oninput = () => { measure([p]); drawOver(); };
  e.onkeydown = (k) => { if (kind_ === "cell") return cellKeys(k, p, key); if (k.key === "Enter" && !(field === "text" && k.shiftKey)) { k.preventDefault(); stopWriting(); } };
  drawOver(); drawSide();
}
function storeWords(p, key, text) {
  const [kind_, id_, field, n] = key.split(":");
  if (kind_ === "p") { const q = productOf(id_); if (field === "price") { const v = Math.max(0, parseFloat(text.replace(",", ".")) || 0); if (onSale(q) && v) q.sale = v; else q.price = v; } else if (field === "size") { if (text) { if (q.out) q.out = q.out.map((x) => (x === q.sizes[n] ? text : x)); q.sizes[n] = text; } else q.sizes.splice(n, 1); } else q[field] = text; }
  else if (kind_ === "look") p.looks[id_].word = text;
  else p.words = { ...p.words, [key]: key.includes("{n}") ? text.replace("Amal", "{n}") : text };
}
function stopWriting() {
  const { p, key, e } = writing, text = e.innerText.trim();
  writing = null; e.contentEditable = "false"; e.oninput = e.onkeydown = null; getSelection().removeAllRanges();
  storeWords(p, key, text);
  redrawAll(); keep(); refresh();
}

// ---------- Moving, resizing, turning ----------
let drag = null;
const point = (e) => { if (MINI.on) return MINI.point(e); const r = art.getBoundingClientRect(); return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom }; };
function follow(e, move, end) { // follows the pointer until it is released
  e.preventDefault(); e.stopPropagation();
  drag = true;
  let last = null, frame = 0; const run = () => { frame = 0; const m = last; last = null; if (m) move(m); }, go = (m) => { last = m; if (!frame) frame = requestAnimationFrame(run); }, stop = (m) => { if (frame) { cancelAnimationFrame(frame); run(); } removeEventListener("pointermove", go); removeEventListener("pointerup", stop); removeEventListener("pointercancel", stop); drag = null; over.querySelectorAll(".line,.net").forEach((l) => l.remove()); end?.(m); dock(page()).forEach((p) => replaceNode(p)); keep(); drawOver(); drawSide(); };
  addEventListener("pointermove", go); addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
}
// Is there something of this picture under the pointer? (not its see-through part)
const dot = make("canvas", { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
function solidAt(img, e) {
  const r = img.getBoundingClientRect(), W = img.naturalWidth, H = img.naturalHeight; if (!W) return true;
  const c = getComputedStyle(img), cover = c.objectFit === "cover", w = img.offsetWidth || r.width, h = img.offsetHeight || r.height, f = cover ? Math.max(w / W, h / H) : Math.min(w / W, h / H), [px, py] = c.objectPosition.split(" ").map((v) => parseFloat(v) / 100);
  const x = (((e.clientX - r.left) * w) / r.width - (w - W * f) * px) / f, y = (((e.clientY - r.top) * h) / r.height - (h - H * f) * py) / f; // (it can be stretched)
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  try { dot.clearRect(0, 0, 1, 1); dot.drawImage(img, x - 4, y - 4, 9, 9, 0, 0, 1, 1); return dot.getImageData(0, 0, 1, 1).data[3] > 20; } catch { return true; }
}
// What a click takes: what is really seen there. A small part wins over the big one behind or around it, and a filled one over an empty square
function aim(e) {
  const list = under(e).map(get).filter((p) => p.k !== "image" || solidAt((seenNode(p.id) || nodeOf(p.id)).firstChild, e)), first = list.find((p) => !p.back) || list[0];
  if (!first) return under(e)[0];
  const area = (p) => p.w * p.h, at_ = list.indexOf(first);
  const better = list.slice(at_ + 1).filter((p) => !p.back && ((first.k === "slot" && p.k !== "slot" && area(p) < area(first) * 1.5) || area(p) < area(first) * 0.4)).sort((a, b) => (a.k === "slot") - (b.k === "slot") || area(a) - area(b))[0];
  const got = better || first;
  if (got.mid && !chosen.includes(got.id)) { // behind the models: a click on a model takes the model
    const m = document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest?.("#art .walk.open_ .model,#mini .walk.open_ .model")).find((n, i, l) => n && l.indexOf(n) === i && (!n.querySelector(".sharp") || solidAt(n.querySelector(".sharp"), e)));
    if (m) return m.closest(".it").dataset.id;
  }
  return got.id;
}
// The ground of a section takes with it what lies on it: its words, its button, its photos
function withThem(list) {
  if (list.length !== 1) return list; const p = list[0]; if (MOVES.has(p.k)) return [p, ...items().filter((q) => q.k === "tool" && q.to === p.id && !q.lock && q.y < p.y + p.h + 90 && q.y + q.h > p.y - 90)]; /* its scroll bar goes with it */ const all = items(), wide = p.w >= 1000, at_ = all.indexOf(p);
  if (!p.sec || p.r || !(p.k === "box" ? wide || (p.w > 200 && p.h > 90) : wide && ["slot", "image", "video"].includes(p.k)) || p.h < 90) return list;
  return [p, ...all.filter((q, i) => q !== p && q.sec === p.sec && !q.lock && (i > at_ || (wide && q.w >= 1000)) && q.x + q.w / 2 >= p.x && q.x + q.w / 2 <= p.x + p.w && q.y + q.h / 2 >= p.y && q.y + q.h / 2 <= p.y + p.h)];
}
const under = (e) => document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest?.("#art .it,#mini .it,#mfloats .it")?.dataset.id).filter((i, k, l) => i && l.indexOf(i) === k && !get(i)?.lock);
desk.addEventListener("pointerdown", (e) => {
  if (e.button || e.target.closest(".quick")) return;
  if (writing) { if (writing.e.contains(e.target)) return; stopWriting(); }
  if (colourFromPage(e) || sizeFromPage(e)) return;
  if (MINI.on) return void MINI.move(e);
  const plus_ = e.target.closest(".addshot_"); if (plus_ && nowProduct()) { e.preventDefault(); choose([]); return plus_.matches(".empty_") ? manyShots(nowProduct()) : morePlaces(nowProduct()); } // one more photo, from the page itself
  const line_ = arrowUnder(e); if (line_) return pullArrow(e, line_);
  if (!editing && grabRound(e)) return; // the round thing of a special
  if (!editing && BOOK.grab(e)) return; // a thing on a page of the notebook
  if (!editing && !writing && grabPiece(e)) return; // an element of a form, alone
  const stack = under(e);
  if (editing && nodeOf(editing)?.contains(e.target)) return; // the text being written
  if (document.activeElement !== document.body) document.activeElement?.blur?.();
  let hit = aim(e);
  if (e.altKey && stack.length > 1) hit = stack[(stack.indexOf(chosen[0]) + 1) % stack.length]; // Alt: the one behind
  // With a finger: a tap selects, pulling scrolls the page. Only what is already selected, and small, can be pulled
  if (e.pointerType === "touch" && !(hit && nodeOf(hit).classList.contains("held_"))) {
    const end = (m) => { removeEventListener("pointerup", end); removeEventListener("pointercancel", end); if (m.type !== "pointerup" || Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 9) return; if (!hit) return choose([]); if (!(chosen.length === 1 && chosen[0] === hit)) choose([hit]); if (LIVE[get(hit)?.k]) touch(get(hit), e); };
    addEventListener("pointerup", end); addEventListener("pointercancel", end); return;
  }
  if (!hit || (get(hit).back && !chosen.includes(hit))) return net(e, hit);
  // What is already selected can be pulled even when something lies over it; a simple click takes what is seen
  const small_ = (i) => ["box", "slot", "image", "video"].includes(get(i).k) && get(hit).w * get(hit).h < get(i).w * get(i).h * 0.4, held = !e.shiftKey && !e.ctrlKey && stack.find((i) => chosen.includes(i) && !get(i).back && !small_(i)), seen_ = hit; // (a button on a chosen banner is pulled alone)
  if (held && !chosen.includes(hit)) hit = held;
  const before = chosen.includes(hit);
  if (e.shiftKey || e.ctrlKey || e.metaKey) return choose(before ? chosen.filter((i) => i !== hit) : [...chosen, hit]);
  if (!before) choose([hit]);
  if (before && shotGrab(e, hit)) return; // the image that is chosen in a group of images moves inside its place
  const start = point(e), from = withThem(parts()).map((p) => ({ p, x: p.x, y: p.y })), others = lines();
  let moved = false;
  follow(e, (m) => {
    const now = point(m); let dx = now.x - start.x, dy = now.y - start.y;
    if (!moved && Math.hypot(dx, dy) * zoom < 4) return;
    if (!moved) { moved = true; if (editing) stopEdit(); from.forEach((f) => nodeOf(f.p.id)?.classList.add("moving_")); items().forEach((p) => p.k === "draw" && p.y * zoom < desk.scrollTop + desk.clientHeight && (p.y + p.h) * zoom > desk.scrollTop - 80 && nodeOf(p.id)?.classList.add("moving_")); }
    if (m.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0);
    const x1 = Math.min(...from.map((f) => f.x)), y1 = Math.min(...from.map((f) => f.y)), x2 = Math.max(...from.map((f) => f.x + f.p.w)), y2 = Math.max(...from.map((f) => f.y + f.p.h));
    const s = m.ctrlKey || !prefs().snap ? { x: 0, y: 0, at: [] } : snap(others, [x1 + dx, (x1 + x2) / 2 + dx, x2 + dx], [y1 + dy, (y1 + y2) / 2 + dy, y2 + dy]);
    from.forEach((f) => { f.p.x = round(f.x + dx + s.x); f.p.y = round(f.y + dy + s.y); place(nodeOf(f.p.id), f.p); });
    drawOver(); drawLines(s.at);
  }, () => {
    art.querySelectorAll(".moving_").forEach((n) => n.classList.remove("moving_")); if (moved) from.forEach((f) => { if (f.p.y > page().h - 24) { f.p.y = round(Math.max(0, page().h - f.p.h)); place(nodeOf(f.p.id), f.p); } }); // never lost under the page
    if (moved) { from.forEach((f) => relink(f.p)); if (page().free) zoneMoved(from.map((f) => f.p)); }
    if (!moved && seen_ !== hit) { choose([seen_]); if (LIVE[get(seen_)?.k]) touch(get(seen_), e); return; }
    if (!moved && !before && get(hit)?.k === "album") return; // the first click takes them all, the second one takes this image
    if (!moved && chosen.length === 1 && LIVE[get(hit)?.k]) return touch(get(hit), e);
    if (!moved && before && chosen.length > 1) choose([hit]); else if (!moved && before && get(hit)?.k === "text") write_(get(hit), e);
  });
});
// Pulling on an empty place draws a net that selects everything it touches
function net(e, behind) {
  const start = point(e), old = e.shiftKey ? [...chosen] : [];
  let box = null;
  follow(e, (m) => {
    const now = point(m), x = Math.min(start.x, now.x), y = Math.min(start.y, now.y), w = Math.abs(now.x - start.x), h = Math.abs(now.y - start.y);
    if (!box && Math.hypot(w, h) * zoom < 5) return;
    box = [x, y, x + w, y + h]; if (press_) press_.net = true;
    chosen = [...new Set([...old, ...items().filter((p) => !p.lock && !p.back && p.x < box[2] && p.x + p.w > box[0] && p.y < box[3] && p.y + p.h > box[1]).map((p) => p.id)])];
    drawOver();
    const n = make("div", { className: "net" });
    n.style.cssText = `left:${x * zoom}px;top:${y * zoom}px;width:${w * zoom}px;height:${h * zoom}px`;
    over.append(n);
  }, () => { if (!box) { choose(behind ? [behind] : []); if (LIVE[get(behind)?.k]) touch(get(behind), e); } });
}
// The lines a part sticks to: the edges and middles of the others, and of the page
function lines() {
  const seen = items().filter((p) => !chosen.includes(p.id) && !p.r && p.y < (desk.scrollTop + desk.clientHeight) / zoom && p.y + p.h > desk.scrollTop / zoom - 60);
  return { x: [0, WIDE / 2, WIDE, ...seen.flatMap((p) => [p.x, p.x + p.w / 2, p.x + p.w])], y: [0, ...seen.flatMap((p) => [p.y, p.y + p.h / 2, p.y + p.h])] };
}
function snap(others, xs, ys) {
  const near = (list, mine) => { let best = [0, 6 / zoom, null]; for (const a of list) for (const b of mine) { const d = Math.abs(a - b); if (d < best[1]) best = [a - b, d, a]; } return best; };
  const x = near(others.x, xs), y = near(others.y, ys);
  return { x: x[0], y: y[0], at: [["x", x[2]], ["y", y[2]]].filter((l) => l[1] !== null) };
}
function drawLines(list) { for (const [way, v] of list) { const l = make("div", { className: `line ${way}` }); l.style[way === "x" ? "left" : "top"] = `${v * zoom}px`; over.append(l); } }
function resize(e, p, hx, hy) {
  const start = point(e), s = { ...p }, st0 = p.st || [1, 1], pulls = ["text", "image", "video", "icon", "album"].includes(p.k), a = (p.r * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), others = lines(), spans = p.k === "text" ? p.html : "", circ = isIcon(p) && isCircle(p); // a circle stays a circle
  // The corners make it bigger or smaller, the sides stretch it. With Shift, a side changes the frame only, and the words wrap
  follow(e, (m) => {
    const now = point(m); let dx = now.x - start.x, dy = now.y - start.y, at = [];
    if (!p.r && !m.ctrlKey) { const k = snap(others, hx ? [(hx > 0 ? s.x + s.w : s.x) + dx] : [], hy ? [(hy > 0 ? s.y + s.h : s.y) + dy] : []); dx += k.x; dy += k.y; at = k.at; }
    const lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
    let w = Math.max(s.w + hx * lx, 6), h = Math.max(s.h + hy * ly, 4);
    const ratio = hx && hy && (["text", "image", "icon", "video", "draw", "slot", "box"].includes(p.k) || (p.tl === "wa" && p.k === "tool")) !== m.shiftKey;
    if (ratio) { const f = Math.max(w / s.w, h / s.h, 0.02); w = s.w * f; h = s.h * f; at = []; }
    if (circ && !(hx && hy) && !m.shiftKey) w = h = hx ? w : h;
    const side = pulls && !(hx && hy) && !(circ && !m.shiftKey), wrap = side && m.shiftKey && p.k !== "icon"; if (side) { if (wrap) setStretch(p, ...st0); else setStretch(p, hx ? (st0[0] * w) / s.w : st0[0], hy ? (st0[1] * h) / s.h : st0[1]); if (p.k === "text") p.auto = wrap && hx ? 0 : s.auto; }
    if (p.k === "text" && hx && hy) { const f = w / s.w; p.size = round(Math.max(s.size * f, 4)); p.pad = round(s.pad * f); p.html = spans.replace(/font-size:\s*([\d.]+)px/g, (_, n) => `font-size: ${round(n * f)}px`); if (spans !== p.html) nodeOf(p.id).firstChild.innerHTML = p.html; }
    const cx = s.x + s.w / 2 + ((w - s.w) / 2) * hx * cos - ((h - s.h) / 2) * hy * sin, cy = s.y + s.h / 2 + ((w - s.w) / 2) * hx * sin + ((h - s.h) / 2) * hy * cos;
    p.w = round(w); p.h = round(h); p.x = round(cx - w / 2); p.y = round(cy - h / 2);
    if (wrap && p.k === "text") { p.y = s.y; if (hy) p.h = s.h; }
    if (p.k === "tool" && SHOPT[p.tl] && p.tl !== "map") redraw(p); const e2 = nodeOf(p.id); place(e2, p); if (pulls) stretch(e2, p);
    if (p.k === "text") { dressText(e2.firstChild, p); const z = wordsSize(e2, p).map(round); if (p.auto) p.w = z[0]; p.h = z[1]; if (hy < 0) p.y = round(s.y + s.h - p.h); place(e2, p); }
    if (AUTO.has(p.k) && p.k !== "text") { p.y = s.y; p.h = e2.offsetHeight; }
    drawOver(); drawLines(at);
  }, () => { if (AUTO.has(p.k) && p.k !== "text") p.h = s.h; drag = null; if (p.tl === "wa" && p.k === "tool") relink(p); redraw(p); $("pop").dataset.key = ""; });
}
function rotate(e, p) {
  const r = art.getBoundingClientRect(), cx = r.left + (p.x + p.w / 2) * zoom, cy = r.top + (p.y + p.h / 2) * zoom;
  follow(e, (m) => {
    let a = (Math.atan2(m.clientY - cy, m.clientX - cx) * 180) / Math.PI - 90;
    a = ((Math.round(a) + 540) % 360) - 180;
    for (const s of [-180, -90, 0, 90, 180]) if (Math.abs(a - s) < 4) a = s === -180 ? 180 : s;
    if (m.shiftKey) a = Math.round(a / 15) * 15;
    p.r = a; place(nodeOf(p.id), p); drawOver();
  });
}

// ---------- Filling a square ----------
const wordsFor = (p) => (["Logo", "Shop name"].includes(p.label) ? site.name : t(p.label));
function fillSlot(p, kind, words_) {
  if (kind === "text") {
    const s = p.was || { ...TEXTS.Paragraph, size: clamp(Math.round(p.h * 0.6), 12, 72) };
    const old = { ...p };
    Object.assign(p, plain, s, { k: "text", html: escapeText(words_ ?? wordsFor(p)), auto: 1, slot: slotOf(old) });
    delete p.back;
    replaceNode(p);
    if (!old.was) { p.x = round(old.x + (old.w - p.w) / 2); p.y = round(old.y + (old.h - p.h) / 2); place(nodeOf(p.id), p); }
    keep(); choose([p.id]); if (words_ === undefined) write_(p);
  } else if (kind === "button") { // a button or an icon, in the middle of the place
    const old = { ...p }; Object.assign(p, plain, { k: "text", role: "Button", size: 18, weight: 500, pad: 14, html: escapeText(t("Button")), auto: 1, align: "center", color: "#ffffff", bg: "#15181a", slot: slotOf(old) }); delete p.back; replaceNode(p); measure([p]); p.x = round(old.x + (old.w - p.w) / 2); p.y = round(old.y + (old.h - p.h) / 2); place(nodeOf(p.id), p); keep(); choose([p.id]);
  } else if (kind === "icon") {
    const a = Math.max(20, Math.min(p.w, p.h) * 0.6), old = { ...p }; Object.assign(p, { k: "icon", n: "star", color: shopStyle().c1 || "#15181a", thick: 1.6, slot: slotOf(old), x: round(p.x + (p.w - a) / 2), y: round(p.y + (p.h - a) / 2), w: round(a), h: round(a) }); delete p.back; replaceNode(p); keep(); choose([p.id]);
  } else if (kind === "album") { Object.assign(p, structuredClone({ ...EXTRA.album, w: p.w, h: p.h }), { k: "album", slot: slotOf(p) }); delete p.back; replaceNode(p); keep(); choose([p.id]); }
  else if (kind === "box") { Object.assign(p, { k: "box", color: "#d9dedc", rad: 0, slot: slotOf(p) }); replaceNode(p); keep(); choose([p.id]); }
  else pick(kind, (m) => putMedia(p, m));
}
const slotOf = (p) => p.slot || { kind: p.kind, label: p.label, was: p.was, back: p.back, w: p.w, h: p.h };
function putMedia(p, m) {
  p = get(p.id); if (!p) return;
  if (p.k === "slot") p.slot = slotOf(p);
  Object.assign(p, { k: m.kind, key: m.key, raw: m.raw, cut: m.cut, cutWas: undefined, want: undefined, clear: m.clear, fine: m.fine || 0, hand: 0, from: m.from || null, frame: undefined, hd: undefined, checked: 0, tint: m.tint, white: 0, fit: m.clear ? "contain" : "cover", rad: p.rad || 0 }); delete p.st;
  replaceNode(p); keep(); choose([p.id]);
}
function emptyAgain(p) {
  const s = p.slot || { kind: p.k === "text" ? "t" : "i", label: p.k === "text" ? "Text" : "Image" };
  const kept = { id: p.id, x: p.x, y: p.y, w: p.k === "text" ? s.w || p.w : p.w, h: p.k === "text" ? s.h || p.h : p.h, r: p.r, o: p.o };
  items()[items().indexOf(p)] = { ...kept, k: "slot", kind: s.kind, label: s.label, was: s.was, back: s.back };
  drawPage(); keep(); choose([p.id]);
}
function replaceNode(p) { nodeOf(p.id)?.replaceWith(drawPart(p)); measure([p]); }
// A new part, in the middle of what is on the screen, or where it is dropped
function add(what, spot, look = {}) {
  const r = desk.getBoundingClientRect(), a = art.getBoundingClientRect();
  const c = spot || (MINI.on && MINI.middle()) || { x: WIDE / 2, y: clamp((r.top + r.height / 2 - a.top) / zoom, Math.min(60, page().h / 2), Math.max(page().h / 2, page().h - 60)) };
  let p;
  if (TEXTS[what]) p = { ...base("text", c.x, c.y, 10, 10), ...plain, ...TEXTS[what], html: escapeText(what === "Paragraph" ? t("Write your text here. Click it to change the words, the font, the size and the colour.") : t(what)), auto: what === "Paragraph" ? 0 : 1 };
  if (what === "Button") p = { ...base("text", c.x, c.y, 10, 10), ...plain, size: 18, weight: 500, pad: 14, html: escapeText(t("Button")), auto: 1, align: "center" };
  if (what === "Paragraph") p.w = 460;
  if (what === "Table") p = newTable(look);
  if (what === "Placeholder") { const a = inStudio() ? Math.max(40, Math.min(320, page().h - 20)) : 320; p = { ...base("slot", 0, 0, a, a), kind: "i", label: "Placeholder", ...look }; }
  if (what === "Icon") p = { ...base("icon", 0, 0, 72, 72), n: "star", color: shopStyle().c1 || "#15181a", thick: 2, ...look };
  if (what === "Net_") { netFocus = true; p = netPart(look.net); const s_ = !spot && netSpot(); if (s_) { c.x = s_.x - 24 + p.w / 2; c.y = s_.y; } }
  if (what === "Colour block") p = { ...base("box", 0, 0, 360, 240), color: "#f47a3c", rad: 0, ...look };
  if (what === "Image" || what === "Video") return pick(what.toLowerCase(), (m) => {
    const f = Math.min(520 / m.size[0], 520 / m.size[1], 1), n = { ...base(m.kind, 0, 0, Math.round(m.size[0] * f), Math.round(m.size[1] * f)), key: m.key, raw: m.raw, cut: m.cut, tint: m.tint, fit: m.clear ? "contain" : "cover", rad: 0 };
    finish(n);
  });
  if (p?.k === "text") { Object.assign(p, look); p.role = what; }
  const kind = LIVING[what];
  if (kind) {
    p = { ...base(kind, 0, 0, 10, 10), ...shopStyle(), ...structuredClone(EXTRA[kind]) }; if (kind === "payform") Object.assign(p, look);
    if (["payform", "rope", "grid", "gallery", "buy", "plates", "dish"].includes(kind) && !site.products.length) site.products.push(...[1, 2, 3].map(newProduct));
    if (what === "Slides") { Object.assign(p, newSlides(look.dir)); if (!spot && !inStudio()) return slidesPut(p); }
    if (kind === "walk") p.looks = BLANKS.runway.pages[0][3][0][6].looks.slice(0, 5).map((l, i) => newLook(i + 1, l));
    if (kind === "tool") { // on what is chosen or seen, near its bottom
      const [w, h] = toolSize(look.tl, look.sk); Object.assign(p, look, { w, h, th: 3 }); shopToolNew(p); const q = !spot && !LOOSE.includes(look.tl) && (parts().find((x) => MOVES.has(x.k)) || nearestMove({ x: c.x - 1, y: c.y - 1, w: 2, h: 2 }, 420)); if (q) { c.x = q.x + q.w / 2; c.y = ["tall", "dotsv"].includes(look.tl) ? q.y + q.h / 2 : look.tl === "ends" ? q.y + q.h / 2 : q.y + q.h - 34 - h / 2; if (["tall", "dotsv"].includes(look.tl)) c.x = q.x + q.w - 60; if (/^#[0-9a-f]{6}$/i.test(q.c1)) p.c1 = q.c1; }
      finish(p); if (SHOPT[p.tl]) shopToolPut(p, spot); if (!LOOSE.includes(look.tl)) { const near_ = q || nearestMove(p, 420); if (near_) { if (near_.k === "rope" && TOOLS[look.tl][3] < 2 && near_.bar !== 0) { near_.bar = 0; redraw(near_); } linkTool(p, near_); keep(); $("pop").dataset.key = ""; refresh(); } } return;
    }
    if (p.w === WIDE) { c.x = WIDE / 2; }
  }
  finish(p);
  function finish(n) {
    items().push(n); art.append(drawPart(n)); measure([n]);
    n.x = round(clamp(c.x - n.w / 2, -n.w / 2, WIDE - n.w / 2)); n.y = round(Math.max(c.y - n.h / 2, 0)); place(nodeOf(n.id), n); if (page().free) zoneFit(n, c.y);
    needFont(n.font).then(() => { measure([n]); drawOver(); });
    keep(); choose([n.id]);
  }
}
const LIVING = { "Tool": "tool", "Interactive": "scene", "Model switch": "walk", "Rope": "rope", "Menu slideshow": "plates", "Page of a dish": "dish", "Grid": "grid", "Product photos": "gallery", "Order form": "buy", "Bag": "bag", "Side menu": "burger", "Thank you message": "thanks", "Several images": "album", "Slides": "album", "Moving text": "band" };
// A new part takes the fonts and the colour of the living parts already there
function shopStyle() {
  const all = site.pages.flatMap((q) => q.items).filter((p) => p.f1 && p.k !== "band"), like = all.find((p) => !p.grp) || all[0]; // (an added section can have letters and colours of its own)
  return { f1: like?.f1 || "Inter Tight", f2: like?.f2 || "Inter", c1: like?.c1 || "#15181a", zoom: 1, solid: like?.solid || 0 };
}
// Files dropped from the computer: into the square under the pointer, or as a new part
desk.addEventListener("dragover", (e) => { e.preventDefault(); const hit = under(e)[0]; if (hit && hit !== chosen[0]) choose([hit], false); });
desk.addEventListener("drop", async (e) => {
  e.preventDefault();
  const file = e.dataTransfer.files[0], hit = under(e)[0], c = point(e); if (!file) return;
  const inPart = hit && LIVE[get(hit).k], m = await takeFile(file, file.type.startsWith("video/") ? "video" : "image", inPart, hit && get(hit).k === "walk"); if (!m) return;
  const then = m.kind === "image" && hit && LIVE[get(hit).k] && photoSpot(e); if (then) return then(m);
  if (hit && ["slot", "image", "video"].includes(get(hit).k)) return putMedia(get(hit), m);
  const f = Math.min(520 / m.size[0], 520 / m.size[1], 1), n = { ...base(m.kind, 0, 0, Math.round(m.size[0] * f), Math.round(m.size[1] * f)), key: m.key, raw: m.raw, cut: m.cut, tint: m.tint, fit: m.clear ? "contain" : "cover", rad: 0 };
  n.x = round(c.x - n.w / 2); n.y = round(c.y - n.h / 2); items().push(n); art.append(drawPart(n)); if (page().free) zoneFit(n, c.y); keep(); choose([n.id]);
});

// ---------- Writing in a text ----------
let range = null; // the letters selected inside the text
function write_(p, e) {
  if (editing === p.id || p.lock) return;
  if (editing) stopEdit();
  editing = p.id;
  const d = seenNode(p.id).firstChild;
  d.contentEditable = "plaintext-only";
  if (d.contentEditable !== "plaintext-only") d.contentEditable = "true";
  d.focus({ preventScroll: true });
  const s = getSelection(), spot = e && document.caretRangeFromPoint?.(e.clientX, e.clientY);
  if (spot && d.contains(spot.startContainer)) { s.removeAllRanges(); s.addRange(spot); } else s.selectAllChildren(d);
  d.oninput = () => { readText(); measure([p]); drawOver(); keepSoon(); };
  drawOver(); drawSide();
}
function readText() { const p = get(editing), d = p && cleanFills(seenNode(p.id)?.firstChild); if (!d) return; p.html = d.innerHTML; const k = MINI.on && seenNode(p.id).k_; if (k) { p.html = p.html.replace(/font-size:\s*([\d.]+)px/g, (_, v) => `font-size: ${round(v / k)}px`); const n = nodeOf(p.id)?.firstChild; if (n) n.innerHTML = p.html; } }
function stopEdit() {
  const p = get(editing); readText();
  const d = p && seenNode(p.id)?.firstChild;
  editing = null; range = null;
  if (d) { d.contentEditable = "false"; d.oninput = null; d.blur(); getSelection().removeAllRanges(); }
  if (p && !d?.textContent.trim()) { items().splice(items().indexOf(p), 1); nodeOf(p.id)?.remove(); chosen = chosen.filter((i) => i !== p.id); }
  keep();
}
document.addEventListener("selectionchange", () => {
  const s = getSelection(), d = editing && seenNode(editing)?.firstChild;
  if (!d || !s.rangeCount || !d.contains(s.anchorNode)) return;
  const had = Boolean(range);
  range = s.isCollapsed ? null : s.getRangeAt(0).cloneRange();
  if (had !== Boolean(range)) $("side").querySelector(".some")?.classList.toggle("on", Boolean(range));
});
const CSS_OF = { font: ["fontFamily", (v) => family(v)], size: ["fontSize", (v) => `${v}px`], color: ["color", (v) => v], weight: ["fontWeight", (v) => v], it: ["fontStyle", (v) => (v ? "italic" : "normal")], ul: ["textDecoration", (v) => (v ? "underline" : "none")] };
// A change of style: on the selected letters if there are some, or else on the whole text
function style(key, value, soon = false) {
  for (const p of parts()) {
    if (p.k !== "text") { if (key === "color" && p.k === "box") { p.color = value; redraw(p); } continue; }
    if (key === "color" && p.css?.webkitTextFillColor) for (const k of ["webkitTextFillColor", "backgroundImage", "backgroundClip"]) delete p.css[k];
    if (key === "font") needFont(value).then(() => document.fonts.load(`20px "${value}"`)).then(() => { measure([p]); drawOver(); });
    const d = (editing === p.id ? seenNode(p.id) : nodeOf(p.id)).firstChild;
    if (range && editing === p.id && CSS_OF[key]) {
      const [css, to] = CSS_OF[key], span = make("span");
      span.append(range.extractContents());
      span.querySelectorAll("[style]").forEach((s) => { s.style[css] = ""; });
      span.style[css] = to(key === "size" && MINI.on ? value * (seenNode(p.id).k_ || 1) : value);
      range.insertNode(span);
      range.selectNodeContents(span);
      const s = getSelection(); s.removeAllRanges(); s.addRange(range);
      d.querySelectorAll("span").forEach((s) => { if (!s.textContent) s.remove(); });
      cleanFills(d); p.html = d.innerHTML;
    } else {
      p[key] = value;
      if (CSS_OF[key] && /style=/.test(p.html)) { d.querySelectorAll("[style]").forEach((s) => { s.style[CSS_OF[key][0]] = ""; }); p.html = d.innerHTML; }
      dressText(d, p);
    }
    measure([p]);
  }
  drawOver(); soon ? keepSoon() : keep();
}
// Each letter becomes a part of its own (whole words in Arabic, because its letters are joined)
function separate(p) {
  if (editing) stopEdit();
  const e = nodeOf(p.id), d = e.firstChild, turnBack = p.r;
  e.style.rotate = "0deg";
  const a = art.getBoundingClientRect(), walker = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), out = [];
  while (walker.nextNode()) {
    const n = walker.currentNode, s = getComputedStyle(n.parentElement), size = parseFloat(s.fontSize);
    for (const m of n.data.matchAll(/[\u0600-\u06FF\u0750-\u077F]+|\p{Extended_Pictographic}|\S/gu)) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const b = r.getBoundingClientRect(), mid = ((b.top + b.bottom) / 2 - a.top) / zoom, high = size * p.lh;
      const hex = `#${s.color.match(/[\d.]+/g).slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
      out.push({ ...base("text", round((b.left - a.left) / zoom), round(mid - high / 2), b.width / zoom, high), ...plain, font: s.fontFamily.split(",")[0].replace(/["']/g, ""), size: round(size), color: hex, weight: Number(s.fontWeight), lh: p.lh, up: p.up, it: s.fontStyle === "italic" ? 1 : 0, o: p.o, auto: 1, html: escapeText(m[0]) });
    }
  }
  if (turnBack) { const c = { x: p.x + p.w / 2, y: p.y + p.h / 2 }, k = (turnBack * Math.PI) / 180; out.forEach((q) => { const x = q.x + q.w / 2 - c.x, y = q.y + q.h / 2 - c.y; q.x = round(c.x + x * Math.cos(k) - y * Math.sin(k) - q.w / 2); q.y = round(c.y + x * Math.sin(k) + y * Math.cos(k) - q.h / 2); q.r = turnBack; }); }
  items().splice(items().indexOf(p), 1, ...out);
  const top = desk.scrollTop; drawPage(); desk.scrollTop = top;
  keep(); choose([]);
}

// ---------- Copy, delete, order ----------
let clip = [];
// "All the products" becomes the list of now, so that new products do not go in every part
const fixAll = () => site.pages.forEach((g) => g.items.forEach((p) => { if (p.ids === "all") p.ids = site.products.map((q) => q.id); }));
function paste(list, by = 24) {
  // A copy has its own products: a photo put in one of the copies goes in that one only
  if (list.some((p) => p.ids)) fixAll();
  // It comes on top of the first one, a little to the right (a little to the left at the right edge of the page). Again and again: each copy a little further
  const right = Math.max(...list.map((p) => p.x + p.w)), dir = right <= WIDE && right + by > WIDE && Math.min(...list.map((p) => p.x)) >= by ? -1 : 1; let go = by * dir;
  while (list.some((p) => items().some((o) => o.k === p.k && Math.abs(o.x - p.x - go) < 1 && Math.abs(o.y - p.y) < 1 && Math.abs(o.w - p.w) < 1)) && Math.abs(go) < by * 40) go += by * dir;
  const twin = {}, theirs = (p) => { for (const k of ["pt", "mv", "one"]) if (p[k]) { let j = JSON.stringify(p[k]); for (const [a, b] of Object.entries(twin)) j = j.replaceAll(a, b); p[k] = JSON.parse(j); } return p; }; // the colours given to a product go with its copy
  const own = (ids) => (ids === "all" ? site.products.map((q) => q.id) : ids).map((i) => { const q = productOf(i); if (!q) return i; const c = { ...structuredClone(q), id: newId() }; site.products.push(c); twin[i] = c.id; return c.id; });
  const n = list.map((p) => theirs({ ...structuredClone(p), id: newId(), x: round(p.x + go), lock: 0, ...(p.ids ? { ids: own(p.ids) } : {}), ...(p.looks ? { looks: structuredClone(p.looks).map((l) => ({ ...l, id: newId(), wears: own(l.wears || []) })) } : {}) }));
  items().push(...n); art.append(...n.map((p) => drawPart(p))); measure(n); keep(); choose(n.map((p) => p.id));
}
const duplicate = () => paste(parts());
// A product alone in its box: the copy is another box, its popup is open
const twinProduct = (p) => { paste([p]); const n = parts()[0], id = n && productsOf(n)[0]?.id; if (!id) return; inner = { id: n.id, product: id }; $("pop").dataset.key = ""; refresh(); };
function remove() {
  if (editing) stopEdit();
  page().items = items().filter((p) => !chosen.includes(p.id));
  chosen.forEach((i) => nodeOf(i)?.remove());
  keep(); choose([]);
}
// A new template shows its empty places until the first photo (not the ones as wide as the page: they are a ground)
const emptyPlace = (q, p) => Boolean(q.mo || site.ph) && p.kind === "i" && p.w < WIDE && !q.items.some((x) => ["image", "video"].includes(x.k));
// Does it hide everything that is under? (a photo without background does not)
function hides(q, p) {
  if (!["image", "video", "box", "album", "gallery", "grid", "walk"].includes(q.k) || (q.o ?? 1) < 0.95 || q.white || q.x > p.x + 4 || q.y > p.y + 4 || q.x + q.w < p.x + p.w - 4 || q.y + q.h < p.y + p.h - 4) return false;
  const img = q.k === "image" && nodeOf(q.id)?.querySelector("img"); if (!img) return true;
  const r = nodeOf(p.id).getBoundingClientRect(); return [[0.1, 0.5], [0.3, 0.5], [0.5, 0.5], [0.7, 0.5], [0.9, 0.5]].every(([x, y]) => solidAt(img, { clientX: r.left + r.width * x, clientY: r.top + r.height * y }));
}
// On a slideshow: "Behind" puts it behind the models, over the colour; never behind the whole section, where nobody would see it
function order(front) {
  if (parts().some((p) => p.zero)) return say(t("The empty section always stays under everything."));
  const top_ = !front && chosen.length === 1 && parts()[0]; if (top_?.over && top_.k === "image") { delete top_.over; const keep_ = top_.id; drawPage(); keep(); return choose([keep_]); } // it was over everything: it takes its usual place first
  const list = items(), one = chosen.length === 1 && parts()[0], w = one && !LIVE[one.k] && walkOf(one, list);
  if (w) {
    if (!front && one.mid && list.indexOf(one) > list.indexOf(w)) return;
    list.splice(list.indexOf(one), 1);
    if (front) { delete one.mid; const at_ = Math.max(list.indexOf(w), ...list.map((q, i) => (meet(q, one) ? i : -1))); list.splice(at_ + 1, 0, one); } else { one.mid = 1; list.splice(list.indexOf(w) + 1, 0, one); }
    list.forEach((p) => art.append(nodeOf(p.id))); keep(); drawOver(); drawSide(); return refresh();
  }
  if (one && !front) { const next = list.slice(0, list.indexOf(one)).reverse().find((q) => meet(q, one)); if (next && hides(next, one)) say(t("It is under now. You can take it again in Layers.")); }
  if (chosen.length > 1) parts().forEach((p) => { if (!LIVE[p.k] && walkOf(p, list)) { if (front) delete p.mid; else p.mid = 1; } });
  const mine = items().filter((p) => chosen.includes(p.id)), rest = items().filter((p) => !chosen.includes(p.id));
  if (chosen.length === 1) { const l = items(), i = l.indexOf(mine[0]), j = clamp(i + (front ? 1 : -1), 0, l.length - 1); // over or under the next part that touches it
    const p = mine[0], hit = (q) => q.x < p.x + p.w && q.x + q.w > p.x && q.y < p.y + p.h && q.y + q.h > p.y; let k = j;
    while (l[k] && !hit(l[k]) && l[k + (front ? 1 : -1)]) k += front ? 1 : -1;
    l.splice(i, 1); l.splice(k, 0, p);
  } else if (front) page().items = [...rest, ...mine];
  else { // the ones on a slideshow go just after it, the others under everything
    const on = mine.filter((p) => p.mid && walkOf(p, rest)), low = mine.filter((p) => !on.includes(p)); page().items = [...low, ...rest.flatMap((q) => (q.k === "walk" ? [q, ...on.filter((p) => walkOf(p, rest) === q)] : [q]))];
  }
  items().forEach((p) => art.append(nodeOf(p.id)));
  keep(); drawOver(); drawSide();
}
function arrange(way) {
  const list = parts(), many = list.length > 1;
  const x1 = many ? Math.min(...list.map((p) => p.x)) : 0, x2 = many ? Math.max(...list.map((p) => p.x + p.w)) : WIDE, y1 = many ? Math.min(...list.map((p) => p.y)) : 0, y2 = many ? Math.max(...list.map((p) => p.y + p.h)) : page().h;
  list.forEach((p) => { if (way === "left") p.x = x1; if (way === "center") p.x = round((x1 + x2 - p.w) / 2); if (way === "right") p.x = x2 - p.w; if (way === "top") p.y = y1; if (way === "middle") p.y = round((y1 + y2 - p.h) / 2); if (way === "bottom") p.y = y2 - p.h; place(nodeOf(p.id), p); });
  keep(); drawOver(); drawSide();
}
addEventListener("keydown", (e) => {
  if (!$("show").hidden) { if (e.key === "Escape") document.querySelector("#show .drawer.on") ? closeDrawer() : closeShow(); return; }
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (editing && e.key === "Escape") { const i = editing; stopEdit(); return choose(get(i) ? [i] : []); }
  if (e.key === "Escape" && e.target.closest("input,textarea,select")) return e.target.blur();
  if (e.target.closest("input,textarea,select,[contenteditable=true],[contenteditable=plaintext-only]")) return;
  const run = (f) => { e.preventDefault(); f(); };
  if (mod && k === "z") return run(() => travel(e.shiftKey ? 1 : -1));
  if (mod && k === "y") return run(() => travel(1));
  if (mod && k === "a") return run(() => choose(items().filter((p) => !p.lock).map((p) => p.id)));
  if (mod && k === "v" && clip.length) return run(() => paste(clip));
  if (e.key === "Escape" && inner) { inner = null; drawOver(); return drawSide(); }
  if (!chosen.length) return;
  if (mod && (k === "c" || k === "x")) return run(() => { clip = structuredClone(parts()); if (k === "x") remove(); });
  if (mod && k === "d") return run(inner?.bit ? () => BOOK.copyBit(get(inner.id)) : inner?.side ? smCopy : inner?.product && get(inner.id)?.k === "grid" && productsOf(get(inner.id)).length === 1 ? () => twinProduct(get(inner.id)) : duplicate);
  if (e.key === "Delete" || e.key === "Backspace") return run(inner ? removeInner : remove);
  if (e.key === "Escape") return choose([]);
  if (e.key === "Enter" && chosen.length === 1) return run(() => { const p = parts()[0]; if (p.k === "text") write_(p); if (p.k === "slot") fillSlot(p, p.kind === "t" ? "text" : "image"); });
  const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (way && !e.target.closest("button")) run(() => { if (inner?.side) return smNudge(way[0] * (e.shiftKey ? 10 : 1), way[1] * (e.shiftKey ? 10 : 1)); if (inner?.piece) return nudgePiece(way[0] * (e.shiftKey ? 10 : 1), way[1] * (e.shiftKey ? 10 : 1)); if (inner?.bit) return BOOK.nudge(way[0] * (e.shiftKey ? 10 : 1), way[1] * (e.shiftKey ? 10 : 1)); parts().forEach((p) => { p.x += way[0] * (e.shiftKey ? 10 : 1); p.y += way[1] * (e.shiftKey ? 10 : 1); place(nodeOf(p.id), p); }); drawOver(); keepSoon(); });
});
desk.addEventListener("dblclick", (e) => { const p = parts()[0]; if (!p || chosen.length > 1 || editing || e.target.closest(".quick")) return; if (p.k === "html") return CODE.enter(p); if (writing) return; if (LIVE[p.k]) { const { text } = findIn(e); if (text) return writeOn(p, text); const then = photoSpot(e); if (then) pick("image", then, true, p.k === "walk"); return; } if (p.k === "slot") fillSlot(p, p.kind === "t" ? "text" : "image"); });
// The frame that shows what a click would take
let hoverAt = 0, ropeX = -1e9, ropeAt = 0;
desk.addEventListener("pointermove", (e) => {
  if (drag || e.buttons || writing || editing) return;
  cancelAnimationFrame(hoverAt);
  hoverAt = requestAnimationFrame(() => {
    const h = $("hover"), i = !e.target.closest(".quick,.grip,.turn") && aim(e), p = i && get(i);
    if (!p || (p.back && !LIVE[p.k])) { h.hidden = true; return; }
    const f = LIVE[p.k] && findIn(e), n = f && (f.text || f.hot), r = (n || nodeOf(i)).getBoundingClientRect(), a = art.getBoundingClientRect();
    if (!n && chosen.includes(i)) { h.hidden = true; return; }
    if (p.k === "rope" && f?.hot?.dataset.hang !== undefined && inner?.id !== p.id && !f.hot.matches(".on") && Math.abs(e.clientX - ropeX) > 10) { ropeX = e.clientX; ropeAt = performance.now(); nodeOf(i).living.near(Number(f.hot.dataset.hang)); h.hidden = true; return; } // the clothes turn here too
    if (f?.hot?.dataset.hang !== undefined && performance.now() - ropeAt < 560) { h.hidden = true; return; } // its place is still moving
    h.hidden = false; h.firstChild.textContent = n ? (f.text ? t("Text") : f.hot.dataset.look !== undefined && f.hot.matches(".model") ? `${t("Model")} ${Number(f.hot.dataset.look) + 1}` : f.hot.dataset.product ? productOf(f.hot.dataset.product)?.name || "" : "") : nameOf(p);
    const turned = !n && p.r; h.style.cssText = turned ? `left:${p.x * zoom}px;top:${p.y * zoom}px;width:${p.w * zoom}px;height:${p.h * zoom}px;rotate:${p.r}deg` : `left:${r.left - a.left}px;top:${r.top - a.top}px;width:${r.width}px;height:${r.height}px`;
  });
});
desk.addEventListener("pointerleave", () => { cancelAnimationFrame(hoverAt); $("hover").hidden = true; });
desk.addEventListener("pointerdown", () => { cancelAnimationFrame(hoverAt); $("hover").hidden = true; }, true);
desk.addEventListener("wheel", (e) => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const b = point(e); setZoom(zoom * Math.exp(-e.deltaY * 0.0022));
  const n = point(e); desk.scrollLeft += (b.x - n.x) * zoom; desk.scrollTop += (b.y - n.y) * zoom;
}, { passive: false });
desk.addEventListener("scroll", () => { if (chosen.length && !drag) drawPop(); }, { passive: true });

// ---------- The side bar: rows with an arrow that unfold downwards ----------
const row = (label, ...kids) => make("label", { className: "row" }, make("span", { textContent: label }), ...kids);
const rowOf = (label, ...kids) => make("div", { className: "row" }, make("span", { textContent: label }), make("div", { className: "set" }, ...kids));
function number(value, change, o = {}) { const i = make("input", { type: "number", value: round(value), step: o.step || 1, min: o.min ?? "", max: o.max ?? "" }); i.addEventListener("input", () => { if (i.value !== "" && !Number.isNaN(i.valueAsNumber)) change(clamp(i.valueAsNumber, o.min ?? -1e5, o.max ?? 1e5)); }); return i; }
// A slider with its number
function slide(label, value, min, max, step, change, top = max) {
  const r = make("input", { type: "range", min, max, step, value }), n = number(value, (v) => { r.value = v; change(v); }, { step, min, max: top });
  r.ariaLabel = label;
  r.addEventListener("input", () => { n.value = r.value; change(Number(r.value)); });
  return row(label, r, n);
}
function colour(label, value, change, none) {
  const c = make("input", { type: "color", value: value || "#ffffff", ariaLabel: label }), h = make("input", { className: "hex", value: value || "", placeholder: t("None"), maxLength: 7, spellcheck: false, ariaLabel: `${label} #` });
  c.addEventListener("input", () => { h.value = c.value; change(c.value); });
  h.addEventListener("change", () => { let v = h.value.trim(); if (v && v[0] !== "#") v = `#${v}`; if (/^#[0-9a-f]{3}$/i.test(v)) v = `#${[...v.slice(1)].map((x) => x + x).join("")}`; if (/^#[0-9a-f]{6}$/i.test(v)) { c.value = v; change(v); } else if (!v && none) change(""); else h.value = value || ""; });
  return rowOf(label, c, h, none && value ? iconButton("bin", t("None"), () => { change(""); drawSide(); }) : null);
}
// One line with its switch: on or off
const onOff = (label, on, click) => { const b = make("button", { type: "button", className: "onoff" }, make("span", { textContent: label }), make("i")); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(Boolean(on))); b.addEventListener("click", () => { on = !on; b.setAttribute("aria-checked", on); click(on); }); return b; };
const toggle = (label, on, click, face) => { const b = make("button", { type: "button", className: "tog", ariaPressed: String(Boolean(on)), title: label, ariaLabel: label }); b.innerHTML = face; b.addEventListener("click", () => { on = !on; b.setAttribute("aria-pressed", on); click(on); }); return b; };
const choice = (list, now, change) => { const box = make("div", { className: "opts" }); box.append(...list.map(([v, label, face]) => { const b = make("button", { type: "button", className: "tog", title: label, ariaLabel: label, ariaPressed: String(v === now), innerHTML: face || label }); b.addEventListener("click", () => { [...box.children].forEach((o) => o.setAttribute("aria-pressed", o === b)); change(v); }); return b; })); if (!list.some((x) => x[2])) rowsSeen.observe(box); return box; };
const word = (text, click, cls = "wide") => { const b = make("button", { type: "button", className: cls, textContent: text }); b.addEventListener("click", click); return b; };
let fontsOpen = null; // what the list of fonts is for: { now, set }
const INSERT = ["Insert_", "more", ["Section", "zone2"], ["Image", "image"], ["Video", "video"], ["Slides", "album"], ["Icon", "icon"], ["Tools", "wave"], ["Button", "button"], ["Table", "table"]];
const ROWS = [["Text", "text", ["Title", "text"], ["Subtitle", "text"], ["Paragraph", "text"], ["Moving text", "wave"]]];
let openMain = null; // the big row that is unfolded
const titleOf = (p) => (p.k === "album" && p.sl && p.look === "swipe" ? "Slides" : p.k === "tool" ? TOOLS[p.tl]?.[0] : p.k === "scene" ? SCENES[p.sc]?.[0] : p.k === "text" ? p.role || (p.bg ? "Button" : p.size >= 40 ? "Title" : p.size >= 22 ? "Subtitle" : "Paragraph") : p.k === "html" ? "Block of code" : p.k === "slot" ? "Placeholder" : p.k === "box" ? (p.zero ? "Empty_" : "Colour block") : p.k === "icon" ? "Icon" : p.k === "table" ? "Table" : p.k === "image" ? "Image" : p.k === "draw" ? "Drawing" : p.k === "video" ? "Video" : Object.keys(LIVING).find((n) => LIVING[n] === p.k));
const linksOn = (list) => openMain === "Links" && list.length === 1 && Boolean(list[0].net) && !inStudio() && !isPhone(); // the logos stay there, to put several of them
function drawSide() {
  if (drag) return; MINI.sync();
  const sheet_ = $("side").querySelector(":scope>.sheet_"), sheetAt = sheet_ ? [sheet_.dataset.of, sheet_.scrollTop] : null;
  const side = $("side"), top = side.scrollTop, list = parts(), of = `${chosen.join()}|${inner?.tx || inner?.product || inner?.look || (inner?.arrow ? "arrow" : "")}`, same = side.dataset.of === of;
  if (!same) { fontsOpen = null; sheetUp = false; }
  side.dataset.of = of;
  side.replaceChildren(...(fontsOpen ? fontList() : list.length && !layersOn() && !linksOn(list) ? chosenSide(list) : home()));
  { const s_ = side.querySelector(":scope>.sheet_"); if (s_) { s_.dataset.of = openMain || ""; if (sheetAt && sheetAt[0] === s_.dataset.of) s_.scrollTop = sheetAt[1]; } }
  side.scrollTop = same || layersOn() || linksOn(list) ? top : 0; wornAgain(); if (layersOn()) layerSeen();
}
// A part of the settings that folds; it stays as the person left it
function fold(key, title, ...kids) {
  const d = make("details", { className: "fold", open: openRows.has(key) }, make("summary", {}, make("span", { textContent: title }), make("i", { className: "tip", innerHTML: svg("down") })), make("div", { className: "group" }, ...kids));
  d.addEventListener("toggle", () => (d.open ? openRows.add(key) : openRows.delete(key)));
  return d;
}
const group = (title, ...kids) => make("section", { className: "group" }, title && make("h3", { textContent: title }), ...kids);
function pullable(b, what, look) { // pulled onto the page, or simply clicked
  b.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    const ghost = make("div", { className: "ghost", textContent: t(what === "Net_" ? "Logo" : what) }); let far = false;
    const go = (m) => { if (!far && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 6) return; if (!far) document.body.append(ghost); far = true; ghost.style.translate = `${m.clientX}px ${m.clientY}px`; };
    const stop = (m) => { removeEventListener("pointermove", go); removeEventListener("pointerup", stop); ghost.remove(); if (!far) return; b.dataset.pulled = 1; setTimeout(() => delete b.dataset.pulled); const r = desk.getBoundingClientRect(); if (m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom) add(what, point(m), look); };
    addEventListener("pointermove", go); addEventListener("pointerup", stop);
  });
  b.addEventListener("click", (e) => { e.preventDefault(); if (!b.dataset.pulled) add(what, null, look); });
  return b;
}
// The icons: a search, then the groups. then: what a click does; nothing: it is put on the page (or pulled)
let iconWord = "";
function iconPicker(then, now) { // the logos of the social networks are in "Links" only
  const list = make("div", { className: "icons_" }), clean = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");
  const tile = ([k_, fr]) => ICON_STYLES.map((how) => { const n = k_ + how, says = { "~f": ` (${t("full_")})`, "~d": ` (${t("two tones_")})` }[how] || ""; const b = make("button", { type: "button", title: (lang === "fr" ? fr.split(" ")[0] : k_.replace(/-/g, " ")) + says, innerHTML: iconSvg(n, 1.75) }); b.ariaLabel = b.title; if (now) b.setAttribute("aria-pressed", String(n === now)); if (then) b.addEventListener("click", () => { list.querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed", "false"); b.setAttribute("aria-pressed", "true"); then(n); }); else pullable(b, "Icon", { n }); return b; });
  const fill = () => { const q = clean(iconWord).trim(), groups = ICON_SETS.map(([names, all_]) => { const all = all_.filter(([n]) => !n.startsWith("brand-")); return [names, q ? all.filter(([n, fr]) => clean(`${n.replace(/-/g, " ")} ${fr}`).includes(q)) : all]; }).filter((g) => g[1].length); list.replaceChildren(...(groups.length ? groups.flatMap(([names, all]) => [make("h4", { textContent: names[{ en: 0, fr: 1, ar: 2 }[lang]] || names[0] }), make("div", {}, ...all.flatMap(tile))]) : [make("p", { className: "hint", textContent: t("No icon with this name.") })])); };
  const find = make("input", { type: "search", className: "search", placeholder: t("Search an icon"), ariaLabel: t("Search an icon"), value: iconWord }); find.addEventListener("input", () => { iconWord = find.value; fill(); }); find.addEventListener("keydown", (e) => e.stopPropagation()); fill();
  return make("div", { className: "iconbox_" }, find, list);
}
// What a tool is linked to: the thing it is on, or the nearest one
const movable = () => items().filter((p) => MOVES.has(p.k) && !(p.k === "album" && p.look !== "swipe"));
function nearestMove(p, most = 170) { const x = p.x + p.w / 2, y = p.y + p.h / 2, far = (q) => Math.hypot(Math.max(q.x - x, 0, x - q.x - q.w), Math.max(q.y - y, 0, y - q.y - q.h)); return movable().map((q) => [far(q), q.w * q.h, q]).filter((a) => a[0] <= most).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]?.[2]; }
function linkTool(p, q) {
  p.to = q === "page" ? "page" : q?.id || ""; delete p.sec; delete p.dy; delete p.grp; if (q?.sec) { p.sec = q.sec; p.grp = q.grp; p.dy = (q.dy || 0) + p.y - q.y; }
  if (q?.k === "grid" && !q.slide) { q.slide = 1; redraw(q); if (productsOf(q).length > q.cols) say(t("The products are on one line now, so that they slide.")); } redraw(p);
}
function relink(p) { if (p.k !== "tool" || p.to === "page") return; const q = nearestMove(p); if (q && q.id !== p.to) { linkTool(p, q); say(t("Linked to: {x}", { x: t(titleOf(q)) })); } else if (q?.sec) p.dy = (q.dy || 0) + p.y - q.y; }
function linkRow(p) {
  const s = make("select", { ariaLabel: t("Linked to") }, ...[["", "Nothing"], ...movable().map((q, i, l) => [q.id, titleOf(q), l.filter((x) => titleOf(x) === titleOf(q)).length > 1 ? ` ${l.slice(0, i + 1).filter((x) => titleOf(x) === titleOf(q)).length}` : ""]), ["page", "The page that scrolls"]].map(([v, l, n = ""]) => make("option", { value: v, textContent: t(l) + n, selected: (p.to || "") === v })));
  s.addEventListener("change", () => { linkTool(p, s.value === "page" ? "page" : get(s.value)); keep(); $("pop").dataset.key = ""; refresh(); }); return make("label", { className: "tlink_" }, t("Linked to"), s);
}
const LOOSE = ["top", "timer"], THICK = ["line", "block", "frame", "knob", "wave", "parts", "tall", "dots", "rings", "long", "squares", "diamonds", "stitches", "dotsv", "countline", "circle"]; // no link; a thickness
const anotherTool = (p) => toolBox((tl, b, sk) => { b.addEventListener("click", () => { const [w, h] = toolSize(tl, sk), x = p.x + p.w / 2, y = p.y + p.h / 2; Object.assign(p, { tl, w, h, x: round(x - w / 2), y: round(y - h / 2) }); if (sk) p.sk = sk; else delete p.sk; redraw(p); keep(); $("pop").dataset.key = ""; refresh(); }); }, p.tl, "", p.sk);
function toolBar(p) {
  const c = (k, label, now) => { const i = make("input", { type: "color", value: HEX.test(now) ? now : "#c9c9c9", ariaLabel: t(label) }); i.addEventListener("input", () => { p[k] = i.value; redraw(p); drawOver(); keepSoon(); }); i.addEventListener("change", () => drawSide()); return make("label", { className: "lab_ zcol_" }, t(label), i); };
  const out = [make("div", { className: "bar_" }, c("c1", "Colour", p.c1), ["count", "names", "nums", "now", "arrows", "ends", "auto", "dice", "hint", "top", "timer", "thumbs"].includes(p.tl) ? null : c("c2", "The rest", p.c2), iconButton("copy", t("Duplicate"), duplicate), iconButton("bin", t("Delete"), remove))]; if (!LOOSE.includes(p.tl)) out.push(linkRow(p));
  if (THICK.includes(p.tl)) { const b = make("div", { className: "boxbar_" }, slide(t("Thickness"), p.th || 3, 1, 16, 0.5, (v) => { p.th = v; redraw(p); keepSoon(); })); b.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation())); b.addEventListener("change", () => drawSide()); out.push(b); } return out;
}
function partRow([what, icon]) {
  if (what === "Section") { const b = make("button", { type: "button", className: "prow one_", innerHTML: svg(icon) }, make("span", { textContent: t("Add a section") }), make("i", { className: "plus", innerHTML: svg("more") })); b.addEventListener("click", () => openSections()); return b; }
  if (what === "Table") {
    const d = make("details", { className: "prow", open: openRow === what }, make("summary", { innerHTML: svg(icon) }, make("span", { textContent: t("Table") }), make("i", { className: "tip", innerHTML: svg("down") }))), fill = () => { if (d.childElementCount < 2) d.append(tablePicker()); };
    if (d.open) fill(); d.addEventListener("toggle", () => { openRow = d.open ? what : null; }); d.firstChild.addEventListener("click", fill); return d;
  }
  if (what === "Icon") {
    const d = make("details", { className: "prow", open: openRow === what }, make("summary", { innerHTML: svg(icon) }, make("span", { textContent: t("Icons") }), make("i", { className: "tip", innerHTML: svg("down") }))), fill = () => { if (d.childElementCount < 2) d.append(iconPicker()); };
    if (d.open) fill(); d.addEventListener("toggle", () => { openRow = d.open ? what : null; }); d.firstChild.addEventListener("click", fill); return d;
  }
  if (what === "Slides") return slidesRow([what, icon]);
  if (what === "Tools") { // scroll bars, dots, numbers, arrows...
    const d = make("details", { className: "prow", open: openRow === what }, make("summary", { innerHTML: svg(icon) }, make("span", { textContent: t("Tools") }), make("i", { className: "tip", innerHTML: svg("down") }))), fill = () => { if (d.childElementCount < 2) d.append(toolBox((tl, b, sk) => pullable(b, "Tool", sk ? { tl, sk } : { tl }), null, "tools")); };
    if (d.open) fill(); d.addEventListener("toggle", () => { openRow = d.open ? what : null; }); d.firstChild.addEventListener("click", fill); return d;
  }
  if (what !== "Button") return pullable(make("button", { type: "button", className: "prow one_", title: `${t("Add")}: ${t(what)}`, innerHTML: svg(icon) }, make("span", { textContent: t(what) }), make("i", { className: "plus", innerHTML: svg("more") })), what);
  const d = make("details", { className: "prow", open: openRow === what }, make("summary", { innerHTML: svg(icon) }, make("span", { textContent: t("Buttons") }), make("i", { className: "tip", innerHTML: svg("down") })));
  const fill = () => { if (d.childElementCount < 2) d.append(buttonLooks((b, look) => pullable(b, what, look)), make("h4", { className: "morebt_", textContent: t("BX_more") }), toolBox((tl, b, sk) => pullable(b, "Tool", sk ? { tl, sk } : { tl }), null, "buttons")); };
  if (d.open) fill();
  d.addEventListener("toggle", () => { openRow = d.open ? what : null; });
  d.firstChild.addEventListener("click", fill);
  return d;
}
// Changing a background, of the page or of the model switch. p: the model switch, or nothing for the page
let bgOpen = false;
// bgFields: see backs.js
// The look of the boxes of the products: a small drawing of each one. all: every grid of the website takes it
const BOX_NAMES = { color: "Card", round: "Rounded_", under: "Text under", free: "No background", line: "Frame" };
const allGrids = () => site.pages.flatMap((g) => g.items.filter((p) => p.k === "grid"));
function boxLooks(list, all) {
  const now = list.every((p) => boxOf(p) === boxOf(list[0])) ? boxOf(list[0]) : "", done = () => { redrawAll(); keep(); drawOver(); };
  const looks = make("div", { className: "boxes_" }, ...BOXES.map((k) => { const b = make("button", { type: "button", className: `bx_ x_${k}`, ariaPressed: String(k === now) }, make("i", {}, make("b", {}), make("u", {}), make("u", {})), make("span", { textContent: t(BOX_NAMES[k]) })); b.addEventListener("click", () => { list.forEach((p) => { p.box = k; }); document.querySelectorAll(".bx_").forEach((o) => o.setAttribute("aria-pressed", o.classList.contains(`x_${k}`))); done(); const near = all && items().filter((p) => p.k === "grid").sort((a, c) => a.y - c.y)[0]; if (near && (near.y * zoom > desk.scrollTop + desk.clientHeight * 0.6 || (near.y + near.h) * zoom < desk.scrollTop)) desk.scrollTo({ top: near.y * zoom - 40, behavior: "smooth" }); }); return b; }));
  if (all) return looks;
  const same = word(t("Same look for all the products"), () => { const p = list[0]; allGrids().forEach((g) => { for (const k of ["align", "pad", "match", "names", "prices", "up"]) if (p[k] === undefined) delete g[k]; else g[k] = p[k]; g.box = boxOf(p); if (!g.match && p.bg) { g.bg = p.bg; g.bg2 = p.bg2; } }); done(); say(t("All the products have this look now.")); }, "wide");
  return make("div", {}, looks, allGrids().length > 1 ? same : null);
}
// ---------- The three parts of a page: header, body, footer. Each thing belongs to one by its place on the page ----------
const ZONES = ["Header", "Body", "Footer"], ZONE_ICON = { Header: "zone1", Body: "zone2", Footer: "zone3" };
function footOf(g) { if (g.free) return g.h - g.free.foot; /* a blank page has its three parts (zones.js) */ // the footer starts at the last wide block or line that has only small things under it
  const small = (q) => ["text", "forge", "bag", "burger", "slot", "image", "icon", "box", "band"].includes(q.k) && (["box", "text", "band"].includes(q.k) || (q.w < 760 && q.h < 300));
  const tops = g.items.filter((p) => p.k === "box" && !p.sec && p.w > 1000 && p.y > g.h * 0.4 && (p.h < 6 || p.h > 90) && g.items.every((q) => q.y + q.h / 2 < p.y || small(q))).map((p) => p.y);
  return tops.length ? Math.min(...tops) : null;
}
const inZone = (z, g = page()) => { const f = footOf(g); if (g.free) return g.items.filter((p) => { const y = p.y + p.h / 2; return (y < g.free.head ? "Header" : y >= f ? "Footer" : "Body") === z; }); return g.items.filter((p) => (f !== null && p.y + p.h / 2 >= f - 1 ? "Footer" : p.y < 90 && p.y + p.h <= 125 ? "Header" : "Body") === z); };
function zoneBand(z) { // from where to where
  const F_ = page().free; if (F_) return z === "Header" ? [0, F_.head] : z === "Body" ? [F_.head, page().h - F_.foot] : [page().h - F_.foot, page().h];
  const f = footOf(page()), top = Math.max(40, ...inZone("Header").map((p) => p.y + p.h)) + 8;
  return z === "Header" ? [0, top] : z === "Body" ? [top, f ?? page().h] : f === null ? null : [f, page().h];
}
function showZone(z) { const b = zoneBand(z); if (b) desk.scrollTo({ top: Math.max(0, b[0] * zoom - (z === "Header" ? 0 : 60)), behavior: "smooth" }); drawOver(); }
function sameEverywhere(z) { // this header or footer goes on the other pages, in place of theirs
  const mine_ = inZone(z), from = z === "Footer" ? footOf(page()) : 0, high = page().h - from;
  site.pages.forEach((g) => {
    if (g === page()) return;
    const old = new Set(inZone(z, g)); if (g.free && page().free) { g.items = g.items.filter((p) => !old.has(p)); zoneSize(z, page().free[z === "Header" ? "head" : "foot"], g); g.items.push(...mine_.map((p) => ({ ...structuredClone(p), id: newId(), y: z === "Footer" ? footOf(g) + p.y - from : p.y }))); return; } if (z === "Footer" && old.size) g.h = footOf(g); g.items = g.items.filter((p) => !old.has(p));
    g.items.push(...mine_.map((p) => ({ ...structuredClone(p), id: newId(), y: z === "Footer" ? g.h + p.y - from : p.y }))); if (z === "Footer") g.h += high;
  });
  keep(); say(t(z === "Footer" ? "The footer is on every page now." : "The header is on every page now."));
}
function newFooter() {
  const g = page(), y = g.h, st = shopStyle(), n = [{ ...base("box", 0, y, WIDE, 320), color: "#e8eceb", rad: 0 }, { ...base("text", 60, y + 60, 10, 10), ...plain, font: st.f1 || "Inter", size: 44, color: st.c1 || "#15181a", html: escapeText(site.name), auto: 1 }, { ...base("text", 60, y + 262, 10, 10), ...plain, font: st.f2 || "Inter", size: 15, color: st.c1 || "#15181a", html: escapeText(`© ${site.name}`), auto: 1 }];
  g.items.push(...n); g.h += 320; drawPage(); measure(n); keep(); drawSide(); showZone("Footer");
}
// In the header, what is added never comes on what is there: the nearest empty place from the middle
const HEAD_W = { Button: 110, Title: 150, Paragraph: 90, Icon: 40, Bag: 60 };
function emptyX(w, but) { const l = inZone("Header").filter((p) => p !== but && p.k !== "box" && !p.bk && p.w < 1200 && p.x > -200), free = (x) => l.every((p) => x + w + 22 <= p.x || x >= p.x + p.w + 22), mid = WIDE / 2 - w / 2; for (let d = 0; d < WIDE / 2; d += 8) for (const x of [mid + d, mid - d]) if (x >= 24 && x + w <= WIDE - 24 && free(x)) return x; return null; }
function freeSpot(what, o) { const w = o.w || HEAD_W[what] || 80, x = emptyX(w); return { x: (x ?? WIDE / 2 - w / 2) + w / 2, y: 40 }; }
function apart(make_) { const had = new Set(items()); make_(); const p = items().find((q) => !had.has(q)); if (!p) return; const hit = inZone("Header").some((q) => q !== p && q.k !== "box" && q.w < 1200 && p.x < q.x + q.w + 8 && p.x + p.w + 8 > q.x), x = hit ? emptyX(p.w, p) : null; if (x === null) return; p.x = round(x); place(nodeOf(p.id), p); drawOver(); keep(); }
function zoneRows(z) {
  const list = inZone(z).sort((a, b) => a.y - b.y || a.x - b.x), band = zoneBand(z), spot = () => (z === "Header" ? { x: WIDE / 2, y: 40 } : z === "Footer" ? { x: WIDE / 2, y: (band[0] + band[1]) / 2 } : null);
  if (z === "Footer" && !band) return [make("p", { className: "hint", textContent: t("This page has no footer yet.") }), word(t("Add a footer"), newFooter, "wide dark in4")];
  const named_ = (p) => !(p.k === "slot" && p.label === "Placeholder"); // an empty place is not written in the list
  const grids = z === "Body" ? items().filter((p) => p.k === "grid") : [], block = z === "Footer" && list.find((p) => p.k === "box" && p.h > 90);
  const FACE = { "Link_": ["Link_", orderIcon("link")], "Menu_": ["Drop_list", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v5H4zM7 14h13M7 18h13M14.500 6.800l1.700 1.700 1.700-1.700"/></svg>'], "Icon": ["Icon", svg("icon")], "Title": ["Title", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M18 5v14M6 12h12M4 5h4M16 5h4M4 19h4M16 19h4"/></svg>'], "Paragraph": ["Text", svg("text")], "Image": ["Image", svg("image")], "Video": ["Video", svg("video")], "Button": ["Button", svg("button")], "Bag": ["Bag", svg("bag")], "Grid": ["Products_", orderIcon("layout-grid")] };
  const small_ = z === "Header" ? { "Icon": { w: 28, h: 28, n: "search" }, "Image": { w: 120, h: 56 }, "Video": { w: 160, h: 60 }, "Button": { size: 15, pad: 9 }, "Paragraph": { size: 16, w: 240, html: escapeText(t("Text")), auto: 1 } } : {};
  const plus = make("div", { className: "adds_" }, ...(z === "Body" ? ["Title", "Paragraph", "Button", "Image", "Video", "Icon", "Grid"] : z === "Header" ? ["Link_", "Menu_", "Button", "Title", "Paragraph", "Icon", "Image", "Video", "Bag"] : ["Title", "Paragraph", "Button", "Image", "Video", "Icon"]).map((w) => { const b = make("button", { type: "button", innerHTML: FACE[w][1] }, make("span", { textContent: t(FACE[w][0]) })); b.addEventListener("click", () => (w === "Link_" ? apart(() => addLink(t("New link"))) : w === "Menu_" ? apart(() => addLink(t("SM_clothes"), ["SM_men", "SM_women"].map((w_) => ({ name: t(w_), go: "" })))) : add(w, z === "Header" ? freeSpot(w, small_[w] || { size: 26 }) : spot(), z === "Header" ? small_[w] || { size: 26 } : {}))); return b; }));
  const lines_ = z === "Header" && !inStudio() && make("div", { className: "sideswitch_" }, onOff(t("Side menu"), Boolean(burgerOf(page())), (v) => (v ? sideHeader() : sideOff())), burgerOf(page()) ? word(t("Change the side menu"), () => choose([burgerOf(page()).id]), "wide") : null);
  return [lines_ || null, ...(typeof zoneMore === "function" ? zoneMore(z) : []), grids.length ? group(t("Look of the product boxes"), boxLooks(allGrids(), true)) : null, plus, list.some(named_) ? layers(list.filter(named_)) : make("p", { className: "hint", textContent: t("Nothing here yet.") }),
    z !== "Body" ? zoneFields(z) : null,
    z !== "Body" && list.length && site.pages.length > 1 ? word(t(z === "Footer" ? "Put this footer on every page" : "Put this header on every page"), () => sameEverywhere(z), "wide in4") : null].filter(Boolean);
}
// One of the big rows. Only one is unfolded at a time
function mainRow(key, icon, kids) {
  const d = make("details", { className: "main_", open: openMain === key }, make("summary", { innerHTML: svg(icon) }, make("span", { textContent: t(key === "Page" ? "Pages" : key) }), make("i", { className: "tip", innerHTML: svg("down") })));
  const fill = () => { if (d.childElementCount < 2) d.append(make("div", { className: "in_" }, ...kids())); };
  if (d.open) fill();
  d.firstChild.addEventListener("click", fill);
  d.addEventListener("toggle", () => { if (!d.isConnected) return; if (ZONES.includes(key)) setTimeout(() => (openMain === key ? showZone(key) : drawOver())); if (key === "Draw_" ? !d.open : d.open) stopInk(false); if (d.open) { openMain = key; $("side").querySelectorAll(".main_[open]").forEach((o) => { if (o !== d) o.open = false; }); } else if (openMain === key) openMain = null; });
  return d;
}
let sheetUp = false; // on a phone, the settings of what is selected are folded until they are asked for
const SHORT = { "Image_": "Images", "Shop parts": "Shop", "Products_": "Products_" };
// On a phone, a list that is unfolded comes to the top of the panel: what is inside is seen
$("side").addEventListener("click", (e) => { const row = e.target.closest(".sheet_ summary"); if (!row || !isPhone()) return; setTimeout(() => { const box = row.closest(".sheet_"); if (!box || !row.parentElement.open) return; box.scrollTo({ top: box.scrollTop + row.getBoundingClientRect().top - box.getBoundingClientRect().top - (box.querySelector(":scope>.head")?.offsetHeight || 0), behavior: "smooth" }); }, 80); });
let dockAt = 0, dockBar = null; // the tools at the bottom slide under the finger, and stay where they were
function phoneHome() {
  const rows = [...ZONES.map((z) => [z, ZONE_ICON[z], () => zoneRows(z)]), ["Page", "slot", pageRows], ["Insert_", "more", () => INSERT.slice(2).map(partRow)], ["Layers", "layers", layerRows], ...ROWS.map(([title, icon, ...list]) => [title, icon, () => list.map(partRow)]), ["Draw_", "draw_", drawRows], ["Animation", "motion", motionRows], ["Links", "link", linkRows], ["Products_", "bag", productRows]], open = rows.find(([k]) => k === openMain);
  const pull = open && make("div", { className: "head" }, make("h2", { textContent: t(open[0]) }), iconButton("down", t("Close"), () => { openMain = null; drawSide(); }));
  return [open ? make("div", { className: "sheet_" }, pull, make("div", { className: "in_" }, ...open[2]())) : null,
    (dockBar = make("nav", { className: "dock", onscroll: (e) => { dockAt = e.target.scrollLeft; } }, ...rows.map(([k, icon]) => { const b = make("button", { type: "button", innerHTML: svg(icon), ariaPressed: String(k === openMain) }, make("span", { textContent: t(SHORT[k] || k) })); b.addEventListener("click", () => { if (openMain === "Draw_") stopInk(false); openMain = openMain === k ? null : k; drawSide(); }); return b; }))), (requestAnimationFrame(() => { const on = dockBar.querySelector("[aria-pressed=true]"); dockBar.scrollLeft = dockAt; if (on) dockBar.scrollLeft = on.offsetLeft - dockBar.offsetLeft - (dockBar.clientWidth - on.offsetWidth) / 2; }), null)].filter(Boolean);
}
function home() {
  if (inStudio()) return studioSide();
  if (isPhone()) return phoneHome();
  return [...ZONES.map((z) => mainRow(z, ZONE_ICON[z], () => zoneRows(z))), make("div", { className: "gap_" }), mainRow("Page", "slot", pageRows), mainRow("Insert_", "more", () => INSERT.slice(2).map(partRow)), mainRow("Layers", "layers", layerRows), ...ROWS.map(([title, icon, ...rows]) => mainRow(title, icon, () => rows.map(partRow))), mainRow("Draw_", "draw_", drawRows), mainRow("Animation", "motion", motionRows),
    mainRow("Links", "link", linkRows), mainRow("Products_", "bag", productRows)];
}
const freeName = () => { let n = 1, name = t("New page"); while (site.pages.some((q) => q.name === name)) name = `${t("New page")} ${++n}`; return name; };
const openPage = (i) => { closeMove(); stopInk(false); if (editing) stopEdit(); keep(); site.now = i; chosen = []; inner = null; drawPage(); drawTabs(); drawSide(); desk.scrollTop = 0; settled(); };
function addNewPage() { // with the header of this one; its name is ready to be written
  if (editing) stopEdit(); askName(t("Add a page"), freeName(), t("Add"), (name) => { pageFrom(name); openMain = "Page"; openPage(site.pages.length - 1); keep(); });
}
// The name of a page, in a small window: for a new page, or with a second click on its name at the top
function askName(title, now, go, then) {
  const i = make("input", { value: now, maxLength: 24, ariaLabel: t("Name of the page"), autocomplete: "off", enterKeyHint: "done" }), no = make("button", { type: "button", textContent: t("Cancel") }), yes = make("button", { className: "dark", textContent: go }), box = make("dialog", { className: "ask askname_" }, make("form", {}, make("h2", { textContent: title }), make("label", {}, make("span", { textContent: t("Name of the page") }), i), make("div", { className: "two_" }, no, yes)));
  document.body.append(box); box.addEventListener("keydown", (e) => e.stopPropagation()); no.addEventListener("click", () => box.close()); box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); box.addEventListener("close", () => box.remove());
  box.firstChild.addEventListener("submit", (e) => { e.preventDefault(); const v = i.value.trim(); if (!v) return i.focus(); box.close(); then(v.slice(0, 24)); }); box.showModal(); i.focus(); i.select();
}
const renamePage = (q) => askName(t("Rename the page"), q.name, t("Save_"), (v) => { q.name = v; keep(); drawTabs(); drawSide(); });
// A question before something is deleted. Gives true for Delete
function sure(title, more) {
  const no = make("button", { type: "button", textContent: t("Cancel") }), yes = make("button", { type: "button", className: "red", textContent: t("Delete") }), box = make("dialog", { className: "ask" }, make("h2", { textContent: title }), make("p", { textContent: more }), make("div", { className: "two_" }, no, yes));
  document.body.append(box); box.addEventListener("keydown", (e) => e.stopPropagation()); no.addEventListener("click", () => box.close()); yes.addEventListener("click", () => box.close("yes")); box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  box.showModal(); no.focus(); return new Promise((done) => box.addEventListener("close", () => { box.remove(); done(box.returnValue === "yes"); }, { once: true }));
}
async function deletePage(n) { // the page that is open, or the one of the cross at the top
  const here = page(), g = typeof n === "number" ? site.pages[n] : here, to = `#${g.id}`; if (!(await sure(t("Delete the page {page}?", { page: g.name }), t("Everything on this page will be deleted.")))) return;
  const i = site.pages.indexOf(g); if (i < 0 || site.pages.length < 2) return; site.pages.splice(i, 1);
  site.pages.forEach((q) => q.items.forEach((p) => { if (p.go === to) p.go = ""; sideFlat(p.menu || []).forEach((m) => { if (m.go === to) m.go = ""; }); })); // nothing goes to it any more
  sideFlat(site.side?.links || []).forEach((m) => { if (m.go === to) m.go = ""; });
  openPage(g === here ? Math.max(0, i - 1) : site.pages.indexOf(here)); keep(); say(t("The page is deleted. The arrow at the top brings it back."));
}
function pageRows() {
  const list = make("div", { className: "pagelist_" }, ...site.pages.map((q, i) => { if (q.role === "studio") return ""; const b = make("button", { type: "button", innerHTML: svg("slot") }, make("span", { textContent: q.name })); if (i === site.now) b.setAttribute("aria-current", "page"); b.addEventListener("click", () => openPage(i)); return b; }));
  return [group(t("Pages"), list, word(t("Add a page"), addNewPage, "wide dark")), make("section", { className: "group bgrow_" }, make("h3", { textContent: t("Page colour") }), ...bgFields()), group("", row(t("Page name"), change(make("input", { value: page().name, maxLength: 24, className: "pagename_" }), (v) => { page().name = v || t("Page"); drawTabs(); const b = $("side").querySelector(".pagelist_ [aria-current] span"); if (b) b.textContent = page().name; keepSoon(); })),
    slide(t("Page height"), page().h, 400, 12000, 10, (v) => { if (page().free) { zoneSize("Body", v - page().free.head - page().free.foot); return keepSoon(); } page().h = v; setZoom(); keepSoon(); }, 30000),
    site.pages.length > 1 ? word(t("Delete this page"), deletePage, "wide red") : null)];
}
// When something is selected, only its own settings are shown
function chosenSide(list) {
  const q = inner?.product && productOf(inner.product), name = inner?.tx ? t("Text") : q ? q.name : list.length === 1 ? (inner?.look !== undefined ? `${t("Model")} ${inner.look + 1}` : nameOf(list[0])) : t("{n} parts selected", { n: list.length });
  const back = () => { if (inner) { inner = null; drawOver(); drawSide(); } else choose([]); };
  if (isPhone()) {
    const more = iconButton(sheetUp ? "down" : "up", t("More options"), () => { sheetUp = !sheetUp; drawSide(); });
    return [make("div", { className: "sheet_" }, make("div", { className: "head" }, iconButton("back", t("Back"), back), make("h2", { textContent: name }), more), ...(sheetUp ? settings(list) : []))];
  }
  return [make("div", { className: "head" }, iconButton("back", t("Back"), back), make("h2", { textContent: name })), ...settings(list)];
}
function everywhere(key, v) { site.pages.forEach((q) => q.items.forEach((p) => { if (p.f1) p[key] = v; })); needFont(v); redrawAll(); keepSoon(); }
const select = (list, now, then) => { const s = make("select", {}, ...list.map(([v, l]) => make("option", { value: v, textContent: t(l) }))); s.value = now; s.addEventListener("change", () => then(s.value)); return s; };
function fontRow(label, now, set) { const f = word(now, () => { fontsOpen = { now, set: (v) => { fontsOpen.now = v; set(v); } }; drawSide(); }, "font"); needFont(now); f.style.fontFamily = family(now); return rowOf(label, f); }
const change = (input, then) => { input.addEventListener("input", () => then(input.value)); return input; };
const nameOf = (p) => { if (p.k === "text") { const d = make("div", { innerHTML: p.html }); return d.textContent.trim().slice(0, 40) || t("Text"); } return p.k === "slot" ? t(p.label) : p.k === "album" && !(p.sl && p.look === "swipe") ? t("Images") : t(titleOf(p)); };
function layers(list) {
  return make("div", { className: "layers" }, ...list.map((p) => {
    const b = make("button", { type: "button", innerHTML: svg(p.lock ? "lock" : p.k) }, make("span", { textContent: nameOf(p) }));
    b.addEventListener("click", () => { choose([p.id]); if (MINI.on) return MINI.show([p]); desk.scrollTo({ top: (p.y + p.h / 2) * zoom - desk.clientHeight / 2, behavior: "smooth" }); });
    b.addEventListener("pointerenter", () => nodeOf(p.id)?.classList.add("lit")); b.addEventListener("pointerleave", () => nodeOf(p.id)?.classList.remove("lit"));
    return b;
  }));
}

// ---------- Products ----------
function photoBox(label, photo, then, gone, media = (m) => then(photoOf(m)), person = false) {
  const b = make("button", { type: "button", className: "photo_", title: t(label) }, pic(photo, ""), make("small", { textContent: t(label) }));
  if (!photo?.key) b.firstChild.innerHTML = svg("more");
  const own_ = Boolean(photo?.key?.startsWith("templates/")); // one of the pictures of the template: a click changes it
  // An empty place asks for a photo; a photo opens big, to zoom it or change it
  const other = () => pick("image", media, true, person); b.addEventListener("click", () => (photo?.key && !photo.vid && !own_ ? retouch(photo, true, person, other) : other()));
  b.addEventListener("dragover", (e) => e.preventDefault());
  b.addEventListener("drop", async (e) => { e.preventDefault(); const f = e.dataTransfer.files[0], m = f && (await takeFile(f, "image", true, person)); if (m) media(m); });
  if (!photo?.key) return b;
  const x = iconButton("bin", t("Delete"), gone); x.classList.add("off");
  const pen = iconButton("brush", t("Zoom and touch up"), () => retouch(photo, true, person, other)); pen.classList.add("off", "pen_");
  return make("div", { className: "boxed" }, b, photo.vid || own_ ? "" : pen, x);
}
// The price, the new price and how much less: changing one changes the others
function priceFields(q, show) {
  const price = number(q.price, (v) => { q.price = v; after("price"); }, { min: 0 }), sale = number(q.sale || 0, () => {}, { min: 0 }), off = number(onSale(q) ? offOf(q) : 0, () => {}, { min: 0, max: 99 });
  if (!q.sale) sale.value = ""; if (!onSale(q)) off.value = ""; sale.placeholder = off.placeholder = "–";
  const after = (from) => { if (from !== "off") off.value = onSale(q) ? offOf(q) : ""; if (from !== "sale" && from !== "price") sale.value = q.sale || ""; show(); };
  sale.addEventListener("input", () => { const v = parseFloat(sale.value); if (v > 0) q.sale = v; else delete q.sale; after("sale"); });
  off.addEventListener("input", () => { const v = clamp(parseFloat(off.value) || 0, 0, 99); if (v) q.sale = cents(q.price * (1 - v / 100)); else delete q.sale; after("off"); });
  [price, sale, off].forEach((i) => i.addEventListener("keydown", (e) => e.stopPropagation()));
  if (isOff(q, "sale")) return [[`${t("Price")} (DT)`, price]];
  return [[`${t("Price")} (DT)`, price], [t("Discounted price"), sale], [t("Discount %"), off]];
}
// Finished: the whole product, or some of its sizes. Nothing closes: only the switches change
function soldDone(q) {
  redrawAll(); keep();
  document.querySelectorAll(`[data-sold="${q.id}"]`).forEach((b) => b.setAttribute("aria-checked", String(Boolean(q.sold))));
  document.querySelectorAll(`[data-outs="${q.id}"] button`).forEach((b) => b.setAttribute("aria-pressed", String(isOut(q, b.textContent))));
}
function soldSwitch(q) { const b = onOff(t("Sold out"), q.sold, () => { if (q.sold) delete q.sold; else q.sold = 1; soldDone(q); }); b.dataset.sold = q.id; return b; }
function outChips(q) {
  return q.sizes.map((s) => { const b = make("button", { type: "button", textContent: s, ariaPressed: String(isOut(q, s)) }); b.addEventListener("click", () => { q.out = isOut(q, s) ? q.out.filter((x) => x !== s) : [...(q.out || []), s]; if (!q.out.length) delete q.out; soldDone(q); }); return b; });
}
function outSizes(q) { const list = make("div", {}, ...outChips(q)); list.dataset.outs = q.id; return make("div", { className: "outs_", hidden: !q.sizes.length }, make("span", { textContent: t("Sold out sizes (click the ones you no longer have)") }), list); }
// ---------- Many photos, colours and other choices of a product ----------
const freeShot = (q) => { let i = 0; while (shotOf(q, shotKey(i))?.key) i++; return shotKey(i); };
const shotsOf = (q) => [0, 1, 2, ...(q.more || []).map((_, i) => i + 3)].map((i) => ({ i, k: shotKey(i), s: shotOf(q, shotKey(i)) })).filter((x) => x.s?.key);
// The photos of a product: Image 1, Image 2... There is always an empty place after the last one, so that people can keep adding
function tidyShots(q, without) { // one after the other, with no hole; the choices linked to a photo follow it
  const all = shotsOf(q).filter((x) => x.k !== without), to = Object.fromEntries(all.map((x, i) => [x.k, shotKey(i)])); delete q.front; delete q.back; delete q.side; delete q.more; all.forEach((x, i) => putShot(q, shotKey(i), x.s));
  (q.vars || []).forEach((v) => v.list.forEach((o) => { if (o.go && o.go[0] !== "#") o.go = to[o.go] || ""; }));
}
function inkAt(r, node) { // the colour that can be read on what is under this place
  for (const x of document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)) { if (node.contains(x) || !art.contains(x)) continue; const c = getComputedStyle(x).backgroundColor.match(/[\d.]+/g).map(Number); if (c.length > 3 && c[3] < 0.5) continue; return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 140 ? "#15181a" : "#ffffff"; }
  return "#15181a";
}
function moveShot(q, from, to) { // a photo is pulled to another place
  tidyShots(q); const all = shotsOf(q), order_ = all.map((x) => x.k), was = all.map((x) => x.s); if (!was[from]) return; to = Math.min(to, was.length - 1); if (from === to) return;
  const [s] = was.splice(from, 1), [k] = order_.splice(from, 1); was.splice(to, 0, s); order_.splice(to, 0, k); was.forEach((x, i) => putShot(q, shotKey(i), x));
  const now = Object.fromEntries(order_.map((x, i) => [x, shotKey(i)])); (q.vars || []).forEach((v) => v.list.forEach((o) => { if (o.go && o.go[0] !== "#") o.go = now[o.go] || ""; }));
}
// Tiles that change place when they are pulled. can(i): this one can be pulled. drop(from, to)
function sortable(tiles, can, drop) {
  tiles.forEach((tile, from) => {
    if (!can(from)) return; tile.classList.add("pull_"); tile.addEventListener("dragstart", (e) => e.preventDefault());
    tile.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest(".off")) return; let ghost = null, to = from; const at = (m) => tiles.findIndex((x) => { const r = x.getBoundingClientRect(); return m.clientX >= r.left - 4 && m.clientX <= r.right + 4 && m.clientY >= r.top - 4 && m.clientY <= r.bottom + 4; });
      const go = (m) => { if (!ghost) { if (Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 6) return; const r = tile.getBoundingClientRect(); ghost = tile.querySelector("img")?.cloneNode() || make("i"); ghost.className = "tileghost_"; ghost.style.cssText = `width:${r.width}px;height:${r.width}px`; document.body.append(ghost); tile.classList.add("lifted_"); } ghost.style.translate = `${m.clientX}px ${m.clientY}px`; const i = at(m); if (i > -1) to = i; tiles.forEach((x, k) => x.classList.toggle("here_", k === to && to !== from)); };
      const stop = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", stop); removeEventListener("pointercancel", stop); if (!ghost) return; ghost.remove(); tiles.forEach((x) => x.classList.remove("here_", "lifted_")); addEventListener("click", (c) => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true }); setTimeout(() => { if (to !== from) drop(from, to); }); };
      addEventListener("pointermove", go); addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
    });
  });
  return tiles;
}
// The square with a +: one more empty place
const plusTile = (then) => { const b = make("button", { type: "button", className: "photo_ plus1_", title: t("Add a place"), ariaLabel: t("Add a place") }, make("div", { className: "hole", innerHTML: svg("more") }), make("small", { textContent: t("Add") })); b.addEventListener("click", then); return b; };
const placesOf = (q) => Math.max(2, shotsOf(q).length, q.slots || 0);
function morePlaces(q, n = 1) { q.slots = Math.min(200, placesOf(q) + n); redrawAll(); keep(); refresh(); }
function photoPlaces(q, lit) {
  const all = shotsOf(q), after = () => { redrawAll(); keep(); refresh(); }, n = placesOf(q);
  const tiles = Array.from({ length: n }, (_, i) => {
    const x = all[i], b = photoBox(shotName(i), x?.s, (v) => { tidyShots(q); putShot(q, x ? shotKey(i) : freeShot(q), v); after(); }, x ? () => { q.slots = n; tidyShots(q, x.k); if (inner) inner.photo = undefined; after(); } : null); if (x && lit === x.k) b.classList.add("lit_"); if (x) return b;
    b.querySelector(".hole").innerHTML = svg("image"); if (n <= 2) return b; const bin = iconButton("bin", t("Delete"), () => { q.slots = n - 1; after(); }); bin.classList.add("off"); return make("div", { className: "boxed" }, b, bin); // an empty place: it can go away
  });
  return [...sortable(tiles, (i) => Boolean(all[i]), (from, to) => { moveShot(q, from, to); if (inner) inner.photo = undefined; after(); }), plusTile(() => morePlaces(q))];
}
function manyShots(q) { pickMany((m) => { putShot(q, freeShot(q), photoOf(m)); redrawAll(); keep(); refresh(); }, true); }
const manyButton = (then, label = "Add several photos", cls = "say_") => { const b = make("button", { type: "button", className: cls, innerHTML: svg("image") }, t(label)); b.addEventListener("click", then); return b; };
function moreShots(q) { // the photos after front, back and side
  const list = shotsOf(q).filter((x) => x.i > 2);
  return make("div", { className: "mores_" }, list.length ? make("div", { className: "trio" }, ...list.map(({ i, k, s }) => photoBox(`${i + 1}`, s, (v) => { putShot(q, k, v); redrawAll(); keep(); drawSide(); }, () => { putShot(q, k, null); redrawAll(); keep(); drawSide(); }))) : null, manyButton(() => manyShots(q), "Add several photos", "wide shots_"));
}
const HUES = [["Black", "#15181a"], ["White", "#ffffff"], ["Red", "#c0262d"], ["Blue", "#2f5fa8"], ["Beige", "#d9c7ae"], ["Green", "#3f6b4f"], ["Grey", "#9a9da0"], ["Pink", "#e7a9b8"], ["Brown", "#6b4a35"], ["Yellow", "#e9c84a"]];
// The rope takes as many products as wanted: one by one, or many photos at once (each photo is a product)
function moreOnRope(p, v) {
  const list = productsOf(p);
  if (v < list.length) p.ids = list.slice(0, v).map((x) => x.id);
  else { let next = site.products.find((x) => !list.includes(x)); if (!next) site.products.push((next = newProduct(site.products.length + 1))); if (p.k === "plates") { next.sizes = []; state[p.id] = list.length; } if (p.ids !== "all") p.ids = [...list.map((x) => x.id), next.id]; }
  inner = inner?.product && productsOf(p).some((x) => x.id === inner.product) ? { id: p.id, product: inner.product } : null; redrawAll(); keep(); refresh();
}
function manyOnRope(p) { const i_ = p.id; pickMany((m) => { const r_ = get(i_); if (!r_) return; let q = productsOf(r_).find((x) => !hasPhoto(x)); if (!q) { q = newProduct(site.products.length + 1); if (r_.k === "plates") q.sizes = []; site.products.push(q); if (r_.ids !== "all") r_.ids = [...productsOf(r_).map((x) => x.id), q.id]; } q.front = photoOf(m); redrawAll(); keep(); refresh(); }, true); }
// The ingredients of a dish: a photo and a name each, as many as wanted
const newIng = (q, m) => { q.ing = [...(q.ing || [])]; const free = m && q.ing.find((x) => !x.photo?.key), x = free || { n: "" }; if (m) x.photo = photoOf(m); if (!free) q.ing.push(x); };
function ingCells(q, after) {
  return (q.ing || []).map((x, i) => { const n = change(make("input", { value: x.n, placeholder: t("Ingredient"), maxLength: 30, ariaLabel: t("Ingredient") }), (v) => { x.n = v; redrawAll(); keepSoon(); }); n.addEventListener("keydown", (e) => e.stopPropagation());
    const face = photoBox("Photo", x.photo, (v) => { x.photo = v; after(); }, () => { delete x.photo; after(); }); face.querySelectorAll("small").forEach((e) => e.remove());
    return make("div", { className: "ing_" }, face, n, iconButton("bin", t("Delete"), () => { q.ing.splice(i, 1); after(); })); });
}
function ingButtons(q, after) { return make("div", { className: "vnew_ many_" }, word(t("Add an ingredient"), () => { newIng(q); after(); }, "wide"), manyButton(() => pickMany((m) => { newIng(q, m); after(); }, true), "Add several photos", "wide shots_")); }
const ingBar = (q) => { const after = () => { redrawAll(); keep(); refresh(); }; return make("div", { className: "ingbar_" }, make("span", { className: "lab_", textContent: t("Ingredients") }), make("div", { className: "ingrow_" }, ...ingCells(q, after)), ingButtons(q, after)); };
// ---------- The menu on the side: its logo, its links and its buttons ----------
const burgerOf = (g) => g.items.find((p) => p.k === "burger");
// The header becomes three lines: its links go in the menu on the side, on every page
const bareLine = (m) => ({ name: m.name, go: m.go || "", ...(m.sub?.length ? { sub: m.sub.map(bareLine) } : {}) });
function sideHeader() {
  const S = (site.side ??= sideStart()), said = (p) => p.html.replace(/<[^>]*>/g, "").trim(), put = (name, go, menu) => { if (name && !S.links.some((l) => l.name === name)) S.links.push({ name, go: go || "", ...(menu?.length ? { sub: menu.map(bareLine) } : {}) }); };
  site.pages.forEach((g) => {
    if (burgerOf(g) || g.items.some((p) => p.k === "dish" && p.y < 20)) return; const head = inZone("Header", g), texts = head.filter((p) => p.k === "text"), name = texts.filter((p) => !p.sl).sort((a, b) => b.size - a.size)[0], links = texts.filter((p) => p !== name && p.size < 26 && p.h < 60), bag = head.find((p) => p.k === "bag"), mid = bag || name, st = shopStyle();
    const was = { links: structuredClone(links), name: name?.id, x: name?.x }, again_ = g.lines_was; delete g.lines_was;
    links.sort((a, b) => a.x - b.x).forEach((p) => { put(said(p), p.go, p.menu); }); g.items = g.items.filter((p) => !links.includes(p));
    g.items.push({ ...base("burger", 34, mid ? Math.max(0, Math.round(mid.y + mid.h / 2 - 22)) : 14, 44, 44), ...st, c1: links[0]?.color || name?.color || bag?.c1 || st.c1 || "#15181a", ...(head.some((p) => p.hdr) ? { hdr: 1 } : {}), ...(again_ || {}) }); g.side_was = { ...was, b: g.items.at(-1).id };
    if (name && name.x < 90) name.x = 96;
  });
  drawPage(); keep(); drawSide(); say(t("The links are in the menu on the side now."));
}
// Off: the links come back in the header as they were, on every page
function sideOff() {
  site.pages.forEach((g) => {
    const b = burgerOf(g), was = g.side_was; delete g.side_was; if (!b) return; g.items = g.items.filter((p) => p !== b); g.lines_was = structuredClone(b);
    if (was?.b === b.id) { g.items.push(...was.links); const n = g.items.find((p) => p.id === was.name); if (n && n.x === 96) n.x = was.x; return; }
    const name = inZone("Header", g).filter((p) => p.k === "text").sort((a, c) => c.size - a.size)[0], S = site.side || sideStart(), end = name && name.x > 300 ? name.x - 24 : 640; let x = b.x; if (name && name.x < 300) x = name.x + (name.w || 160) + 48;
    for (const l of sideLinks(S).filter((l) => !l.med && !l.head && !l.txt && l.go !== `#${g.id}`).slice(0, 4)) { const w = Math.round(l.name.length * 9 + 8); if (x + w > Math.max(end, x)) break; g.items.push({ ...base("text", x, Math.round(b.y + b.h / 2 - 11), w, 22), ...plain, font: b.f2 || "Inter", size: 16, weight: 400, color: b.c1 || "#15181a", html: escapeText(l.name), auto: 1, sl: 1, go: l.go || "", ...(l.sub?.length ? { menu: l.sub.map(bareLine), mid: newId() } : {}), ...(b.hdr ? { hdr: 1 } : {}) }); x += w + 28; }
  });
  drawPage(); keep(); drawSide(); say(t("The links are back in the header."));
}
const hasMenu = () => site.pages.some((g) => g.items.some((p) => p.k === "plates" || p.k === "dish"));
const ingFields = (q) => { const after = () => { redrawAll(); keep(); drawSide(); }; return make("div", {}, make("span", { className: "vtitle_", textContent: t("Ingredients") }), make("div", { className: "ingcol_" }, ...ingCells(q, after)), ingButtons(q, after)); };
const priceBar = (q) => { const b = make("div", { className: "bar_ pricebar_" }, ...priceFields(q, () => { redrawAll(); keepSoon(); }).map(([l, i]) => make("label", {}, l, i)), ...(isOff(q, "sold") ? [] : [soldSwitch(q)]), outSizes(q)); b.addEventListener("change", () => drawSide()); return b; };
// ---------- What a product has: each thing can be removed when it is not needed, and put back with what was in it ----------
const PIECES = { sale: "Discounted price", text: "Text", cat: "Category", sold: "Sold out", sizes: "Sizes", finder: "Height and weight sliders", ing: "Ingredients", vars: "Colours and other choices", weight: "Weight", info: "Other details" };
const isOff = (q, k) => Boolean(q.off?.includes(k));
function putOff(q, k) {
  if (isOff(q, k)) return; q.off = [...(q.off || []), k]; const kept = (q.kept ??= {});
  if (k === "sizes") { kept.sizes = q.sizes; kept.out = q.out; q.sizes = []; delete q.out; } else if (k === "finder") return; else { const f = k === "vars" ? "vars" : k; if (q[f] !== undefined) kept[f] = q[f]; if (f === "text") q.text = ""; else delete q[f]; }
}
function putBack(q, k) {
  if (!isOff(q, k)) return; q.off = q.off.filter((x) => x !== k); if (!q.off.length) delete q.off; const kept = q.kept || {};
  if (k === "sizes") { q.sizes = kept.sizes?.length ? kept.sizes : [...SIZES]; if (kept.out) q.out = kept.out; delete kept.sizes; delete kept.out; } else if (kept[k] !== undefined) { q[k] = kept[k]; delete kept[k]; }
}
// What the window of a product shows: each thing is put or taken away with one click
const SHOWN = [["sizes", "Sizes"], ["vars", "Colours"], ["text", "Description"], ["weight", "Weight"], ["ing", "Ingredients"], ["info", "Other details"], ["more", "More images"]];
const pieceOn = (q, k) => (k === "sizes" ? q.sizes.length > 0 : k === "more" ? shotsOf(q).length > 1 : k === "weight" ? q.weight !== undefined && !isOff(q, k) : k === "text" ? Boolean(q.text) : Boolean(q[k]?.length));
function putPiece(q, k, on) {
  if (!on) { if (k === "vars" || k === "ing" || k === "info" || k === "weight" || k === "text" || k === "sizes") putOff(q, k); return; }
  putBack(q, k); if (pieceOn(q, k)) return;
  if (k === "sizes") q.sizes = [...SIZES]; if (k === "text") q.text = t("Write one sentence here."); if (k === "weight") q.weight = "250 g"; if (k === "ing") q.ing = [{ n: "" }, { n: "" }, { n: "" }]; if (k === "info") q.info = [{ n: "", v: "" }];
  if (k === "vars") q.vars = [{ id: newId(), n: t("Colour"), c: 1, list: [{ n: t("Black"), hex: "#15181a", go: q.front?.key ? "front" : "" }, { n: t("White"), hex: "#ffffff", go: "" }] }];
}
function shownBar(p, q) { // in the small window and in the side bar
  const done = () => { redrawAll(); keep(); $("pop").dataset.key = ""; refresh(); }, box = make("div", { className: "shown_" }, make("span", { className: "vtitle_", textContent: t("In its window") }));
  box.append(make("div", {}, ...SHOWN.map(([k, l]) => { const on = pieceOn(q, k), b = make("button", { type: "button", ariaPressed: String(on), innerHTML: svg(k === "more" ? "image" : on ? "shut" : "more") }, make("span", { textContent: t(l) })); b.addEventListener("click", () => { if (k === "more") return manyShots(q); putPiece(q, k, !on); done(); if (!on) requestAnimationFrame(() => { const e = $("side").querySelector(`[data-piece="${k}"]`); e?.scrollIntoView({ block: "center", behavior: "smooth" }); e?.animate([{ background: "#FFD8B5" }, { background: "transparent" }], { duration: 1400 }); }); }); return b; })));
  const see = make("button", { type: "button", className: "say_", innerHTML: svg("eye") }, t("See the window")); see.addEventListener("click", () => { openShow(site.now); $("show").querySelector(`[data-id="${p.id}"]`)?.scrollIntoView({ block: "center" }); shopWindow(p, q, windowOf(p)); });
  const same = word(t("The same on all the products"), () => { productsOf(p).forEach((x) => { if (x !== q) SHOWN.forEach(([k]) => { if (k === "more") return; const on = pieceOn(q, k); if (on !== pieceOn(x, k)) putPiece(x, k, on); if (on && k === "sizes") x.sizes = [...q.sizes]; }); }); done(); say(t("All the products are the same now.")); }, "say_");
  box.append(make("div", { className: "shownrow_" }, see, productsOf(p).length > 1 ? same : null)); return box;
}
function infoFields(q) { // lines of your own: a name, what it says, and an image if you want
  const done = () => { redrawAll(); keep(); drawSide(); }, typed = (x, k, holder) => change(make("input", { value: x[k] || "", placeholder: t(holder), maxLength: k === "n" ? 40 : 200, ariaLabel: t(holder) }), (v) => { x[k] = v; keepSoon(); });
  return make("div", { className: "infos_" }, make("span", { className: "vtitle_", textContent: t("Other details") }), ...(q.info || []).map((x, i) => make("div", { className: "info_" }, photoBox("", x.photo, (v) => { x.photo = v; done(); }, () => { delete x.photo; done(); }), make("div", {}, typed(x, "n", "Material, origin, care…"), typed(x, "v", "What it says")), iconButton("bin", t("Delete"), () => { q.info.splice(i, 1); if (!q.info.length) delete q.info; done(); }))), word(t("Add a line"), () => { q.info = [...(q.info || []), { n: "", v: "" }]; done(); }, "wide"));
}
const offDone = () => { redrawAll(); keep(); refresh(); };
function pieceOf(q, k, face) {
  if (isOff(q, k)) return null; const x = iconButton("shut", `${t("Remove")}: ${t(PIECES[k])}`, () => { putOff(q, k); offDone(); }); x.classList.add("rm_");
  const box = make("div", { className: "piece_" }, face(), x); box.dataset.piece = k; return box;
}
function offRow(q) { // what was removed, to put it back; and the same thing on every product
  const off = (q.off || []).filter((k) => PIECES[k] && (k !== "finder" || !isOff(q, "sizes"))), same = site.products.every((x) => Object.keys(PIECES).every((k) => isOff(x, k) === isOff(q, k)));
  return make("div", { className: "offs_" }, off.length ? make("span", { textContent: t("Removed (click to put it back)") }) : null, off.length ? make("div", {}, ...off.map((k) => { const b = make("button", { type: "button", innerHTML: svg("more") }, make("span", { textContent: t(PIECES[k]) })); b.addEventListener("click", () => { putBack(q, k); offDone(); }); return b; })) : null,
    site.products.length > 1 && !same ? word(t("Do the same on all the products"), () => { site.products.forEach((x) => { if (x !== q) Object.keys(PIECES).forEach((k) => (isOff(q, k) ? putOff(x, k) : putBack(x, k))); }); site.off = newOff = [...(q.off || [])]; offDone(); say(t("All the products are the same now.")); }, "wide") : null);
}
function productFields(q, on) {
  const show = () => { redrawAll(); keepSoon(); };
  const box = (label, key) => photoBox(label, q[key], (v) => { q[key] = v; redrawAll(); keep(); drawSide(); }, () => { delete q[key]; redrawAll(); keep(); drawSide(); });
  const pricesOf_ = priceFields(q, show);
  const area = make("textarea", { value: q.text || "", rows: 2 }); area.addEventListener("input", () => { q.text = area.value; show(); });
  const part_ = (title, ...kids) => { const l = kids.flat().filter(Boolean); return l.length ? make("section", { className: "pf_" }, title ? make("h4", { textContent: t(title) }) : null, ...l) : null; };
  const white_ = ["front", "back", "side"].map((k) => q[k]).filter((o) => o?.cut), typed = (k, label, max) => pieceOf(q, k, () => row(t(label), change(make("input", { value: q[k] || "", maxLength: max, placeholder: k === "weight" ? "250 g" : "" }), (v) => { q[k] = v; show(); })));
  return [make("div", { className: "pform_" }, ["scene", "rope", "plates"].includes(on) && parts()[0]?.k === on ? shownBar(parts()[0], q) : null,
    on === "scene" && /^(tv|trip)/.test(parts()[0]?.sc) ? part_("", colour(t("Colour behind this product"), q.cell || "#7fb7ae", (v) => { q.cell = v; show(); })) : null,
    part_("Images", make("div", { className: "trio" }, ...photoPlaces(q)),
      make("p", { className: "hint", textContent: t(on === "rope" ? (q.front && q.side ? "2 images: the clothes turn." : "2 images, 1080 × 1080: the front, then the side or the back. With only one, the clothes don’t turn.") : on === "grid" ? "Images 1080 × 1080. Image 2 shows when the mouse is on it." : "Images 1080 × 1080.") }),
      manyButton(() => manyShots(q), "Add several photos", "wide shots_"), white_.length ? whiteToggle(white_, () => { redrawAll(); keep(); }) : null, site.pages.some((g) => g.items.some(isBookNow)) ? bookFields(q) : null),
    part_("Name and price", row(t("Name"), change(make("input", { value: q.name, maxLength: 60 }), (v) => { q.name = v; show(); })),
      make("div", { className: "pprice_" }, row(...pricesOf_[0]), pieceOf(q, "sale", () => make("div", {}, ...pricesOf_.slice(1).map(([l, i]) => row(l, i))))), pieceOf(q, "sold", () => soldSwitch(q))),
    part_("Description", pieceOf(q, "text", () => row(t("Text"), area)), typed("cat", "Category", 40), q.weight !== undefined ? typed("weight", "Weight", 30) : null, q.info?.length ? pieceOf(q, "info", () => infoFields(q)) : null),
    isOff(q, "sizes") ? null : part_("Sizes", pieceOf(q, "sizes", () => make("div", {}, sizeBoxes(q), outSizes(q))), q.sizes.length && site.pages.some((g) => g.items.some((p) => p.k === "buy" && p.finder !== 0)) ? pieceOf(q, "finder", () => make("p", { className: "hint plain_", textContent: t("Sliders for the height and the weight") })) : null),
    isOff(q, "vars") ? null : part_("Colours and other choices", pieceOf(q, "vars", () => varFields(q))),
    q.ing?.length && !isOff(q, "ing") ? part_("Ingredients", pieceOf(q, "ing", () => ingFields(q))) : null,
    part_("Add_", moreRow(q)))];
}
function moreRow(q) { // everything that is not there: one click puts it
  const gone = Object.keys(PIECES).filter((k) => (isOff(q, k) ? k !== "finder" || !isOff(q, "sizes") : ["weight", "ing", "info"].includes(k) && !pieceOn(q, k))), same = site.products.every((x) => Object.keys(PIECES).every((k) => isOff(x, k) === isOff(q, k)));
  return [gone.length ? make("div", { className: "chips_" }, ...gone.map((k) => { const b = make("button", { type: "button", innerHTML: svg("more") }, make("span", { textContent: t(PIECES[k]) })); b.addEventListener("click", () => { putBack(q, k); if (["weight", "ing", "info"].includes(k) && !pieceOn(q, k)) putPiece(q, k, true); offDone(); }); return b; })) : null,
    site.products.length > 1 && !same ? word(t("Do the same on all the products"), () => { site.products.forEach((x) => { if (x !== q) Object.keys(PIECES).forEach((k) => (isOff(q, k) ? putOff(x, k) : putBack(x, k))); }); site.off = newOff = [...(q.off || [])]; offDone(); say(t("All the products are the same now.")); }, "wide") : null];
}
// The white background, cut out or not
// The background of a photo: taken off or put back, when the person wants it
const isCutOut = (o) => Boolean(o.want || (o.cut && o.key !== o.raw));
async function setCutOut(o, on, trim) {
  for (const k of ["frame", "hd", "hdOf", "ai", "real", "want"]) delete o[k];
  if (on) { if (!o.cut && o.cutWas) { [o.cut, o.from] = o.cutWas; delete o.cutWas; } if (o.cut) { o.fine = 6; o.key = o.cut; o.clear = 1; if (o.k === "image") o.fit = "contain"; } else { o.want = 1; o.fine = 0; o.hand = 0; } }
  else { if (o.cut) o.cutWas = [o.cut, o.from || null]; delete o.cut; o.from = null; o.hand = 0; o.key = o.raw; o.fine = 6; o.clear = 0; if (o.k === "image") o.fit = "cover"; }
  if (trim) { const e = await loadPhoto(o.key).catch(() => null); if (e) { const w = e.naturalWidth || e.width, h = e.naturalHeight || e.height; if (w && h) o.ratio = Math.round((w / h) * 1000) / 1000; } }
  items().filter((p) => LIVE[p.k] || p.k === "image").forEach(redraw); keep(); $("pop").dataset.key = ""; refresh(); if (o.want) { cutMarks(); polish(); }
}
const whiteToggle = (list, then) => { list = [list].flat(); return onOff(t("Hide the white background"), list[0].key !== list[0].raw, (v) => { list.forEach((o) => { o.key = v ? o.cut : o.raw; delete o.frame; }); then(); }); };
function moveIn(list, i, by) { const j = i + by; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; }
function productRows() {
  const all = site.products, done = () => { redrawAll(); keep(); drawSide(); };
  return [...productMakers(), all.length ? make("p", { className: "pbyours_", textContent: t("PB_yours") }) : "",
    ...all.map((q, i) => itemRow(q.front, q.name, money(priceOf(q)), openProductRow === q.id, (o) => { if (o) openProductRow = q.id; else if (openProductRow === q.id) openProductRow = null; }, () => [...productFields(q),
      make("div", { className: "tools" }, iconButton("up", t("Move up"), () => { moveIn(all, i, -1); done(); }), iconButton("down", t("Move down"), () => { moveIn(all, i, 1); done(); }), iconButton("copy", t("Duplicate"), () => { const n = { ...structuredClone(q), id: newId() }; all.splice(i + 1, 0, n); openProductRow = n.id; done(); }), iconButton("bin", t("Delete"), () => { all.splice(i, 1); site.pages.forEach((g) => g.items.forEach((p) => { if (Array.isArray(p.ids)) p.ids = p.ids.filter((x) => x !== q.id); p.looks?.forEach((l) => { l.wears = l.wears.filter((x) => x !== q.id); }); [p, ...(p.pages || []).flatMap((g) => g.b)].forEach((x) => { if (x.wears) x.wears = x.wears.filter((i_) => i_ !== q.id); }); })); tidyProducts(); drawPage(); done(); }))])),
    ...(all.length ? [] : [make("p", { className: "hint", textContent: t("No product yet.") })])];
}
function itemRow(photo, name, side, open, mark, kids) {
  const face = pic(photo, ""); face.classList.add("mini");
  const d = make("details", { className: "irow", open }, make("summary", {}, face, make("span", { textContent: name }), make("small", { textContent: side }), make("i", { className: "tip", innerHTML: svg("down") })));
  const fill = () => { if (d.childElementCount < 2) d.append(make("div", { className: "group" }, ...kids())); };
  if (open) fill();
  d.firstChild.addEventListener("click", fill);
  d.addEventListener("toggle", () => { mark(d.open); if (d.open) d.parentElement.querySelectorAll(":scope>.irow[open]").forEach((o) => { if (o !== d) o.open = false; }); });
  return d;
}
// Which products a part shows
function chooser_(p, key, all) {
  const now = () => (p[key] === "all" ? site.products.map((q) => q.id) : p[key] || []), after = () => { redraw(partWith(p)); drawOver(); keep(); drawSide(); };
  const box = make("div", { className: "picks" }, ...site.products.map((q) => { const b = make("button", { type: "button", className: "pickp", title: q.name, ariaPressed: String(now().includes(q.id)) }, pic(q.front, ""), make("span", { textContent: q.name })); b.addEventListener("click", () => { const l = now(); p[key] = l.includes(q.id) ? l.filter((x) => x !== q.id) : [...l, q.id]; after(); }); return b; }));
  const fresh = word(t("New product"), () => { const q = newProduct(site.products.length + 1); site.products.push(q); if (p[key] !== "all") p[key] = [...now(), q.id]; openProductRow = q.id; after(); redrawAll(); });
  return [all ? rowOf(t("Show"), choice([["all", t("All")], ["some", t("Only some")]], p[key] === "all" ? "all" : "some", (v) => { p[key] = v === "all" ? "all" : now(); after(); })) : null, p[key] === "all" && all ? null : box, fresh];
}
const partWith = (x) => (x.k ? x : parts()[0]); // a model belongs to the part that is selected
// ---------- The settings of what is selected: the useful ones first, the rest behind an arrow ----------
function textFields(g) {
  const n = g.now, set = (k, soon = true) => (v) => target()?.set(k, v, soon);
  return group("", fontRow(t("Font"), n.font, set("font", false)), slide(t("Size"), n.size, 6, 400, 1, set("size"), 2000), colour(t("Colour"), n.color, set("color")),
    rowOf(t("Style"), toggle(t("Bold"), n.weight >= 600, (v) => target()?.set("weight", v ? 700 : 400), "<b>B</b>"), toggle(t("Italic"), n.it, (v) => target()?.set("it", v ? 1 : 0), "<i>I</i>"), toggle(t("Underline"), n.ul, (v) => target()?.set("ul", v ? 1 : 0), "<u>U</u>")),
    make("p", { className: "hint", textContent: t("Double-click the text to write.") }));
}
function paintFields(p) { // the same colours in the side bar, and the corners
  const list = elementsOf(p), round_ = (label, k, to) => { const e = nodeOf(p.id)?.querySelector(to); return e ? slide(t(label), p.pt?.[k] ?? Math.min(200, Math.round(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0)), 0, 200, 1, (v) => { p.pt = { ...p.pt, [k]: v }; paintPart(p); keepSoon(); }) : null; };
  if (["scene", "dish", "thanks", "walk", "rope", "plates", "gallery", "buy"].includes(p.k) && !paintFields.seen) { paintFields.seen = 1; openRows.add("paints"); openRows.add("backphoto"); }
  const f = fold("paints", t("Colours of each element"), cardChoice(p), ...PART_GROUPS.flatMap((g) => { const l = list.filter(([, o]) => o.in_ === g); return l.length ? [make("h4", { className: "gname_", textContent: t(g) }), ...l.map(([label, o]) => colour(t(label), o.now, (v) => { o.set(v); if (!v) { $("pop").dataset.key = ""; drawOver(); drawSide(); } }, o.mine))] : []; }));
  const btn = PAINTS[paintsOf(p)].find((x) => x[0] === "btn"), corners = [p.k === "grid" ? round_("Card", "_card", ".tile") : null, p.k === "grid" ? round_("Photo", "_photo", ".art_") : null, ].filter(Boolean), spot_ = btn && insideSpot(p, BTN_.find((x) => nodeOf(p.id)?.querySelector(btn[2])?.matches(x)) || ".none");
  f.addEventListener("change", () => { $("pop").dataset.key = ""; drawOver(); });
  return [list.length ? f : null, corners.length ? fold("rounds", t("Round corners"), ...corners) : null, spot_ ? fold("corners", t("Corners of the button"), cornerFields(spot_)) : null].filter(Boolean);
}
function settings(list) {
  const p = list[0], one = list.length === 1, all = (k) => list.every((q) => q.k === k), out = [], g = target();
  const set = (key, v) => { list.forEach((q) => { q[key] = v; q.k === "text" ? restyle(q) : redraw(q); }); drawOver(); keepSoon(); };
  const setNow = (key, v) => { set(key, v); keep(); drawSide(); };
  const yes = (label, key) => onOff(t(label), p[key] !== 0, (v) => { set(key, v ? 1 : 0); keep(); });
  if (g) out.push(textFields(g));
  if (inner?.tx) { if (one && p.k === "table") out.push(group("", tableBar(p, true))); return out; }
  if (inner?.arrow) return [group(t("Arrow"), ...arrowFields(p), word(t("Delete"), removeInner, "wide red"))];
  if (inner?.product && productOf(inner.product)) return [group("", ...productFields(productOf(inner.product), p.k)), ...(PAINTS[paintsOf(p)] ? paintFields(p) : [])];
  if (inner?.look !== undefined && p.looks?.[inner.look]) return [group("", ...lookFields(p, p.looks[inner.look], inner.look))];
  const move_ = fold("motion", t("Animation"), ...motionFields(list));
  if (one && p.k === "slot") out.push(group(t("Put here"), make("div", { className: "two" }, ...[["text", "Text"], ["image", "Image"], ["video", "Video"], ["album", "Several images"], ["button", "Button"], ["icon", "Icon"], ["box", "Colour block"]].map(([k, l]) => { const b = make("button", { type: "button", className: "part", innerHTML: svg(k === "album" ? "image" : k) }, t(l)); b.addEventListener("click", () => fillSlot(p, k)); return b; })), make("p", { className: "hint", textContent: t("For a photo: 1080 × 1080.") })));
  if (one && p.k === "draw") out.push(inkFields(p));
  if (all("text")) {
    out.push(fold("letters", t("Letters and lines"), slide(t("Thickness"), p.weight, 100, 900, 100, (v) => style("weight", v, true)), slide(t("Letter spacing"), p.ls, -0.2, 1, 0.01, (v) => style("ls", v, true)), slide(t("Line height"), p.lh, 0.6, 3, 0.05, (v) => style("lh", v, true)), rowOf(t("Capitals"), toggle(t("Capitals"), p.up, (v) => style("up", v ? 1 : 0), "AA")),
      one ? word(t("Separate the letters"), () => separate(p)) : null));
    out.push(fold("back", t("Background"), colour(t("Colour"), list.every(aloneBtn) ? buttonFill(list).now : p.bg, (v) => { list.every(aloneBtn) ? buttonFill(list).set(v) : style("bg", v, true); $("pop").dataset.key = ""; }, true), slide(t("Inner space"), p.pad, 0, 80, 1, (v) => style("pad", v, true))));
    if (cornerSpot(list)) out.push(fold("corners", t("Corners"), cornerBar(list)));
  }
  if (["text", "image", "video"].some(all) || (list.length && list.every((q) => ["text", "image", "video"].includes(q.k)))) { const s_ = borderBar(list); if (s_) out.push(fold("edge", t("Border"), s_)); }
  if (all("text") && list.every((q) => q.bg || q.skin || q.role === "Button")) out.push(buttonFold(list));
  if (one && p.k === "image" && p.raw) out.push(group("", onOff(t("Remove the background"), isCutOut(p), (v) => setCutOut(p, v))));
  if (one && (p.k === "image" || p.k === "video")) out.push(group("", word(t("Replace"), () => pick(p.k, (m) => putMedia(p, m)), "wide dark"), rowOf(t("Fit"), choice([["cover", t("Fill the frame")], ["contain", t("Show it all")]], p.fit, (v) => set("fit", v))), slide(t("Round corners"), p.rad, 0, 400, 1, (v) => set("rad", v))),
    fold("back", t(p.k === "image" ? "Image" : "Video"), slide(t("Move inside, sideways"), p.px ?? 50, 0, 100, 1, (v) => set("px", v)), slide(t("Move inside, up and down"), p.py ?? 50, 0, 100, 1, (v) => set("py", v)),
      p.k === "image" ? null : rowOf("", toggle(t("Sound"), p.sound, (v) => set("sound", v ? 1 : 0), t("Sound")), toggle(t("Repeat"), p.loop !== 0, (v) => set("loop", v ? 1 : 0), t("Repeat")))));
  if (one && inStudio() && (p.k === "image" || p.k === "video")) out.push(group("", word(t("Fill the whole block"), () => fillBlock(p), "wide")));
  if (one && p.net) { const f = netField(p); if (f) out.push(group("", f)); } else if (one && p.k === "icon") out.push(orderFields(p));
  if (all("icon")) out.push(iconSide(list), group("", slide(t("Thickness"), p.thick ?? 2, 0.5, 3.5, 0.25, (v) => set("thick", v))), one ? fold("icons", t("Change the icon"), iconPicker((n) => { set("n", n); keep(); }, p.n)) : null);
  if (all("box")) { const g_ = group("", colour(t("Colour"), p.color, (v) => set("color", v)), ...boxLook(p, set), colour(t("Border colour"), p.bc || "#15181a", (v) => { if (!p.bw) set("bw", 2); set("bc", v); })); g_.addEventListener("change", () => { $("pop").dataset.key = ""; drawOver(); }); out.push(g_); }
  if (one && LIVE[p.k]) out.push(...living(p, set, setNow, yes));
  if (one && !["text", "icon", "walk", "band", "thanks", "gallery"].includes(p.k)) { const o = groundOf(p); if (o) out.push(group("", colour(t("Background"), o.now, (v) => { o.set(v); if (!v) { $("pop").dataset.key = ""; drawOver(); } }, o.none), p.k === "dish" ? colour(t("Ticket"), p.paper || "#fdf6e8", (v) => set("paper", v)) : null)); }
  if (one && takesPhoto(p) && !photoFields.seen) { photoFields.seen = 1; openRows.add("backphoto"); }
  if (one && takesPhoto(p)) out.push(fold("backphoto", t("Background photo"), ...photoFields(p)));
  if (one && p.k === "scene" && p.sc === "n_load") out.push(group(t("The numbers of the scale"), make("div", { className: "evkg_" }, ...KILOS_.map((k, i) => { const e = make("input", { type: "text", inputMode: "decimal", value: String(p.kg?.[i] ?? k).replace(".", ","), ariaLabel: `${t("Kilos")} ${i + 1}` }); e.addEventListener("keydown", (x) => x.stopPropagation()); e.addEventListener("change", () => { const v = Number(e.value.replace(",", ".")); if (!(v >= 0 && v < 1000)) { e.value = p.kg?.[i] ?? k; return; } p.kg = KILOS_.map((x, j) => (j === i ? v : p.kg?.[j] ?? x)); redraw(p); keep(); }); return e; })), colour(t("Colour of the number"), p.led || "#ffa02b", (v) => set("led", v))));
  if (one && p.mv) out.push(group("", word(t("Everything in its place"), () => allBack(p))));
  if (one && p.k === "scene" && picsOf(p).length) out.push(fold("behind", t(p.sc === "n_pets" ? "All the animals" : PIC_NAMES[p.sc] || p.sc === "n_museum" ? "Pictures of this section" : "Photos behind"), make("div", { className: "trio" }, ...shownPics(p).map((i) => picBox(p, i)))));
  if (one && PAINTS[paintsOf(p)]) p.k === "dish" ? out.splice(1, 0, ...paintFields(p)) : out.push(...paintFields(p));
  if (one && p.k === "text" && !p.bg && p.menu?.length) out.splice(1, 0, fold("mlist", t("SM_sub"), menuCards(p), make("div", { className: "scells_" }, menuCell(p, "SM_bg", "mbg", "#ffffff"), menuCell(p, "SM_ink", "mink", "#15181a"))));
  if (one && p.k !== "slot" && !LIVE[p.k]) {
    if (!p.zero && p.k !== "icon" && !p.net) out.push(fold("click", t("When clicked"), orderFields(p, false)));
  }
  const num = (label, key, min) => row(label, number(p[key], (v) => { if (p.k === "text" && key === "w") p.auto = 0; p[key] = v; p.k === "text" ? restyle(p) : redraw(p); drawOver(); keepSoon(); }, { min }));
  const see_ = opacityBar(list); if (see_) list.every(aloneBtn) ? out.splice(1, 0, group("", see_.firstChild)) : out.push(group("", see_.firstChild));
  if (one && (p.go === "side" || (p.k === "scene" && /^(tv|trip)/.test(p.sc)))) out.push(fold("smside", t("The menu on the side"), sideLook("side"), sideFields("side"))); // it opens this menu
  out.push(move_); // the animation is always just before the last one
  out.push(fold("more", t("More options"), one ? make("div", { className: "four" }, num("X", "x"), num("Y", "y"), num(t("Width"), "w", 4), AUTO.has(p.k) ? null : num(t("Height"), "h", 1)) : null,
    slide(t("Rotation"), p.r, -180, 180, 1, (v) => set("r", v)),
    rowOf(t("On the page"), ...["left", "center", "right", "top", "middle", "bottom"].map((w) => iconButton(`p${w}`, t({ left: "Left", center: "Centre", right: "Right", top: "Top", middle: "Middle", bottom: "Bottom" }[w]), () => arrange(w)))), one?.zero ? null : rowOf(t("Order"), word(t("In front"), () => order(true), "small"), word(t("Behind"), () => order(false), "small")),
    word(t(p.lock ? "Unlock" : "Lock"), () => { const v = p.lock ? 0 : 1; list.forEach((q) => { q.lock = v; }); keep(); drawOver(); drawSide(); }),
    one && p.k !== "slot" && !LIVE[p.k] ? word(t("Back to a placeholder"), () => { if (editing) stopEdit(); emptyAgain(p); }) : null));
  return out;
}
const letters = (p, set) => fold("letters", t("Fonts and colours"), fontRow(t("Titles"), p.f1, (v) => set("f1", v)), fontRow(t("Texts"), p.f2, (v) => set("f2", v)), colour(t("Colour"), p.c1, (v) => set("c1", v)), slide(t("Text size"), Math.round((p.zoom || 1) * 100), 50, 250, 5, (v) => set("zoom", v / 100)));
const matchRow = (p, set) => onOff(t("Colours from the photo"), p.match, (v) => { if (v) delete p.fix; set("match", v ? 1 : 0); keep(); });
function living(p, set, setNow, yes) {
  const tip = (text) => make("p", { className: "hint", textContent: t(text) });
  if (p.k === "table") return tableFields(p, set);
  if (p.k === "walk") return [fold("bg", t("Background"), ...bgFields(p)), group("", slide(t("Size of the models"), Math.round((p.ms ?? 1) * 100), 40, 115, 1, (v) => set("ms", v / 100)), yes("Blur the models on the sides", "blur"), tip("Click a model on the page to change its photo, its word and its colours."), word(t("Add a model"), () => moreModels(p, p.looks.length + 1), "wide dark"), word(t("Add several photos"), () => manyModels(p), "wide")),
    fold("moves", t("Movement"), slide(t("Space between"), Math.round((p.spread ?? 0.42) * 100), 10, 80, 1, (v) => set("spread", v / 100)), slide(t("Moves alone, every (s)"), p.auto || 0, 0, 12, 1, (v) => set("auto", v)), yes("Arrows", "arrows"), yes("Small photos", "thumbs")),
    fold("big", t("Big word"), slide(t("Up and down"), p.wy ?? 44, 0, 100, 1, (v) => set("wy", v)), slide(t("Letter spacing"), p.wls ?? -0.045, -0.2, 0.5, 0.005, (v) => set("wls", v)))];
  if (p.k === "band") return [group("", tip("Double-click any text to change it."), slide(t("Letter size"), p.size, 10, 260, 1, (v) => set("size", v)), slide(t("One turn, in seconds"), p.speed || 26, 5, 90, 1, (v) => set("speed", v)), fontRow(t("Font"), p.f1, (v) => set("f1", v)), colour(t("Colour"), p.c1, (v) => set("c1", v)), colour(t("Background"), p.bg, (v) => set("bg", v), true), onOff(t("The other way"), p.back_, (v) => { set("back_", v ? 1 : 0); keep(); }), onOff(t("Capitals"), p.up, (v) => { set("up", v ? 1 : 0); keep(); }), onOff(t("Italic"), p.it, (v) => { set("it", v ? 1 : 0); keep(); }))];
  if (p.k === "plates") return [group("", tip("Click a plate to change its photo, its price and its ingredients."), slide(t("Size of the plates"), p.ps || 400, 200, 900, 10, (v) => set("ps", v))), fold("gridset", t("On the menu"), ...chooser_(p, "ids", true))];
  if (p.k === "tool" && SHOPT[p.tl]) return [...shopSide(p, set), fold("toolbox", t("Another design"), anotherTool(p))];
  if (p.k === "tool") return [group("", ...(LOOSE.includes(p.tl) ? [] : [linkRow(p), tip("Pull it on another thing: it is linked to it.")]), colour(t("Colour"), p.c1, (v) => set("c1", v)), colour(t("The rest"), p.c2, (v) => set("c2", v), true), THICK.includes(p.tl) ? slide(t("Thickness"), p.th || 3, 1, 16, 0.5, (v) => set("th", v)) : null, slide(t("Text size"), Math.round((p.zoom || 1) * 100), 50, 250, 5, (v) => set("zoom", v / 100)),
    p.tl === "auto" ? slide(t("Every (s)"), p.sec_ || 3, 1, 12, 0.5, (v) => set("sec_", v)) : null, p.tl === "timer" ? row(t("Ends on"), change(make("input", { type: "datetime-local", value: p.end || "" }), (v) => set("end", v))) : null),
    fold("toolbox", t("Another design"), anotherTool(p))];
  if (p.k === "scene") return [group("", tip(SCENES[p.sc]?.[2] || ""), isBook3(p) ? bookTools(p) : null, p.sc === "wheel" ? objectBar(p) : null, p.sc === "wheel" ? slide(t("Size"), p.ps || 1000, 500, 1600, 10, (v) => set("ps", v)) : null, p.sc === "ring" ? rowOf(t("Shape_"), choice([["flat", t("Circle")], ["tilt", t("Arc")], ["ring", t("Ring")], ["gallery", t("Gallery")]], p.mode || "flat", (v) => { delete state[`${p.id}mode`]; setNow("mode", v); })) : null, ["reel", "counter"].includes(p.sc) ? yes("The background changes", "dark") : null, p.sc === "stairs" ? onOff(t("Closed at the start"), p.shut, (v) => { delete state[`${p.id}shut`]; set("shut", v ? 1 : 0); keep(); }) : null), ROUND_[p.sc] ? group(t("The round button"), ...roundRows(p)) : null, group("", onOff(t("A click opens the buying page"), Boolean(p.page), (v) => { p.page = v ? 1 : 0; keep(); })), ...(p.sc === "book" ? [group(t("Pages"), ...BOOK.rows(p))] : []), fold("gridset", t("Products_"), ...chooser_(p, "ids", true)), letters(p, set)].filter(Boolean);
  if (p.k === "dish") return [group("", tip("It shows the dish that people choose. Its colour is the one of the product."), yes("Show the other dishes", "more"), yes("Add to bag button", "add"), yes("Back arrow", "leave")), nowProduct() ? group(nowProduct().name, ...productFields(nowProduct(), "dish")) : null];
  if (p.k === "rope") return [group("", tip("Click a piece on the rope to put its photos: front, then side or back.")), fold("gridset", t("On the rope"), ...chooser_(p, "ids", true)), fold("moves", t("Look"), slide(t("Height of the clothes"), p.ph, 80, 600, 5, (v) => set("ph", v)), yes("Arrow", "arrow"), yes("Scroll bar", "bar"))];
  if (p.k === "grid") return [group(t("Look of the product boxes"), boxLooks([p])), group(t("Arrangement"), ntiles_([["", t("Simple grid")], ["mix", t("Big and small")], ["rows", t("List_")], ["mess", t("In disorder")], ["cat", t("Catalogue")], ["tv", t("Televisions")], ["film", t("Strips of film")]], p.slide ? "" : p.form || "", formFace, (v) => { if (v === "rows" && p.cols > 2) p.cols = 2; if (!v && p.cols < 3) p.cols = 4; if (v === "cat") p.cols = 3; if (v) set("slide", 0); set("form", v); keep(); refresh(); })), group("", p.form === "mix" && !p.slide ? null : slide(t("Columns"), p.cols, 1, 8, 1, (v) => set("cols", v)), onOff(t("On one line, that slides"), p.slide, (v) => { set("slide", v ? 1 : 0); keep(); }), tip("Click a product to put its photos.")), group("", onOff(t("Show the products as 3D books"), Boolean(p.b3), (v) => { set("b3", v ? 1 : 0); keep(); refresh(); }), p.b3 ? bookTools(p) : null), group("", onOff(t("Category under the name"), p.cat, (v) => { set("cat", v ? 1 : 0); keep(); }), onOff(t("Buttons to sort by category"), p.filter, (v) => { set("filter", v ? 1 : 0); keep(); }), onOff(t("Colours of the product"), p.sw, (v) => { set("sw", v ? 1 : 0); keep(); }), onOff(t("Name and price on one line"), p.side, (v) => { set("side", v ? 1 : 0); keep(); })), fold("gridset", t("Products_"), ...chooser_(p, "ids", true)),
    fold("cells", t("Spaces and look"), slide(t("Space between columns"), p.gx, 0, 120, 1, (v) => set("gx", v)), slide(t("Space between rows"), p.gy, 0, 160, 1, (v) => set("gy", v)), slide(t("Height of the photo"), Math.round(p.ratio * 100), 40, 250, 1, (v) => set("ratio", v / 100)), slide(t("Space around the photo"), p.pad, 0, 30, 1, (v) => set("pad", v)), rowOf(t("Text"), choice([["left", t("Left")], ["center", t("Centre")], ["right", t("Right")]], p.align || "center", (v) => setNow("align", v))), colour(t("Background"), p.bg, (v) => { p.match = 0; set("bg", v); }, true), p.look === "card" ? colour(t("Every second one"), p.bg2, (v) => set("bg2", v), true) : null, matchRow(p, set), yes("Name", "names"), yes("Price", "prices"))];
  if (p.k === "gallery") return [group("", slide(t("Number of images"), p.n ?? 4, 1, 12, 1, (v) => { set("n", v); refresh(); }), rowOf(t("Look"), choice([["swipe", t("One by one")], ["tiles", t("Together")]], p.look, (v) => setNow("look", v))), yes("Back arrow", "leave"), p.look === "tiles" ? colour(t("Background"), p.fix || p.cell || "#f1f1f4", (v) => { p.fix = v; set("cell", v); }) : colour(t("Background"), p.fix || p.bg, (v) => { p.match = 0; p.fix = v; set("bg", v); }, true), p.look === "tiles" ? null : matchRow(p, set), slide(t("Space around the photo"), p.pad, 0, 30, 1, (v) => set("pad", v)))];
  if (p.k === "buy") return [group("", make("div", { className: "lines_" }, yes("Height and weight", "finder"), yes("Order form", "form"), yes("Add to bag", "add"), onOff(t("Full buttons"), p.solid, (v) => { set("solid", v ? 1 : 0); keep(); })), tip("Double-click any text to change it.")), letters(p, set)];
  if (p.k === "album") return [group("", slide(t("Number of images"), p.n, 1, 200, 1, (v) => split(p, v)), rowOf(t("Look"), choice([["grid", t("Together")], ["swipe", t("One by one")]], p.look, (v) => { if (v === "swipe") p.sl = 1; setNow("look", v); refresh(); })), ...(p.look === "swipe" && p.n > 1 ? [slideBar(p)] : [slide(t("Space between"), p.gap, 0, 80, 1, (v) => set("gap", v)), slide(t("Round corners"), p.rad || 0, 0, 300, 1, (v) => set("rad", v))]))];
  if (p.k === "burger") return [fold("smlinks", t("SM_links"), sideFields("side")), fold("smlook", t("SM_fold"), sideLook("side")), group("", colour(t("Colour of the lines"), p.c1, (v) => set("c1", v)))];
  if (p.k === "bag") return [group("", colour(t("Colour"), p.c1, (v) => set("c1", v)), slide(t("Thickness"), p.thin ?? 20, 8, 40, 1, (v) => set("thin", v)))];
  if (p.k === "thanks") return [group("", tip("Double-click any text to change it."), rowOf(t("Look"), select([["half", "Photo on the side"], ["center", "In the middle"], ...Object.entries(THX_)], p.look, (v) => setNow("look", v))), colour(t("Background"), p.fix || p.bg, (v) => { p.fix = v; set("bg", v); drawSign(); })), letters(p, set)];
  return [group("", colour(t("Colour"), p.c1, (v) => set("c1", v)))];
}
let openWear = null;
function lookFields(p, l, i) {
  const show = () => { redraw(p); keepSoon(); }, done = () => { redraw(p); keep(); drawSide(); };
  return [make("div", { className: "trio" }, photoBox("Photo", l.photo, null, () => { delete l.photo; done(); }, setLook(p, i), true)), make("p", { className: "hint", textContent: t("A model without background, 1080 × 1080.") }),
    row(t("Big word"), change(make("input", { value: l.word, maxLength: 24 }), (v) => { l.word = v; show(); })), rowOf(t("Colours"), toggle(t("From the photo"), l.match !== 0, (v) => { l.match = v ? 1 : 0; if (v && l.photo?.tint) Object.assign(l, l.photo.tint); done(); refresh(); }, t("From the photo"))), colour(t("Background"), l.room, (v) => { l.room = v; l.match = 0; show(); }), colour(t("Colour of the word"), l.ink, (v) => { l.ink = v; l.match = 0; show(); }), slide(t("Size"), Math.round((l.size ?? 1) * 100), 30, 180, 1, (v) => { l.size = v / 100; show(); }),
    l.photo?.cut ? whiteToggle(l.photo, show) : null,
    make("p", { className: "sub_", textContent: t("Its clothes") }), make("p", { className: "hint", textContent: t("People see them when they click on the model.") }),
    ...KINDS.map((k) => { const q = wornAs(l, k), pick_ = select([["", "None"], ...site.products.map((x) => [x.id, x.name])], q?.id || "", (v) => { wearsOf(l).forEach((x) => { x.type = kindIn(l, x); }); l.wears = l.wears.filter((i) => i !== q?.id && i !== v); if (v) { productOf(v).type = k; l.wears.push(v); } done(); refresh(); });
      return itemRow(q?.front, t(KIND_NAMES[k]), q ? q.name : "", openWear === k, (o) => { if (o) openWear = k; else if (openWear === k) openWear = null; }, () => [row(t("Product"), pick_), ...(q ? productFields(q, "look") : [word(t("New product"), () => { wear(l, k); done(); refresh(); })])]); }),
    make("div", { className: "tools" }, iconButton("up", t("Move up"), () => { moveIn(p.looks, i, -1); state[p.id] = Math.max(i - 1, 0); inner.look = state[p.id]; done(); }), iconButton("down", t("Move down"), () => { moveIn(p.looks, i, 1); state[p.id] = Math.min(i + 1, p.looks.length - 1); inner.look = state[p.id]; done(); }), iconButton("bin", t("Delete"), () => { p.looks.splice(i, 1); state[p.id] = Math.max(i - 1, 0); inner = null; done(); drawOver(); }))];
}
let kind = "all";
function fontPick(now, set, root) {
  const search = make("input", { type: "search", className: "search", placeholder: t("Search {n} fonts", { n: FONTS.length }), ariaLabel: t("Font") }), box = make("div", { className: "fonts" });
  const watch = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { watch.unobserve(s.target); needFont(s.target.dataset.font).then(() => { s.target.style.fontFamily = family(s.target.dataset.font); }); } }), { root, rootMargin: "200px" });
  const kinds = select([["all", "All"], ["sans", "Sans"], ["serif", "Serif"], ["display", "Display"], ["script", "Script"], ["mono", "Mono"], ["arabic", "Arabic"]], kind, (v) => { kind = v; fill(); });
  const fill = () => {
    const q = search.value.trim().toLowerCase(), found = FONTS.filter(([n, k]) => (kind === "all" || k === kind) && n.toLowerCase().includes(q)).sort((a, b) => a[0].localeCompare(b[0]));
    box.replaceChildren(...found.map(([n, k]) => { const b = word(k === "arabic" ? `${n} خط` : n, () => { now = n; set(n); [...box.children].forEach((o) => o.setAttribute("aria-pressed", o === b)); }, "face"); b.dataset.font = n; b.setAttribute("aria-pressed", now === n); watch.observe(b); return b; }), ...(found.length ? [] : [make("p", { className: "hint", textContent: t("No font with this name.") })]));
  };
  search.addEventListener("input", fill); fill();
  return [make("div", { className: "find" }, search, kinds), box];
}
function fontList() {
  const [find, box] = fontPick(fontsOpen.now, fontsOpen.set, $("side"));
  return [make("div", { className: "stick" }, make("div", { className: "head" }, iconButton("back", t("Back"), () => { fontsOpen = null; drawSide(); }), make("h2", { textContent: t("Font") })), find), box];
}
// The side bar must not take the selected letters away
$("side").addEventListener("pointerdown", (e) => { if ((editing || writing) && e.target.closest("button,summary")) e.preventDefault(); });

// ---------- The bar at the top: pages, undo, zoom, preview ----------
function drawTabs() {
  if (document.activeElement !== $("siteName")) { $("siteName").value = site.name; fitName(); } drawWay(); syncStudio(); $("pages").replaceChildren(...site.pages.map((q, i) => { if (q.role === "studio") return ""; const b = word(q.name, () => { if (i === site.now && !chosen.length && !editing) return renamePage(q); openPage(i); }, "tab"); if (i === site.now) { b.setAttribute("aria-current", "page"); b.title = t("Rename the page"); } if (shopPages().length < 2) return b;
    const x = make("button", { type: "button", className: "tabx_", innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>`, title: `${t("Delete")}: ${q.name}`, ariaLabel: `${t("Delete")}: ${q.name}` }); x.addEventListener("click", () => { closeMove(); if (editing) stopEdit(); deletePage(i); }); return make("span", { className: "tabw_" }, b, x); }),
    iconButton("more", t("Add a page"), addNewPage));
}
for (const [i, d, l, f] of [["undo", "undo", "Undo", () => travel(-1)], ["redo", "redo", "Redo", () => travel(1)], ["less", "less", "Zoom out", () => setZoom(zoom / 1.2)], ["more", "more", "Zoom in", () => setZoom(zoom * 1.2)]]) { $(i).innerHTML = svg(d); $(i).title = $(i).ariaLabel = t(l); $(i).addEventListener("click", f); }
$("fit").title = t("See the whole width");
$("fit").addEventListener("click", () => { fitted = true; setZoom(); });
$("siteName").value = site.name; $("siteName").ariaLabel = t("Website name");
// The field is as wide as the name
const fitName = () => { const e = $("siteName"), c = (fitName.c ??= document.createElement("canvas").getContext("2d")), s = getComputedStyle(e); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; e.style.width = `${Math.ceil(Math.max(54, c.measureText(e.value || " ").width)) + 26}px`; };
fitName(); document.fonts.ready.then(fitName); $("siteName").addEventListener("input", fitName); $("siteName").addEventListener("keydown", (e) => { if (e.key === "Enter") e.target.blur(); }); $("siteName").addEventListener("blur", () => { $("siteName").value = site.name; fitName(); });
$("siteName").addEventListener("input", () => { site.name = $("siteName").value.trim() || site.name; keepSoon(); });
$("toMain").title = $("toMain").ariaLabel = t("Back to my websites"); $("toMain").addEventListener("click", () => $("home").click());
$("home").addEventListener("click", async (e) => { e.preventDefault(); if (editing) stopEdit(); await finished(); keep(); write(); try { sessionStorage.setItem("quick", "1"); } catch {} location.href = `dashboard.html#site/${id}/board`; });

// The preview: the page alone, on the whole screen. Empty squares are not shown
// The page that leaves stays exactly as it was seen (its place, its header, its animations), under the new one
function leaveOld_(s) {
  const sheet = !s.classList.contains("held") && s.querySelector(":scope>.sheet"); if (!sheet) return null;
  const top = s.scrollTop, left = s.scrollLeft, bar = s.querySelector(":scope>.sidehead_"), old = make("div", { className: "oldsheet_", inert: true, ariaHidden: "true" }); s.querySelectorAll(":scope>.oldsheet_").forEach((e) => e.remove());
  if (window.ScrollTimeline) { const l = sheet.getAnimations({ subtree: true }).filter((a) => a.timeline instanceof ScrollTimeline); l.forEach((a) => { try { a.commitStyles(); } catch {} }); l.forEach((a) => a.cancel()); }
  old.style.background = getComputedStyle(sheet.firstChild).backgroundColor; sheet.getAnimations().forEach((a) => a.cancel()); sheet.classList.remove("newsheet_"); sheet.style.opacity = ""; sheet.style.marginTop = `${-top}px`; sheet.style.marginLeft = `${-left}px`; old.append(sheet); if (bar) old.append(bar); return old;
}
let shown = 0; const trail = []; // trail: the pages seen before, for the back arrow
function openShow(i, forward = false) {
  closeMove(); // the window of the animations is not on the preview
  stopInk(false);
  if (editing) stopEdit();
  const s = $("show"), was = !s.hidden;
  if (!was) { ACTS.forget(); trail.length = 0; shop.bag = []; shop.order = null; }
  if (was && forward && i !== shown) trail.push({ i: shown, top: s.scrollTop, left: s.scrollLeft });
  shown = i; shop.shift = 0;
  let q = site.pages[i]; const small = isPhone(), z = document.documentElement.clientWidth / (small ? PHONE : WIDE);
  s.onscroll = null;
  // The special section at the top of a template fills the screen, down to its button: what is under it follows
  const first_ = !small && q.items.find((p) => p.k === "scene" && p.y <= 4 && !p.sec && p.w >= WIDE - 2); if (first_) {
    const H = Math.round(Math.min(["n_room", "n_tapes", "n_soil", "n_shelf", "n_riot", "n_press", "n_master", "n_lens", "n_wick", "n_plinth", "n_wash", "n_hang", "n_word", "n_grid", "n_sol", "n_snip", "n_pile", "n_drift", "n_tumble", "n_fall", "n_pinup", "n_rip"].includes(first_.sc) ? 1020 : 820, Math.max(560, innerHeight / z))) + (matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : first_.fly || 0), by = H - first_.h, end = first_.y + first_.h - 12; if (Math.abs(by) > 2) q = { ...q, h: q.h + by, items: q.items.map((p) => (p === first_ ? { ...p, h: H } : p.y >= end || (p.y > first_.h * 0.5 && p.y + p.h > first_.y + first_.h + 40) ? { ...p, y: p.y + by } : p)) };
  }
  if (!small) q = wayOf(q); // the whole website goes down or to the side (the two buttons next to its name)
  const leaves_ = was ? leaveOld_(s) : null; // what was on the screen
  if (q.side && !small && document.documentElement.clientWidth / (innerHeight / q.side) < 900) q = { ...q, side: 0, mo: { ...q.mo, sc: ASIDE_.includes(q.mo?.sc) ? "" : q.mo?.sc } }; // a tablet held upright: too narrow to go to the side, the page goes down
  if (q.side && !small) return sidePage(q, s, leaves_);
  if (!small) q = MOTION.fill(q, innerHeight / z); // the parts that slide over each other are as high as the screen (motion.js)
  sideOff_(s);
  const full_ = q.h + (small ? 0 : signRoom(q)), seen = innerHeight / z, letters = small ? 1 : Math.min(1, Math.max(0.74, WIDE / document.documentElement.clientWidth)); // on a wide screen the words of the shop do not grow with the page
  // The page of a dish fills the screen, never more: its height is the same for every dish
  const dish_ = !small && q.items.find((p) => (p.k === "dish" && p.y + p.h >= q.h - (isCup(p) ? 60 : 12)) || (isThx(p) && p.y + p.h >= q.h - 160)), high_ = dish_ && Math.min(isThx(dish_) ? 2400 : ["cut", "half", "signs", "slab", "moon", "pets", "museum", "house", "posy", "tape", "farm", "manga", "hot", "tea", "gym", "lens", "wick", "clay", "paper", "mobil", "ordi", "belt", "sunny", "meuble", "homme", "femme", "fruit", "tapis", "street"].includes(dish_.look) ? 1080 : 760, Math.max(500, seen - dish_.y - SIGN)); s.style.background = bottomOf(q); // never a white strip under a short page
  const build = (p) => { const e = drawPart(p, true); if (p === dish_) e.style.height = `${high_}px`; if (p.k === "plates" && !small) requestAnimationFrame(() => e.living.tall()); if (letters < 1 && p.k === "grid") e.style.setProperty("--s", (p.zoom || 1) * letters);
    if (letters < 1 && p.k === "buy" && !p.r) { e.style.zoom = letters; for (const [k, v] of [["left", p.x], ["top", p.y], ["width", p.w]]) e.style[k] = `${v / letters}px`; }
    // The photo of a product is as tall as the screen, and stays there while the order is filled in
    if (!small && p.k === "gallery" && p.look !== "tiles" && p.y < 6 && p.h > 500 && !p.r) { const last_ = Math.max(...q.items.filter((x) => x.k !== "slot" && x.y < p.y + p.h - 4).map((x) => x.y + x.h)), under = q.items.filter((x) => x.y >= last_ - 4 && x.x < p.x + p.w - 4 && x.x + x.w > p.x + 4).map((x) => x.y), stop_ = under.length ? Math.min(...under) : full_, h = Math.min(seen, stop_ - p.y); e.classList.add("stays"); e.style.height = `${h}px`; const all_ = Math.max(full_ - seen, 1), far = Math.max(stop_ - p.y - h, 0);
      if (far && window.ScrollTimeline) e.animate([{ translate: "0 0", offset: 0 }, { translate: `0 ${far}px`, offset: Math.min(far / all_, 1) }, { translate: `0 ${far}px`, offset: 1 }], { timeline: new ScrollTimeline({ source: $("show") }), fill: "both" });
      else if (far) $("show").onscroll = () => { e.style.translate = `0 ${Math.min($("show").scrollTop / z, far)}px`; }; }
    if (p.k === "image" && wearsAll(p).length) { e.classList.add("dressed_"); e.tabIndex = 0; e.setAttribute("role", "button"); e.ariaLabel = t("The outfit"); const open_ = () => openOutfit(outfitLook(), { photo: p, wears: p.wears, tone: p.tone }, q.bg); e.addEventListener("click", open_); e.addEventListener("keydown", (k) => { if (k.key === "Enter") open_(); }); }
    else if (p.menu?.length) menuLive(e, p); else if (p.go && p.go !== "web") { e.classList.add("goes"); e.tabIndex = 0; e.addEventListener("click", (k) => { if (!ownClick(k, e)) goTo(p.go); }); e.addEventListener("keydown", (k) => { if (k.key === "Enter" && k.target === e) goTo(p.go); }); } return e; };
  const f = make("div", { className: `art${small ? " tiny" : ""}` }, ...(small ? [] : q.items.filter((p) => p.k !== "slot" || emptyPlace(q, p)).map(build)));
  // The page that was seen stays under the new one until its photos are ready: no white in between
  const old_ = leaves_;
  const sheet = make("div", { className: "sheet" }, f), back = small ? iconButton("shut", t("Back to editing"), closeShow) : withFace(word(t("Back to editing"), closeShow, "return"), "pencil");
  if (small) back.className = "round_";
  s.replaceChildren(sheet, only ? "" : make("div", { className: "tools_" }, small ? null : make("span", { className: "duo" }, ...["Computer", "Phone_"].map((k, n) => { const b = withFace(word(t(k), () => onPhone(Boolean(n))), n ? "phone" : "computer"); b.setAttribute("aria-pressed", String(!n)); return b; })), back));
  s.hidden = false; s.scrollTop = 0;
  const body_ = small ? stretchPhone(q, f, phonePage(q, f, build), innerHeight / z - SIGN) : dish_ ? dish_.y + high_ : q.h, high = body_ + (small || dish_ ? SIGN : signRoom(q)); f.append(signLine(q, body_, small || Boolean(dish_)));
  f.style.cssText = `width:${small ? PHONE : WIDE}px;height:${high}px;background:${q.bg};transform:scale(${z})`;
  OWN.units(f, small ? PHONE : WIDE, innerHeight / z); OWN.style(site.pages[i]); requestAnimationFrame(() => f.isConnected && OWN.run(site.pages[i], f));
  const under_ = q.wall && wallLayer({ long: high > 2200, ...q.wall }); if (under_) f.append(under_);
  sheet.style.height = `${high * z}px`;
  if (!small) { const at_ = (p) => f.querySelector(`:scope>[data-id="${p.id}"]`); stackUp(q.items, at_); liftOver(q.items, at_); }
  if (!small && z < 0.72) readable_(q, f, z);
  MOTION.start(q, f, s, z, small);
  s.querySelector(":scope>.tools_")?.classList.toggle("low_", Boolean(dish_)); // on the page of a dish they go in the band at the bottom: the ticket is on the right
  liftTools(500);
  if (old_) {
    s.append(old_); sheet.classList.add("newsheet_"); const pics = [...sheet.querySelectorAll("img")].slice(0, 30); pics.forEach((e) => { e.decoding = "sync"; });
    const ready_ = Promise.all(pics.map(async (e) => { for (let n = 0; n < 20 && !e.src; n++) await new Promise((ok) => setTimeout(ok, 16)); if (e.src && e.getBoundingClientRect().top < innerHeight * 1.2) await e.decode().catch(() => {}); }));
    Promise.race([ready_, new Promise((ok) => setTimeout(ok, 450))]).then(() => { if (s.scrollTop > 2) { sheet.style.opacity = ""; old_.style.zIndex = 7; const x = old_.animate({ opacity: [1, 0] }, { duration: 700, easing: "ease-in-out", fill: "both" }), end = () => { old_.remove(); sheet.classList.remove("newsheet_"); }; x.onfinish = end; setTimeout(end, 1000); return; } const a = MOTION.pass(q, sheet, old_) || sheet.animate({ opacity: [0, 1] }, { duration: 260, easing: "ease" }), end = () => { old_.remove(); sheet.classList.remove("newsheet_"); }; sheet.style.opacity = ""; a.onfinish = a.oncancel = end; setTimeout(end, (Number(a.effect?.getTiming().duration) || 500) + 300); }); sheet.style.opacity = 0;
  } else if (was) return; else if (!only) back.focus({ preventScroll: true });
}
// On a tablet the page is small: a small text gets bigger as far as its place allows, without touching anything
function readable_(q, f, z) {
  const at = (e) => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1, holds = (a, b) => a.left <= b.left + 2 && a.right >= b.right - 2 && a.top <= b.top + 2 && a.bottom >= b.bottom - 2, page_ = at(f), all = [...f.children].filter((e) => e.dataset.id && e.offsetWidth).map((e) => [e, at(e)]);
  // The texts of one line with the same size (the links of a menu, the names under some photos) grow together, away from their edge
  const ok_ = (p) => p.k === "text" && !p.r && !p.st && !p.hide && p.size && p.size * z < 11.5, groups = []; for (const p of q.items.filter(ok_)) { const g = groups.find(([o]) => Math.abs(o.y - p.y) < 5 && o.size === p.size && o.font === p.font && (p.y > 110 || (o.x > 720) === (p.x > 720))); g ? g.push(p) : groups.push([p]); }
  for (const g of groups) {
    const set = g.map((p) => { const e = f.querySelector(`:scope>[data-id="${p.id}"]`), mine = all.find(([x]) => x === e); return e && mine && e.innerText.trim() ? { p, e, mine, css: e.style.cssText, w0: e.offsetWidth, h0: e.offsetHeight } : null; }).filter(Boolean); if (!set.length) continue;
    const menu = set.length > 1 && g[0].y < 110 && set.every(({ p }) => p.auto), own = new Set(set.map(({ e }) => e)), end = Math.max(...set.map(({ p, w0 }) => p.x + w0)), start = Math.min(...set.map(({ p }) => p.x)), right_ = start > 720;
    for (const s of set) { s.near = all.filter(([x, r]) => !(menu ? own.has(x) : x === s.e) && !hit(s.mine[1], r)); s.under = all.filter(([x, r]) => x !== s.e && holds(r, s.mine[1])); }
    for (let k = Math.min(11.5 / (g[0].size * z), 1.45); k > 1.06; k -= 0.09) {
      for (const { p, e, css, w0, h0 } of set) {
        e.style.cssText = css; e.style.zoom = k; const wide = p.auto ? w0 * k : w0, x = menu ? (right_ ? end - (end - p.x) * k : start + (p.x - start) * k) : p.auto && p.align === "center" ? p.x - (wide - w0) / 2 : p.auto && p.align === "right" ? p.x - (wide - w0) : p.x;
        if (!p.auto) e.style.width = `${w0 / k}px`; if (p.bg || p.btn) e.style.minHeight = `${h0 / k}px`; e.style.left = `${x / k}px`; e.style.top = `${p.y / k}px`;
      }
      const now = set.map(({ e }) => at(e)); if (set.every((s, n) => { const r = now[n], room_ = { left: r.left - 7, right: r.right + 7, top: r.top, bottom: r.bottom }; return r.left >= page_.left && r.right <= page_.right && !s.near.some(([x, b]) => hit(room_, own.has(x) ? at(x) : b)) && s.under.every(([, b]) => holds(b, r)); })) { set.forEach((s, n) => { s.mine[1] = now[n]; }); break; }
      set.forEach(({ e, css }) => { e.style.cssText = css; });
    }
  }
}
// The two buttons next to the name: the website goes down, or to the side. Nothing chosen: as its template does
const ASIDE_ = ["spush", "spushr", "sright", "sleft"], goesAside = (g) => Boolean(g && (g.side || ASIDE_.includes(scrollOf(g.mo))));
const wayNow = () => site.way || (goesAside(site.pages.find((g) => g.role === "home") || site.pages[0]) ? "side" : "down");
function wayOf(q) {
  if (site.way === "side") return q.side || goesAside(q) ? q : { ...q, mo: { ...q.mo, slide: undefined, sc: "spush" } };
  if (site.way === "down" && goesAside(q)) return { ...q, side: 0, mo: { ...q.mo, sc: ASIDE_.includes(q.mo?.sc) ? "" : q.mo?.sc } };
  return q;
}
function drawWay() { const now = wayNow(); $("way").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.way === now))); }
$("way").querySelectorAll("button").forEach((b) => { b.title = b.ariaLabel = t(b.dataset.way === "side" ? "The website slides to the side" : "The website slides down"); b.addEventListener("click", () => { site.way = b.dataset.way; b.classList.remove("moved_"); void b.offsetWidth; b.classList.add("moved_"); keep(); drawWay(); }); });
// ---------- A page that goes to the side (g.side: how high each part is). In the editor its parts are one under the other; on the website they are one after the other ----------
const sideOff_ = (s) => { s.classList.remove("sideways_"); s.scrollLeft = 0; };
function sidePage(q0, s, leaves_ = null) {
  const PH = q0.side, z = innerHeight / PH, W0 = Math.max(900, document.documentElement.clientWidth / z), q = site.pages.find((g) => g.id === q0.id), N = Math.max(1, Math.round(q.h / PH)), wide = W0 + (N - 1) * WIDE, top_ = (p) => p.y < 72 && p.y + p.h <= 74 && p.k !== "scene", first = q.items.find((p) => p.k === "scene" && p.y <= 4);
  const spot = (p) => { if (p === first) return { ...p, x: 0, w: W0, h: PH }; const n = Math.max(0, Math.min(N - 1, Math.floor((p.y + p.h / 2) / PH))); return { ...p, x: (n ? W0 + (n - 1) * WIDE : 0) + p.x, y: p.y - n * PH }; }, pan = (n) => { to = Math.min(far(), n ? (W0 + (n - 1) * WIDE) * z : 0); if (!frame) frame = requestAnimationFrame(run); };
  const build = (p) => { const e = drawPart(p, true), press = (f) => { e.tabIndex = 0; e.addEventListener("click", f); e.addEventListener("keydown", (k) => { if (k.key === "Enter") f(); }); };
    if (p.k === "image" && wearsAll(p).length) { e.classList.add("dressed_"); e.setAttribute("role", "button"); e.ariaLabel = t("The outfit"); press(() => openOutfit(outfitLook(), { photo: p, wears: p.wears, tone: p.tone }, q.bg)); }
    else if (p.menu?.length) menuLive(e, p); else if (p.pan !== undefined) { e.classList.add("goes"); press(() => pan(p.pan)); } else if (p.go && p.go !== "web") { e.classList.add("goes"); press((k) => { if (k && ownClick(k, e)) return; if (p.go === `#${q.id}`) pan(0); else goTo(p.go); }); } return e; };
  const list = q.items.filter((p) => p.k !== "slot" || emptyPlace(q, p)), body = list.filter((p) => !top_(p)).map(spot), head = list.filter(top_).map((p) => (p.w >= WIDE - 2 ? { ...p, x: 0, w: W0 } : { ...p, x: p.x + p.w / 2 > 800 ? p.x + W0 - WIDE : p.x + p.w / 2 > 480 ? p.x + (W0 - WIDE) / 2 : p.x }));
  const f = make("div", { className: "art" }, ...body.map(build)), bar = make("div", { className: "art sidehead_" }, ...head.map(build)), sheet = make("div", { className: "sheet" }, f), again = !s.hidden, back = only ? "" : withFace(word(t("Back to editing"), closeShow, "return"), "pencil");
  f.style.cssText = `width:${wide}px;height:${PH}px;background:${q.bg};transform:scale(${z})`; { const u = q.wall && wallLayer(q.wall); if (u) f.append(u); } sheet.style.cssText = `width:${wide * z}px;height:${innerHeight}px;overflow:hidden`; bar.style.cssText = `position:fixed;left:0;top:0;width:${W0}px;height:72px;z-index:5;background:none;transform:scale(${z})`;
  OWN.units(f, W0, PH); OWN.style(q); requestAnimationFrame(() => f.isConnected && OWN.run(q, sheet)); const sign = signLine(q, PH - SIGN, true); Object.assign(sign.style, { left: `${wide - WIDE}px`, width: `${WIDE}px`, right: "auto", paddingInline: "48px", boxSizing: "border-box" }); f.append(sign);
  const line = make("input", { type: "range", className: "sideline_", min: 0, max: 1000, step: 1, value: 0, ariaLabel: t("Slide the page") }); line.addEventListener("input", () => { stop(); s.scrollLeft = (line.value / 1000) * (s.scrollWidth - s.clientWidth); });
  s.replaceChildren(sheet, bar, line, only ? "" : make("div", { className: "tools_" }, make("span", { className: "duo" }, ...["Computer", "Phone_"].map((k, n) => { const b = withFace(word(t(k), () => onPhone(Boolean(n))), n ? "phone" : "computer"); b.setAttribute("aria-pressed", String(!n)); return b; })), back));
  s.classList.add("sideways_"); s.hidden = false; s.scrollTop = 0; s.scrollLeft = 0; const at_ = (p) => f.querySelector(`:scope>[data-id="${p.id}"]`); stackUp(body, at_); liftOver(body, at_); { const still_ = { ...q, mo: q.mo?.disc ? { disc: q.mo.disc } : undefined }; MOTION.start({ ...still_, items: body }, f, s, z, false); MOTION.start({ ...still_, mo: undefined, items: head }, bar, s, z, false); } // the animations of a page that goes to the side
  // The wheel of the mouse, the keys and the hand all move the page to the side
  let to = 0, frame = 0, pace = 0; const stop = () => { cancelAnimationFrame(frame); frame = pace = 0; }, far = () => s.scrollWidth - s.clientWidth, run = () => { const d = to - s.scrollLeft; if (Math.abs(d) < 1.2) { frame = pace = 0; return; } pace += (Math.min(Math.abs(d) * 0.075, innerWidth * 0.024) - pace) * 0.16; s.scrollLeft += Math.sign(d) * Math.max(1, pace); frame = requestAnimationFrame(run); }, move = (d) => { if (!frame) to = s.scrollLeft; to = Math.max(0, Math.min(far(), to + d)); if (!frame) frame = requestAnimationFrame(run); };
  sheet.addEventListener("wheel", (e) => { if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); move(e.deltaY * (e.deltaMode ? 34 : 1.25)); }, { passive: false });
  sheet.tabIndex = -1; s.onkeydown = (e) => { if (!s.classList.contains("sideways_") || e.target.closest("input,textarea,select,.scene_,.win_")) return; const d = { ArrowRight: 1, PageDown: 1, " ": 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d && !e.target.closest("button,[role=button],.goes")) { e.preventDefault(); move(d * innerWidth * 0.6); } };
  let hold = null; sheet.addEventListener("pointerdown", (e) => { stop(); if (e.button || e.pointerType !== "mouse" || e.target.closest(".scene_,button:not(.tile),input,select,a")) return; hold = { x: e.clientX, left: s.scrollLeft, id: e.pointerId, far: 0 }; });
  sheet.addEventListener("pointermove", (e) => { if (!hold) return; if (!e.buttons) { hold = null; return; } const d = e.clientX - hold.x; hold.far = Math.max(hold.far, Math.abs(d)); if (hold.far > 5) { s.scrollLeft = hold.left - d; sheet.classList.add("held_"); } });
  const drop = () => { if (hold?.far > 5) { const no = (x) => { x.stopPropagation(); x.preventDefault(); }; sheet.addEventListener("click", no, { capture: true, once: true }); setTimeout(() => sheet.removeEventListener("click", no, { capture: true }), 60); } hold = null; sheet.classList.remove("held_"); }; sheet.addEventListener("pointerup", drop); sheet.addEventListener("pointercancel", drop); sheet.addEventListener("dragstart", (e) => e.preventDefault());
  s.onscroll = () => { if (document.activeElement !== line || !line.matches(":active")) line.value = far() ? (s.scrollLeft / far()) * 1000 : 0; };
  liftTools(500);
  if (again && leaves_) { s.append(leaves_); leaves_.style.zIndex = 7; leaves_.animate({ opacity: [1, 0] }, { duration: 700, easing: "ease-in-out", fill: "both" }).onfinish = () => leaves_.remove(); setTimeout(() => leaves_.remove(), 1000); } else if (!only) back.focus({ preventScroll: true });
}
// The same website in a phone, next to the computer version
for (const [k, ms] of [["scroll", 160], ["click", 900]]) $("show").addEventListener(k, () => liftTools(ms), true); // liftTools: see neat.js
let phoneMove = true; // on the phone preview: things are moved, or the website is tried
const tellPhone = () => document.querySelector(".mobile iframe")?.contentWindow.postMessage({ phone: "mode", move: phoneMove }, "*");
addEventListener("message", (e) => {
  if (e.source !== document.querySelector(".mobile iframe")?.contentWindow || !e.data?.phone) return;
  if (e.data.phone === "ready") tellPhone();
  if (e.data.phone === "set") { const g = site.pages.find((q) => q.id === e.data.page); if (!g) return; for (const [i, m] of Object.entries(e.data.list || {})) { const p = g.items.find((x) => x.id === i); if (!p) continue; if (m) p.mob = { x: Number(m.x) || 0, y: Number(m.y) || 0, s: Number(m.s) || 1, hide: m.hide ? 1 : 0 }; else delete p.mob; } keep(); }
});
function onPhone(yes) {
  const s = $("show"); s.querySelector(".pduo_")?.remove(); s.querySelector(".mobile")?.remove();
  s.querySelectorAll(".duo:not(.pduo_) button").forEach((b, i) => b.setAttribute("aria-pressed", String(yes === Boolean(i))));
  s.classList.toggle("held", yes);
  if (!yes) return;
  keep(); write();
  const pair = make("span", { className: "duo pduo_" }, ...["Move things", "Try it"].map((k, n) => { const b = word(t(k), () => { phoneMove = !n; [...pair.children].forEach((o) => o.setAttribute("aria-pressed", String(o === b))); tellPhone(); }); b.setAttribute("aria-pressed", String(phoneMove === !n)); return b; }));
  s.querySelector(".tools_")?.prepend(pair);
  s.append(make("div", { className: "mobile" }, make("iframe", { src: `editor.html?view#${id}/${shown}`, title: site.name })));
}
function closeShow() { if (only) return; OWN.style(page()); $("show").hidden = true; $("show").replaceChildren(); remember(); $("play").focus({ preventScroll: true }); }
$("play").addEventListener("click", () => { if (OWN.hasJs()) return CODE.live(); openShow(site.now); if (prefs().view === "phone" && !isPhone()) onPhone(true); });
let slow, wideWas = innerWidth; addEventListener("resize", () => { if ($("show").hidden || (innerWidth === wideWas && !$("show").classList.contains("sideways_"))) return; wideWas = innerWidth; clearTimeout(slow); slow = setTimeout(() => { const top = $("show").scrollTop, left = $("show").scrollLeft; openShow(shown); $("show").scrollTop = top; $("show").scrollLeft = left; }, 200); });

// The fonts of the website come first, so that no text changes its size in front of the person
// The side bar can be hidden
$("fold").innerHTML = svg("side_"); $("fold").title = $("fold").ariaLabel = t("Hide or show the side bar");
$("fold").addEventListener("click", () => setPref("fold", prefs().fold ? 0 : 1));
new ResizeObserver(() => { if (fitted) setZoom(); else drawOver(); }).observe(desk);
// The settings and the profile open over the editor (dashboard.html shows only the popup)
function drawWho() { let p = {}; try { const d = JSON.parse(localStorage.getItem("profiles")); p = d.people[d.now]; } catch {} $("who").textContent = p.name || t("My profile"); $("whoFace").innerHTML = faceHtml(p); }
function openPanel(name) { const f = make("iframe", { className: "panel_", src: `dashboard.html?panel=${name}`, title: t("Settings") }); document.body.append(f); }
addEventListener("message", (e) => { const f = document.querySelector(".panel_"); if (!f || e.source !== f.contentWindow) return; if (e.data === "webforge:theme") return changeTheme(); if (e.data === "webforge:out") return $("logOut").click(); if (e.data === "webforge:cloud") return void f.contentWindow.postMessage({ cloud: typeof CLOUD !== "undefined" ? CLOUD.state : "" }, "*"); if (e.data !== "webforge:close") return; f.remove(); changeTheme(); drawTheme(); drawWho(); let now_ = 0; try { now_ = JSON.parse(localStorage.getItem("profiles")).now; } catch {} if (!SITES.list().some((s) => s.id === id)) { gone_ = true; location.replace("dashboard.html"); } else if (now_ !== (SITES.list().find((s) => s.id === id).profile || 0)) location.href = "dashboard.html"; });
// The profile, always there
{
  drawWho();
  $("meList").querySelectorAll("[data-panel]").forEach((b) => b.addEventListener("click", () => openPanel(b.dataset.panel)));
  // Log out (or sign in), as in the dashboard. What was just changed is saved first
  const out_ = $("logOut"), drawOut = () => { if (typeof ACCOUNT === "undefined") return void (out_.hidden = true); const who = ACCOUNT.now(); out_.lastElementChild.textContent = t(who ? "Log out" : "Sign in"); out_.title = who?.email || ""; out_.hidden = false; };
  out_.addEventListener("click", async () => {
    if (editing) stopEdit(); keep(); write(); const who = ACCOUNT.now(); if (!who) return void (location.href = "index.html#login"); out_.disabled = true;
    if (typeof CLOUD !== "undefined" && !(await CLOUD.leave((text) => confirm(text)))) { out_.disabled = false; return; }
    gone_ = true; ACCOUNT.out(); location.replace("index.html");
  });
  const open = (yes) => { if (yes) drawOut(); $("meList").hidden = !yes; $("me").setAttribute("aria-expanded", yes); };
  $("me").addEventListener("click", () => open($("meList").hidden));
  document.addEventListener("click", (e) => { if (!e.target.closest("#me,.tongue")) open(false); });
  document.addEventListener("languagechange", () => { keep(); write(); location.reload(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
}
const fontsOf_ = () => new Set(site.pages.flatMap((q) => q.items.flatMap((p) => (p.k === "text" ? [p.font, ...usedFonts(p)] : [p.f1, p.f2, p.wf].filter(Boolean))))), mine = fontsOf_();
// Refreshing the page comes back to the same place: page, height, zoom, side bar, preview
function remember() {
  if (only) return;
  try { const now_ = JSON.stringify({ page: page().id, top: desk.scrollTop / zoom, left: desk.scrollLeft, zoom: fitted ? 0 : zoom, main: openMain, side: $("side").scrollTop, show: $("show").hidden ? null : { i: shown, top: $("show").scrollTop } }); sessionStorage.setItem(`view-${id}`, now_); localStorage.setItem(`view-${id}`, now_); } catch {} // (the second one: for the next time the browser opens)
}
let before = null;
try { before = only ? null : JSON.parse(sessionStorage.getItem(`view-${id}`) || localStorage.getItem(`view-${id}`)); } catch {}
if (before) openMain = before.main;
function comeBack() {
  if (only && !example) phoneMover();
  if (only) {
    if (!example && !OWN.free && OWN.hasJs()) { const s = $("show"); s.hidden = false; s.replaceChildren(OWN.frame(OWN.pack(), startPage && site.pages[Number(startPage)]?.id)); return; } // it has scripts: in a closed frame
    openShow(startPage ? Number(startPage) : Math.max(site.pages.findIndex((q) => q.role === "home"), 0));
    if (example && parent !== window) demoDrawn();
    return;
  }
  if (!before) return;
  if (before.zoom) { fitted = false; setZoom(before.zoom); }
  desk.scrollTop = before.top * zoom; desk.scrollLeft = before.left; $("side").scrollTop = before.side;
  if (before.show && site.pages[before.show.i]) { openShow(before.show.i); $("show").scrollTop = before.show.top; }
}
// The page of the templates takes its picture away when the store is really drawn
function demoDrawn(again) { const k = site.design, more = again ? [] : fontsOn($("show")); if (more.length) return void Promise.all(more).then(() => { if (site.design !== k) return; openShow(shown); demoDrawn(true); }); // the fonts of its sections came: they are drawn with them
  const pics = [...document.querySelectorAll("#show img")].filter((e) => e.getBoundingClientRect().top < innerHeight).slice(0, 16); Promise.race([Promise.all(pics.map((e) => e.decode().catch(() => {}))), new Promise((ok) => setTimeout(ok, 2500))]).then(() => requestAnimationFrame(() => { if (site.design === k) { parent.postMessage("webforge:drawn", "*"); parent.postMessage({ drawn: k }, "*"); } })); }
// Another template in the same page: nothing is started again (it took more than ten seconds on a phone)
function showDemo(k, name) {
  if (!BLANKS[k]) return; quiet = true; site = { id: "example", name: name || t("Shop name"), design: k, ...fromBlank(k, name, true) }; upToDate(); site.pages.forEach(dock); site.pages.forEach((g) => { g.items = g.items.filter((p) => p.k !== "forge"); }); const st = site.pages.findIndex((g) => g.role === "studio"); if (st > -1) site.pages.splice(st, 1);
  steps.splice(0, steps.length, JSON.stringify(site)); at = 0; heads_.clear(); for (const x in state) delete state[x]; inner = null; chosen = []; document.querySelectorAll(".win_,.drawer").forEach((e) => e.remove()); $("show").hidden = true; $("show").replaceChildren();
  Promise.all([...fontsOf_()].map((n) => needFont(n).then(() => document.fonts.load(`20px "${n}"`)).catch(() => {}))).then(() => { if (site.design !== k) return; drawPage(); comeBack(); });
}
if (example && parent !== window) addEventListener("message", (e) => { if (e.source === parent && typeof e.data?.demo === "string") showDemo(e.data.demo, e.data.name || ""); });
document.body.classList.toggle("only", only);
if (!only) { drawTabs(); drawSide(); }
if (!only) setTimeout(() => improve().then(polish).then(() => prefs().cut !== "never" && requestIdleCallback(CUTOUT.warm)), 1500);
Promise.all([...mine].map((n) => needFont(n).then(() => document.fonts.load(`20px "${n}"`)).catch(() => {}))).then(() => { drawPage(); if (!only && fresh_) store(); settled(); $("undo").disabled = at === 0; $("redo").disabled = at === steps.length - 1; comeBack(); setTimeout(() => { quiet = false; }, 1500); });
