// ---------- First time in this visit: the welcome ----------
// 1. The W is already there (left by slide.js), "Welcome to" and the name rise next to it.
// 2. The logo flies to its corner while the grey shrinks into a circle: the + button.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("intro")) return;
  sessionStorage.setItem("welcomed", "1");
  root.classList.remove("slide"); // the welcome has its own entrance
  const get = (s) => document.querySelector(s);
  const layer = get("#welcome"), hi = get("#hi"), logo = get(".app header .logo"), path = logo.querySelector("path");
  const plus = get(".plus"), label = get("#add > span:last-child"), account = get(".account");
  const original = logo.innerHTML;
  const running = [];
  const play = (el, frames, options) => {
    const a = el.animate(frames, { fill: "both", easing: "cubic-bezier(.2,.8,.2,1)", ...options });
    running.push(a);
    return a.finished;
  };
  // Cuts a text in pieces that can rise from behind a line. Arabic letters are joined, so it is cut in words
  const cut = (text) => (/[\u0600-\u06FF]/.test(text) ? text.split(/(?<=\s)/) : [...text]).map((c) => {
    const mask = document.createElement("span"), piece = document.createElement("i");
    mask.className = "mask";
    piece.textContent = c;
    mask.append(piece);
    return mask;
  });
  const rise = (pieces, delay, gap) => pieces.map((m, i) =>
    play(m.firstChild, [{ transform: "translateY(150%)" }, { transform: "none" }], { duration: 800, delay: delay + i * gap }));

  let over = false;
  function finish() {
    if (over) return;
    over = true;
    running.forEach((a) => a.cancel());
    logo.innerHTML = original;
    logo.removeAttribute("style");
    hi.textContent = "";
    root.classList.remove("intro");
    document.body.classList.remove("play");
    removeEventListener("pointerdown", finish);
    removeEventListener("keydown", finish);
  }
  addEventListener("pointerdown", finish); // a click or a key skips it
  addEventListener("keydown", finish);

  // Coming from the welcome page, the black W is already on the screen: it is taken over at the same place
  let there = null;
  try { there = JSON.parse(cameFrom); } catch {}
  if (!there || there.w !== innerWidth) there = null; // the height can change on a phone (address bar)

  let home, middle, small, name;
  const words = t("Welcome to WebForge").replace("WebForge", "").trim(), hello = cut(words);
  function set() {
    // The real logo starts big in the middle, then goes home
    home = logo.getBoundingClientRect();
    const icon = logo.firstElementChild.getBoundingClientRect().width;
    const big = there ? there.size / icon : Math.min(innerWidth * 0.46, 760, innerHeight * 0.95) / home.width * (innerWidth < 700 ? 1.6 : 1);
    const x = there ? there.x : (innerWidth - home.width * big) / 2, y = there ? there.y : innerHeight * 0.53 - home.height * big / 2;
    // It is really drawn big, then made smaller: a small drawing made bigger is blurry on phones
    const look = getComputedStyle(logo), bar = logo.parentElement.getBoundingClientRect(), svg = logo.firstElementChild;
    const text = parseFloat(look.fontSize), gap = parseFloat(look.columnGap);
    Object.assign(logo.style, { position: "absolute", left: `${home.left - bar.left}px`, top: `${home.top - bar.top}px`, margin: 0, fontSize: `${text * big}px`, gap: `${gap * big}px` });
    svg.style.width = svg.style.height = `${icon * big}px`;
    svg.style.flex = "none";
    middle = `translate(${x - home.left}px, ${y - home.top}px)`;
    small = `scale(${1 / big})`;
    hi.style.top = `${y - parseFloat(getComputedStyle(hi).fontSize) * 1.9}px`;

    name = cut("WebForge");
    const plain = document.createRange(), holder = document.createElement("span"), inside = document.createElement("span");
    plain.selectNodeContents(logo.lastChild);
    holder.className = "big";
    holder.style.width = `${plain.getBoundingClientRect().width}px`;
    holder.style.visibility = "hidden";
    inside.append(...name);
    holder.append(inside);
    logo.lastChild.replaceWith(holder); // the plain text comes back at the end
    play(logo, [{ transform: middle }, { transform: middle }], { duration: 1 });
    document.body.classList.add("play");
  }

  async function welcome() {
    if (there) set(); // at once, so the W never leaves the screen
    await document.fonts.ready;
    if (over) return;
    if (!there) set();
    hi.replaceChildren(...hello);
    logo.lastChild.style.visibility = "";

    // 1. Appear
    if (!there) { // opened directly: the W draws itself
      path.setAttribute("pathLength", "1");
      path.style.stroke = "currentColor";
      path.style.strokeWidth = "7";
      path.style.strokeDasharray = "1 1";
      play(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1000, delay: 180, easing: "cubic-bezier(.6,0,.2,1)" });
      play(path, [{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 450, delay: 900, easing: "ease-out" });
    }
    rise(hello, there ? 60 : 0, 26);
    await Promise.all(rise(name, there ? 160 : 720, 45));
    await play(layer, [{ opacity: 1 }, { opacity: 1 }], { duration: 550 }); // time to read

    // 2. The logo goes home, the grey becomes the + button
    const c = plus.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    const slow = "cubic-bezier(.7,0,.32,1)";
    hello.forEach((m, i) => play(m.firstChild, [{ transform: "none" }, { transform: "translateY(-150%)" }], { duration: 380, delay: i * 9, easing: "cubic-bezier(.6,0,.9,.4)" }));
    play(logo, [{ transform: `${middle} scale(1)` }, { transform: `translate(0px, 0px) ${small}` }], { duration: 950, delay: 100, easing: slow });
    await play(layer, [{ clipPath: `circle(${far}px at ${cx}px ${cy}px)` }, { clipPath: `circle(${c.width / 2}px at ${cx}px ${cy}px)` }], { duration: 950, delay: 100, easing: slow });
    if (over) return;

    // The circle is now the real button: the + opens and the rest arrives
    finish();
    const lines = (n) => `${n}px 2px, 2px ${n}px, auto`;
    play(plus, [{ backgroundSize: lines(0), transform: "scale(1)" }, { backgroundSize: lines(20), transform: "scale(1.12)", offset: 0.45 }, { backgroundSize: lines(20), transform: "scale(1)" }], { duration: 750, fill: "none", easing: "ease-in-out" });
    play(label, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 180, fill: "backwards" });
    play(account, [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 300, fill: "backwards" });
  }
  if (there) welcome().catch(finish);
  else setTimeout(() => welcome().catch(finish), 20);
})();
