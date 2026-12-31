// ---------- Going from the welcome page to the dashboard ----------
// The view closes into the W of the logo, which turns black as it lands.
// The welcome (welcome.js) takes over that same W, at the same place, and builds the rest around it.
// The dashboard opens inside this same page: loading another page would make the W blink.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const TIME = 1500, REST = 260; // the closing, then (without a welcome) the W fading out, in ms
  // The logo is drawn in a square of 390 that starts at 50, 56. DEEP is its thickest point: the view closes around it
  const BOX = { x: 50, y: 56, size: 390 }, DEEP = { x: 162, y: 254, r: 53 };
  let busy = false;
  // The look of the dashboard, asleep until it opens
  window.dashLook = () => { if (document.querySelector("link.later")) return; const l = document.createElement("link"); l.rel = "stylesheet"; l.className = "later"; l.media = "not all"; l.href = "dash.pack.css"; document.head.append(l); const s = document.createElement("link"); s.rel = "prefetch"; s.href = "dash.pack.js"; document.head.append(s); };

  // Puts the dashboard in the place of the welcome page, behind the canvas that shows the W
  function open(a, canvas, first, where) {
    dashLook(); const looks = [...document.querySelectorAll("link.later")];
    if (looks.some((l) => !l.sheet) || typeof DASHBOARD === "undefined") return void (location.href = a.href);
    dispatchEvent(new Event("filmstop")); // the W is black now: the video can stop
    window.cameFrom = where;
    root.classList.add("slide");
    root.classList.toggle("intro", first);
    looks.forEach((l) => { l.media = "all"; });
    document.querySelectorAll("#look").forEach((l) => { l.disabled = true; l.media = "not all"; });
    root.classList.remove("acc_"); // the account page is closed
    const title = document.querySelector("title");
    title.dataset.t = "Dashboard | WebForge";
    document.body.className = "app";
    document.body.innerHTML = DASHBOARD;
    scrollTo(0, 0);
    translatePage();
    try { sessionStorage.removeItem("slide"); sessionStorage.setItem("inside", "1"); } catch {}
    history.pushState(null, "", "#");
    // The Back button returns to the welcome page
    addEventListener("popstate", () => {
      if (location.href.includes("#")) return;
      try { sessionStorage.removeItem("inside"); } catch {}
      location.reload();
    });
    const run = (src) => new Promise((done) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = s.onerror = done;
      document.body.append(s);
    });
    // The canvas only leaves once the real W is drawn under it
    run("dash.pack.js").then(() => translatePage()).then(() => // again: some words come with these files
      requestAnimationFrame(() => requestAnimationFrame(() => canvas.remove())));
  }

  // Where the welcome shows its big W (same sums as in welcome.js)
  function place() {
    const probe = document.createElement("span");
    probe.textContent = "WebForge";
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:700 24px Arial,Arimo,sans-serif;letter-spacing:-.045em";
    document.body.append(probe);
    const width = 31 + 9 + probe.getBoundingClientRect().width;
    probe.remove();
    const big = Math.min(innerWidth * 0.46, 760, innerHeight * 0.95) / width * (innerWidth < 700 ? 1.6 : 1);
    return { x: (innerWidth - width * big) / 2, y: innerHeight * 0.53 - 31 * big / 2, scale: 31 * big / BOX.size };
  }

  document.querySelectorAll("a[data-slide]").forEach((a) => a.addEventListener("click", (e) => {
    if (calm || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (busy) return;
    busy = true;
    // Grey for the welcome, white after the first time
    let first = true;
    try { first = !sessionStorage.getItem("welcomed"); } catch {}
    const dark = root.dataset.theme === "dark"; // the same colours as --grey, --paper and --logo in style.css
    const color = first ? (dark ? "#505655" : "#E4E6E6") : dark ? "#303433" : "#fff";
    dispatchEvent(new Event("leaving")); // the rolling word stops; the video keeps playing inside the W

    // The words leave first
    for (const el of document.querySelectorAll(".copy,.bar,.acc"))
      el.animate({ opacity: [1, 0] }, { duration: 380, easing: "ease-out", fill: "both" });

    const W = new Path2D(document.querySelector(".logo path").getAttribute("d"));
    const end = place();
    // Tells the next page where the W is
    const where = JSON.stringify({ x: end.x, y: end.y, size: end.scale * BOX.size, w: innerWidth, h: innerHeight });
    try { sessionStorage.setItem("slide", where); } catch {}
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const cx = end.x + (DEEP.x - BOX.x) * end.scale, cy = end.y + (DEEP.y - BOX.y) * end.scale;
    // Fixed sizes: on a phone the address bar can come and go, and the W must not be stretched with the page
    const tall = matchMedia("(pointer: coarse)").matches ? Math.max(innerHeight, screen.height) : innerHeight;
    const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, tall - cy));
    const start = far / DEEP.r; // so big that the screen is all inside the W

    const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(tall * dpr);
    canvas.style.cssText = `position:fixed;z-index:99;left:0;top:0;width:${innerWidth}px;height:${tall}px;max-width:none;background:none`;
    root.append(canvas);
    const smooth = (k) => k * k * k * (k * (6 * k - 15) + 10); // starts and stops softly

    let zero;
    function draw(now) {
      zero ??= now;
      const t = now - zero, k = smooth(Math.min(Math.max((t - 60) / TIME, 0), 1));
      const s = start * (end.scale / start) ** k; // an even zoom
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "copy";
      c.fillStyle = color;
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = "destination-out";
      const part = (from, length) => Math.min(Math.max((t - 60 - from) / length, 0), 1);
      c.globalAlpha = first ? 1 : 1 - part(TIME * 0.86, REST);
      c.setTransform(s * dpr, 0, 0, s * dpr, (cx - DEEP.x * s) * dpr, (cy - DEEP.y * s) * dpr);
      c.fill(W);
      if (first) { // the picture inside the W turns black
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = smooth(part(TIME * 0.5, TIME * 0.42));
        c.fillStyle = dark ? "#fff" : "#000";
        c.fill(W);
      }
      c.globalAlpha = 1;
      if (t < 60 + (first ? TIME * 0.95 : TIME * 0.86 + REST)) requestAnimationFrame(draw);
      else open(a, canvas, first, where);
    }
    requestAnimationFrame(draw);
  }));

  // Coming back with the browser's Back button: put the page back in place
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
})();
