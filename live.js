"use strict";
// Only in a closed frame (its origin is "null"): anywhere else, nothing runs
function LIVE_() {
  const up = (o) => parent.postMessage({ wf: 1, ...o }, "*"), word = (x) => { if (typeof x === "string") return x; if (x instanceof Error) return `${x.name}: ${x.message}`; if (x instanceof Element) return x.outerHTML.slice(0, 300); try { return JSON.stringify(x) ?? String(x); } catch { return String(x); } };
  for (const k of ["log", "info", "warn", "error"]) { const was = console[k]; console[k] = (...a) => { was.apply(console, a); up({ log: k === "info" ? "log" : k, text: a.map(word).join(" ").slice(0, 4000) }); }; }
  addEventListener("error", (e) => { if (e.message) up({ log: "error", text: `${(e.filename || "").split("/").pop()}${e.lineno ? `:${Math.max(1, e.lineno - 2)}` : ""} ${e.message}` }); }); addEventListener("unhandledrejection", (e) => up({ log: "error", text: word(e.reason) }));
  window.requestIdleCallback ??= (f, o) => setTimeout(() => f({ didTimeout: false, timeRemaining: () => 20 }), Math.min(o?.timeout || 200, 200)); window.cancelIdleCallback ??= clearTimeout;
  // This window has no storage of its own: a small one stands for it
  const store = (l) => { const m = new Map(l || []); return new Proxy({ getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => void m.set(String(k), String(v)), removeItem: (k) => void m.delete(String(k)), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null }, { get: (o, k) => (k === "length" ? m.size : k in o ? o[k] : m.get(String(k))), set: (o, k, v) => { m.set(String(k), String(v)); return true; }, deleteProperty: (o, k) => { m.delete(String(k)); return true; }, has: (o, k) => m.has(String(k)), ownKeys: () => [...m.keys()], getOwnPropertyDescriptor: (o, k) => (m.has(String(k)) ? { value: m.get(String(k)), configurable: true, enumerable: true, writable: true } : undefined) }); };
  addEventListener("message", (e) => {
    const d = e.data; if (e.source !== parent || d?.wf !== 1 || !d.out || window.WF_OUT) return;
    for (const [k, l] of [["localStorage", d.store], ["sessionStorage", null]]) { const s = store(l); Object.defineProperty(window, k, { value: s, configurable: true }); }
    const files = { ...d.out.files }; for (const [k, b] of d.blobs || []) files[k] = URL.createObjectURL(b); window.WF_OUT = { ...d.out, files, closed: true }; if (typeof d.from === "string") Object.defineProperty(document, "referrer", { value: d.from, configurable: true }); if (d.start) window.WF_START = d.start; if (d.page) window.WF_PAGE = d.page;
    document.documentElement.lang = d.out.lang; document.documentElement.dir = d.out.lang === "ar" ? "rtl" : "ltr"; document.body.innerHTML = d.body;
    if (d.text) { // opened from a folder (livebox.js): everything comes in the message
      const st = document.createElement("style"); st.textContent = d.css; document.head.append(st); for (const x of d.text) { const s = document.createElement("script"); s.textContent = x; document.body.append(s); } requestAnimationFrame(() => requestAnimationFrame(() => up({ ready: 1 }))); return;
    }
    for (const h of d.looks) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = h; document.head.append(l); }
    const s = document.createElement("script"); s.src = d.engine; s.onload = () => requestAnimationFrame(() => requestAnimationFrame(() => up({ ready: 1 }))); s.onerror = () => up({ log: "error", text: "shop.pack.js" }); document.body.append(s);
  });
  up({ hello: 1 });
}
if (self !== top && self.origin === "null" && !/livebox/.test(location.href)) LIVE_();
