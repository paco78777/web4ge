// ---------- Ready-made sections. Each kind has its layouts; a layout comes back with another colour, another letter, another side ----------
const lightOf = (c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
// The letters: font, weight, italic, capitals, space between, size, average width of a letter
const VOICES = [null, ["Cormorant Garamond", 500, 1, 0, -0.02, 1.12, 0.41], ["Inter Tight", 600, 0, 0, -0.045, 0.92, 0.52], ["Instrument Serif", 400, 0, 0, -0.02, 1.08, 0.42], ["Anton", 400, 0, 1, 0, 0.92, 0.47], ["Italiana", 400, 0, 0, 0, 1, 0.47], ["Syne", 700, 0, 0, -0.04, 0.82, 0.62], ["Playfair Display", 400, 1, 0, -0.02, 0.96, 0.49], ["Cinzel", 400, 0, 1, 0.02, 0.8, 0.7]];
function secKit(taken, n = 0, kind = "") {
  const st = shopStyle(), hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : d), ink0 = ((c) => (lightOf(c) > 0.42 ? "#15181a" : c))(hex(st.c1, "#15181a")), tint = hex(site.pages.flatMap((g) => g.items).find((p) => p.k === "walk")?.looks?.find((l) => l.photo?.key)?.room, "#dfe6e4");
  // [background, words, a softer colour]
  const MOODS = [["", ink0, mix(tint, 0.5)], [tint, ink0, mix(tint, 0.45)], ["#15181a", "#ffffff", "#24292c"], ["#efe7dc", "#33271b", "#e0d3c2"], ["", ink0, "#f1f1ee"], [mix(tint, 0.42), ink0, tint], ["#f3dcd6", "#4c2320", "#e9c5bc"], ["#24382f", "#eef1e6", "#31493e"], ["#f5ecc6", "#3d3310", "#eadb9c"], ["#1f2a3d", "#f0ece2", "#2d3b54"], ["", ink0, "#f3efe9"], ["#5a1f2b", "#f7e9e3", "#6f2b38"], ["#dfe4d4", "#2b3323", "#cbd4ba"], ["#d9dcee", "#262a4a", "#c5cae6"]];
  const turn = Math.floor(n / LAYOUTS[kind].length), m = MOODS[(n + turn * 5) % MOODS.length], bg = m[0], ink = m[1], soft_ = m[2], paper = bg || "#ffffff", isDark = lightOf(paper) < 0.45, quiet = mix2(ink, paper, 0.32), line = mix2(ink, paper, 0.8), v = VOICES[(n * 5 + Math.floor(n / 9)) % VOICES.length], voice = v || [st.f1, 400, 0, 0, -0.02, 1, 0.5];
  const raw = (words, x, y, w, more) => ({ ...base("text", x, y, w, 20), ...plain, color: ink, auto: 0, ...more, html: escapeText(words) });
  const fit = (words, size, w, lines, wide) => { const len = Math.max(...(lines > 1 ? [words.length / lines + 3, ...words.split(" ").map((x) => x.length)] : [words.length])); return Math.min(size, Math.floor((w * (len < 14 ? 0.86 : 0.97)) / (len * wide))); };
  const title = (words, size, x, y, w, more = {}) => { words = more.own ? words : t(words); const [font, weight, it, up, ls, k, wide] = voice, s = fit(words, size * k, w, more.lines || 1, wide + ls * 0.6 + (more.up && !up ? 0.12 : 0)); delete more.own; const lines = more.lines; delete more.lines; const p = raw(words, x, y, w, { font, weight, it, up, ls, size: s, lh: 1.04, ...more }); p.h = s * 1.04 * (lines || 1); return p; };
  const text = (words, size, x, y, w, more = {}) => { const o = { font: st.f2, size, lh: size > 24 ? 1.25 : 1.55, color: size > 15 ? ink : quiet, ...more }, own = o.own; delete o.own; const p = raw(own ? words : t(words), x, y, w, o); p.h = size * 1.55; return p; };
  const button = (words, x, y, more = {}) => ({ ...raw(t(words), x - (more.mid ? 130 : more.end ? 260 : 0), y, 260, { font: st.f2, size: 16, weight: 500, lh: 1.4, pad: 14, auto: 1, align: more.mid ? "center" : more.end ? "right" : "left" }), ...BUTTONS[0], role: "Button", h: 50 });
  const box = (x, y, w, h, color = soft_, rad = 0, more = {}) => ({ ...base("box", x, y, w, h), color, ...more, rad: 0 });
  const rule = (x, y, w, color = line) => box(x, y, w, 1, color), post = (x, y, h, color = line) => box(x, y, 1, h, color);
  const photo = (x, y, w, h, more = {}) => ({ ...base("slot", x, y, w, h), kind: "i", label: more.label || "Image", ...(more.back ? { back: 1 } : {}) });
  const used = new Set(page().items.filter((p) => p.k === "grid").flatMap((p) => productsOf(p).map((q) => q.id)));
  const products = (c, seen) => { const all = [...site.products].sort((a, b) => Boolean(b.front?.key) - Boolean(a.front?.key)), free = (seen ? all.filter((q) => q.front?.key) : all.filter((q) => !used.has(q.id))).slice(0, c); while (free.length < c) { const q = (seen && all.find((x) => !free.includes(x))) || newProduct(site.products.length + 1); if (!site.products.includes(q)) { site.products.push(q); taken.push(q); } free.push(q); } free.forEach((q) => used.add(q.id)); return free.map((q) => q.id); };
  const grid = (x, y, w, cols, c, ratio, more = {}) => { const gx = more.gx ?? 24, look = more.box || ["under", "color", "free", "line"][(n + (n >> 2)) % 4], card = more.look === "card", high = ((w - gx * (cols - 1)) / cols) * ratio * Math.ceil(c / cols) + (card ? 0 : 66 * Math.ceil(c / cols)); return { ...base("grid", x, y, w, Math.round(high)), ...st, ...structuredClone(EXTRA.grid), c1: ink, match: 1, align: "left", box: look, bg: soft_, bg2: soft_, cols, gx, gy: 40, ratio, ...more, ids: products(c), w, h: Math.round(high) }; };
  const living = (k, y, more = {}) => ({ ...base(k, 0, y, 10, 10), ...st, c1: ink, ...structuredClone(EXTRA[k]), ...more, x: more.x ?? 0, y });
  const band = (y, h, words, more = {}) => ({ ...base("band", 0, y, WIDE, h), f1: voice[0], weight: voice[1], it: voice[2], up: voice[3], size: h * 0.5, c1: ink, bg: soft_, speed: 26, say: words, ...more });
  const wall = (h, color = bg) => (color || kind === "Footer" ? [box(0, 0, WIDE, h, color || "#ffffff")] : []);
  return { blank: (c) => emptyProducts(c, taken), n, st, ink, paper, quiet, line, soft: soft_, isDark, tint, title, text, button, box, rule, post, photo, products, grid, living, band, wall, r: turn, flip: turn % 2 === 1, shape: () => ({}), home: `#${site.pages[0].id}` };
}
const mix2 = (a, b, part) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - part) + parseInt(b.slice(i, i + 2), 16) * part).toString(16).padStart(2, "0")).join("")}`;
const three = (f, c = 3) => Array.from({ length: c }, (_, i) => f(i)).flat();
const LAYOUTS = {
  Empty: (() => { // a white place, on the layer zero: everything goes over it. Then one of each kind, with grey places only and no word
    const spot = (label, x, y, w, h) => ({ ...base("slot", x, y, w, h), kind: "t", label, mute: 1 }), pic_ = (k, x, y, w, h) => ({ ...k.photo(x, y, w, h), mute: 1 });
    return [
      () => [500, [{ ...base("box", 0, 0, WIDE, 500), color: "#ffffff", rad: 0, zero: 1 }]],
      (k) => [84, [spot("Logo", 40, 22, 150, 40), ...[560, 670, 780].map((x) => spot("Text", x, 30, 90, 24)), k.living("bag", 18, { x: 1352 })]],
      (k) => [640, [pic_(k, 0, 0, WIDE, 640), spot("Title", 80, 400, 560, 76), spot("Text", 80, 492, 380, 28), spot("Button", 80, 544, 180, 50)]],
      () => [600, [{ ...base("album", 0, 0, WIDE, 600), ...shopStyle(), ...structuredClone(EXTRA.album), n: 4, look: "swipe", mute: 1, x: 0, y: 0, w: WIDE, h: 600 }]],
      (k) => [560, [k.grid(40, 60, 1360, 4, 4, 1.25, { box: "free", names: 0, prices: 0, mute: 1 })]],
      (k) => [600, [pic_(k, 40, 60, 667, 480), pic_(k, 733, 60, 320, 480), pic_(k, 1080, 60, 320, 227), pic_(k, 1080, 313, 320, 227)]],
      () => [420, [spot("Title", 420, 80, 600, 84), spot("Text", 360, 204, 720, 26), spot("Text", 360, 244, 720, 26), spot("Text", 460, 284, 520, 26)]],
      (k) => [300, [k.box(0, 0, WIDE, 300, "#ffffff"), spot("Logo", 40, 56, 180, 46), spot("Text", 40, 122, 300, 24), ...[760, 980, 1200].flatMap((x) => [spot("Title", x, 56, 130, 28), ...[104, 138, 172].map((y) => spot("Text", x, y, 110, 20))])]],
    ];
  })(),
  Header: (() => {
    const link = (k, words, x, { y = 31, w = 120, ...more } = {}) => k.text(words, 15, x, y, w, { color: k.ink, ...more }), name = (k, x, y, w, size, more = {}) => ({ ...k.title(site.name, size, x, y, w, { own: 1, ...more }), go: k.home }), bag = (k, x = 1352, y = 18) => k.living("bag", y, { x });
    return [
      (k) => [68, [...k.wall(68), k.living("burger", 12, { x: 34 }), name(k, 470, 16, 500, 34, { align: "center" }), bag(k, 1360, 10)]], // everything is in the menu on the side
      (k) => [84, [...k.wall(84), link(k, "Shop", 40), link(k, "New", 150), name(k, 470, 24, 500, 34, { align: "center" }), bag(k), k.rule(0, 83, 1440)]],
      (k) => [84, [...k.wall(84), name(k, 40, 24, 420, 34), link(k, "Shop", 560, { align: "center" }), link(k, "New", 680, { align: "center" }), link(k, "Contact", 800, { align: "center" }), bag(k)]],
      (k) => [122, [k.box(0, 0, 1440, 38, k.isDark ? k.soft : k.ink), k.text("Delivery everywhere in Tunisia", 14, 320, 8, 800, { align: "center", color: "#ffffff" }), ...(k.isDark ? [k.box(0, 38, 1440, 84, k.paper)] : []), name(k, 470, 62, 500, 34, { align: "center" }), link(k, "Shop", 40, { y: 69 }), bag(k, 1352, 56)]],
      (k) => [100, [k.box(40, 16, 1360, 68, k.soft, 99), name(k, 76, 34, 380, 30), link(k, "Shop", 580, { y: 39, align: "center" }), link(k, "New", 690, { y: 39, align: "center" }), link(k, "Contact", 800, { y: 39, align: "center" }), bag(k, 1326, 26)]],
      (k) => [118, [...k.wall(118), name(k, 420, 20, 600, 42, { align: "center" }), link(k, "Shop", 535, { y: 80, align: "center" }), link(k, "New", 660, { y: 80, align: "center" }), link(k, "Contact", 785, { y: 80, align: "center" }), bag(k, 1352, 20)]],
      (k) => [84, [...k.wall(84), link(k, "Shop", 330, { align: "right" }), link(k, "New", 460, { align: "right" }), name(k, 600, 22, 240, 36, { align: "center" }), link(k, "Our story", 870), link(k, "Contact", 1000), bag(k)]],
      (k) => [120, [k.band(0, 36, "Delivery everywhere in Tunisia", { size: 14, f1: k.st.f2, weight: 500, it: 0, up: 0, c1: k.isDark ? "#15181a" : k.paper, bg: k.isDark ? "#ece4d8" : k.ink }), ...(k.isDark ? [k.box(0, 36, 1440, 84, k.paper)] : []), name(k, 40, 60, 420, 34), link(k, "Shop", 1010, { y: 67, align: "right" }), link(k, "New", 1140, { y: 67, align: "right", w: 130 }), bag(k, 1352, 54)]],
      (k) => [110, [...k.wall(110), name(k, 40, 22, 700, 62), link(k, "Shop", 1000, { y: 48, align: "right" }), link(k, "Contact", 1140, { y: 48, align: "right", w: 130 }), bag(k, 1352, 34), k.rule(40, 109, 1360, k.ink)]],
      (k) => [92, [...k.wall(92), k.rule(40, 10, 1360), k.rule(40, 81, 1360), name(k, 470, 30, 500, 30, { align: "center" }), k.text("Shop", 13, 40, 36, 120, { up: 1, ls: 0.14, color: k.ink }), k.text("Contact", 13, 180, 36, 140, { up: 1, ls: 0.14, color: k.ink }), bag(k, 1352, 22)]],
      (k) => [92, [...k.wall(92), k.box(40, 14, 250, 64, k.ink, 14), { ...k.title(site.name, 28, 52, 32, 226, { own: 1, align: "center", color: k.paper }), go: k.home }, link(k, "Shop", 340, { y: 36 }), link(k, "New", 440, { y: 36 }), k.button("See the collection", 1310, 22, { end: 1, thin: 1 }), bag(k, 1352, 22)]],
      (k) => [84, [...k.wall(84), name(k, 40, 24, 420, 34), k.post(480, 24, 36), k.text("Clothes chosen with care", 15, 504, 31, 320), link(k, "Shop", 1080, { align: "right" }), link(k, "New", 1200, { align: "right" }), bag(k)]],
      (k) => [104, [...k.wall(104, k.soft), k.box(0, 0, 1440, 8, k.ink), name(k, 470, 34, 500, 38, { align: "center" }), link(k, "Shop", 40, { y: 44 }), link(k, "Contact", 1180, { y: 44, align: "right" }), bag(k, 1352, 32)]],
      (k) => [84, [...k.wall(84), k.post(300, 0, 84), k.post(1140, 0, 84), k.rule(0, 83, 1440), name(k, 30, 26, 240, 30, { align: "center" }), link(k, "Shop", 500, { align: "center" }), link(k, "New", 660, { align: "center" }), link(k, "Contact", 820, { align: "center" }), bag(k, 1266)]],
    ];
  })(),
  Banner: [
    (k) => [680, [k.box(0, 0, 1440, 680, k.isDark ? k.paper : k.soft), k.photo(0, 0, 1440, 680, { back: 1 }), k.title("New collection", 110, 170, 214, 1100, { align: "center" }), k.text("Pieces made to be worn every day.", 19, 420, 364, 600, { align: "center", color: k.ink }), k.button("See the collection", 720, 430, { mid: 1, paper: k.isDark ? k.paper : k.soft })]],
    (k) => { const a = k.flip ? 720 : 0, b = k.flip ? 100 : 820; return [660, [k.box(0, 0, 1440, 660, k.paper === "#ffffff" ? k.soft : k.paper), k.photo(a, 0, 720, 660), k.title("Our story", 82, b, 176, 540), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 18, b, 292, 460), k.button("Learn more", b, 420, { paper: k.paper === "#ffffff" ? k.soft : k.paper })]]; },
    (k) => { const a = k.flip ? 120 : 860, b = k.flip ? 720 : 120; return [760, [...k.wall(760), k.photo(a, 70, 460, 620, {}), k.title("Made to last", 104, b, 196, 620, { lines: 2 }), k.text("Pieces made to be worn every day.", 19, b, 440, 420), k.button("Discover", b, 520)]]; },
    (k) => [780, [...k.wall(780), k.title(site.name, 380, 20, 180, 1400, { own: 1, align: "center", color: k.soft }), k.photo(500, 80, 440, 620, k.shape(0)), k.text("New collection", 18, 60, 660, 300, { color: k.ink }), k.button("See the collection", 1380, 640, { end: 1, thin: 1 })]],
    (k) => [720, [k.box(0, 0, 1440, 720, k.isDark ? k.paper : k.soft), k.photo(0, 0, 1440, 720, { back: 1 }), k.title("A new season", 128, 50, 510, 900), k.text("Pieces made to be worn every day.", 18, 1060, 540, 320, { color: k.ink }), k.button("Discover", 1060, 612, { thin: 1 })]],
    (k) => [780, [...k.wall(780), ...three((i) => [k.photo(60 + i * 450, 60 + [0, 60, 20][i], 420, 470, k.shape(0))]), k.title("Three looks, one wardrobe", 64, 60, 660, 900), k.button("See everything", 1380, 668, { end: 1 })]],
    (k) => [780, [...k.wall(780), k.photo(90, 60, 470, 600, k.shape(0)), k.photo(430, 280, 320, 420, k.shape(1)), k.title("Worn your way", 92, 850, 200, 520, { lines: 2 }), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 18, 850, 420, 440), k.button("Learn more", 850, 550)]],
    (k) => { const c = k.isDark ? k.paper : k.ink, w = k.isDark ? k.ink : k.paper; return [220, [k.box(0, 0, 1440, 220, c), k.title("The sale has started", 66, 60, 74, 860, { color: w }), k.button("I want to see", 1380, 84, { end: 1, color: w, paper: c })]]; },
    (k) => [150 + (k.r % 3) * 30, [k.band(0, 150 + (k.r % 3) * 30, "New collection", {})]],
    (k) => [700, [...k.wall(700), k.photo(465, 95, 510, 510, { rad: 999 }), k.title("New", 150, 40, 260, 400, { align: "right" }), k.title("Season", 150, 1000, 260, 420), k.button("Discover", 720, 622, { mid: 1, thin: 1 })]],
    (k) => [600, [...k.wall(600), k.rule(50, 50, 1340, k.ink), k.rule(50, 549, 1340, k.ink), k.post(50, 50, 500, k.ink), k.post(1389, 50, 500, k.ink), k.title("Less, but better", 116, 140, 190, 1160, { align: "center" }), k.text("Pieces made to be worn every day.", 19, 420, 340, 600, { align: "center" }), k.button("See the collection", 720, 410, { mid: 1 })]],
    (k) => [540, [k.box(0, 0, 1440, 540, k.paper === "#ffffff" ? k.soft : k.paper), k.photo(960, 0, 480, 540), k.title("Prices that go down", 116, 60, 120, 840, { lines: 2 }), k.text("Write here until when.", 19, 60, 380, 400), k.button("I want to see", 60, 440, { paper: k.paper === "#ffffff" ? k.soft : k.paper })]],
    (k) => [900, [...k.wall(900), k.title("The art of dressing simply", 136, 50, 60, 880, { lines: 2 }), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 18, 1010, 90, 370), k.button("Learn more", 1010, 230, { thin: 1 }), k.photo(50, 380, 1340, 470, k.shape(1, { arch: 0 }))]],
    (k) => { const a = k.flip ? 60 : 840; return [720, [...k.wall(720), k.photo(k.flip ? 240 : 0, 0, 1200, 720), k.box(a, 130, 540, 460, k.paper, k.r % 2 ? 26 : 0), k.title("For the days that count", 66, a + 60, 190, 420, { lines: 2 }), k.text("Pieces made to be worn every day.", 18, a + 60, 370, 400), k.button("Discover", a + 60, 460)]]; },
    (k) => [720, [...k.wall(720), k.photo(0, 0, 720, 720), k.photo(720, 0, 720, 720), k.title("For her", 80, 44, 540, 560), k.title("For him", 80, 764, 540, 560), k.button("See", 44, 640, { thin: 1 }), k.button("See", 764, 640, { thin: 1 })]],
    (k) => [700, [...k.wall(700), ...three((i) => [k.photo(40 + i * 345, 60 + (i % 2) * 40, 325, 380, k.shape(0))], 4), k.title("Look again", 96, 40, 540, 700), k.text("Pieces made to be worn every day.", 18, 780, 576, 340), k.button("Discover", 1400, 570, { end: 1 })]],
    (k) => [640, [k.box(0, 0, 720, 640, k.ink), k.box(720, 0, 720, 640, k.soft), k.photo(470, 90, 500, 460, k.shape(2)), k.title("Day", 150, 50, 240, 380, { color: k.paper }), k.title("Night", 150, 1000, 240, 400, { align: "right", color: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" })]],
  ],
  Products_: [
    (k) => [740, [...k.wall(740), k.grid(490, 50, 460, 1, 1, 1.25)]], // one product alone
    (k) => [690, [...k.wall(690), k.title("New arrivals", 56, 40, 62, 900), k.button("See everything", 1400, 66, { end: 1, thin: 1 }), k.grid(40, 170, 1360, 4, 4, 1.25)]],
    (k) => [800, [...k.wall(800), k.title("Our favourites", 58, 220, 62, 1000, { align: "center" }), k.grid(100, 172, 1240, 3, 3, 1.25)]],
    (k) => [657, [k.photo(k.flip ? 914 : 0, 0, 526, 657, { label: "Face" }), k.grid(k.flip ? 0 : 526, 0, 914, 2, 2, 1.4376, { look: "card", box: ["color", "free", "line"][k.r % 3], gx: 0, gy: 0, pad: 9 })]],
    (k) => [920, [...k.wall(920), k.grid(40, 60, 1360, 2, 2, 1.1)]],
    (k) => [1200, [...k.wall(1200), k.title("The whole shop", 56, 40, 62, 900), k.grid(40, 170, 1360, 4, 8, 1.25)]],
    (k) => { const a = k.flip ? 1040 : 40, b = k.flip ? 40 : 420; return [600, [...k.wall(600), k.title("Chosen for you", 66, a, 90, 340, { lines: 2 }), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 17, a, 270, 310), k.button("See everything", a, 420), k.grid(b, 70, 980, 3, 3, 1.25)]]; },
    (k) => [740, [...k.wall(740), k.box(40, 40, 1360, 660, k.soft, 30), k.title("Four pieces, a thousand outfits", 54, 100, 94, 1240, { align: "center", ...(lightOf(k.soft) < 0.45 ? { color: "#ffffff" } : {}) }), k.grid(100, 200, 1240, 4, 4, 1.2, { box: "free", c1: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" })]],
    (k) => [560, [...k.wall(560), k.title("Little prices", 46, 40, 56, 800), k.grid(40, 140, 1360, 5, 5, 1.2, { gx: 16 })]],
    (k) => [1240, [...k.wall(1240), k.title("The essentials", 58, 220, 62, 1000, { align: "center" }), k.grid(100, 172, 1240, 3, 6, 1.05)]],
    (k) => { const a = k.flip ? 700 : 60, b = k.flip ? 60 : 780; return [820, [...k.wall(820), k.grid(a, 60, 680, 1, 1, 0.92), k.title("The piece of the moment", 78, b, 230, 580, { lines: 2 }), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 18, b, 430, 440), k.button("Discover", b, 560)]]; },
    (k) => [720, [...k.wall(720), k.title("New arrivals", 44, 40, 48, 800), k.text("Pieces made to be worn every day.", 16, 1000, 62, 400, { align: "right" }), k.rule(40, 122, 1360, k.ink), k.grid(40, 170, 1360, 4, 4, 1.3, { gx: 40, box: "free" })]],
    (k) => [830, [k.band(0, 90, "New arrivals"), ...(k.paper !== "#ffffff" ? [k.box(0, 90, 1440, 740, k.paper)] : []), k.grid(100, 150, 1240, 3, 3, 1.25)]],
    (k) => [640, [k.grid(0, 0, 1440, 3, 3, 1.3333, { look: "card", box: ["color", "line", "free"][k.r % 3], gx: 0, gy: 0, pad: 10 })]],
    (k) => [1010, [...k.wall(1010), k.photo(0, 0, 1440, 380), k.title("The set", 96, 60, 236, 800), k.grid(100, 440, 1240, 4, 4, 1.2)]],
  ],
  Photos: [
    (k) => [600, [...k.wall(600), ...three((i) => [k.photo(40 + i * 460, 50, 440, 500, k.shape(0))])]],
    (k) => [760, [...k.wall(760), k.photo(k.flip ? 600 : 40, 50, 800, 660, k.shape(3, { arch: 0 })), ...three((i) => [k.photo(k.flip ? 40 : 860, 50 + i * 340, 540, 320, k.shape(3, { arch: 0 }))], 2)]],
    (k) => [[600, 700, 720, 640][k.r], [[k.photo(0, 0, 1440, 600)], [...k.wall(700), k.photo(40, 40, 1360, 620, { rad: 34 })], [...k.wall(720), k.photo(0, 0, 1440, 560), k.title("In pictures", 60, 40, 600, 800), k.text("Write a few words about these photos.", 17, 1000, 624, 400, { align: "right" })], [k.photo(0, 0, 960, 640), k.photo(980, 0, 460, 640)]][k.r]],
    (k) => [420, [...k.wall(420), k.title("Follow us", 50, 320, 48, 800, { align: "center" }), ...three((i) => [k.photo(40 + i * 229, 146, 215, 215, k.shape(0, k.r % 3 ? {} : { rad: 999, arch: 0 }))], 6)]],
    (k) => [700, [...k.wall(700), ...three((i) => [k.photo(150 + i * 400, i === 1 ? 50 : 130, 340, i === 1 ? 600 : 500, {})])]],
    (k) => [460, [...k.wall(460), ...three((i) => [k.photo(70 + i * 335, 70, 295, 295, { rad: 999 }), k.text(["Morning", "Noon", "Evening", "Night"][i], 17, 70 + i * 335, 384, 295, { align: "center" })], 4)]],
    (k) => [680, [...k.wall(680), ...three((i) => [k.photo(40 + i * 345, 60 + (i % 2) * 90, 325, 440, k.shape(0))], 4)]],
    (k) => [840, [...k.wall(840), k.photo(40, 40, 440, 760, k.shape(1, { arch: 0 })), k.photo(500, 40, 440, 370, k.shape(1, { arch: 0 })), k.photo(500, 430, 440, 370, k.shape(1, { arch: 0 })), k.photo(960, 40, 440, 760, k.shape(1, { arch: 0 }))]],
    (k) => [760, [...k.wall(760), k.photo(40, 40, 1360, 400, k.shape(1, { arch: 0 })), ...three((i) => [k.photo(40 + i * 460, 460, 440, 260, k.shape(1, { arch: 0 }))])]],
    (k) => [660, [...k.wall(660), k.photo(40, 40, 670, 580), k.photo(730, 40, 670, 580)]],
    (k) => [560, [...k.wall(560), k.title("In pictures", 60, 40, 60, 330, { lines: 2 }), k.text("Write a few words about these photos.", 17, 40, 230, 280), ...three((i) => [k.photo(400 + i * 340, 60, 320, 440)])]],
    (k) => { const a = k.flip; return [900, [...k.wall(900), k.photo(a ? 700 : 80, 60, 660, 620, k.shape(0, { arch: 0 })), k.photo(a ? 300 : 620, 400, 520, 440, k.shape(0, { arch: 0 })), k.title("In pictures", 84, a ? 80 : 860, 160, 500), k.text("Write a few words about these photos.", 18, a ? 80 : 860, 270, 380)]]; },
    (k) => [620, [...k.wall(620), ...three((i) => [k.photo(i * 288, 0, 288, 620)], 5)]],
    (k) => [780, [...k.wall(780), k.title("Seen in town", 58, 40, 56, 900), k.text("Your Instagram", 17, 1100, 78, 300, { align: "right" }), k.photo(40, 150, 660, 570, k.shape(0, { arch: 0 })), ...three((i) => [k.photo(720 + (i % 2) * 345, 150 + (i >> 1) * 292, 335, 278, k.shape(0, { arch: 0 }))], 4)]],
  ],
  Text: [
    (k) => [380, [...k.wall(380), k.title("Say what makes you different", 68, 170, 86, 1100, { align: "center" }), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 19, 420, 206, 600, { align: "center" })]],
    (k) => [300, [k.box(0, 0, 1440, 300, k.paper === "#ffffff" ? k.soft : k.paper), ...three((i) => [k.title(["Fast delivery", "Pay on delivery", "Easy exchange"][i], 36, 60 + i * 460, 98, 400, { align: "center" }), k.text(["At your door in a few days.", "You pay when you receive it.", "The size is wrong? We change it."][i], 17, 60 + i * 460, 154, 400, { align: "center" }), ...(i ? [k.post(20 + i * 460, 90, 120)] : [])])]],
    (k) => [640, [...k.wall(640), k.title("Your questions", 64, 80, 80, 460, { lines: 2 }), ...three((i) => [k.rule(620, 84 + i * 165, 740), k.title(["How long does the delivery take?", "Can I change the size?", "How do I pay?"][i], 32, 620, 110 + i * 165, 740), k.text("Write the answer here.", 17, 620, 164 + i * 165, 700)])]],
    (k) => [480, [...k.wall(480), k.title("What they say", 58, 220, 66, 1000, { align: "center" }), ...three((i) => [k.box(40 + i * 460, 180, 440, 230, k.soft, k.r % 2 ? 24 : 0), k.text("Write here what a real customer told you.", 18, 72 + i * 460, 212, 376, { color: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" }), k.text("First name", 15, 72 + i * 460, 350, 376, { weight: 600, color: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" })])]],
    (k) => [560, [...k.wall(560), k.title("“", 260, 600, 40, 240, { own: 1, align: "center", color: k.isDark ? k.soft : k.soft, font: "Playfair Display", up: 0 }), k.title("Write here the sentence that says it all.", 72, 170, 190, 1100, { align: "center", lines: 2 }), k.text("Your name", 16, 520, 420, 400, { align: "center" })]],
    (k) => [420, [...k.wall(420), k.title("Our story", 100, 60, 90, 620), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 20, 760, 104, 600), k.button("Learn more", 760, 270, { thin: 1 }), k.rule(60, 380, 1320)]],
    (k) => [420, [...k.wall(420), ...three((i) => [k.title(`${i + 1}`, 110, 80 + i * 450, 70, 120, { own: 1, color: mix2(k.ink, k.paper, 0.55) }), k.title(["You choose", "We prepare", "You receive"][i], 38, 80 + i * 450, 206, 380), k.text(["Write one sentence here.", "Write one sentence here.", "Write one sentence here."][i], 17, 80 + i * 450, 264, 340)])]],
    (k) => [170, [k.band(0, 170, ["Pay on delivery", "Easy exchange", "Fast delivery"][k.r % 3])]],
    (k) => [620, [...k.wall(620), k.title("Dress for yourself", 230, 30, 130, 1380, { align: "center", lines: 1 }), k.rule(470, 420, 500, k.ink), k.text("Pieces made to be worn every day.", 19, 420, 450, 600, { align: "center" })]],
    (k) => [520, [k.box(0, 0, 720, 520, k.ink), k.box(720, 0, 720, 520, k.soft), k.title("We believe in less", 84, 70, 160, 580, { lines: 2, color: k.paper }), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 20, 800, 180, 540, { color: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" })]],
    (k) => [470, [...k.wall(470), ...three((i) => [k.rule(60, 60 + i * 92, 1320), k.title(["Delivery", "Exchange", "Payment", "Help"][i], 36, 60, 84 + i * 92, 460), k.text(["At your door in a few days.", "The size is wrong? We change it.", "You pay when you receive it.", "Your phone number"][i], 18, 760, 90 + i * 92, 620, { align: "right" })], 4)]],
    (k) => [460, [...k.wall(460), k.title("Come and see us", 84, 60, 80, 700, { lines: 1 }), k.text("Write your text here. Click it to change the words, the font, the size and the colour.", 18, 60, 196, 460), ...three((i) => [k.text(["Your phone number", "Your Instagram", "Your address"][i], 22, 860, 90 + i * 100, 520), k.rule(860, 150 + i * 100, 520)]), k.button("Contact", 60, 330)]],
    (k) => [520, [...k.wall(520), k.box(270, 50, 900, 420, k.soft, k.r % 2 ? 999 : 40), k.title("Thank you for being here", 62, 370, 170, 700, { align: "center", ...(lightOf(k.soft) < 0.45 ? { color: "#ffffff" } : {}) }), k.text("Write one sentence here.", 18, 470, 262, 500, { align: "center", color: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" }), k.title(site.name, 44, 470, 330, 500, { own: 1, align: "center", font: "Pinyon Script", up: 0, it: 0, weight: 400, color: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" })]],
  ],
  Footer: [
    (k) => [440, [...k.wall(440), k.title(site.name, 150, 40, 56, 1100, { own: 1 }), ...three((i) => [k.text(["Shop", "Contact"][i], 17, 40, 270 + i * 32, 200)], 2), ...three((i) => [k.text(["Your phone number", "Your Instagram"][i], 17, 320, 270 + i * 32, 300)], 2), k.text(`© ${site.name}`, 14, 40, 392, 400, { own: 1 })]],
    (k) => [380, [...k.wall(380), ...three((i) => [k.title(["Shop", "Help", "Contact"][i], 34, 100 + i * 440, 70, 360), k.text(["New", "Delivery", "Your phone number"][i], 16, 100 + i * 440, 130, 360), k.text(["Our favourites", "Exchange", "Your Instagram"][i], 16, 100 + i * 440, 162, 360)]), k.rule(100, 296, 1240), k.text(`© ${site.name}`, 14, 100, 322, 400, { own: 1 })]],
    (k) => [360, [...k.wall(360), k.title(site.name, 92, 170, 72, 1100, { own: 1, align: "center" }), k.text("Your phone number", 17, 420, 196, 600, { align: "center" })]],
    (k) => [560, [...k.wall(560), ...three((i) => [k.text(["Shop", "Delivery", "Your phone number", "Your Instagram"][i], 17, 60 + i * 340, 60, 300)], 4), k.rule(60, 120, 1320), k.title(site.name, 330, 30, 170, 1380, { own: 1, align: "center" }), k.text(`© ${site.name}`, 14, 60, 516, 400, { own: 1 })]],
    (k) => [420, [k.box(0, 0, 1440, 420, k.paper), k.box(0, 0, 560, 420, k.soft), k.title(site.name, 74, 60, 76, 440, { own: 1, ...(lightOf(k.soft) < 0.45 ? { color: "#ffffff" } : { color: "#15181a" }) }), k.text(`© ${site.name}`, 14, 60, 360, 400, { own: 1, color: lightOf(k.soft) < 0.45 ? "#dddddd" : "#55585a" }), ...three((i) => [k.title(["Shop", "Help"][i], 30, 660 + i * 380, 84, 300), k.text(["New", "Delivery"][i], 16, 660 + i * 380, 140, 300), k.text(["Our favourites", "Exchange"][i], 16, 660 + i * 380, 172, 300)], 2)]],
    (k) => [140, [...k.wall(140), k.title(site.name, 40, 40, 50, 380, { own: 1 }), k.text("Shop", 16, 560, 58, 100, { align: "center" }), k.text("Contact", 16, 680, 58, 120, { align: "center" })]],
    (k) => [500, [...k.wall(500), k.band(60, 110, "Follow us", { bg: k.soft, c1: lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a" }), k.title(site.name, 64, 60, 226, 560, { own: 1 }), ...three((i) => [k.text(["Shop", "Delivery", "Contact"][i], 17, 760 + i * 220, 240, 200)]), k.text("Your phone number", 17, 60, 316, 400), k.rule(60, 410, 1320), k.text(`© ${site.name}`, 14, 60, 440, 400, { own: 1 })]],
    (k) => [440, [...k.wall(440), k.box(40, 40, 1360, 360, k.soft, 32), ...((w) => [k.title(site.name, 86, 100, 90, 700, { own: 1, color: w }), k.text("Your phone number", 18, 100, 214, 400, { color: w }), k.text("Your Instagram", 18, 100, 248, 400, { color: w }), k.button("Contact", 1340, 100, { end: 1, thin: 1, color: w, paper: k.soft }), k.text(`© ${site.name}`, 14, 100, 340, 400, { own: 1, color: w })])(lightOf(k.soft) < 0.45 ? "#ffffff" : "#15181a")]],
    (k) => [400, [...k.wall(400), k.rule(60, 40, 1320, k.ink), k.title("Until next time", 86, 60, 84, 800), k.button("See the collection", 1380, 100, { end: 1 }), ...three((i) => [k.text(["Shop", "Delivery", "Exchange", "Contact"][i], 16, 60 + i * 180, 250, 170)], 4), k.text(`© ${site.name}`, 14, 60, 350, 400, { own: 1 })]],
    (k) => [420, [...k.wall(420), k.photo(k.flip ? 0 : 960, 0, 480, 420), k.title(site.name, 88, k.flip ? 560 : 60, 76, 780, { own: 1 }), k.text("Your phone number", 17, k.flip ? 560 : 60, 206, 400), k.text("Your Instagram", 17, k.flip ? 560 : 60, 238, 400), k.text(`© ${site.name}`, 14, k.flip ? 560 : 60, 360, 300, { own: 1 })]],
    (k) => [460, [...k.wall(460), k.post(480, 60, 260), k.post(960, 60, 260), k.title("Write to us", 38, 60, 70, 380), k.text("Your phone number", 17, 60, 132, 380), k.text("Your Instagram", 17, 60, 164, 380), k.title(site.name, 66, 500, 140, 440, { own: 1, align: "center" }), k.title("Good to know", 38, 1010, 70, 380), k.text("Pay on delivery", 17, 1010, 132, 380), k.text("Easy exchange", 17, 1010, 164, 380), k.rule(60, 380, 1320), k.text(`© ${site.name}`, 14, 60, 408, 400, { own: 1 })]],
  ],
  Slideshow: [ // the two of the templates, as they are there, with empty places for the photos
    (k) => { const o = BLANKS.runway.pages[0][3].find((x) => x[0] === "walk"), { looks: first, ...set } = o[6], wear = k.blank(first.length * 2); return [o[5], [{ ...k.living("walk", 0), ...structuredClone(set), f1: k.st.f1, f2: k.st.f2, w: WIDE, h: o[5], looks: first.map((l, i) => ({ ...newLook(i + 1, l), wears: wear.slice(i * 2, i * 2 + 2) })) }]]; },
    (k) => { const o = BLANKS.badhabit.pages[0][3].find((x) => x[0] === "rope"); return [492, [{ ...k.living("rope", 30), ...structuredClone(o[6]), ph: 310, f1: k.st.f1, f2: k.st.f2, w: WIDE, h: 432, ids: k.blank(8) }]]; },
    (k) => { const ids = k.blank(5); ids.forEach((i) => { const q = productOf(i); q.sizes = []; q.ing ??= [{ n: "" }, { n: "" }, { n: "" }]; }); return [740, [{ ...k.living("plates", 40), w: WIDE, h: 660, ps: 400, ids, c1: lightOf(/^#[0-9a-f]{6}$/i.test(page().bg) ? page().bg : "#ffffff") < 0.45 ? "#ffffff" : "#15181a" }]]; },
    ...Object.entries(SCENES).filter(([sc]) => !["tv", "tvend", "trip", "tripnote", "tripend"].includes(sc) && !(sc.startsWith("n_") && !FILMS[sc])).map(([sc, [, h]]) => (k) => { // the big interactive ones (scenes.js)
      const ids = k.blank(8), ground = { wheel: "#f0f0ef", book: "#5d7089", rail: "#dfded6", room: "#e6e7e7", ring: "#e9e9e9", reel: "#dfe2e3", stairs: "#dde0e2", counter: "#e6e9e0", chain: "#cdbfee", bath: "#f2a896", tvcase: "#000000", tvline: "#000000", trippile: "#0a0c0a", tripcols: "#0a0c0a", ...SHOP_GROUND }[sc]; if (/^(tv|trip)/.test(sc)) ids.forEach((i, j) => { productOf(i).cell = ["#4b86c6", "#d9a13b", "#e0705c", "#8d5fd3", "#58b27c", "#b83f6c", "#5a6fd8", "#6d9a3e"][j % 8]; });
      return [h, [{ ...k.living("scene", 0), sc, w: WIDE, h, ids, bg: ground, c1: ["book", "n_names", "n_cut"].includes(sc) ? "#ffffff" : /^tv/.test(sc) ? "#d6fff5" : /^trip/.test(sc) ? "#f4e9bf" : "#15181a", ...(sc === "wheel" ? { obj: "wheel", ps: 1000 } : {}), ...(/^trip/.test(sc) ? { wf: "Caveat", pics: Array(sc === "tripcols" ? 4 : 6).fill(null) } : {}), ...(sc === "book" ? { wf: "Covered By Your Grace" } : {}) }]];
    }),
  ],
};
// The empty places of a section are transparent: only a thin line, that can be read on what is under it. Their colour is chosen in the editor
function clearPlaces(kind, made) {
  if (kind === "Empty" || kind === "Slideshow") return made;
  const list = made.items, under_ = (p, x, y) => { const q = list.slice(0, list.indexOf(p)).findLast((o) => o.k === "box" && !o.art && (o.o ?? 1) > 0.5 && x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h && HEX.test(o.color)); return q?.color || (HEX.test(page().bg) ? page().bg : "#ffffff"); };
  for (const p of list) {
    if (p.k === "slot") { delete p.tone; p.none = lightOf(under_(p, p.x + p.w / 2, p.y + p.h / 2)) < 0.55 ? "#ffffff" : "#15181a"; }
    if (p.k === "grid") { Object.assign(p, { clean: 1, match: 0, bg: "", bg2: "" }); const c = p.tb || under_(p, p.x + p.w / 2, p.y + p.h / 2); if (HEX.test(p.c1) && Math.abs(lightOf(p.c1) - lightOf(c)) < 0.35) p.c1 = lightOf(c) < 0.55 ? "#ffffff" : "#15181a"; }
  }
  return made;
}
const SPECIALS_ = () => Object.entries(SCENES).filter(([sc]) => !["tv", "tvend", "trip", "tripnote", "tripend"].includes(sc) && !(sc.startsWith("n_") && !FILMS[sc])).map(([, x]) => x); // the same ones as in LAYOUTS.Slideshow, for their names
const SPECIAL_ORDER = ["n_shelf", "walk", "n_torch", "tvline", "n_reels", "tripcols", "room", "n_slabs", "n_master", "n_decks", "n_buckle", "tvcase", "n_moon", "n_grid", "n_field", "n_rack", "bath", "n_blot", "n_film", "n_hold", "n_waist", "n_tilt", "n_names", "n_opening", "n_press", "n_lens", "n_crate", "n_drag", "reel", "trippile", "n_soil", "rail", "n_tapes", "n_slice", "n_steps", "book", "n_museum", "n_real", "n_pinup", "chain", "n_screen", "n_files", "ring", "n_pile", "n_view", "n_word", "stairs", "n_peel", "n_room", "n_rip", "rope", "n_drift", "n_snip", "n_pets", "n_cut", "n_sacks", "n_tumble", "counter", "wheel", "n_fall", "plates"]; // the manga shelf, the models, then all the others mixed
const NOT_SHOWN = new Set(["n_bento", "n_verbs", "n_signs", "n_pack", "n_half", "n_zoom", "n_bowl", "n_fill", "n_facts", "n_orbit", "n_strip", "n_halves", "n_heat", "n_rise", "n_riot", "n_mpage", "n_lines", "n_map", "n_brew", "n_load", "n_need", "n_oswin", "n_hang", "n_sheet", "n_veil", "n_notes", "n_wash", "n_plinth", "n_wick", "n_unroll", "n_engrave", "n_level", "n_mist", "n_bits", "n_span", "n_cloth", "n_twice", "n_hours", "n_sol"].map((sc) => SCENES[sc])); // these stay in their templates, but are not offered in "Special"
const buildSection = (...a) => clearPlaces(a[0], planSection(...a));
const howMany = (kind) => (kind === "Slideshow" ? LAYOUTS.Slideshow.length : kind === "Empty" ? LAYOUTS.Empty.length : kind === "Photos" ? 101 : 100), planSection = (kind, at, taken = []) => { if (kind === "Photos" && at-- === 0) { const k = secKit(taken, 0, kind); return { h: 740, items: [...k.wall(740), k.photo(490, 50, 460, 640)] }; } /* one photo alone, the first */ const n = MORE.has(kind) ? MORE.mixed[kind][at] : at; if (n >= 50 && kind !== "Slideshow") { const [h, items] = MORE.make(kind, n - 50, taken); return { h, items }; } const list = LAYOUTS[kind], k = secKit(taken, n, kind), [h, items] = list[n % list.length](k); return { h, items: items.filter(Boolean) }; };
// The page, cut in its sections: what stands side by side goes together, and a title goes with what is under it
function sectionsOf(g) {
  const foot = footOf(g), head = new Set(inZone("Header", g)), list = g.items.filter((p) => !head.has(p) && (foot === null || p.y + p.h / 2 < foot - 1)).sort((a, b) => a.y - b.y), out = [];
  for (const p of list) { const s = out.at(-1); if (s && (p.y < s.end - 4 || (p.sec && s.items.some((q) => q.sec === p.sec)))) { s.items.push(p); s.end = Math.max(s.end, p.y + p.h); } else out.push({ top: p.y, end: p.y + p.h, items: [p] }); }
  const small = (s) => s.items.every((p) => ["text", "slot"].includes(p.k) && p.h < 230 && !(p.k === "slot" && p.kind === "i")) && !s.items.some((p) => p.sec);
  for (let i = out.length - 2; i >= 0; i--) if (small(out[i]) && !small(out[i + 1])) out.splice(i, 2, { top: out[i].top, end: out[i + 1].end, items: [...out[i].items, ...out[i + 1].items] });
  out.forEach((s, i) => { s.top = Math.min(s.top, ...s.items.map((p) => (p.sec ? p.y - (p.dy || 0) : p.y))); }); out.forEach((s, i) => { s.next = out[i + 1]?.top ?? foot ?? g.h; }); return out;
}
const cutsOf = (g) => { const s = sectionsOf(g); return [...new Set([...s.map((x) => x.top), footOf(g) ?? g.h])]; };
function afterSection(y) { chosen = []; inner = null; drawPage(); drawTabs(); drawSide(); keep(); desk.scrollTo({ top: Math.max(0, y * zoom - 50), behavior: "smooth" }); }
function addSection(kind, n, at, own = null) { // own: a section made by hand (studio.js)
  fixAll(); const g = page(), made = own || buildSection(kind, n), id_ = newId(); let y = at; if (g.free) return zoneSection(kind, made, at);
  if (kind === "Header") { // it takes the place of the old one
    const old = inZone("Header", g), bottom = Math.max(0, ...old.map((p) => p.y + p.h)); g.items = g.items.filter((p) => !old.includes(p));
    const first = Math.min(g.h, ...g.items.map((p) => p.y)), gap = first >= bottom ? first - bottom : 0, by = made.h + Math.min(gap, 60) - first; g.items.forEach((p) => { p.y = round(p.y + by); }); g.h += by; y = 0;
  } else if (kind === "Footer") { const f = footOf(g); if (f !== null) { const old = new Set(inZone("Footer", g)); g.items = g.items.filter((p) => !old.has(p)); g.h = f; } y = g.h; g.h += made.h; }
  else { g.items.forEach((p) => { if (p.y >= y - 1) p.y = round(p.y + made.h); }); g.h += made.h; }
  if (kind === "Header") made.items.forEach((p) => { p.hdr = 1; });
  made.items.forEach((p) => { p.grp = id_; if (kind !== "Header" && kind !== "Footer") { p.sec = id_; p.dy = p.y; } p.y += y; }); g.items.push(...made.items);
  afterSection(y); const l = make("div", { className: "zone_ new_" }); l.style.cssText = `top:${y * zoom}px;height:${made.h * zoom}px`; $("hold").append(l); setTimeout(() => l.remove(), 1500);
}
function moveSection(s, by) {
  const all = sectionsOf(page()), i = all.findIndex((x) => x.items[0].id === s.items[0].id), a = all[Math.min(i, i + by)], b = all[Math.max(i, i + by)]; if (!a || !b || a === b) return;
  const ha = b.top - a.top, hb = b.next - b.top; a.items.forEach((p) => { p.y = round(p.y + hb); }); b.items.forEach((p) => { p.y = round(p.y - ha); }); afterSection(by < 0 ? a.top : a.top + hb);
}
function dropSection(s) { const g = page(), gone = new Set(s.items), h = s.next - s.top; g.items = g.items.filter((p) => !gone.has(p)); g.items.forEach((p) => { if (p.y >= s.next - 1) p.y = round(p.y - h); }); g.h = Math.max(400, g.h - h); afterSection(s.top); say(t("The section is deleted. Undo brings it back.")); }
function copySection(s) { const g = page(), h = s.next - s.top, id_ = newId(), twin = s.items.map((p) => ({ ...structuredClone(p), id: newId(), y: round(p.y + h), sec: id_, dy: p.y - s.top })); g.items.forEach((p) => { if (p.y >= s.next - 1) p.y = round(p.y + h); }); twin.forEach((p) => { const i = p.to ? s.items.findIndex((x) => x.id === p.to) : -1; if (i > -1) p.to = twin[i].id; }); g.items.push(...twin); g.h += h; afterSection(s.next); }
// The window where a section is chosen: each one is drawn for real, small
let secKind = "Custom", eye = null;
const EMPTY_NAMES = ["NK_blank", "Header", "Banner", "Special", "Products_", "Photos", "Text", "Footer"]; // the same order as LAYOUTS.Empty
function openSections(at) {
  document.querySelector(".secs_")?.remove(); stopInk(false); secKind = "Custom";
  const mid = (desk.scrollTop + desk.clientHeight / 2) / zoom, y = at ?? cutsOf(page()).find((c) => c >= mid) ?? cutsOf(page()).at(-1); // after what is seen now
  const list = make("div", { className: "slist_" }), kinds = make("nav", { className: "skinds_" }), note = make("p", { className: "snote_" });
  const box = make("div", { className: "sbox_", role: "dialog", ariaModal: "true", ariaLabel: t("Add a section") }, make("div", { className: "shead_" }, make("h2", { textContent: t("Add a section") }), iconButton("shut", t("Close"), () => close())), kinds, make("div", { className: "sright_" }, note, list)), back = make("div", { className: "secs_" }, box);
  const calm = () => { closeDrawer(true); shop.host = null; shop.demo = []; };
  const draw = () => {
    calm();
    [...kinds.children].forEach((b) => b.setAttribute("aria-current", b.dataset.k === secKind)); list.scrollTop = 0; note.textContent = secKind === "Empty" ? t("NK_note") : secKind === "Header" ? t("It takes the place of the header of this page.") : secKind === "Footer" ? t("It takes the place of the footer of this page.") : ""; note.hidden = !note.textContent;
    eye?.disconnect(); list.classList.toggle("customs_", secKind === "Custom"); if (secKind === "Custom") { note.hidden = false; note.textContent = t("Your own sections. Make one, give it a name: it stays here."); return list.replaceChildren(...customList(y, close, draw)); }
    // the headers are thin: they take the whole width
    const wide = ["Header", "Slideshow"].includes(secKind), cols = wide ? [make("div", {})] : [make("div", {}), make("div", {})], high = cols.map(() => 0); list.replaceChildren(...cols); eye?.disconnect();
    // A section is drawn when it comes near what is seen
    eye = new IntersectionObserver((seen) => seen.forEach((s) => { if (!s.isIntersecting) return; eye.unobserve(s.target); const living_ = secKind === "Slideshow", taken = [], made = buildSection(secKind, Number(s.target.dataset.n), taken); if (living_ && s.target.dataset.n === "2") taken.forEach((q) => { q.ing = [1, 2, 3].map(() => ({ n: t("Ingredient") })); }); const a = make("div", { className: "art mini_art" }, ...made.items.map((p) => drawPart(p, living_))), view = s.target.firstChild; if (living_) { a.classList.add("show", "demo_"); shop.demo.push(...taken); a.addEventListener("pointerdown", () => { shop.host = a; }, true); } site.products = site.products.filter((q) => !taken.includes(q)); a.style.cssText = `${living_ ? `background:${page().bg};` : ""}height:${made.h}px;transform:scale(${view.clientWidth / WIDE})`; view.append(a); const fix = () => made.items.forEach((p, i) => { if (p.k === "text" && p.auto) { const e = a.children[i]; e.style.left = `${p.x + (p.w - e.offsetWidth) * ({ center: 0.5, right: 1 }[p.align] || 0)}px`; } }); fix(); document.fonts.ready.then(fix); setTimeout(fix, 900); }), { root: list, rootMargin: "500px" });
    const many_ = howMany(secKind), order_ = [...Array(many_).keys()]; if (secKind === "Slideshow") { const at_ = new Map([["walk", 0], ["rope", 1], ["plates", 2], ...SPECIALS_().map((x, i) => [Object.keys(SCENES).find((sc) => SCENES[sc] === x), i + 3])]), off_ = new Set([...at_].filter(([sc]) => NOT_SHOWN.has(SCENES[sc])).map(([, i]) => i)), first_ = SPECIAL_ORDER.map((sc) => at_.get(sc)).filter((i) => i !== undefined); order_.splice(0, order_.length, ...new Set([...first_, ...order_.filter((i) => !off_.has(i))])); }
    for (const n of order_) {
      const taken = [], h = buildSection(secKind, n, taken).h; site.products = site.products.filter((q) => !taken.includes(q));
      const tried = secKind === "Slideshow", view = make("div", { className: "sview_" }), put = tried && word(t("Add"), () => { close(); addSection(secKind, n, y); }, "dark"), b = tried ? make("div", { className: "scard_ try_" }, view, make("div", { className: "tryrow_" }, make("b", { textContent: t(["Model switch", "Rope", "Menu slideshow", ...SPECIALS_().map((x) => x[0])][n]) }), make("span", { textContent: t(["Click the model in the middle: it opens. Then put the mouse on its clothes to zoom.", "Put the mouse on the clothes: they turn.", "Pull a plate or use the arrows: its price and its ingredients appear.", ...SPECIALS_().map((x) => x[2])][n]) }), put)) : make("button", { type: "button", className: "scard_", ariaLabel: `${t(secKind)} ${n + 1}` }, view), c = high.indexOf(Math.min(...high)); b.dataset.n = n; view.style.aspectRatio = `${WIDE}/${h}`; view.inert = !tried; high[c] += h + 60; cols[c].append(b); eye.observe(b);
      if (secKind === "Empty") { b.classList.add("nempty_"); b.append(make("span", { className: "ncap_", textContent: t(EMPTY_NAMES[n]) })); }
      if (!tried) b.addEventListener("click", () => { close(); if (secKind !== "Empty") return addSection(secKind, n, y); fixAll(); const kind = ["Header", "Footer"].includes(EMPTY_NAMES[n]) ? EMPTY_NAMES[n] : "Empty"; addSection(kind, n, y, buildSection("Empty", n)); });
    }
  };
  kinds.append(...["Custom", "Empty", "Header", "Banner", "Slideshow", "Products_", "Photos", "Text", "Footer"].map((k) => { const b = make("button", { type: "button", textContent: t(k === "Slideshow" ? "Special" : k === "Empty" ? "NK_empty" : k) }); b.dataset.k = k; b.insertAdjacentHTML("afterbegin", svg(KIND_FACE[k])); b.addEventListener("click", () => { secKind = k; draw(); }); return b; }));
  const keys = (e) => { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); if (box.querySelector(".drawer.on")) closeDrawer(); else close(); } }, close = () => { calm(); removeEventListener("keydown", keys, true); back.classList.add("off_"); setTimeout(() => back.remove(), 200); };
  back.addEventListener("pointerdown", (e) => { if (e.target === back) close(); }); addEventListener("keydown", keys, true); if (editing) stopEdit(); document.body.append(back); draw(); kinds.querySelector("[aria-current=true]").focus({ preventScroll: true });
}
// On the page: the "+" on the line between two sections, the tools of the section under the mouse, and a button after the last one
const plus_ = make("div", { className: "plus_", hidden: true }), tools_s = make("div", { className: "stools_", hidden: true }); let over_s = null;
// Pulling the line makes the section above it bigger or smaller: its colour or its photo grows, and what is under it follows
function pullLine() {
  const b = make("button", { type: "button", className: "pull_", title: t("Pull to make the section bigger"), ariaLabel: t("Pull to make the section bigger"), innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/></svg>' }); let hold = null;
  b.addEventListener("pointerdown", (e) => {
    if (e.button) return; e.preventDefault(); const g = page(), y = Number(plus_.dataset.y), s = sectionsOf(g).find((x) => Math.abs(x.next - y) < 2), top = s ? s.top : 0, above = g.items.filter((p) => p.y < y - 1 && p.y + p.h > top + 1);
    const grows = (p) => ["box", "image", "video", "slot", "album", "walk", "gallery", "thanks"].includes(p.k) && !p.r && p.h > 40 && p.y + p.h >= y - 6 && p.y <= top + (y - top) * 0.25, big = above.filter(grows);
    hold = { at: e.clientY, y, h: g.h, under: g.items.filter((p) => p.y >= y - 1).map((p) => [p, p.y]), big: big.map((p) => [p, p.h]), least: Math.max(top + 60 - y, ...above.filter((p) => !big.includes(p)).map((p) => p.y + p.h - y)) }; b.setPointerCapture(e.pointerId); tools_s.hidden = true; plus_.classList.add("pulled_");
  });
  b.addEventListener("pointermove", (e) => {
    if (!hold) return; const by = round(Math.max(Math.min(hold.least, 0), (e.clientY - hold.at) / zoom)), show = (p) => { const n = nodeOf(p.id); if (n) place(n, p); };
    hold.under.forEach(([p, was]) => { p.y = round(was + by); show(p); }); hold.big.forEach(([p, was]) => { p.h = round(was + by); show(p); }); page().h = Math.max(400, round(hold.h + by)); plus_.style.top = `${(hold.y + by) * zoom}px`; plus_.dataset.y = hold.y + by; setZoom();
  });
  const up = () => { if (!hold) return; hold.big.forEach(([p]) => redraw(p)); hold = null; plus_.classList.remove("pulled_"); keep(); drawOver(); };
  b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); return b;
}
// The background of any section: the special part that fills it, its block of colour, or a new block behind everything
function partOfSection(s, make_ = true) { // what holds its background
  const wide = (p) => p.w >= WIDE * 0.9, high = (p) => p.h >= (s.next - s.top) * 0.6, live_ = s.items.find((p) => p.k !== "grid" && LIVE[p.k] && wide(p) && high(p)); if (live_) return live_;
  const b = s.items.filter((p) => p.k === "box" && wide(p) && high(p)).sort((x, y) => y.h - x.h)[0]; if (b || !make_) return b || null;
  const g = page(), first_ = s.items.find((p) => p.sec), all = sectionsOf(g), i = all.findIndex((x) => x.items[0].id === s.items[0].id), full = (x) => x.items.some((p) => p.w >= WIDE * 0.9 && (p.k === "box" || p.k === "image" || (p.k !== "grid" && LIVE[p.k]))), up = all[i - 1], low = all[i + 1]; // the empty space around it is shared with its neighbours
  const top = up && up.end < s.top ? (full(up) ? up.end : (up.end + s.top) / 2) : s.top, end = low && low.top > s.end ? (full(low) ? low.top : (s.end + low.top) / 2) : Math.max(s.end, s.next), n = { ...base("box", 0, round(top), WIDE, round(end - top)), color: g.bg, rad: 0, back: 1, ...(first_ ? { sec: first_.sec, grp: first_.grp, dy: round(top - s.top) } : {}) };
  g.items.unshift(n); s.items.unshift(n); drawPage(); return n;
}
function groundOfSection(s) {
  const p = partOfSection(s, false); if (p && p.k !== "box" && groundOf(p)) return groundOf(p);
  return { now: p?.color || page().bg, set(v) { const b = partOfSection(s); b.color = v; delete b.zero; redraw(b); keepSoon(); } };
}
function sectionColour() {
  const c = make("input", { type: "color", ariaLabel: t("Background of the section") }), l = make("label", { className: "icon scol_", title: t("Background of the section") }, c); let at = null;
  l.addEventListener("pointerenter", () => { at = groundOfSection(over_s); if (HEX.test(at.now)) c.value = at.now; }); c.addEventListener("input", () => { at ??= groundOfSection(over_s); at.set(c.value); at = groundOfSection(over_s); }); c.addEventListener("change", () => keep()); return l;
}
function sectionTools() {
  const hold = $("hold"), end = make("button", { type: "button", className: "send_", innerHTML: DRAW_PLUS }, make("span", { textContent: t("Add a section") })), b = make("button", { type: "button", innerHTML: DRAW_PLUS }, make("span", { textContent: t("Add a section") }));
  end.addEventListener("click", () => openSections(footOf(page()) ?? page().h)); b.addEventListener("click", () => openSections(Number(plus_.dataset.y))); plus_.append(b, pullLine()); hold.append(plus_, tools_s, end);
  for (const e of [plus_, tools_s, end]) e.addEventListener("pointerdown", (x) => x.stopPropagation());
  tools_s.append(iconButton("up", t("Move the section up"), () => moveSection(over_s, -1)), iconButton("down", t("Move the section down"), () => moveSection(over_s, 1)), iconButton("copy", t("Duplicate the section"), () => copySection(over_s)), iconButton("bin", t("Delete the section"), () => dropSection(over_s)), sectionColour(), sectionPhoto());
  const hide = () => { plus_.hidden = tools_s.hidden = true; }; let wait = null;
  desk.addEventListener("pointermove", (e) => { if (wait) { wait = e; return; } wait = e; requestAnimationFrame(() => { const x = wait; wait = null; follow_(x); }); });
  function follow_(e) {
    if (drag || editing || writing || e.buttons || isPhone()) return hide(); if (e.target.closest(".quick")) return hide(); if (e.target.closest(".stools_")) return;
    const y = (e.clientY - art.getBoundingClientRect().top) / zoom, all = sectionsOf(page()), cut = chosen.length ? undefined : cutsOf(page()).find((c) => Math.abs(c - y) * zoom < 15), s = all.find((x) => y >= x.top && y < x.next);
    plus_.hidden = cut === undefined; if (cut !== undefined) { plus_.dataset.y = cut; plus_.style.top = `${cut * zoom}px`; }
    if (chosen.length || !s) { tools_s.hidden = true; return; } over_s = s; tools_s.hidden = false; tools_s.style.top = `${Math.max(s.top * zoom, desk.scrollTop - hold.offsetTop) + 14}px`;
    const i = all.indexOf(s); tools_s.children[0].disabled = !i; tools_s.children[1].disabled = i === all.length - 1;
  }
  desk.addEventListener("pointerleave", hide); desk.addEventListener("pointerdown", (e) => { if (!e.target.closest(".plus_,.stools_")) hide(); });
}
const DRAW_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
if (!only) sectionTools();
