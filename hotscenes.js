"use strict";
// ---------- The special sections of template 25 (harissa and chillies), made after the red film ----------
// Same tools as tapescenes.js
const HOT_NEW = {
  n_riot: ["Hot title", 720, "Your product stands on a hill of chillies, in front of a giant word. The line at the bottom goes from mild to very hot."],
  n_rise: ["Two halves", 2400, "When people scroll, the words go up and the photos come down, one after the other."],
  n_tilt: ["Row of cards", 720, "Your products side by side. The row goes by itself, and people can pull it."],
  n_heat: ["How hot is it?", 800, "Four chillies on one line. Pull the line: the big number and the words change."],
};
Object.assign(FILMS, HOT_NEW); Object.assign(SCENES, HOT_NEW); Object.assign(SHOP_GROUND, { n_riot: "#bd1a10", n_rise: "#1b0e0b", n_tilt: "#f6f1ea", n_heat: "#1b0e0b" });
for (const [w, l] of Object.entries({
  "Hot title": ["Titre qui pique", "عنوان حار"], "Two halves": ["Deux moitiés", "نصفان"], "Row of cards": ["Rangée de cartes", "صف بطاقات"], "Photo 1 of 3": ["Photo 1 sur 3", "الصورة 1 من 3"], "Photo 2 of 3": ["Photo 2 sur 3", "الصورة 2 من 3"], "Photo 3 of 3": ["Photo 3 sur 3", "الصورة 3 من 3"], "Chilli 1": ["Piment 1", "الفلفل 1"], "Chilli 2": ["Piment 2", "الفلفل 2"], "Chilli 3": ["Piment 3", "الفلفل 3"], "Chilli 4": ["Piment 4", "الفلفل 4"], "How hot is it?": ["Ça pique comment ?", "كم هو حار؟"], "Photo behind": ["Photo derrière", "الصورة الخلفية"], "The hill": ["La montagne", "الكومة"],
  "Your product stands on a hill of chillies, in front of a giant word. The line at the bottom goes from mild to very hot.": ["Votre produit est debout sur une montagne de piments, devant un mot géant. La ligne du bas va de doux à très fort.", "منتجك يقف على كومة من الفلفل أمام كلمة ضخمة. الخط السفلي من الخفيف إلى الحار جدًا."],
  "When people scroll, the words go up and the photos come down, one after the other.": ["Quand on défile, les mots montent et les photos descendent, l’un après l’autre.", "عند التمرير تصعد الكلمات وتنزل الصور واحدة بعد الأخرى."],
  "Your products side by side. The row goes by itself, and people can pull it.": ["Vos produits côte à côte. La rangée avance toute seule, et on peut la tirer.", "منتجاتك جنبًا إلى جنب. يتحرك الصف وحده ويمكن سحبه."],
  "Four chillies on one line. Pull the line: the big number and the words change.": ["Quatre piments sur une ligne. Tirez la ligne : le grand chiffre et les mots changent.", "أربع حبات فلفل على خط واحد. اسحب الخط فيتغير الرقم والكلمات."],
  "Harissa": ["Harissa", "هريسة"], "Your food was asleep.": ["Votre plat dormait.", "كان طبقك نائمًا."], "We woke it up.": ["On l’a réveillé.", "وقد أيقظناه."], "Take it": ["Je le prends", "آخذه"], "Mild": ["Doux", "خفيف"], "Very hot": ["Très fort", "حار جدًا"],
  "It was a quiet dinner.": ["C’était un dîner tranquille.", "كان عشاءً هادئًا."], "Until someone opened the jar.": ["Puis quelqu’un a ouvert le pot.", "إلى أن فتح أحدهم البرطمان."], "One spoon and nobody talks": ["Une cuillère et plus personne ne parle", "ملعقة واحدة ويسكت الجميع"], "See the shelf": ["Voir l’étagère", "شاهد الرف"], "Then everyone asks for more.": ["Puis tout le monde en redemande.", "ثم يطلب الجميع المزيد."],
  "Hot things, this way": ["Ça chauffe par ici", "الحار من هنا"], "Pull the line. We warned you.": ["Tirez la ligne. On vous aura prévenu.", "اسحب الخط. لقد حذّرناك."], "Scoville units: the way to measure how hot a chilli is.": ["Unités Scoville : la mesure du piquant d’un piment.", "وحدات سكوفيل: مقياس حرارة الفلفل."],
  "Sweet pepper": ["Poivron", "فلفل حلو"], "Jalapeño": ["Jalapeño", "هالابينيو"], "Cayenne": ["Piment de Cayenne", "فلفل كايين"], "Habanero": ["Habanero", "هابانيرو"], "Carolina Reaper": ["Carolina Reaper", "كارولينا ريبر"],
  "Your baby can eat it.": ["Même bébé peut en manger.", "يمكن لطفلك أن يأكله."], "A little tickle.": ["Ça chatouille un peu.", "دغدغة صغيرة."], "Now you are awake.": ["Là, vous êtes réveillé.", "الآن أنت مستيقظ."], "You start to cry, but happy.": ["Vous pleurez, mais de joie.", "تبدأ بالبكاء، لكن فرحًا."], "Call someone first.": ["Prévenez quelqu’un avant.", "اتصل بأحد أولًا."],
})) WORDS[w] ??= l;

const free_ = (e) => { e.style.height = "auto"; return e; }; // as high as its words
// A real button on a drawing: it opens the product
const hotGo = (k, get, word, cls = "") => { const b = make("button", { type: "button", className: `hh_go ${cls}` }, said_(k, word)); b.dataset.still = 1; if (!k.live) b.tabIndex = -1; b.addEventListener("click", (e) => { e.stopPropagation(); if (k.live) k.touch(get()); }); return b; };
const said_ = (k, word) => k.said(k.p, "span", word);

// ---------- The giant word, and the product on its hill ----------
FRESH.n_riot = (k) => {
  const { box, p, live, stage, list, n, W, H, small, name, price, turner, tap, touch, said, TOP, h, el, place, photo, hot, wire, line } = k, size = small ? 230 : Math.min(400, h * 0.56), hillH = small ? 150 : Math.min(330, h * 0.42), hillW = small ? 430 : W * 0.66, low = small ? 156 : 70, cx = W / 2;
  const word = said(p, "h2", "Harissa", { className: "s_title ri_word" }), wrap = el("ri_wrap", word), wy = small ? 34 : TOP + 14, wh = small ? 190 : h * 0.66; place(wrap, 0, wy, W, wh); fitBox(word, W - (small ? 28 : 96), wh * 1.12, small ? 230 : 640);
  const hill = place(partOf(k, 0, "harissa/pile_.webp", "ri_hill"), cx - hillW / 2, H - low - hillH + (small ? 46 : 84), hillW, hillH), room = place(el("ri_room"), cx - size / 2, H - low - hillH * (small ? 0.52 : 0.5) - size + (small ? 46 : 104), size, size), foot_ = place(el("ri_foot"), 0, H - low - (small ? 0 : 6), W, low + 6), items = list.map((q, i) => { const e = photo(q, i, "ri_it"); room.append(e); tap(e, () => touch(q)); return e; });
  const card = el("ri_card"), left = el("ri_left"); let on = -1;
  if (small) { place(card, 16, H - 146, W - 32, 78); stage.append(wrap, hill, room, foot_, card); } else { place(left, 48, H - low - 176, 330, 150); place(card, W - 48 - 330, H - low - 176, 330, 150); stage.append(wrap, hill, room, foot_, left, card); left.append(said(p, "h3", "We woke it up.", { className: "s_title" })); }
  const say = make("p", { className: "s_text ri_say" }); if (!small) left.append(say);
  const show = (i) => { if (i === on) return; on = i; const q = list[i]; hot(card, { product: q.id, hang: i }); card.replaceChildren(name(q), el("ri_buy", price(q), hotGo(k, () => list[on], "Take it"))); say.textContent = q.text || ""; hot(say, { product: q.id }); items.forEach((e, j) => e.classList.toggle("ri_on", j === i)); };
  const r = line(Math.max(0, n - 1)), turn = turner({ box, p, live, max: Math.max(0, n - 1), per: small ? 170 : 260, put: (u) => { items.forEach((e, i) => { const d = i - u, a = Math.abs(d); if (a > 1.1) { e.style.visibility = "hidden"; return; } e.style.visibility = ""; e.style.transform = `translate3d(${(d * (small ? 420 : 980)).toFixed(1)}px,${(-Math.sin(Math.min(1, a) * Math.PI) * 30).toFixed(1)}px,0) rotate(${(d * 14).toFixed(2)}deg)`; }); show(Math.max(0, Math.min(n - 1, Math.round(u)))); if (document.activeElement !== r || !live) r.value = u; } });
  stage.append(el("n_foot ri_line", said(p, "span", "Mild"), r, said(p, "span", "Very hot"))); return wire(turn, r);
};

// ---------- Two halves: the words go up, the photos come down ----------
FRESH.n_rise = (k) => {
  const { p, live, W, small, said, el, place, box } = k, L = [["It was a quiet dinner.", "pan"], ["Until someone opened the jar.", "table"], ["One spoon and nobody talks", "heap"]];
  holdScreen(k, [0.05, 0.5, 1], (pin, V) => {
    const w = small ? W : W / 2, hw = small ? V * 0.42 : V, hp = V - (small ? hw : 0), words = place(el("rs_half"), 0, small ? hp : 0, w, hw), photos = place(el("rs_half"), small ? 0 : w, 0, w, hp), put = () => {}; put.scrub = [];
    L.forEach(([word, f], i) => {
      const a = place(el(`rs_say rs_${i}`), 0, 0, w, hw), t_ = said(p, "h2", word, { className: "s_title" }), b = place(partOf(k, i, `harissa/${f}.webp`, "rs_pic"), 0, 0, w, hp), tw = w - (small ? 40 : 200); a.append(t_); if (i === 2) a.append(said(p, "p", "Then everyone asks for more.")); words.append(a); photos.append(b); place(t_, 0, 0, tw, 10); free_(t_); t_.style.position = "static"; fitBox(t_, tw, hw * (small ? 0.62 : 0.56), small ? 58 : 128);
      if (!i) return; const s = i === 1 ? 0.16 : 0.58, e = s + 0.26, move = (y) => [{ at: 0, transform: `translateY(${y}px)`, visibility: "hidden" }, { at: s, transform: `translateY(${y}px)`, visibility: "visible", easing: "cubic-bezier(.45,0,.55,1)" }, { at: e, transform: "translateY(0px)", visibility: "visible" }, { at: 1, transform: "translateY(0px)", visibility: "visible" }]; put.scrub.push([a, move(hw)], [b, move(-hp)]);
    });
    pin.append(photos, words); return put;
  });
  return { near: () => {} };
};

// ---------- The row of cards ----------
FRESH.n_tilt = (k) => {
  const { box, p, live, stage, list, n, W, H, small, name, price, turner, tap, touch, el, place, photo, hot, wire, move, said } = k, cw = small ? 230 : 372, gap = small ? 14 : 24, m = small ? 18 : 48, ty = small ? 100 : 190, ch = H - ty - (small ? 40 : 72), M = n * Math.max(1, Math.ceil((W / (cw + gap) + 3) / n)), h = said(p, "h2", "Hot things, this way", { className: "s_title ti_h" }); place(h, m, small ? 34 : 64, W - m * 2 - (small ? 0 : 200), small ? 50 : 90); free_(h); fitBox(h, W - m * 2 - (small ? 0 : 200), small ? 52 : 92, small ? 40 : 76); stage.append(h);
  const row = place(el("ti_row"), 0, ty, W, ch), cards = Array.from({ length: M }, (_, i) => { const q = list[i % n], j = i % n, e = place(el("ti_card", photo(q, j), hot(el("ti_say", name(q), price(q)), { product: q.id, hang: j })), 0, 0, cw, ch); e.style.setProperty("--in", q.cell || "#eadfd2"); row.append(e); tap(e, () => touch(q)); return e; }); stage.append(row);
  const turn = turner({ box, p, live, loop: true, per: cw + gap, put: (u) => cards.forEach((e, i) => { let d = (((i - u) % M) + M) % M; if (d > M - 1.4) d -= M; const x = d * (cw + gap) + m, off = x > W || x < -cw; if (e.off !== off) { e.off = off; e.style.visibility = off ? "hidden" : ""; } if (!off) e.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; }) }), res = wire(turn);
  if (!small) { const b = (by, d, w) => { const x = make("button", { type: "button", className: "ti_go", ariaLabel: t(w), innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` }); x.dataset.still = 1; if (!live) x.tabIndex = -1; x.addEventListener("click", (e) => { e.stopPropagation(); if (live) { mine = performance.now(); turn.by(by); } }); return x; }; stage.append(place(el("ti_nav", b(-1, "M14 5l-7 7 7 7", "Previous"), b(1, "M10 5l7 7-7 7", "Next")), W - m - 108, 76, 108, 50)); }
  let mine = 0; if (move) { box.addEventListener("pointerdown", () => { mine = performance.now(); }); const id = setInterval(() => { if (!box.isConnected) return clearInterval(id); const b = box.getBoundingClientRect(); if (performance.now() - mine > 7000 && !document.hidden && b.top < innerHeight * 0.4 && b.bottom > innerHeight * 0.4 && !box.matches(":focus-within,:hover") && !document.querySelector(".win_.on,.drawer")) turn.by(1); }, 3600); }
  return { ...res, near: (i) => turn.go(Math.round(turn.u()) + ((((i - Math.round(turn.u())) % n) + n) % n)) };
};

// ---------- The numbers that change: small wheels of digits, like the counter of a car. Each wheel turns to its digit, the last one first. Nothing changes its width ----------
// say: "  24,0" (a space = nothing in this place yet); marks (comma, space) stay where they are
const wheels_ = (cls, model) => {
  const box = make("b", { className: `whl_ ${cls}`, dir: "ltr" }), N = model.length, cells = [...model].map((c, i) => { if (c !== "0") { const e = make("i", { className: "whl_m", textContent: c === "_" ? "" : c }); if (c === "_") e.classList.add("whl_s"); box.append(e); return e; } const roll = make("span", {}, ...Array.from({ length: 10 }, (_, d) => make("em", { textContent: d }))), e = make("i", { className: "whl_d", ariaHidden: "true" }, roll); e.style.setProperty("--w", `${((N - 1 - i) * 0.07).toFixed(2)}s`); box.append(e); return e; });
  box.setAttribute("role", "img");
  return { box, say(text, label) { const l = [...text.padStart(N, " ")]; box.ariaLabel = label; cells.forEach((e, i) => { const c = l[i], none = c === " "; e.classList.toggle("whl_0", none); if (e.matches(".whl_d") && !none) e.firstChild.style.transform = `translateY(${-c * 10}%)`; if (e.matches(".whl_d") && none) e.firstChild.style.transform = "translateY(0)"; }); } };
};
// ---------- How hot is it? ----------
FRESH.n_heat = (k) => {
  const { box, p, live, stage, W, H, small, said, el, place, line, move } = k, L = [["Sweet pepper", 0, "Your baby can eat it.", "sweet_"], ["Jalapeño", 8000, "A little tickle.", "green_"], ["Cayenne", 50000, "Now you are awake.", "red_"], ["Habanero", 350000, "You start to cry, but happy.", "habanero_"]], N = L.length, m = small ? 18 : 48, col = (W - m * 2) / N;
  const h = said(p, "h2", "How hot is it?", { className: "s_title sc_h" }), tip_ = said(p, "p", "Pull the line. We warned you.", { className: "sc_tip" }), wh = wheels_("sc_num", "000_000"), num = wh.box, unit = said(p, "p", "Scoville units: the way to measure how hot a chilli is.", { className: "sc_unit" }), y0 = small ? 252 : 262, ph = small ? 92 : 260;
  place(h, m, small ? 34 : 64, small ? W - m * 2 : 620, small ? 60 : 110); free_(h); fitBox(h, small ? W - m * 2 : 620, small ? 60 : 110, small ? 46 : 96); place(tip_, m, small ? 92 : 178, small ? W - m * 2 : 520, 30); place(num, small ? m : W - m - 700, small ? 128 : 50, small ? W - m * 2 : 700, small ? 96 : 180);
  const pics = L.map(([, , , f], i) => { const e = place(partOf(k, i, `harissa/${f}.webp`, "sc_pic"), m + col * i + (small ? 4 : 24), y0, col - (small ? 8 : 48), ph); if (live) { e.style.cursor = "pointer"; e.addEventListener("click", () => go(i)); } return e; }), who = L.map(([w, , s], i) => small ? place(el("sc_who", said(p, "h3", w, { className: "s_title" }), said(p, "p", s)), m, y0 + ph + 66, W - m * 2, 90) : place(el("sc_who", said(p, "h3", w, { className: "s_title" }), said(p, "p", s)), m + col * i + 10, y0 + ph + 76, col - 20, 110));
  place(unit, m, H - (small ? 70 : 74), W - m * 2, 26); const r = line(N - 1), foot = place(el("n_foot sc_line", r), m + col / 2 - 14, y0 + ph + 14, W - m * 2 - col + 28, 40); stage.append(h, tip_, num, ...pics, foot, ...who, unit);
  let at = -1, now_ = 0, frame = 0;
  const show = (on) => { if (on === at) return; at = on; const v = L[on][1], d = String(v).padStart(6, " "); wh.say(`${d.slice(0, 3)}${v > 999 ? "_" : " "}${d.slice(3)}`, v.toLocaleString("fr-FR")); [pics, who].forEach((g) => g.forEach((e, j) => e.classList.toggle("sc_on", j === on))); };
  const go = (to) => { cancelAnimationFrame(frame); show(to); const from = now_, t0 = performance.now(), run = (t_) => { const e = Math.max(0, Math.min(1, (t_ - t0) / 1300)), s = e < 0.5 ? 4 * e ** 3 : 1 - (2 - 2 * e) ** 3 / 2; now_ = r.value = from + (to - from) * s; if (e < 1 && box.isConnected) frame = requestAnimationFrame(run); }; frame = requestAnimationFrame(run); };
  r.addEventListener("input", () => { if (live) { cancelAnimationFrame(frame); now_ = +r.value; show(Math.round(now_)); } }); r.addEventListener("change", () => live && go(Math.round(now_))); now_ = live && move ? 0 : 2; show(now_); r.value = now_;
  if (live && move) { const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); setTimeout(() => go(2), 400); } }, { threshold: 0.6 }); eye.observe(box); }
  return { near: () => {} };
};
document.addEventListener("DOMContentLoaded", () => Object.assign(PIC_NAMES, { n_riot: ["The hill"], n_rise: ["Photo 1 of 3", "Photo 2 of 3", "Photo 3 of 3"], n_heat: ["Chilli 1", "Chilli 2", "Chilli 3", "Chilli 4"] })); // pics.js comes later
// (sites made before: their section was called n_scale, a name that was already taken)
const heatOf_ = (p) => p.sc === "n_scale" && Boolean(p.decor);
