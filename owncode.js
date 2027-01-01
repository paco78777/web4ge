"use strict";
// ---------- What is written by hand in the code (codemode.js), shown in the page: blocks of HTML, styles, files, scripts ----------
// site.files: [{ p: "files/logo.png", key } or { p: "files/app.css", text }], site.css: style.css, site.js: script.js
// A page: g.css (its own styles), g.tail (its own scripts). A part: k "html" (a block of HTML: p.html), p.tag, p.cls, p.cid (its name in the code), p.attr; own: 1 when it was born in the code
const OWN = (() => {
  // How a text looks when nothing says more
  const T = { font: "Inter", size: 18, weight: 400, lh: 1.55, ls: 0, color: "#15181a", align: "left", up: 0, it: 0, ul: 0, bg: "", pad: 0, rad: 0 }, H = { font: "Inter Tight", weight: 600, lh: 1.15 };
  const LOOK = { h1: { ...H, size: 72, lh: 1.05, ls: -0.03 }, h2: { ...H, size: 48, lh: 1.1, ls: -0.02 }, h3: { ...H, size: 32, ls: -0.01 }, h4: { ...H, size: 24 }, h5: { ...H, size: 20 }, h6: { ...H, size: 16 }, button: { size: 18, weight: 500, lh: 1.4, pad: 14, bg: "#15181a", color: "#ffffff", align: "center" }, a: { ul: 1 }, strong: { weight: 700 }, b: { weight: 700 }, em: { it: 1 }, small: { size: 14 }, blockquote: { size: 24, it: 1 } };
  const looks = (tag) => ({ ...T, ...LOOK[tag] }), NAMES = { size: "font-size", color: "color", font: "font-family", weight: "font-weight", align: "text-align", ls: "letter-spacing", lh: "line-height", up: "text-transform", it: "font-style", ul: "text-decoration", bg: "background", pad: "padding", rad: "border-radius" };
  const fam = (n) => `"${n}",Readex,Arial,sans-serif`, kit = (tag) => { const d = looks(tag); return `font-family:${fam(d.font)};font-size:${d.size}px;font-weight:${d.weight};line-height:${d.lh};letter-spacing:${d.ls}em;color:${d.color};text-align:${d.align};font-style:${d.it ? "italic" : "normal"};text-decoration:${d.ul ? "underline" : "none"};padding:${d.pad}px ${d.pad * 1.8}px;background:${d.bg || "none"}`; };
  const TAGS = ["h1", "h2", "h3", "h4", "h5", "h6", "p", "a", "button", "span", "label", "small", "strong", "b", "em", "blockquote", "li", "pre", "code", "time", "mark", "cite", "q"];
  const tagOf = (p) => p.tag || headOf(p) || { Title: "h1", Subtitle: "h2" }[p.role] || (p.role === "Button" || p.bg ? "button" : p.go ? "a" : "p");

  // ---- The files ----
  const far = (r) => /^([a-z][a-z\d+.-]*:|\/\/)/i.test(r), clean = (r) => { const s = String(r).split(/[?#]/)[0].replace(/^(\.?\/)+/, ""); try { return decodeURIComponent(s); } catch { return s; } };
  const TYPE = { css: "text/css", js: "text/javascript", json: "application/json", svg: "image/svg+xml", txt: "text/plain", html: "text/html" }, baseOf = (p) => p.split("/").at(-1);
  const file = (r) => { const p = clean(r), l = site.files || []; return !p || far(r) ? null : l.find((f) => f.p === p) || l.find((f) => f.p === `files/${p}`) || l.find((f) => baseOf(f.p) === baseOf(p)) || null; };
  const now = (r) => { if (!r || far(r) || r[0] === "#" || /^templates\//.test(clean(r))) return r; const f = file(r); return !f ? r : f.text !== undefined ? `data:${TYPE[f.p.split(".").at(-1).toLowerCase()] || "text/plain"};charset=utf-8,${encodeURIComponent(f.text)}` : known_[f.key] || ""; };
  const ready = (then) => { const l = (site.files || []).filter((f) => f.key && !known_[f.key]); if (l.length) Promise.all(l.map((f) => link(f.key))).then(then); };
  const urls = (css) => css.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (all, q, r) => (far(r) || r[0] === "#" ? all : `url("${now(r).replace(/"/g, "%22")}")`));
  const pageName = (g) => { const all = []; for (const x of site.pages) { const home = x.role === "home" || (x === site.pages[0] && !site.pages.some((y) => y.role === "home")), b = home ? "index" : String(x.name).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "page"; let n = b, i = 2; while (all.includes(n) || (!home && n === "index") || n === "style" || n === "products" || n === "script") n = `${b}-${i++}`; all.push(n); if (x === g) return n; } return ""; };
  const pageAt = (r) => { const p = clean(r).replace(/\.html?$/i, ""); return site.pages.find((g) => g.role !== "studio" && pageName(g) === p); };
  const SPOTS = { "#bag": "bag", "#menu": "side", "#top": "top", "#back": "back" };
  const goOf = (href) => { const h = String(href || "").trim(); if (!h || h === "#") return ""; if (SPOTS[h]) return SPOTS[h]; if (h[0] === "#") return `@${h.slice(1)}`; const g = !far(h) && pageAt(h); return g ? `#${g.id}` : h; };
  const hrefOf = (go) => { if (!go) return ""; if (go === "web") return "https://"; if (go[0] === "@") return `#${go.slice(1)}`; if (go[0] === "#") { const g = site.pages.find((x) => `#${x.id}` === go); return g ? `${pageName(g)}.html` : "#"; } return Object.keys(SPOTS).find((k) => SPOTS[k] === go) || go; };
  const jump = (i) => { const e = document.querySelector(`#show [data-cid="${CSS.escape(i)}"]`); e?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  // ---- The styles: they only reach the page, never the tools around it ----
  // Cuts a style in its rules: [{ at: an @ rule, head, body, from, to, bodyFrom, bodyTo }]
  function rules(s, from = 0, end = s.length) {
    const out = []; let i = from, start = from, bad = null;
    const skip = () => { if (s.startsWith("/*", i)) { const n = s.indexOf("*/", i + 2); i = n < 0 || n > end ? end : n + 2; return true; } if (s[i] === '"' || s[i] === "'") { const q = s[i++]; while (i < end && s[i] !== q && s[i] !== "\n") i += s[i] === "\\" ? 2 : 1; i++; return true; } return false; };
    while (i < end) {
      if (i === start && /\s/.test(s[i])) { start = ++i; continue; } if (i === start && s.startsWith("/*", i)) { const a = i; skip(); out.push({ note: true, from: a, to: i }); start = i; continue; } if (skip()) continue;
      if (s[i] === ";") { i++; if (s.slice(start, i).trim() !== ";") out.push({ at: true, head: s.slice(start, i - 1).trim(), body: null, from: start, to: i }); start = i; continue; }
      if (s[i] === "}") { bad ??= { at: i, why: "}" }; start = ++i; continue; }
      if (s[i] === "{") { const a = start, b = i + 1; let deep = 1; i++; while (i < end && deep) { if (skip()) continue; if (s[i] === "{") deep++; if (s[i] === "}") deep--; i++; } if (deep) { bad ??= { at: a, why: "{" }; out.push({ open: true, from: a, to: end }); start = end; break; } const head = s.slice(a, b - 1).replace(/\/\*[\s\S]*?\*\//g, "").trim(); out.push({ at: head[0] === "@", head, body: s.slice(b, i - 1), from: a, to: i, bodyFrom: b, bodyTo: i - 1 }); start = i; continue; }
      i++;
    }
    if (s.slice(start, end).trim() && start < end) { bad ??= { at: start, why: "{" }; out.push({ open: true, from: start, to: end }); } out.bad = bad; return out;
  }
  // What is between the braces: [[name, value]]
  function decls(body) { const out = []; let cur = "", deep = 0, q = ""; const end = () => { const i = cur.indexOf(":"); if (i > 0) { const k = cur.slice(0, i).trim(), v = cur.slice(i + 1).trim(); if (k && v) out.push([k.startsWith("--") ? k : k.toLowerCase(), v]); } cur = ""; }; for (const c of body.replace(/\/\*[\s\S]*?\*\//g, "")) { if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(") deep++; else if (c === ")") deep--; else if (c === ";" && deep <= 0) { end(); continue; } cur += c; } end(); return out; }
  const PAGE_ONLY = /^(width|height|(min|max)-(width|height)|margin.*|padding.*|display|position|overflow.*|transform|zoom|inset.*|left|top|right|bottom|flex.*|grid.*|align-.*|justify-.*|gap)$/, GIVEN = /^(font.*|color|line-height|letter-spacing|word-spacing|text-align|text-transform|direction|--.*)$/;
  // Z: stronger than all the styles of WebForge, so that a class called "card" or "row" is only what its author says. U: stronger than Z
  const Z = "#z_#z_", U = "#u_#u_#u_", up = (x) => `:is(${x},${U})`, cut = (h) => { const out = []; let cur = "", deep = 0, q = ""; for (const c of h) { if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(" || c === "[") deep++; else if (c === ")" || c === "]") deep--; else if (c === "," && !deep) { out.push(cur); cur = ""; continue; } cur += c; } out.push(cur); return out.map((x) => x.trim()).filter(Boolean); };
  const sel = (h) => cut(h.replace(/#([A-Za-z_][\w-]*)/g, '[data-cid="$1"]')).flatMap((s) => { const m = /^(html|body|:root)(?![\w-])([^\s>+~]*)([\s\S]*)$/i.exec(s.replace(/^(html|:root)[^\s>+~]*\s*>?\s*(?=body(?![\w-]))/i, "")); return m ? [`${up(".art")}${m[2]}${m[3]}`, `${up(".body_")}${m[2]}${m[3]}`] : [`${up(".art")} ${s}`]; }).join(",");
  const vals = (b) => urls(b).replace(/(-?\d*\.?\d+)(s|d|l)?(vw|vh|vmin|vmax)\b/gi, (_, n, _d, u) => `calc(${n}*var(--${u.toLowerCase()}_))`);
  function scoped(text) {
    const first = [], outside = [], walk = (list) => list.map((r) => {
      if (r.note || r.open) return ""; if (r.body === null) { if (/^@import/i.test(r.head)) { const u = /^@import\s+(?:url\(\s*)?["']?([^"')\s]+)/i.exec(r.head)?.[1], f = u && !far(u) && file(u); if (f?.text !== undefined) return walk(rules(f.text)); if (u && /^(https:)?\/\//.test(u)) first.push(`${r.head};`); } return ""; }
      if (r.at) { if (/^@(font-face|keyframes|-webkit-keyframes|property|counter-style)/i.test(r.head)) { outside.push(`${r.head}{${vals(r.body)}}`); return ""; } return `${r.head}{${walk(rules(r.body))}}`; }
      if (/^(html|body|:root)(\s*,\s*(html|body|:root))*$/i.test(r.head)) { const l = decls(r.body), put = (x) => x.map(([k, v]) => `${k}:${vals(v)}`).join(";"); return `${up(".art")}{${put(l.filter(([k]) => !PAGE_ONLY.test(k)).map(([k, v]) => [k, /^background/.test(k) && !/important/.test(v) ? `${v}!important` : v]))}}${up(".wfown_")}{${put(l.filter(([k]) => GIVEN.test(k)))}}${up("[data-own]")}{${put(l.filter(([k]) => /^(font-family|--.*)$/.test(k)))}}${up("[data-own]:not(button)")}{${put(l.filter(([k]) => k === "color"))}}${up(".body_")}{${put(l)}}`; }
      return `${sel(r.head)}{${vals(r.body)}}`;
    }).join("\n"), inside = walk(rules(text)); return { first, outside, inside };
  }
  const KEEP = "img,video,audio,iframe,canvas,svg,svg *,table,td,th,col,input,textarea,select,hr,ol,li";
  const BASE = `:is(.wfown_,${Z}){font:400 16px/1.5 Inter,Readex,Arial,sans-serif;color:#15181a;text-align:start;letter-spacing:normal}:is(.wfown_,${Z}) :not(${KEEP.split(",").map((x) => `:where(${x})`).join(",")}){all:revert}:is(.wfown_,${Z}) :is(:where(img,video,iframe,canvas,table,td,th,input,textarea,select,hr,ol,li)){margin:revert;padding:revert;border:revert;border-radius:revert;position:revert;display:revert;float:revert;opacity:revert;filter:revert;background:revert;color:revert;font:revert;object-fit:revert;box-sizing:revert;box-shadow:revert;translate:revert}:is(.wfown_,${Z}) :where(img,video){max-width:100%}:is([data-own],${Z}){all:revert;display:block;margin:0;outline:0;border:0;overflow-wrap:break-word;box-sizing:border-box;cursor:inherit}h1:where(.words){text-wrap:wrap}${TAGS.map((k) => `${k}:is([data-own],${Z}){${kit(k)}}`).join("")}`;
  let was = "", slow = 0; function style(g = null) {
    const text = `${site.css || ""}\n${g?.css || ""}`; if (!coded()) { document.getElementById("ownstyle")?.remove(); was = ""; return; }
    let e = document.getElementById("ownstyle"); if (!e) { e = document.createElement("style"); e.id = "ownstyle"; document.head.append(e); was = ""; } let out; try { const s = scoped(text); out = `${s.first.join("\n")}\n${s.outside.join("\n")}\n${BASE}\n${s.inside}`; } catch (x) { console.error(x); return; } if (out !== was) { was = out; e.textContent = out; }
    if (/url\(/.test(text)) ready(() => { clearTimeout(slow); slow = setTimeout(() => style(g), 30); });
  }
  const coded = () => Boolean(site.coded || site.css || site.js);
  const units = (e, w, h) => { for (const [k, v] of [["vw", w / 100], ["vh", h / 100], ["vmin", Math.min(w, h) / 100], ["vmax", Math.max(w, h) / 100]]) e.style.setProperty(`--${k}_`, `${v}px`); };

  // ---- Drawing ----
  const free = Boolean(window.WF_OUT && (!WF_OUT.shop || WF_OUT.closed)); // scripts only run in a closed frame (live.html), or on the own address of a downloaded website
  function block(p, live) {
    const d = document.createElement("div"); d.className = "wfown_"; const x = document.createElement("template"); x.innerHTML = p.html || ""; x.content.querySelectorAll("script,base,meta,object,embed,iframe[srcdoc]").forEach((e) => e.remove());
    for (const e of x.content.querySelectorAll("*")) {
      if (e.id) { e.dataset.cid = e.id; e.removeAttribute("id"); } if (!free) for (const a of [...e.attributes]) if (/^on/i.test(a.name)) e.removeAttribute(a.name);
      for (const k of ["src", "poster"]) { const r = e.getAttribute(k); if (r && !far(r) && file(r)) { const u = now(r); u ? e.setAttribute(k, u) : e.removeAttribute(k); if (!u) link(file(r).key).then((v) => e.setAttribute(k, v)); } } if (/url\(/.test(e.getAttribute("style") || "")) e.setAttribute("style", urls(e.getAttribute("style")));
      if (/^(IMG|A)$/.test(e.nodeName)) e.draggable = false; if (e.nodeName === "FORM") e.addEventListener("submit", (k) => { if (!free || !/^https:/i.test(e.getAttribute("action") || "")) k.preventDefault(); });
      if (e.nodeName === "A" && e.hasAttribute("href")) { const go = goOf(e.getAttribute("href")); e.addEventListener("click", (k) => { k.preventDefault(); if (live && go) goTo(go); }); }
    }
    d.append(x.content); return d;
  }
  // The name, the class and the rest, on the element that carries them
  function names(e, p) { if (p.cid) e.dataset.cid = p.cid; if (p.cls) e.classList.add(...p.cls.split(/\s+/).filter(Boolean)); for (const [k, v] of Object.entries(p.attr || {})) if (/^(title|lang|role|tabindex|type|name|value|placeholder|target|rel|aria-[\w-]+|data-(?!id$|cid$|own$)[\w-]+)$/i.test(k) || (free && /^on/i.test(k))) e.setAttribute(k, v); }
  // A text born in the code only says what is not usual: the styles of a class can change the rest
  function bare(d, p) { if (!p.own) return; d.dataset.own = ""; const b = looks(p.tag); for (const k in NAMES) if ((p[k] ?? "") === (b[k] ?? "")) d.style.removeProperty(NAMES[k]); }
  const hasJs = () => Boolean((site.js || "").trim() || site.pages.some((g) => g.tail?.length));

  // ---- The scripts ----
  let stop = null; const real = { set: window.setInterval, out: window.setTimeout, frame: window.requestAnimationFrame };
  async function run(g, root) {
    stop?.(); stop = null; if (!free || !hasJs()) return; const ends = [], on = new AbortController(); ends.push(() => on.abort()); stop = () => { ends.forEach((f) => { try { f(); } catch {} }); stop = null; }; const mine = stop;
    const list = []; for (const raw of g.tail || []) { const e = new DOMParser().parseFromString(raw, "text/html").querySelector("script"); if (!e) continue; const src = e.getAttribute("src"), type = e.type; if (type && !/javascript|module/i.test(type)) continue; if (src && far(src)) { await new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = ok; document.head.append(s); }); continue; } list.push(src ? [clean(src), file(src)?.text || ""] : [`${pageName(g)}.html`, e.textContent]); }
    if (stop !== mine) return; if (!g.noScript) list.push(["script.js", site.js || ""]);
    const fix = (q) => String(q).replace(/#([A-Za-z_][\w-]*)/g, '[data-cid="$1"]').replace(/^(html|body)(?=\s|$|[.[:>])/i, ":scope"), hear = (t_) => (k, f, o) => t_.addEventListener(k, f, { ...(typeof o === "object" ? o : { capture: Boolean(o) }), signal: on.signal });
    const mix = (t_, own) => new Proxy(own, { get: (_, k) => { if (k in own) return own[k]; const v = t_[k]; return typeof v === "function" && !/^[A-Z]/.test(String(k)) ? v.bind(t_) : v; }, set: (_, k, v) => { t_[k] = v; return true; }, has: (_, k) => k in own || k in t_ });
    const doc = mix(document, { body: root.querySelector(".body_") || root, documentElement: root, getElementById: (i) => root.querySelector(`[data-cid="${CSS.escape(i)}"]`), querySelector: (q) => (/^(html|body)$/i.test(q) ? root : root.querySelector(fix(q))), querySelectorAll: (q) => root.querySelectorAll(fix(q)), getElementsByClassName: (c) => root.getElementsByClassName(c), getElementsByTagName: (c) => root.getElementsByTagName(c), addEventListener: (k, f, o) => (k === "DOMContentLoaded" || k === "readystatechange" ? real.out.call(window, () => on.signal.aborted || f(new Event(k))) : hear(document)(k, f, o)), readyState: "complete" });
    const every = (f, n, ...a) => { const i = real.set.call(window, f, n, ...a); ends.push(() => clearInterval(i)); return i; }, later = (f, n, ...a) => { const i = real.out.call(window, f, n, ...a); ends.push(() => clearTimeout(i)); return i; }, draw = (f) => real.frame.call(window, (n) => on.signal.aborted || f(n));
    const mineW = { document: doc, setInterval: every, setTimeout: later, requestAnimationFrame: draw, addEventListener: (k, f, o) => (k === "load" ? real.out.call(window, () => on.signal.aborted || f(new Event(k))) : hear(window)(k, f, o)) }, win = mix(window, mineW); mineW.window = mineW.self = mineW.globalThis = win;
    for (const [name, text] of list) { if (!text.trim()) continue; try { (await new (Object.getPrototypeOf(async function () {}).constructor)("window", "self", "globalThis", "document", "setInterval", "setTimeout", "requestAnimationFrame", "addEventListener", `${text}\n//# sourceURL=${name}`)(win, win, win, doc, every, later, draw, win.addEventListener)); } catch (x) { console.error(`${name}: ${x?.name || "Error"}: ${x?.message || x}`); } }
  }

  const BODY = [...document.body.children].filter((e) => e.nodeName !== "SCRIPT" && e.id !== "boot_").map((e) => e.outerHTML).join("\n"), LOOKS = [...document.querySelectorAll("link[rel=stylesheet]")].map((l) => l.getAttribute("href")); // the page before anything is drawn in it
  // ---- The website alive, with its scripts, in a closed frame: they can’t reach WebForge ----
  async function pack() { const s = JSON.parse(JSON.stringify(site)); delete s.customs; s.now = 0; s.pages = s.pages.filter((g) => g.role !== "studio"); s.pages.forEach((g) => { delete g.code; }); const keys = new Set(), walk = (o) => { if (typeof o === "string") { if (o.startsWith(`${site.id}/`) || o.startsWith("customs/")) keys.add(o); } else if (o && typeof o === "object") Object.values(o).forEach(walk); }; walk(s); const blobs = []; await Promise.all([...keys].map(async (k) => { const f = await SITES.getFile(k).catch(() => null); if (f) blobs.push([k, f]); })); return { out: { lang, site: s, seo: typeof SEO === "undefined" ? {} : SEO.get(site.id) }, blobs }; }
  function frame(data, page, { heard, shown } = {}) {
    const f = document.createElement("iframe"); f.sandbox = "allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads allow-top-navigation-to-custom-protocols"; f.allow = "fullscreen; autoplay; clipboard-write"; const folder = location.protocol === "file:"; if (folder) f.removeAttribute("sandbox"); f.src = folder ? "livebox.html" : "live.html"; f.className = "live_"; f.title = site.name;
    const hear = (e) => { if (!f.isConnected && f.was_) return removeEventListener("message", hear); if (e.source !== f.contentWindow || e.data?.wf !== 1) return; f.was_ = true; if (e.data.hello) Promise.resolve(data).then((d) => f.contentWindow?.postMessage({ wf: 1, body: BODY, looks: LOOKS, engine: "shop.pack.js", ...d, page, fonts: folder ? [...new Set([...fontsOf_(), ...Object.keys(asked_), ...OWN.TAGS.map((k) => looks(k).font)].map((n) => kindOf[n]?.pack).filter((n) => n !== undefined))] : undefined }, "*")); if (e.data.ready) shown?.(); if (e.data.log) heard?.(e.data); }; addEventListener("message", hear); return f;
  }
  return { LOOK, TAGS, looks, tagOf, file, far, clean, now, urls, pageName, pageAt, goOf, hrefOf, jump, rules, decls, scoped, style, units, coded, block, names, bare, hasJs, run, pack, frame, free, baseOf };
})();
AUTO.add("html");
