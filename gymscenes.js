"use strict";
// ---------- The special sections of template 25 (gym equipment) ----------
// Same tools as tapescenes.js and hotscenes.js
const GYM_NEW = {
  n_press: ["Big word and floor", 720, "Your product stands on the gym floor, in front of a giant word. The line at the bottom goes from light to heavy."],
  n_halves: ["Two halves", 2700, "When people scroll, the words go up and the photos come down, one after the other."],
  n_rack: ["Row of cards", 720, "Your products side by side. The row goes by itself, and people can pull it."],
  n_load: ["How heavy is it?", 800, "Four weights on one line. Pull the line: the weight comes down on the scale and the number turns."],
};
Object.assign(FILMS, GYM_NEW); Object.assign(SCENES, GYM_NEW); Object.assign(SHOP_GROUND, { n_press: "#c9cecd", n_halves: "#16181a", n_rack: "#16181a", n_load: "#dde1e0" });
for (const [w, l] of Object.entries({
  "Big word and floor": ["Grand mot et sol", "كلمة كبيرة وأرضية"], "How heavy is it?": ["Ça pèse combien ?", "كم يزن؟"], "The floor": ["Le sol", "الأرضية"], "Weight 1": ["Poids 1", "الوزن 1"], "Weight 2": ["Poids 2", "الوزن 2"], "Weight 3": ["Poids 3", "الوزن 3"], "Weight 4": ["Poids 4", "الوزن 4"],
  "Your product stands on the gym floor, in front of a giant word. The line at the bottom goes from light to heavy.": ["Votre produit est posé sur le sol de la salle, devant un mot géant. La ligne du bas va de léger à lourd.", "منتجك على أرضية القاعة أمام كلمة ضخمة. الخط السفلي من الخفيف إلى الثقيل."],
  "Four weights on one line. Pull the line: the weight comes down on the scale and the number turns.": ["Quatre poids sur une ligne. Tirez la ligne : le poids se pose sur la balance et le chiffre tourne.", "أربعة أوزان على خط واحد. اسحب الخط فينزل الوزن على الميزان ويدور الرقم."],
  "Strong": ["Force", "الرياضة"], "The gym comes home.": ["La salle vient chez vous.", "القاعة تأتي إلى بيتك."], "Light weight": ["Léger", "خفيف"], "Heavy": ["Lourd", "ثقيل"],
  "Six in the morning. Nobody here.": ["Six heures du matin. Personne.", "السادسة صباحًا. لا أحد هنا."], "The weights are waiting for you.": ["Les poids vous attendent.", "الأوزان في انتظارك."], "One more. Then one more.": ["Encore une. Et encore une.", "مرة أخرى. ثم مرة أخرى."], "That is the whole secret.": ["C’est tout le secret.", "هذا كل السر."],
  "Build your corner": ["Montez votre coin", "ابنِ ركنك"], "Pull the line and compare.": ["Tirez la ligne et comparez.", "اسحب الخط وقارن."], "In kilograms. Start light, the rest comes with time.": ["En kilos. Commencez léger, le reste vient avec le temps.", "بالكيلوغرام. ابدأ خفيفًا والباقي يأتي مع الوقت."],
  "Small dumbbell": ["Petit haltère", "دمبل صغير"], "A big bottle of water, and a half.": ["Une grande bouteille d’eau, et demie.", "قارورة ماء كبيرة ونصف."], "Iron plate": ["Disque en fonte", "قرص حديدي"], "A car tyre.": ["Un pneu de voiture.", "عجلة سيارة."], "Orange kettlebell": ["Kettlebell orange", "كيتلبل برتقالي"], "A child who does not want to walk.": ["Un enfant qui ne veut plus marcher.", "طفل لا يريد المشي."], "Green kettlebell": ["Kettlebell verte", "كيتلبل أخضر"], "The suitcase that is too heavy for the plane.": ["La valise trop lourde pour l’avion.", "الحقيبة الأثقل من المسموح في الطائرة."],
})) WORDS[w] ??= l;
// A real button on a drawing: it opens the product
const gymGo = (k, get, word, cls = "") => { const b = make("button", { type: "button", className: `g0_go ${cls}` }, said_(k, word)); b.dataset.still = 1; if (!k.live) b.tabIndex = -1; b.addEventListener("click", (e) => { e.stopPropagation(); if (k.live) k.touch(get()); }); return b; };

// ---------- The giant word, and the product on its hill ----------
FRESH.n_press = (k) => {
  const { box, p, live, stage, list, n, W, H, small, name, price, turner, tap, touch, said, TOP, h, el, place, photo, hot, wire, line } = k, size = small ? 250 : Math.min(560, h * 0.74), low = small ? 156 : 70, cx = W / 2;
  const word = said(p, "h2", "Strong", { className: "s_title g1_word" }), wrap = el("g1_wrap", word), wy = small ? 34 : TOP + 14, wh = small ? 190 : h * 0.5; place(wrap, 0, wy, W, wh); fitBox(word, W - (small ? 28 : 96), wh * 1.12, small ? 230 : 640);
  const hill = place(partOf(k, 0, "gym/floor.webp", "g1_hill"), 0, H - low - (small ? 40 : 66), W, small ? 46 : 72), room = place(el("g1_room"), cx - size / 2, H - low - (small ? 14 : 26) - size, size, size), foot_ = place(el("g1_foot"), 0, H - low - (small ? 0 : 6), W, low + 6), items = list.map((q, i) => { const e = photo(q, i, "g1_it"); room.append(e); tap(e, () => touch(q)); return e; });
  const card = el("g1_card"), left = el("g1_left"); let on = -1;
  if (small) { place(card, 16, H - 146, W - 32, 78); stage.append(wrap, hill, room, foot_, card); } else { place(left, 48, H - low - 230, 290, 150); place(card, W - 48 - 290, H - low - 230, 290, 150); stage.append(wrap, hill, room, foot_, left, card); left.append(said(p, "h3", "The gym comes home.", { className: "s_title" })); }
  const say = make("p", { className: "s_text g1_say" }); if (!small) left.append(say);
  const show = (i) => { if (i === on) return; on = i; const q = list[i]; hot(card, { product: q.id, hang: i }); card.replaceChildren(name(q), el("g1_buy", price(q), gymGo(k, () => list[on], "Take it"))); say.textContent = q.text || ""; hot(say, { product: q.id }); items.forEach((e, j) => e.classList.toggle("g1_on", j === i)); };
  const r = line(Math.max(0, n - 1)), turn = turner({ box, p, live, max: Math.max(0, n - 1), per: small ? 170 : 260, put: (u) => { items.forEach((e, i) => { const d = i - u, a = Math.abs(d); if (a > 1.1) { e.style.visibility = "hidden"; return; } e.style.visibility = ""; e.style.transform = `translate3d(${(d * (small ? 420 : 1200)).toFixed(1)}px,${(-Math.sin(Math.min(1, a) * Math.PI) * 30).toFixed(1)}px,0) rotate(${(d * 14).toFixed(2)}deg)`; }); show(Math.max(0, Math.min(n - 1, Math.round(u)))); if (document.activeElement !== r || !live) r.value = u; } });
  stage.append(el("n_foot g1_line", said(p, "span", "Light weight"), r, said(p, "span", "Heavy"))); return wire(turn, r);
};

// ---------- Two halves: the words go up, the photos come down ----------
FRESH.n_halves = (k) => {
  const { p, live, W, small, said, el, place, box } = k, L = [["Six in the morning. Nobody here.", "hall"], ["The weights are waiting for you.", "row"], ["One more. Then one more.", "steel"]];
  holdScreen(k, [0.05, 0.5, 1], (pin, V) => {
    const w = small ? W : W / 2, hw = small ? V * 0.42 : V, hp = V - (small ? hw : 0), words = place(el("g2_half"), 0, small ? hp : 0, w, hw), photos = place(el("g2_half"), small ? 0 : w, 0, w, hp), put = () => {}; put.scrub = [];
    L.forEach(([word, f], i) => {
      const a = place(el(`g2_say g2_${i}`), 0, 0, w, hw), t_ = said(p, "h2", word, { className: "s_title" }), b = place(partOf(k, i, `gym/${f}.webp`, "g2_pic"), 0, 0, w, hp), tw = w - (small ? 40 : 200); a.append(t_); if (i === 2) a.append(said(p, "p", "That is the whole secret.")); words.append(a); photos.append(b); place(t_, 0, 0, tw, 10); free_(t_); t_.style.position = "static"; fitBox(t_, tw, hw * (small ? 0.62 : 0.56), small ? 58 : 128);
      if (!i) return; const s = i === 1 ? 0.16 : 0.58, e = s + 0.26, move = (y) => [{ at: 0, transform: `translateY(${y}px)`, visibility: "hidden" }, { at: s, transform: `translateY(${y}px)`, visibility: "visible", easing: "cubic-bezier(.45,0,.55,1)" }, { at: e, transform: "translateY(0px)", visibility: "visible" }, { at: 1, transform: "translateY(0px)", visibility: "visible" }]; put.scrub.push([a, move(hw)], [b, move(-hp)]);
    });
    pin.append(photos, words); return put;
  });
  return { near: () => {} };
};

// ---------- The row of cards ----------
FRESH.n_rack = (k) => {
  const { box, p, live, stage, list, n, W, H, small, name, price, turner, tap, touch, el, place, photo, hot, wire, move, said } = k, cw = small ? 230 : 372, gap = small ? 14 : 24, m = small ? 18 : 48, ty = small ? 100 : 190, ch = H - ty - (small ? 40 : 72), M = n * Math.max(1, Math.ceil((W / (cw + gap) + 3) / n)), h = said(p, "h2", "Build your corner", { className: "s_title g3_h" }); place(h, m, small ? 34 : 64, W - m * 2 - (small ? 0 : 200), small ? 50 : 90); free_(h); fitBox(h, W - m * 2 - (small ? 0 : 200), small ? 52 : 92, small ? 40 : 76); stage.append(h);
  const row = place(el("g3_row"), 0, ty, W, ch), cards = Array.from({ length: M }, (_, i) => { const q = list[i % n], j = i % n, e = place(el("g3_card", photo(q, j), hot(el("g3_say", name(q), price(q)), { product: q.id, hang: j })), 0, 0, cw, ch); e.style.setProperty("--in", q.cell || "#eadfd2"); row.append(e); tap(e, () => touch(q)); return e; }); stage.append(row);
  const turn = turner({ box, p, live, loop: true, per: cw + gap, put: (u) => cards.forEach((e, i) => { let d = (((i - u) % M) + M) % M; if (d > M - 1.4) d -= M; const x = d * (cw + gap) + m, off = x > W || x < -cw; if (e.off !== off) { e.off = off; e.style.visibility = off ? "hidden" : ""; } if (!off) e.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; }) }), res = wire(turn);
  if (!small) { const b = (by, d, w) => { const x = make("button", { type: "button", className: "g3_go", ariaLabel: t(w), innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` }); x.dataset.still = 1; if (!live) x.tabIndex = -1; x.addEventListener("click", (e) => { e.stopPropagation(); if (live) { mine = performance.now(); turn.by(by); } }); return x; }; stage.append(place(el("g3_nav", b(-1, "M14 5l-7 7 7 7", "Previous"), b(1, "M10 5l7 7-7 7", "Next")), W - m - 108, 76, 108, 50)); }
  let mine = 0; if (move) { box.addEventListener("pointerdown", () => { mine = performance.now(); }); const id = setInterval(() => { if (!box.isConnected) return clearInterval(id); const b = box.getBoundingClientRect(); if (performance.now() - mine > 7000 && !document.hidden && b.top < innerHeight * 0.4 && b.bottom > innerHeight * 0.4 && !box.matches(":focus-within,:hover") && !document.querySelector(".win_.on,.drawer")) turn.by(1); }, 3600); }
  return { ...res, near: (i) => turn.go(Math.round(turn.u()) + ((((i - Math.round(turn.u())) % n) + n) % n)) };
};

// ---------- How heavy is it? A real scale (a photo): the weight comes down in its tray, behind its front edge, and the number turns on its screen ----------
const KILOS_ = [2.5, 10, 16, 24], SCALE_ = { w: 1232, h: 1354, screen: [803, 66, 386, 190], tray: [400, 908] }; // where its screen and its tray are, on the photo
const kiloOf = (q) => { const l = [q?.weight, ...(q?.info || []).map((x) => x.v)].map(String).find((x) => /\d\s*(kg|g|كغ|غ)\b/i.test(x)) || ""; const m = l.match(/(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g)/i); return m ? (Number(m[1]) || 1) * Number(m[2].replace(",", ".")) * (/^g/i.test(m[3]) ? 0.001 : 1) : null; };
FRESH.n_load = (k) => {
  needFont("Share Tech Mono");
  const { box, p, live, stage, W, H, small, said, el, place, line, move } = k, L = [["Small dumbbell", "A big bottle of water, and a half.", "hex2_"], ["Iron plate", "A car tyre.", "plate_"], ["Orange kettlebell", "A child who does not want to walk.", "orange_"], ["Green kettlebell", "The suitcase that is too heavy for the plane.", "green_"]].map(([w, s, f], i) => ({ w, s, f, v: Number(p.kg?.[i] ?? KILOS_[i]) })), N = L.length, m = small ? 18 : 48, kilos = (v) => (Math.round(v * 10) / 10).toLocaleString("fr-FR");
  const sh = small ? 356 : Math.min(H - 70, 740), z = sh / SCALE_.h, sx = small ? (W - SCALE_.w * z) / 2 : W - 70 - SCALE_.w * z, sy = small ? 104 : H - 34 - sh, lw = small ? W - m * 2 : 560, col = lw / N, ty = small ? 580 : 486, th = small ? 54 : 104, [ox, oy, ow, oh] = SCALE_.screen, [bx, by] = SCALE_.tray, ww = 560 * z, wh_ = 470 * z;
  const h = said(p, "h2", "How heavy is it?", { className: "s_title g4_h" }), tip_ = said(p, "p", "Pull the line and compare.", { className: "g4_tip" }), unit = said(p, "p", "In kilograms. Start light, the rest comes with time.", { className: "g4_unit" }); place(h, m, small ? 26 : 64, small ? W - m * 2 : 620, small ? 50 : 110); free_(h); fitBox(h, small ? W - m * 2 : 620, small ? 50 : 110, small ? 40 : 96); place(tip_, m, small ? 74 : 178, small ? W - m * 2 : 520, 30);
  const layer = (f) => place(el(`g4_scale g4_${f}`, make("img", { src: `templates/gym/${f}.webp`, alt: "", draggable: false })), sx, sy, SCALE_.w * z, sh), shade = place(el("g4_shade"), sx + 10 * z, sy + 1180 * z, 1020 * z, 190 * z), wh = wheels_("g4_num", "000,0"), screen = place(el("g4_screen", wh.box, make("span", { className: "g4_kg", textContent: "kg" })), sx + ox * z, sy + oy * z, ow * z, oh * z); screen.style.setProperty("--fs", `${118 * z}px`); if (p.led) screen.style.setProperty("--led", p.led);
  const at_ = (e) => place(e, sx + bx * z - ww / 2, sy + by * z - wh_, ww, wh_), talk = (w, s) => place(el("g4_who", w, s), m, small ? 474 : 252, lw, small ? 84 : 170), pics = L.map((x, i) => at_(partOf(k, i, `gym/${x.f}.webp`, "g4_pic"))), who = L.map((x) => talk(said(p, "h3", x.w, { className: "s_title" }), said(p, "p", x.s)));
  const minis = L.map((x, i) => { const e = place(el("g4_mini", partOf(k, i, `gym/${x.f}.webp`, "g4_small"), make("b", { textContent: `${kilos(x.v)} kg` })), m + col * i, ty, col, th + (small ? 28 : 40)); if (live) { e.role = "button"; e.tabIndex = 0; e.addEventListener("click", () => go(i)); e.addEventListener("keydown", (y) => { if (y.key === "Enter" || y.key === " ") { y.preventDefault(); y.stopPropagation(); go(i); } }); } return e; });
  const r = line(N - 1), foot = place(el("n_foot g4_line", r), m + col / 2 - 14, ty + th + (small ? 32 : 48), lw - col + 28, 40); place(unit, m, small ? H - 52 : H - 74, small ? W - m * 2 : lw, 26); stage.append(shade, layer("scale"), ...pics, layer("scale_front"), screen, h, tip_, ...who, ...minis, foot, unit);
  let at = -1, now_ = 0, frame = 0, guest = []; const read = (v) => { v = Math.max(0, Math.min(999.9, Number(v) || 0)); wh.say(v.toFixed(1).replace(".", ",").padStart(5, " "), `${kilos(v)} kg`); }, leave = () => { guest.forEach((e) => { e.classList.remove("g4_on"); setTimeout(() => e.remove(), 900); }); guest = []; };
  const show = (on) => { if (on === at) return; at = on; leave(); if (on >= 0) read(L[on].v); [pics, who, minis].forEach((g) => g.forEach((e, j) => e.classList.toggle("g4_on", j === on))); };
  const go = (to) => { cancelAnimationFrame(frame); show(to); const from = now_, t0 = performance.now(), run = (t_) => { const e = Math.max(0, Math.min(1, (t_ - t0) / 1300)), s = e < 0.5 ? 4 * e ** 3 : 1 - (2 - 2 * e) ** 3 / 2; now_ = r.value = from + (to - from) * s; if (e < 1 && box.isConnected) frame = requestAnimationFrame(run); }; frame = requestAnimationFrame(run); };
  r.addEventListener("input", () => { if (live) { cancelAnimationFrame(frame); now_ = +r.value; show(Math.round(now_)); } }); r.addEventListener("change", () => live && go(Math.round(now_))); now_ = live && move ? 0 : 2; show(now_); r.value = now_;
  let eye = null; if (live && move) { eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); setTimeout(() => box.weighed_ || go(2), 500); } }, { threshold: 0.6 }); eye.observe(box); }
  // Another number, asked by an event (events.js): with a product, its photo goes on the scale too
  const weigh = (v, q) => { box.weighed_ = 1; if (!q) return read(v); const same = L.findIndex((x) => x.w === q.name); show(-1); at = -1; const pic_ = at_(el("g4_pic", q.front?.key ? pic(q.front, "") : "")), says = talk(make("h3", { className: "s_title", textContent: q.name }), make("p", { textContent: q.text || "" })); says.dir = "auto"; screen.before(pic_); pic_.previousElementSibling.before(pic_); stage.append(says); guest = [pic_, says]; void pic_.offsetWidth; guest.forEach((e) => e.classList.add("g4_on")); read(v); };
  return { near: () => {}, weigh };
};
document.addEventListener("DOMContentLoaded", () => Object.assign(PIC_NAMES, { n_press: ["The floor"], n_halves: ["Photo 1 of 3", "Photo 2 of 3", "Photo 3 of 3"], n_load: ["Weight 1", "Weight 2", "Weight 3", "Weight 4"] })); // pics.js comes later
