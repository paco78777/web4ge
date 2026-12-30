// ---------- The train that rushes past between two pages ----------
// Page 1 starts it, the page changes while it covers everything, and page 2 carries on from the
// same moment. Only its orange side and its windows are visible, blurred by the speed.
(() => {
  const ORANGE = "#E8601F", EDGE = 500, CAR = 900; // sizes: the train is 1000 high, like the screen
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Same screen size, same train: both pages work out the same numbers
  function plan() {
    const w = innerWidth, unit = innerHeight / 1000;
    const speed = Math.max(6.5 * w, 6 * innerHeight);                         // pixels per second
    const cars = Math.max(1, Math.ceil((w + speed * 0.3) / (CAR * unit)));     // long enough to hide the change
    const length = (2 * EDGE + cars * CAR) * unit;
    return { w, cars, length, time: (w + length) / speed * 1000,
      covered: (w + EDGE * unit) / speed * 1000 + 15,                          // the screen is fully hidden from here...
      opens: (length - EDGE * unit) / speed * 1000 - 15 };                     // ...to here
  }
  function run(from) {
    const p = plan(), units = 2 * EDGE + p.cars * CAR;
    const box = document.createElement("div");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = `position:fixed;z-index:99;top:0;left:0;height:100vh;width:${p.length}px;will-change:transform;transform:translateX(${p.w}px)`;
    let windows = "";
    for (let i = 0; i < p.cars; i++) windows += `<rect x="${EDGE + i * CAR + 90}" y="215" width="720" height="430" rx="90" fill="url(#tGlass)"/>`;
    box.innerHTML = `<svg viewBox="0 0 ${units} 1000" width="100%" height="100%" preserveAspectRatio="none" style="display:block"><defs>
      <linearGradient id="tFront"><stop offset="0" stop-color="${ORANGE}" stop-opacity="0"/><stop offset=".55" stop-color="${ORANGE}" stop-opacity=".8"/><stop offset="1" stop-color="${ORANGE}"/></linearGradient>
      <linearGradient id="tGlass"><stop offset="0" stop-color="#FFE9C9" stop-opacity="0"/><stop offset=".22" stop-color="#FFE9C9" stop-opacity=".9"/><stop offset=".5" stop-color="#FFF6E6"/><stop offset=".78" stop-color="#FFE9C9" stop-opacity=".9"/><stop offset="1" stop-color="#FFE9C9" stop-opacity="0"/></linearGradient></defs>
      <rect width="${EDGE + 2}" height="1000" fill="url(#tFront)"/><rect x="${EDGE}" width="${units - 2 * EDGE}" height="1000" fill="${ORANGE}"/>
      <g transform="translate(${units} 0) scale(-1 1)"><rect width="${EDGE + 2}" height="1000" fill="url(#tFront)"/></g>${windows}</svg>`;
    document.body.append(box);
    const move = box.animate([{ transform: `translateX(${p.w}px)` }, { transform: `translateX(${-p.length}px)` }], { duration: p.time, fill: "forwards" });
    move.currentTime = from;
    return { box, move, p };
  }

  // Page 1: links marked data-train call the train
  let busy = false;
  document.querySelectorAll("a[data-train]").forEach((a) => a.addEventListener("click", (e) => {
    if (calm || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (busy) return;
    busy = true;
    const { p } = run(0);
    try { sessionStorage.setItem("train", Date.now()); } catch {}
    setTimeout(() => { location.href = a.href; }, p.covered);
  }));
  // Coming back with the browser's Back button: no train left on the page
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

  // Page 2: carry on with the train that is already passing
  const root = document.documentElement;
  if (root.classList.contains("train")) {
    const began = +sessionStorage.getItem("train");
    sessionStorage.removeItem("train");
    const p = plan();
    const { box, move } = run(Math.max(p.covered, Math.min(Date.now() - began, p.opens)));
    root.classList.remove("train");
    move.onfinish = () => box.remove();
  }
})();
