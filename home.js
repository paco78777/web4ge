// The first page: the giant words take the room there is on the two sides of the fennec, then everything arrives softly (home.css)
(() => {
  const root = document.documentElement, hero = document.querySelector(".hero"), lines = hero.querySelector(".lines"), src = hero.querySelector(".src"), spots = [...document.querySelectorAll("#roll > span")], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pen = document.createElement("canvas").getContext("2d"), FACE = 'Anton, Lalezar, Impact, sans-serif';
  // A giant word, w wide and never higher than h: its letters are made taller, like on a poster
  function giant(text, w, h, tall) {
    pen.font = `400 100px ${FACE}`; const m = pen.measureText(text), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent, base = 50 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; // where the letters stand, for a text of 100
    let k = w / m.width, high = (up + down) * k, stretch = Math.min(tall, h / high); if (stretch < 1) { k *= stretch; high *= stretch; stretch = 1; }
    const box = document.createElement("span"), b = document.createElement("b"); box.className = "gl"; box.style.width = `${Math.ceil(m.width * k)}px`; box.style.height = `${Math.round(high * stretch)}px`; b.textContent = text; b.style.transform = `scale(${k},${k * stretch}) translateY(${(up - base).toFixed(2)}px)`; box.append(b); return box;
  }
  const loud = (s) => s.trim().toLocaleUpperCase(root.lang || "en");
  function fit() {
    const W = hero.clientWidth, phone = matchMedia("(max-aspect-ratio: 6/5)").matches, s = getComputedStyle(hero), pad = parseFloat(getComputedStyle(hero.querySelector(".c_say")).insetInlineStart) || parseFloat(s.paddingInlineStart), said = loud(src.textContent), cut = said.indexOf(" ");
    let rows, w, tall, H;
    if (phone) { H = innerHeight; w = W - 2 * parseFloat(s.paddingInlineStart); rows = [[said, H * 0.12]]; tall = 1.75; }
    else { H = hero.clientHeight; const art = hero.querySelector(".stage").offsetHeight * 0.8333; w = Math.max(120, (W - art * 0.79) / 2 - pad); rows = cut > 0 ? [[said.slice(0, cut), H * 0.4], [said.slice(cut + 1), H * 0.22]] : [[said, H * 0.5]]; tall = 2.5; }
    lines.replaceChildren(...rows.map(([x, h], i) => { const e = giant(x, w, h, tall); e.style.setProperty("--n", i); return e; }));
    const full = phone ? H * 0.17 : lines.offsetHeight; spots.forEach((p) => { p.querySelector(".gl")?.remove(); p.append(giant(loud(p.firstChild.textContent), w, full, phone ? 1.6 : 2.5)); });
  }
  let last = ""; const again = () => { const now = `${innerWidth}|${hero.clientHeight}|${src.textContent}|${root.dir}`; if (now !== last) { last = now; fit(); } };
  // The last word rolls: change the words in index.html
  let at = 0, rolling = 0;
  const roll = () => { spots.forEach((w) => w.classList.remove("gone")); spots[at].classList.replace("now", "gone"); at = (at + 1) % spots.length; spots[at].classList.add("now"); };
  addEventListener("leaving", () => clearInterval(rolling)); // the page is about to change (slide.js)
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), soon = (f) => requestAnimationFrame(() => requestAnimationFrame(f)), font = Promise.race([Promise.all([document.fonts.load("100px Anton"), root.dir === "rtl" ? document.fonts.load("100px Lalezar", "ابن") : 0]).catch(() => {}), wait(2500)]);
  // The words do not wait for the pictures: they arrive first, and the fennec comes up as soon as it is here
  font.then(() => { last = ""; again(); root.classList.add("on_"); document.fonts.ready.then(() => { last = ""; again(); }); soon(() => hero.classList.add("go_")); if (!calm) setTimeout(() => { rolling = setInterval(roll, 3000); }, 2600); });
  const drawn = Promise.race([Promise.all([...document.querySelectorAll(".art img[src]")].map((i) => i.decode().catch(() => {}))), wait(12000)]);
  Promise.all([font, drawn]).then(() => {
    soon(() => hero.classList.add("seen_"));
    // What is needed later comes now, when nothing else is waiting: the closed eyes, the look of the dashboard
    document.querySelectorAll("[data-srcset]").forEach((e) => { e.srcset = e.dataset.srcset; }); const lids = document.querySelector(".a_lids"); lids.src = lids.dataset.src;
    if (!calm) setTimeout(() => lids.decode().catch(() => {}).then(() => hero.classList.add("done_")), 3000);
    window.dashLook?.();
  });
  addEventListener("resize", again); document.addEventListener("languagechange", () => document.fonts.load("100px Lalezar", "ابن").finally(() => { last = ""; again(); }));
})();
