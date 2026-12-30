// Runs before everything else, on each page of Web4ge
(() => {
  // Another website cannot show Web4ge inside its own page, to make people click on something they do not see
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
})();
