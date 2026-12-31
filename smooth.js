"use strict";
// ---------- Every template stays smooth: what is far from the screen stops (animations, videos), and the sections that draw with the graphics card draw a little less when a computer is slow ----------
const SMOOTH = (() => {
  const show = document.getElementById("show"); let eye = null;
  const watch = () => {
    eye?.disconnect(); eye = new IntersectionObserver((l) => l.forEach(({ target: e, isIntersecting: on }) => {
      e.classList.toggle("far_", !on); 
    }), { root: show, rootMargin: "160px 0px" }); show.querySelectorAll(".art>.it").forEach((e) => eye.observe(e));
    const film = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting: on }) => { if (on) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }), { root: show }); show.querySelectorAll(".art video").forEach((v) => { if (v.muted && v.autoplay) film.observe(v); });
    // the pictures of the next screens are made ready before they arrive
    const soon = new IntersectionObserver((l) => l.forEach(({ target: e, isIntersecting: on }) => { if (!on) return; soon.unobserve(e); if (e.src) e.decode?.().catch(() => {}); }), { root: show, rootMargin: "1200px 0px" }); show.querySelectorAll(".art img").forEach((e) => soon.observe(e));
  };
  if (show) { let wait = 0; new MutationObserver(() => { clearTimeout(wait); wait = setTimeout(watch, 120); }).observe(show, { childList: true }); }
  // A drawing (canvas) of W x H: its fineness goes down one step at a time while the pages are late
  const thrift = (cv, W, H, q) => { let k = q, late = 0, n = 0; return (dt) => { if (++n < 12) return false; late = late * 0.92 + dt * 0.08; if (n > 30 && late > 0.024 && k > 0.42) { k = Math.max(0.42, k * 0.76); cv.width = Math.round(W * k); cv.height = Math.round(H * k); n = 0; late = 0; return true; } return false; }; };
  return { thrift };
})();
// What the page is doing is written on it as a simple word. (A rule like "the page that has…" made the browser read two thousand elements again at each text that was placed)
(() => {
  const show = document.getElementById("show"); if (!show) return; const seen = new WeakSet(), say = () => { document.body.classList.toggle("showing_", !show.hidden); show.classList.toggle("bookwin_", Boolean(show.querySelector(":scope>.win_.w_bk.on"))); };
  const look = new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.classList?.contains("win_") && !seen.has(n)) { seen.add(n); look.observe(n, { attributes: true, attributeFilter: ["class"] }); } say(); });
  look.observe(show, { childList: true, attributes: true, attributeFilter: ["hidden"] }); say();
  new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) for (const e of n.nodeType !== 1 ? [] : n.matches(".side_menu") ? [n] : n.querySelectorAll(".side_menu")) { e.classList.toggle("on_trip_", Boolean(show.querySelector(".tr_on"))); e.classList.toggle("on_tv_", Boolean(show.querySelector(".hud_on"))); } }).observe(document.body, { childList: true });
})();

// ---------- The wheel: the page starts softly, glides, and stops softly. In a part that holds the screen it goes slower, so that people see the whole animation ----------
(() => {
  const s = document.getElementById("show"), calm = matchMedia("(prefers-reduced-motion: reduce)"); if (!s) return; let at = 0, to = 0, v = 0, frame = 0, then = 0, held = false;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; v = 0; }, holds = () => { const h = innerHeight; return [...s.querySelectorAll(".hs_hold")].some((e) => { const r = e.getBoundingClientRect(); return r.top < h * 0.06 && r.bottom > h * 1.02; }); };
  const run = (now) => {
    if (Math.abs(s.scrollTop - at) > 3) return stop(); // something else moves the page: it goes first
    const h = s.clientHeight; let dt = Math.min(0.05, Math.max(0.001, (now - then) / 1000)); then = now; held = holds(); const max = h * (held ? 0.65 : 1.6), w = held ? 6 : 7;
    if (held) to = at + Math.max(-h * 0.8, Math.min(h * 0.8, to - at));
    for (const n = Math.ceil(dt / 0.008), d = dt / n; dt > 1e-6; dt -= d) { v += (w * w * (to - at) - 2 * w * v) * d; v = Math.max(-max, Math.min(max, v)); at += v * d; }
    const end = s.scrollHeight - h; if (at <= 0 || at >= end) { at = Math.max(0, Math.min(end, at)); to = Math.max(0, Math.min(end, to)); v = 0; }
    s.scrollTop = at; if (Math.abs(to - at) < 0.4 && Math.abs(v) < 4) return stop(); at = Math.abs(s.scrollTop - at) < 1.5 ? at : s.scrollTop; frame = requestAnimationFrame(run);
  };
  s.addEventListener("wheel", (e) => {
    if (e.defaultPrevented || e.ctrlKey || calm.matches || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector(".win_.on,.drawer") || (s.steps_ && !s.steps_.signal.aborted && s.querySelector(".pfull_"))) return;
    for (let x = e.target; x && x !== s; x = x.parentElement) if (x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(x).overflowY)) return; // a list that has its own scroll
    e.preventDefault(); const h = s.clientHeight, d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? h : 1), end = s.scrollHeight - h; if (!frame) { at = to = s.scrollTop; v = 0; then = performance.now(); }
    if (Math.sign(d) !== Math.sign(to - at)) to = at; const far = h * (held ? 0.8 : 1.5); to = Math.max(0, Math.min(end, at + Math.max(-far, Math.min(far, to - at + d)))); if (!frame && to !== at) frame = requestAnimationFrame(run);
  }, { passive: false });
  s.addEventListener("pointerdown", stop, { passive: true }); addEventListener("keydown", stop, { passive: true });
})();
