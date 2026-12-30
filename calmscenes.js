"use strict";
// ---------- The special sections of templates 29 (ceramics) and 30 (paper and letters). Calm on purpose: only the ceramics slide, when somebody pulls them ----------
// Same tools as plainscenes.js
const CALM_NEW = {
  n_plinth: ["The name on the stone", 720, "A big photo, with the name of your shop written at the bottom, on the stone."],
  n_screen: ["The folding screen", 720, "Five photos stand like a folding screen. Click on one, or pull the line: it comes to the middle."],
  n_wash: ["Photo in watercolour", 720, "Your photo has the shape of a watercolour stain, with your words next to it."],
  n_notes: ["Three photos with a label", 680, "Three photos side by side, each with a white label. People click on one and arrive in the shop."],
  n_veil: ["Photo between two curves", 560, "A wide photo with curved edges, and a few words on it."],
  n_sheet: ["A letter on the desk", 720, "A photo with a white sheet on it. Write what you want on the sheet."],
};
Object.assign(FILMS, CALM_NEW); Object.assign(SCENES, CALM_NEW); Object.assign(SHOP_GROUND, { n_plinth: "#b9b5a8", n_screen: "#efe9e2", n_wash: "#ffffff", n_notes: "#ffffff", n_veil: "#ffffff", n_sheet: "#dfe4dd" });
for (const [w, l] of Object.entries({
  "The name on the stone": ["Le nom sur la pierre", "الاسم على الحجر"], "A big photo, with the name of your shop written at the bottom, on the stone.": ["Une grande photo, avec le nom de votre boutique écrit en bas, sur la pierre.", "صورة كبيرة واسم متجرك مكتوب في الأسفل على الحجر."],
  "The folding screen": ["Le paravent", "الستار القابل للطي"], "Five photos stand like a folding screen. Click on one, or pull the line: it comes to the middle.": ["Cinq photos debout comme un paravent. Cliquez sur une photo ou tirez la ligne : elle vient au milieu.", "خمس صور واقفة مثل ستار قابل للطي. انقر على صورة أو اسحب الخط فتأتي إلى الوسط."],
  "Photo in watercolour": ["Photo en aquarelle", "صورة بشكل ألوان مائية"], "Your photo has the shape of a watercolour stain, with your words next to it.": ["Votre photo prend la forme d’une tache d’aquarelle, avec vos mots à côté.", "صورتك بشكل بقعة ألوان مائية وكلماتك بجانبها."],
  "Three photos with a label": ["Trois photos avec une étiquette", "ثلاث صور مع بطاقة"], "Three photos side by side, each with a white label. People click on one and arrive in the shop.": ["Trois photos côte à côte, avec une étiquette blanche. On clique sur une photo et on arrive dans la boutique.", "ثلاث صور جنبًا إلى جنب مع بطاقة بيضاء. ينقر الزائر على صورة فيصل إلى المتجر."],
  "For a letter": ["Pour une lettre", "لرسالة"], "Sheets, pens, one good envelope": ["Feuilles, stylos, une belle enveloppe", "أوراق وأقلام وظرف جميل"], "For a gift": ["Pour un cadeau", "لهدية"], "The card stays when the flowers go": ["La carte reste après les fleurs", "تبقى البطاقة بعد ذبول الزهور"], "For yourself": ["Pour vous", "لنفسك"], "Ten minutes a day, no phone": ["Dix minutes par jour, sans téléphone", "عشر دقائق في اليوم دون هاتف"],
  "Photo between two curves": ["Photo entre deux courbes", "صورة بين منحنيين"], "A wide photo with curved edges, and a few words on it.": ["Une large photo aux bords courbes, avec quelques mots dessus.", "صورة عريضة بحواف منحنية وعليها بضع كلمات."],
  "A letter on the desk": ["Une lettre sur le bureau", "رسالة على المكتب"], "A photo with a white sheet on it. Write what you want on the sheet.": ["Une photo avec une feuille blanche dessus. Écrivez ce que vous voulez sur la feuille.", "صورة عليها ورقة بيضاء. اكتب ما تريد على الورقة."],
  "Bowls, cups and vases, made by hand in small numbers.": ["Des bols, des tasses et des vases, faits à la main en petit nombre.", "أوعية وأكواب ومزهريات مصنوعة يدويًا بأعداد صغيرة."], "See the pieces": ["Voir les pièces", "شاهد القطع"], "See this piece": ["Voir cette pièce", "شاهد هذه القطعة"],
  "Paper for the things you cannot say in a message": ["Du papier pour ce qu’on ne dit pas dans un message", "ورق لما لا يقال في رسالة هاتف"], "Notebooks, pens and seals. Everything you need to write to someone, slowly, by hand.": ["Des carnets, des stylos et des sceaux. Tout ce qu’il faut pour écrire à quelqu’un, lentement, à la main.", "دفاتر وأقلام وأختام. كل ما تحتاجه لتكتب لشخص ما ببطء وبخط يدك."], "See the shop": ["Voir la boutique", "شاهد المتجر"],
  "Write to someone you miss": ["Écrivez à quelqu’un qui vous manque", "اكتب لشخص تشتاق إليه"], "Three lines are enough. They will keep it for years.": ["Trois lignes suffisent. On les garde des années.", "ثلاثة أسطر تكفي. وستبقى معه لسنوات."], "Choose a notebook": ["Choisir un carnet", "اختر دفترًا"],
  "My dear friend,": ["Mon cher ami,", "صديقي العزيز،"], "Start with the weather. Then say one true thing. Finish before the page is full, so there is something left for next time.": ["Commence par la météo. Puis dis une chose vraie. Termine avant la fin de la page, pour garder quelque chose pour la prochaine fois.", "ابدأ بالطقس ثم قل شيئًا واحدًا صادقًا. وانتهِ قبل أن تمتلئ الصفحة ليبقى شيء للمرة القادمة."], "See you soon": ["À bientôt", "إلى اللقاء"],
})) WORDS[w] ??= l;
// A button: it opens a product, or the page with all of them
const calmGo = (k, word, act, cls = "") => { const b = make("button", { type: "button", className: `cq_go ${cls}` }, said_(k, word)); b.dataset.still = 1; if (!k.live) b.tabIndex = -1; b.addEventListener("click", (e) => { e.stopPropagation(); if (k.live) act(); }); return b; };

// ---------- 29. The vases on their stone, and the name of the shop on it ----------
FRESH.n_plinth = (k) => {
  const { p, live, stage, W, H, small, said, TOP, el, place } = k, m = small ? 18 : 48, high = small ? 58 : Math.min(126, H * 0.17);
  const room = place(partOf(k, 0, "clay/table.webp", "cq_room"), 0, 0, W, H), word = make("b", { className: "cq_name", textContent: site.name || t("Shop name") }), w = small ? W - m * 2 : W * 0.6, x = small ? m : W * 0.555 - w / 2; place(word, x, small ? 34 : H - high - 12, w, high); fitBox(word, w, high, small ? 70 : 170);
  const say = place(el("cq_say", said(p, "p", "Bowls, cups and vases, made by hand in small numbers.", { className: "cq_text" }), calmGo(k, "See the pieces", shopPage)), m, small ? H - 70 : TOP + 70, small ? W - m * 2 : 250, small ? 52 : 240); stage.append(room, word, say); return { near: () => {} };
};

// ---------- The folding screen: the panels slide and fold slowly from one place to the next ----------
FRESH.n_screen = (k) => {
  const { box, p, live, stage, list, n, W, H, small, move, name, price, turner, tap, touch, TOP, el, place, photo, hot, line } = k, high = small ? H - 250 : H - 230, top = small ? 26 : TOP + 40, mod = (v) => ((v % n) + n) % n, loop = n > 4;
  // from the middle: where, how wide, how high, how much it turns
  const at = small ? [[0, 226, 1, 0], [186, 120, 0.9, 38], [312, 110, 0.9, 38], [440, 110, 0.9, 38]] : [[0, 420, 1, 0], [386, 300, 0.9, 36], [708, 280, 0.9, 36], [1030, 280, 0.9, 36]], row = place(el("cq_row"), 0, top, W, high), tell = place(el("cq_tell"), small ? 18 : 48, H - (small ? 210 : 146), W - (small ? 36 : 96), small ? 190 : 110), r = line(Math.max(0, n - 1)); stage.append(row, tell);
  const spot = (a) => { const i = Math.min(2, Math.floor(a)), f = Math.min(1, a - i); return at[i].map((v, j) => v + (at[i + 1][j] - v) * f); }, away = (i, u) => (loop ? mod(i - u + n / 2) - n / 2 : i - u);
  const items = list.map((q, i) => { const e = photo(q, i, "cq_panel"); place(e, W / 2, 0, 10, high); row.append(e); tap(e, () => { const d = Math.round(away(i, turn.u())); d ? turn.go(Math.round(turn.u()) + d, 1500) : touch(q); }); return e; });
  let on = -1; const put = (u) => { items.forEach((e, i) => { const d = away(i, u), a = Math.abs(d); if (a > 2.95) { e.style.visibility = "hidden"; return; } const [far, w, s, turn_] = spot(a), x = Math.sign(d) * far; e.style.visibility = ""; e.style.width = `${w.toFixed(1)}px`; e.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px,0,0) perspective(900px) rotateY(${(-Math.sign(d) * turn_).toFixed(2)}deg) scaleY(${s.toFixed(4)})`; e.style.zIndex = 9 - Math.round(a); }); if (document.activeElement !== r || !live) r.value = loop ? mod(u) : u; };
  const land = (i) => { i = mod(i); if (i === on) return; const first = on < 0; on = i; const q = list[i], what = hot(el("cq_what", name(q), price(q)), { product: q.id, hang: i }); if (first) tell.replaceChildren(what, r, calmGo(k, "See this piece", () => touch(list[on]), "cq_dark")); else tell.firstChild.replaceWith(what); if (move && !first) what.animate({ opacity: [0, 1], transform: ["translateY(14px)", "none"] }, { duration: 800, easing: "cubic-bezier(.2,.75,.2,1)" }); };
  const turn = turner({ box, p, live, loop, max: n - 1, per: small ? 170 : 340, put, land }); k.mine(turn); turn.turns = n;
  r.addEventListener("input", () => { if (live) { const now = turn.u(), to = loop ? now + (mod(+r.value - now + n / 2) - n / 2) : +r.value; turn.go(to, 260); } }); r.addEventListener("change", () => live && turn.go(Math.round(turn.u()), 900)); turn.start(); return { near: (i) => turn.go(Math.round(turn.u()) + Math.round(away(i, turn.u())), 1500) };
};

// ---------- 30. The photo in the shape of a real watercolour stain ----------
FRESH.n_wash = (k) => {
  const { p, stage, W, H, small, said, TOP, h, el, place } = k, size = small ? 350 : Math.min(690, h + 10), m = small ? 18 : 48, x = small ? (W - size) / 2 : 60, w = small ? W - m * 2 : Math.min(560, W - x - size - 60 - m);
  const stain = place(partOf(k, 0, "paper/letter.webp", "pq_stain"), x, small ? 6 : TOP + (h - size) / 2, size, size), title = said(p, "h2", "Paper for the things you cannot say in a message", { className: "s_title pq_h" }), say = el("pq_say", title, said(p, "p", "Notebooks, pens and seals. Everything you need to write to someone, slowly, by hand.", { className: "pq_text" }), calmGo(k, "See the shop", shopPage, "pq_go"));
  place(say, small ? m : x + size + 60, small ? size + 14 : TOP, w, small ? H - size - 30 : h); stage.append(stain, say); return { near: () => {} };
};
// ---------- Three photos, each with its white label ----------
FRESH.n_notes = (k) => {
  const { p, live, stage, W, H, small, said, tap, el, place } = k, m = small ? 18 : 48, g = small ? 18 : 24, w = small ? W - m * 2 : (W - m * 2 - g * 2) / 3, h = small ? (H - 40 - g * 2) / 3 : H - 140;
  [["yellow", "For a letter", "Sheets, pens, one good envelope"], ["roses", "For a gift", "The card stays when the flowers go"], ["peony", "For yourself", "Ten minutes a day, no phone"]].forEach(([f, title, text], i) => { const e = place(partOf(k, i, `paper/${f}.webp`, "pq_card"), m + (small ? 0 : i * (w + g)), small ? 20 + i * (h + g) : 70, w, h); e.append(el("pq_label", said(p, "h3", title, { className: "s_title" }), said(p, "p", text))); stage.append(e); tap(e, () => live && shopPage()); });
  return { near: () => {} };
};
// ---------- Flowers between two curves ----------
FRESH.n_veil = (k) => {
  const { p, stage, W, H, small, said, el, place } = k, room = place(partOf(k, 0, "paper/petals.webp", "pq_veil"), 0, 0, W, H), say = place(el("pq_note", said(p, "h2", "Write to someone you miss", { className: "s_title pq_h2" }), said(p, "p", "Three lines are enough. They will keep it for years.", { className: "pq_text" }), calmGo(k, "Choose a notebook", shopPage, "pq_go")), small ? 18 : 96, 0, small ? W - 36 : 470, H); stage.append(room, say); return { near: () => {} };
};
// ---------- The letter ----------
FRESH.n_sheet = (k) => {
  const { p, stage, W, H, small, said, el, place } = k, w = small ? W - 48 : 520, h = small ? H - 80 : Math.min(580, H - 90), sheet = el("pq_sheet", said(p, "h2", "My dear friend,", { className: "s_title pq_hand" }), said(p, "p", "Start with the weather. Then say one true thing. Finish before the page is full, so there is something left for next time.", { className: "pq_lines" }), said(p, "p", "See you soon", { className: "pq_hand pq_end" }));
  stage.append(place(partOf(k, 0, "paper/desk.webp", "pq_desk"), 0, 0, W, H), place(sheet, (W - w) / 2, (H - h) / 2, w, h)); return { near: () => {} };
};
document.addEventListener("DOMContentLoaded", () => Object.assign(PIC_NAMES, { n_plinth: ["Big photo"], n_wash: ["Big photo"], n_notes: ["Photo 1 of 3", "Photo 2 of 3", "Photo 3 of 3"], n_veil: ["Big photo"], n_sheet: ["Big photo"] })); // pics.js comes later
