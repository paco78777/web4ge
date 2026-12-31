// Runs before everything else, on each page of WebForge
// The iPhone does not know this word: what waits for a quiet moment waits a little instead
window.requestIdleCallback ??= (f, o) => setTimeout(() => f({ didTimeout: false, timeRemaining: () => 20 }), Math.min(o?.timeout || 200, 200)); window.cancelIdleCallback ??= clearTimeout;
(() => {
  // Another website cannot show WebForge inside its own page, to make people click on something they do not see
  if (/^https?:$/.test(location.protocol) && self !== top) {
    let ours = false; try { ours = top.location.origin === location.origin; } catch {}
    if (!ours) { document.documentElement.style.setProperty("display", "none", "important"); try { top.location = location.href; } catch {} }
  }
  try {
    const page = document.currentScript.dataset.page;
    if (page === "home") { // refreshing while the dashboard is open keeps the dashboard
      const entry = performance.getEntriesByType("navigation")[0];
      if (sessionStorage.getItem("inside") && entry?.type === "reload") { sessionStorage.setItem("again", "1"); location.replace(`dashboard.html${location.hash}`); }
      sessionStorage.removeItem("inside");
    }
    if (page === "dashboard") {
      if (sessionStorage.getItem("slide")) document.documentElement.classList.add("slide");
      sessionStorage.removeItem("slide");
      if (!sessionStorage.getItem("welcomed") && location.hash.length < 2 && !location.search && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("intro");
      if (location.search.startsWith("?panel=")) document.documentElement.classList.add("solo");
    }
  } catch {}
  // Online, the files of WebForge stay on the device (sw.js): the pages open at once, even with a slow internet. A new version arrives by itself, for the next opening
  if (/^https?:$/.test(location.protocol) && self === top && navigator.serviceWorker) {
    const had = navigator.serviceWorker.controller, page = document.currentScript.dataset.page;
    addEventListener("load", () => setTimeout(() => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {}), 1200));
    if (had && page === "dashboard") navigator.serviceWorker.addEventListener("controllerchange", () => { // the new version is ready, and nothing was started yet
      if (performance.now() > 15000 || document.querySelector("dialog[open],[popover]:popover-open,.panel_") || document.activeElement?.matches("input,textarea")) return; try { sessionStorage.setItem("quick", "1"); } catch {} location.reload(); });
  }
})();
