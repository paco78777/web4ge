"use strict";
// ---------- The special sections of templates 27 (sunglasses, goes to the side) and 28 (candles, goes down). They are simple on purpose ----------
// Same tools as gymscenes.js
const PLAIN_NEW = {
  n_lens: ["Photos that push each other", 720, "A coloured panel with the words, and big photos next to it. The next photo comes from the side, slowly."],
  n_wick: ["The light goes down", 720, "A candle in a room. Pull the line: the day becomes the night, and only the candle is left."],
};
Object.assign(FILMS, PLAIN_NEW); Object.assign(SCENES, PLAIN_NEW); Object.assign(SHOP_GROUND, { n_lens: "#d3e6ec", n_wick: "#2a211b" });
for (const [w, l] of Object.entries({
  "Photos that push each other": ["Photos qui se poussent", "صور تدفع بعضها"], "The light goes down": ["La lumière baisse", "الضوء يخفت"], "The room": ["La pièce", "الغرفة"], "Evening": ["Le soir", "المساء"], "Night": ["La nuit", "الليل"],
  "A coloured panel with the words, and big photos next to it. The next photo comes from the side, slowly.": ["Un panneau de couleur avec les mots, et de grandes photos à côté. La suivante arrive doucement par le côté.", "لوحة ملونة فيها الكلمات وبجانبها صور كبيرة. تأتي الصورة التالية ببطء من الجانب."],
  "A candle in a room. Pull the line: the day becomes the night, and only the candle is left.": ["Une bougie dans une pièce. Tirez la ligne : le jour devient la nuit, il ne reste que la bougie.", "شمعة في غرفة. اسحب الخط فيصبح النهار ليلًا ولا تبقى إلا الشمعة."],
  "Shade you can wear.": ["De l’ombre à porter.", "ظل ترتديه."], "Light one. Put the phone away.": ["Allumez-en une. Posez le téléphone.", "أشعل واحدة واترك الهاتف."],
})) WORDS[w] ??= l;
const plainGo = (k, get, word, cls = "") => { const b = make("button", { type: "button", className: `p0_go ${cls}` }, said_(k, word)); b.dataset.still = 1; if (!k.live) b.tabIndex = -1; b.addEventListener("click", (e) => { e.stopPropagation(); if (k.live) k.touch(get()); }); return b; };

// ---------- A panel of words, and the photos that come from the side ----------
FRESH.n_lens = (k) => {
  const { box, p, live, stage, list, W, H, small, name, price, turner, tap, touch, said, TOP, h, el, place, hot, wire, line, move } = k, F = ["sea", "duo", "wall"], N = Math.min(F.length, Math.max(1, list.length)), pw = small ? W : Math.round(Math.min(560, W * 0.36)), vx = small ? 0 : pw, vy = small ? 0 : TOP, vw = W - vx, vh = small ? Math.round(H * 0.54) : h;
  const view = place(el("p1_view"), vx, vy, vw, vh), pics = F.slice(0, N).map((f, i) => { const e = place(partOf(k, i, `shades/${f}.webp`, "p1_pic"), 0, 0, vw, vh); view.append(e); tap(e, () => touch(list[i])); return e; });
  const panel = place(el("p1_panel"), 0, small ? vh : TOP, pw, small ? H - vh : h), title = said(p, "h2", "Shade you can wear.", { className: "s_title p1_h" }), m = small ? 18 : 48; stage.append(view, panel); panel.append(title);
  place(title, m, small ? 20 : 54, pw - m * 2 + 10, small ? 60 : h * 0.44); free_(title); fitBox(title, pw - m * 2 + 10, small ? 62 : h * 0.44, small ? 34 : 86);
  const says = F.slice(0, N).map((_, i) => { const q = list[i], e = place(hot(el("p1_say", name(q), small ? null : make("p", { className: "s_text", textContent: q.text || "" }), el("p1_buy", price(q), plainGo(k, () => q, "Take it"))), { product: q.id, hang: i }), m, small ? 84 : h - 328, pw - m * 2, small ? 100 : 200); panel.append(e); return e; });
  let on = -1; const show = (i) => { if (i === on) return; on = i; says.forEach((e, j) => { e.classList.toggle("p1_on", j === i); e.inert = j !== i; }); };
  const r = line(N - 1), turn = turner({ box, p, live, max: N - 1, per: small ? 260 : 620, put: (u) => { pics.forEach((e, i) => { const d = i - u, off = d >= 1 || d <= -1; if (e.off !== off) { e.off = off; e.style.visibility = off ? "hidden" : ""; } if (!off) e.style.transform = `translate3d(${(d > 0 ? d * vw : d * vw * 0.32).toFixed(1)}px,0,0)`; }); show(Math.max(0, Math.min(N - 1, Math.round(u)))); if (document.activeElement !== r || !live) r.value = u; } });
  panel.append(place(el("n_foot p1_line", r), m, (small ? H - vh : h) - (small ? 46 : 100), pw - m * 2, 30));
  if (move && N > 1) { let mine = performance.now(); box.addEventListener("pointerdown", () => { mine = performance.now(); }); const id = setInterval(() => { if (!box.isConnected) return clearInterval(id); const b = box.getBoundingClientRect(); if (performance.now() - mine < 5200 || document.hidden || b.bottom < innerHeight * 0.4 || b.top > innerHeight * 0.5 || b.right < innerWidth * 0.5 || box.matches(":focus-within") || document.querySelector(".win_.on,.drawer")) return; const u = Math.round(turn.u()); turn.go(u >= N - 1 ? 0 : u + 1, 2200); mine = performance.now(); }, 700); }
  return wire(turn, r);
};

// ---------- The candle: the room gets dark, the candle stays ----------
FRESH.n_wick = (k) => {
  const { box, p, live, stage, list, W, H, small, name, price, touch, said, TOP, h, el, place, hot, line, move } = k, q = list[0], m = small ? 18 : 48;
  // Where the flame is on the photo (it fills the section)
  const [pw, ph, fx, fy] = [2200, 1568, 0.637, 0.375], z = Math.max(W / pw, H / ph), cx = small ? 0.63 : 0.5, cy = small ? 0.5 : 0.46, X = fx * pw * z - (pw * z - W) * cx, Y = fy * ph * z - (ph * z - H) * cy;
  const room = place(partOf(k, 0, "bougie/room.webp", "p2_room"), 0, 0, W, H), layer = (cls) => { const e = place(el(cls), 0, 0, W, H); e.style.setProperty("--x", `${X.toFixed(0)}px`); e.style.setProperty("--y", `${Y.toFixed(0)}px`); return e; }; room.style.setProperty("--p", `${cx * 100}% ${cy * 100}%`);
  const night = layer("p2_night"), warm = layer("p2_warm"), glow = place(el("p2_glow"), X - (small ? 130 : 230), Y - (small ? 130 : 230), small ? 260 : 460, small ? 260 : 460), title = said(p, "h2", "Light one. Put the phone away.", { className: "s_title p2_h" }), tw = small ? W - m * 2 : 620, th = small ? 130 : h * 0.44; place(title, m, small ? 74 : TOP + 40, tw, th); free_(title); fitBox(title, tw, th, small ? 42 : 88);
  const say = hot(el("p2_say", name(q), el("p2_buy", price(q), plainGo(k, () => q, "Take it", "p2_go"))), { product: q.id, hang: 0 }); place(say, small ? m : W - m - 320, small ? H - 176 : H - 190, small ? W - m * 2 : 320, small ? 96 : 130);
  const r = line(1); r.step = 0.01; r.max = 1; const foot = place(el("n_foot p2_line", said(p, "span", "Evening"), r, said(p, "span", "Night")), m, H - (small ? 58 : 118), small ? W - m * 2 : 480, 34); stage.append(room, night, warm, glow, title, say, foot);
  let now_ = 0, frame = 0; const put = (v) => { now_ = v; night.style.opacity = (0.42 + v * 0.58).toFixed(3); warm.style.opacity = (0.2 + v * 0.8).toFixed(3); glow.style.scale = (0.8 + v * 0.35).toFixed(3); };
  const go = (to, ms) => { cancelAnimationFrame(frame); const from = now_, t0 = performance.now(), run = (n) => { const e = Math.max(0, Math.min(1, (n - t0) / ms)), s = e < 0.5 ? 2 * e * e : 1 - (2 - 2 * e) ** 2 / 2; put(from + (to - from) * s); r.value = now_; if (e < 1 && box.isConnected) frame = requestAnimationFrame(run); }; frame = requestAnimationFrame(run); };
  r.addEventListener("input", () => { if (live) { cancelAnimationFrame(frame); put(+r.value); } }); put(live && move ? 0 : 0.7); r.value = now_; if (live && move) setTimeout(() => go(0.7, 3600), 900);
  return { near: () => {} };
};
document.addEventListener("DOMContentLoaded", () => Object.assign(PIC_NAMES, { n_lens: ["Photo 1 of 3", "Photo 2 of 3", "Photo 3 of 3"], n_wick: ["The room"] })); // pics.js comes later
