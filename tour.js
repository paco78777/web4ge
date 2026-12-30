// ---------- An example store shows its whole page by itself: still for half a second, down slowly, then back to the top ----------
// The page of the templates says when: "webforge:tour" starts it, "webforge:rest" stops it. As soon as the person touches the page, it is theirs
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let frame = 0, wait = 0, on = false, mine = false;
  const box = () => { const s = document.getElementById("show"); return s && !s.hidden ? s : document.scrollingElement; }, busy = () => location.hash.length > 1 && document.scrollingElement === box();
  const stop = () => { on = false; cancelAnimationFrame(frame); clearTimeout(wait); };
  const side = (e) => e.classList?.contains("sideways_"), move = (e, from, to, time, then) => { const zero = performance.now(), step = (now) => { if (!on) return; const k = Math.min(1, Math.max(0, (now - zero) / time)), v = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; e.scrollTo({ [side(e) ? "left" : "top"]: from + (to - from) * v, behavior: "instant" }); if (k < 1) frame = requestAnimationFrame(step); else then(); }; frame = requestAnimationFrame(step); };
  const go = () => { if (!on || busy()) return; const e = box(), far = side(e) ? e.scrollWidth - e.clientWidth : e.scrollHeight - e.clientHeight; if (far < 20) return; move(e, 0, far, Math.max(4500, Math.min(19000, far * 3.4)), () => { wait = setTimeout(() => move(e, side(e) ? e.scrollLeft : e.scrollTop, 0, 1500, () => { wait = setTimeout(go, 1500); }), 1200); }); };
  // the photos of the bottom are ready before they are seen
  const ready = () => document.querySelectorAll("img[loading=lazy]").forEach((i) => { i.loading = "eager"; });
  addEventListener("message", (e) => { if (e.source !== parent) return; if (e.data === "webforge:rest") { stop(); mine = false; box().scrollTo({ top: 0, left: 0, behavior: "instant" }); } if (e.data === "webforge:tour" && !on && !mine) { on = true; ready(); box().scrollTo({ top: 0, left: 0, behavior: "instant" }); wait = setTimeout(go, 500); } });
  for (const n of ["wheel", "pointerdown", "touchstart", "keydown"]) addEventListener(n, (e) => { if (e.isTrusted) { stop(); mine = true; } }, { capture: true, passive: true });
})();
