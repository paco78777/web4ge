"use strict";
// Only in the closed frame of site.html (its origin is "null"): anywhere else, nothing is written
if (self !== top && self.origin === "null") {
  addEventListener("message", (e) => { const d = e.data; if (e.source !== parent || !d || d.wf !== 1 || typeof d.html !== "string") return; window.__kept = Array.isArray(d.store) ? d.store : []; document.open(); document.write(d.html); document.close(); }, { once: true });
  parent.postMessage({ wf: 1, hello: 1 }, "*");
}
