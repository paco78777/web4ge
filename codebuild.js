"use strict";
// ---------- The compiler of the code editor: it puts the files of a project together, for the small window and for the finished website ----------
// files: a Map of path -> { text } for code, or { data } (a data: address) for photos, sounds, fonts
const BUILD = (() => {
  const REACT_V = "19.3.1", CODE = /\.(m?js|jsx|tsx?|coffee|vue|svelte)$/i, NEEDS = /\.(jsx|tsx?|coffee|vue|svelte)$/i, SHEET = /\.(css|scss|sass|less)$/i, PAGE = /\.(html?|md|markdown|pug|jade|hbs|handlebars|php|vue|svelte)$/i, PROGRAM = /\.(py|rb|lua|c|h|cpp|cc|cxx|hpp|java|sql)$/i, OUTSIDE = /^([a-z][a-z\d+.-]*:|\/\/|#)/i;
  const dirOf = (p) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/") + 1) : "");
  const clean = (ref) => { const r = String(ref).trim().replace(/[?#].*$/, ""); try { return decodeURIComponent(r); } catch { return r; } };
  // "../photos/a.png" seen from "pages/about.html" -> "photos/a.png"
  function join(from, ref) { const out = []; for (const s of ((ref[0] === "/" ? "" : dirOf(from)) + ref).split("/")) { if (s === "..") out.pop(); else if (s && s !== ".") out.push(s); } return out.join("/"); }
  function find(files, from, ref, code) {
    if (!ref || OUTSIDE.test(ref)) return null; const p = join(from, clean(ref)); if (files.has(p)) return p; if (!code) { if (/\.css$/i.test(p)) for (const e of [".scss", ".sass", ".less"]) if (files.has(p.replace(/\.css$/i, e))) return p.replace(/\.css$/i, e); return null; }
    for (const e of [".ts", ".tsx", ".js", ".jsx", ".mjs", ".coffee", ".vue", ".svelte", ".json", "/index.ts", "/index.tsx", "/index.js", "/index.jsx"]) if (files.has(p + e)) return p + e;
    for (const e of [".ts", ".tsx", ".coffee"]) if (/\.js$/.test(p) && files.has(p.replace(/\.js$/, e))) return p.replace(/\.js$/, e); return find(files, from, ref);
  }
  const lineOf = (text, bit) => { const i = text.indexOf(bit); return i < 0 ? 1 : text.slice(0, i).split("\n").length; };
  const js = (v) => JSON.stringify(v).replace(/<(?=\/script|!--)/gi, "\\u003C").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const inTag = (code) => code.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
  const isModule = (text) => /^\s*(import\s*[\w{*"']|export\s+[\w{*])/m.test(text);

  // A loop that never ends would block everything: in the small window, each loop asks if it may go on
  function guard(code, module) {
    const tree = COMPILER.parse(code, { ecmaVersion: "latest", sourceType: module ? "module" : "script", allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowHashBang: true }), put = [];
    const walk = (n) => {
      if (!n || typeof n !== "object") return; if (Array.isArray(n)) return n.forEach(walk);
      if (/^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(n.type)) { const b = n.body; if (b.type === "BlockStatement") put.push([b.start + 1, "__turn();"]); else put.push([b.start, "{__turn();"], [b.end, "}"]); }
      for (const k in n) if (k !== "type" && k !== "start" && k !== "end") walk(n[k]);
    };
    walk(tree.body); put.map((p, i) => [...p, i]).sort((a, b) => b[0] - a[0] || b[2] - a[2]).forEach(([at, text]) => { code = code.slice(0, at) + text + code.slice(at); }); return code;
  }
  // ----- The other languages of the web: each one becomes JavaScript, CSS or a page. Their engines are in code/lang, and come only when they are needed -----
  const stop = (message, path, line, col) => Object.assign(new Error(String(message).trim()), { path, line: line || 1, col: col || 1 }), LINES = new Map(); // LINES: the line of the person for each line that was made
  const lineOfMap = (map) => { // the "mappings" of a source map: made line -> written line
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", out = []; let src = 0; for (const l of map.split(";")) { let first; for (const seg of l.split(",")) { if (!seg) continue; const n = []; let v = 0, k = 0; for (const c of seg) { const d = A.indexOf(c); v |= (d & 31) << k; if (d & 32) k += 5; else { n.push(v & 1 ? -(v >> 1) : v >> 1); v = k = 0; } } if (n.length > 3) { src += n[2]; first ??= src + 1; } } out.push(first ?? out.at(-1) ?? 1); } return out;
  };
  const line = (path, n) => LINES.get(path)?.[n - 1] ?? n;
  const hash = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  let files_ = null; // the files of now, for the languages that include others
  const sheetsKey = () => hash([...(files_ || [])].filter(([p]) => /\.(scss|sass|less|pug)$/i.test(p)).map(([, f]) => f.text).join("\0"));
  // A style written in SCSS, Sass or Less -> CSS
  const sheets = new Map(); function sheet(files, path, text, kind) {
    const key = `${path}|${kind}|${hash(text + [...files].filter(([p]) => SHEET.test(p)).map(([p, f]) => p + f.text).join("\0"))}`; if (sheets.has(key)) { const was = sheets.get(key); if (was instanceof Error) throw was; return was; } if (sheets.size > 200) sheets.clear();
    try { const out = kind === "less" ? lessOf(files, path, text) : sassOf(files, path, text, kind); sheets.set(key, out); return out; } catch (e) { sheets.set(key, e); throw e; }
  }
  const near = (files, from, ref, ends) => { const p = join(from, ref), d = dirOf(p), b = p.slice(d.length); for (const x of [p, ...ends.flatMap((e) => [p + e, `${d}_${b}${e}`]), `${d}_${b}`, ...ends.flatMap((e) => [`${p}/_index${e}`, `${p}/index${e}`])]) if (files.has(x)) return x; return null; };
  function sassOf(files, path, text, kind) {
    const enc = (p) => new URL(`wf:///${p.split("/").map(encodeURIComponent).join("/")}`), dec = (u) => decodeURIComponent(u.pathname.replace(/^\/+/, "")), syntax = (p) => (/\.sass$/i.test(p) ? "indented" : /\.css$/i.test(p) ? "css" : "scss");
    const importer = { canonicalize: (u) => { const x = new URL(u, enc(path)); if (x.protocol !== "wf:") return null; const f = near(files, "", dec(x), [".scss", ".sass", ".css"]); return f ? enc(f) : null; }, load: (u) => { const p = dec(u); return { contents: files.get(p).text, syntax: syntax(p) }; } };
    try { return SASS.compileString(text, { url: enc(path), importer, syntax: kind === "sass" ? "indented" : "scss", logger: { warn() {}, debug() {} } }).css; } catch (e) { const u = e.span?.url, p = u ? dec(new URL(String(u))) : path; throw stop(e.sassMessage || e.message, files.has(p) ? p : path, (e.span?.start.line ?? 0) + 1, (e.span?.start.column ?? 0) + 1); }
  }
  function lessOf(files, path, text) {
    let out, fail; class Own extends LESS.FileManager { supports() { return true; } supportsSync() { return true; } loadFileSync(name, dir) { const p = near(files, dir ? `${dir.replace(/\/$/, "")}/x` : path, name, [".less", ".css"]); return p ? { filename: p, contents: files.get(p).text } : { error: { type: "File", message: `'${name}' ?` } }; } loadFile(...a) { const g = this.loadFileSync(...a); return g.error ? Promise.reject(g.error) : Promise.resolve(g); } }
    LESS.render(text, { filename: path, syncImport: true, javascriptEnabled: false, plugins: [{ install: (_, m) => m.addFileManager(new Own()) }] }, (e, o) => { fail = e; out = o; }); if (fail) throw stop(fail.message, files.has(fail.filename) ? fail.filename : path, fail.line, (fail.column ?? 0) + 1); return out.css;
  }
  const putStyle = (path, text) => `;(function(){var s=document.createElement("style");s.setAttribute("data-of",${js(path)});s.textContent=${js(text)};document.head.appendChild(s)})();`;
  // A file of another language -> JavaScript: { code, ts }
  function toJs(files, path, text) {
    if (/\.coffee$/i.test(path)) { try { const o = COFFEE.compile(text, { bare: true, sourceMap: true, filename: path }); LINES.set(path, lineOfMap(JSON.parse(o.v3SourceMap).mappings)); return { code: o.js }; } catch (e) { throw stop(e.message, path, (e.location?.first_line ?? 0) + 1, (e.location?.first_column ?? 0) + 1); } }
    if (/\.svelte$/i.test(path)) {
      try { const own = text.replace(/(<style\b[^>]*?)\s+lang\s*=\s*["']?(scss|sass|less)["']?([^>]*>)([\s\S]*?)(<\/style>)/gi, (_, a, k, b, c, d) => a + b + sheet(files, path, c, k.toLowerCase()) + d), o = SVELTE_C.compile(own, { filename: path, generate: "client", css: "injected", dev: false }); LINES.set(path, lineOfMap(o.js.map.mappings)); return { code: o.js.code }; } catch (e) { if (e.path) throw e; throw stop(e.message.split("\nhttps://")[0], path, e.start?.line ?? e.position?.line, (e.start?.column ?? 0) + 1); }
    }
    const V = VUE_C, { descriptor: d, errors } = V.parse(text, { filename: path }), bad = (e, from = 1) => { const at = e.loc?.start; return stop(String(e.message).replace(/^\[@vue\/compiler-sfc\]\s*/, "").split("\n")[0], path, at ? from - 1 + at.line : from, at?.column); }; if (errors.length) throw bad(errors[0]);
    const id = `v${hash(path)}`, scoped = d.styles.some((s) => s.scoped); let code = "const __c = {};", ts = false, tpl = d.template?.content, bindings;
    try { if (d.script || d.scriptSetup) { const s = V.compileScript(d, { id, genDefaultAs: "__c", inlineTemplate: false, isProd: true }); code = s.content; bindings = s.bindings; ts = /^tsx?$/.test(s.lang || ""); if (s.map) LINES.set(path, lineOfMap(typeof s.map.mappings === "string" ? s.map.mappings : "")); } } catch (e) { const b = (d.scriptSetup || d.script).loc.start.line; throw e.loc?.line ? stop(e.message.split("\n")[0].replace(/^\[.*?\]\s*/, "").replace(/\s*\(\d+:\d+\)$/, ""), path, b + e.loc.line - 1, e.loc.column + 1) : bad(e, b); }
    if (tpl !== undefined) { if (d.template.lang === "pug") tpl = pugOf(files, path, dedent(tpl)); const o = V.compileTemplate({ source: tpl, filename: path, id, scoped, isProd: true, compilerOptions: { bindingMetadata: bindings, expressionPlugins: ts ? ["typescript"] : [] } }); if (o.errors.length) throw bad(typeof o.errors[0] === "string" ? new Error(o.errors[0]) : o.errors[0], d.template.loc.start.line); code += `\n${o.code.replace("export function render", "function __r")}\n__c.render = __r;`; }
    if (scoped) code += `\n__c.__scopeId = "data-v-${id}";`;
    for (const s of d.styles) { const o = V.compileStyle({ source: s.lang && s.lang !== "css" ? sheet(files, path, s.content, s.lang) : s.content, filename: path, id: `data-v-${id}`, scoped: s.scoped }); if (o.errors.length) throw bad(o.errors[0], s.loc.start.line); code += putStyle(path, o.code); }
    return { code: `${code}\nexport default __c;`, ts };
  }
  const dedent = (t) => { const l = t.replace(/^\n/, "").split("\n"), n = Math.min(...l.filter((x) => x.trim()).map((x) => /^\s*/.exec(x)[0].length)); return l.map((x) => x.slice(n)).join("\n"); };
  function pugOf(files, path, text, data = {}) {
    try { return PUG.render(text, { ...data, filename: `/${path}`, basedir: "/", pretty: true, plugins: [{ resolve: (f, src) => { const p = near(files, f[0] === "/" ? "" : (src || path).replace(/^\//, ""), f.replace(/^\//, ""), [".pug", ".jade", ".html"]); if (!p) throw stop(`'${f}' ?`, path, lineOf(text, f)); return `/${p}`; }, read: (f) => files.get(f.replace(/^\//, "")).text }] }); }
    catch (e) { if (e.path) throw e; const f = (e.filename || "").replace(/^\//, ""), m = /:(\d+)(?::\d+)?\n/.exec(e.message); throw stop(e.msg || e.message.split("\n").at(-1), files.has(f) ? f : path, e.line || (m && +m[1]), e.column); }
  }
  // The data of a page made with Handlebars or Pug: the .json with the same name, or data.json
  const dataOf = (ctx, path) => { for (const p of [path.replace(/\.[^.]+$/, ".json"), `${dirOf(path)}data.json`, "data.json"]) if (ctx.files.has(p)) { ctx.used.add(p); try { return JSON.parse(ctx.files.get(p).text || "{}"); } catch (e) { throw stop(e.message, p); } } return {}; };
  const HEAD = (title, style = "") => `<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>${title.replace(/[<&]/g, "")}</title>${style ? `\n  <style>${style}</style>` : ""}\n</head>\n<body>\n`;
  const PAPER = "body{max-width:720px;margin:48px auto;padding:0 24px;font:18px/1.65 Georgia,serif;color:#10231f}h1,h2,h3{font-family:Arial,sans-serif;line-height:1.15;letter-spacing:-.02em}h1{font-size:44px}img{max-width:100%}pre{overflow:auto;padding:16px;background:#f1f4f3;font-size:15px}code{font-family:Consolas,monospace}blockquote{margin:0;padding-left:20px;border-left:3px solid #e9824c}table{border-collapse:collapse}td,th{border:1px solid #bfcbc7;padding:8px 12px;text-align:left}a{color:#c2410c}";
  function pageText(ctx, path) { // any page of the project -> HTML
    const { files } = ctx, text = files.get(path).text ?? "", file = path.split("/").at(-1), name = file.replace(/\.[^.]+$/, "");
    if (/\.(md|markdown)$/i.test(path)) { const own = text.replace(/^---\n[\s\S]*?\n---\n/, ""), title = /^#\s+(.+)$/m.exec(own)?.[1] || name, style = [...files.keys()].find((p) => SHEET.test(p) && p.replace(/\.[^.]+$/, "") === path.replace(/\.[^.]+$/, "")); return `${HEAD(title, style ? css(ctx, style) : PAPER)}${MARKED.parse(own)}</body>\n</html>\n`; }
    if (/\.(pug|jade)$/i.test(path)) return pugOf(files, path, text, dataOf(ctx, path));
    if (/\.(hbs|handlebars)$/i.test(path)) { const H = HBS.create(); for (const [p, f] of files) if (/\.(hbs|handlebars)$/i.test(p) && p !== path) { const n = p.replace(/\.[^.]+$/, ""), b = n.split("/").at(-1); for (const k of [n, b, b.replace(/^_/, ""), n.replace(/^(partials|templates|views)\//, "")]) H.registerPartial(k, f.text); } const data = dataOf(ctx, path); try { return H.compile(text)(data); } catch (e) { throw stop(e.message.replace(/^Parse error on line \d+:\n/, "").split("\n").at(-1), path, e.lineNumber || +(/line (\d+)/.exec(e.message)?.[1] || 1)); } }
    if (/\.(vue|svelte)$/i.test(path)) return `${HEAD(name)}  <div id="app"></div>\n  <script type="module">import App from "./${file}"; ${/vue$/i.test(path) ? 'import { createApp } from "vue"; createApp(App).mount("#app");' : 'import { mount } from "svelte"; mount(App, { target: document.getElementById("app") });'}</script>\n</body>\n</html>\n`;
    return text;
  }
  // Tailwind: it reads the classes used in the files, and writes the styles for them
  let wind = new Map(); const windy = (t) => /@import\s+(url\()?["']tailwindcss|@tailwind\b/.test(t || "");
  async function prepare(files, on) {
    const list = [...files].filter(([p, f]) => /\.css$/i.test(p) && windy(f.text)); if (!on && !list.length) { wind = new Map(); return []; } const words = new Set(), out = new Map(), errors = []; for (const [p, f] of files) if (f.text && !SHEET.test(p) && !PROGRAM.test(p)) for (const w of f.text.match(/[^<>"'`\s=;]*[^<>"'`\s=:;,.]/g) || []) { words.add(w); if (/[.#{}(),]/.test(w)) for (const x of w.split(/[.{}(),#]/)) if (x) words.add(x); }
    for (const [p, f] of [...(on ? [["", { text: '@import "tailwindcss";' }]] : []), ...list]) try {
      const text = f.text.replace(/@tailwind\s+base\s*;/, '@import "tailwindcss/theme" layer(theme); @import "tailwindcss/preflight" layer(base);').replace(/@tailwind\s+components\s*;/g, ""), c = await TAILWIND.compile(text, { base: "", from: p, loadStylesheet: async (id) => { if (TAILWIND.css[id] !== undefined) return { path: id, base: "", content: TAILWIND.css[id] }; const q = near(files, p, id, [".css"]); if (!q) throw new Error(`'${id}' ?`); return { path: q, base: dirOf(q), content: files.get(q).text }; } }); out.set(p, c.build([...words]));
    } catch (e) { errors.push({ path: p || list[0]?.[0] || "", line: 1, col: 1, message: `Tailwind: ${e.message}` }); }
    wind = out; return errors;
  }
  // Which engines this project needs
  const READY = { sass: "SASS", less: "LESS", markdown: "MARKED", pug: "PUG", handlebars: "HBS", coffee: "COFFEE", vue: "VUE_C", svelte: "SVELTE_C", tailwind: "TAILWIND" };
  function need(files, on) {
    const s = new Set(on ? ["tailwind"] : []); for (const [p, f] of files) {
      const x = f.text || ""; for (const [re, n] of [[/\.(scss|sass)$/i, "sass"], [/\.less$/i, "less"], [/\.(md|markdown)$/i, "markdown"], [/\.(pug|jade)$/i, "pug"], [/\.(hbs|handlebars)$/i, "handlebars"], [/\.coffee$/i, "coffee"], [/\.vue$/i, "vue"], [/\.svelte$/i, "svelte"]]) if (re.test(p)) s.add(n);
      if (/\.css$/i.test(p) && windy(x)) s.add("tailwind"); if (/\.(vue|svelte|html?)$/i.test(p)) { if (/(lang|type)\s*=\s*["']?(text\/)?s[ca]ss/i.test(x)) s.add("sass"); if (/(lang|type)\s*=\s*["']?(text\/)?less/i.test(x)) s.add("less"); if (/lang\s*=\s*["']?pug/i.test(x)) s.add("pug"); if (/text\/coffeescript/i.test(x)) s.add("coffee"); }
      if (/\.(m?js|jsx|tsx?|html?|coffee)$/i.test(p)) { if (/["']vue["']/.test(x)) s.add("vue"); if (/["']svelte(\/[\w/-]+)?["']/.test(x)) s.add("svelte"); }
    } return [...s];
  }
  const missing = (files, on) => need(files, on).filter((n) => !window[READY[n]]);
  // Which files are pages, and their name in the finished website
  const isPage = (files, p) => { const b = p.split("/").at(-1); if (/\.html?$/i.test(p)) return true; if (/\.(vue|svelte)$/i.test(p)) return /^app\./i.test(b) && ![...files.keys()].some((q) => /\.(html?|pug|php)$/i.test(q)); return PAGE.test(p) && b[0] !== "_" && !/^(readme|license|changelog|contributing|layout|partials?)\./i.test(b) && !/(^|\/)(partials|layouts|includes?|node_modules)\//i.test(p); };
  const htmlName = (files, p) => (/\.(html?|php)$/i.test(p) ? p : /^app\.(vue|svelte)$/i.test(p.split("/").at(-1)) && !files.has("index.html") ? "index.html" : p.replace(/\.[^.]+$/, ".html"));
  const pageAt = (files, from, ref) => { const direct = find(files, from, ref); if (direct && PAGE.test(direct)) return direct; const p = join(from, clean(ref)).replace(/\/$/, ""), all = [...files.keys()].filter((q) => isPage(files, q)); return all.find((q) => htmlName(files, q) === p || q.replace(/\.[^.]+$/, "") === p || htmlName(files, q) === `${p ? `${p}/` : ""}index.html` || q === `${p ? `${p}/` : ""}index.php`) || null; };

  // ----- A file gets another name or another place: all that calls it follows. files: as they were. swap: old path -> new path. Gives path -> [[from, to, new words]] -----
  function relink(files, swap) {
    const out = new Map(), noExt = (p) => p.replace(/\.[^./]+$/, ""), extOf = (p) => /\.[^./]+$/.exec(p)?.[0] || "", pages = [...files.keys()].filter((p) => isPage(files, p)), moved = [...files.keys()].filter((p) => swap(p) !== p), dirs = new Set(moved.flatMap((p) => p.split("/").slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join("/"))));
    const from_ = (dir, to) => { const a = dir.split("/").filter(Boolean), b = to.split("/"); let i = 0; while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++; return "../".repeat(a.length - i) + b.slice(i).join("/"); };
    // One call: what it means now, and how it is written afterwards (null: nothing to change)
    function again(from, ref, how) {
      const [, body, tail] = /^([^?#]*)([\s\S]*)$/.exec(ref); if (!body.trim() || body !== body.trim() || OUTSIDE.test(body)) return null; const base = join(from, clean(body)), own = clean(body) !== body;
      let target = how === "sheet" ? near(files, from, clean(body), [".scss", ".sass", ".less", ".css"]) : how === "code" ? find(files, from, body, true) : how === "ruby" ? (files.has(`${base}.rb`) ? `${base}.rb` : null) : find(files, from, body); if (!target && how === "page") target = pageAt(files, from, body);
      let to; if (target) {
        const now = swap(target), e = extOf(target), n = extOf(now); if (now === target && swap(from) === from) return undefined;
        if (base === target) to = now; else if (target.startsWith(`${base}/`) || !base) to = /\/_?index\.\w+$/.test(now) ? now.replace(/\/_?index\.\w+$/, "") : noExt(now); else if (extOf(base) && noExt(base) === noExt(target)) to = noExt(now) + (n === e ? extOf(base) : n);
        else { to = noExt(now); if (how === "code" && n !== e && !CODE.test(now) && n !== ".json") to = now; const a = target.split("/").at(-1), b = base.split("/").at(-1); if (a[0] === "_" && b[0] !== "_") to = to.replace(/(^|\/)_([^/]*)$/, "$1$2"); if (extOf(base) && extOf(base) === e) to += n; }
      } else { // a folder alone, or the beginning of an address: "photos/" + name, `photos/${name}.webp`
        const cut = body.search(/\$\{|<\?|\{\{/), head = cut < 0 ? (body.endsWith("/") ? body : "") : body.slice(0, cut).replace(/[^/]*$/, ""); if (!head || head === "/" || /^(\.\.?\/)+$/.test(head)) return null; const d = join(from, head); if (!dirs.has(d)) return null; const some = moved.find((p) => p.startsWith(`${d}/`)), now = swap(some), rest = some.slice(d.length); if (!now.endsWith(rest)) return null; const nd = now.slice(0, now.length - rest.length); if (nd === d && swap(from) === from) return undefined; const r = head[0] === "/" ? `/${nd}/` : `${/^\.\//.test(head) ? "./" : ""}${from_(dirOf(swap(from)), `${nd}/x`).slice(0, -1)}`; return r + body.slice(head.length) + tail;
      }
      let r = body[0] === "/" ? `/${to}` : from_(dirOf(swap(from)), to); if (body[0] !== "/" && r[0] !== "." && (/^\.\//.test(body) || how === "code")) r = `./${r}`; if (own) r = encodeURI(r).replace(/[?#]/g, encodeURIComponent); r += tail; return r === ref ? undefined : r;
    }
    for (const [path, f] of files) {
      const text = f.text; if (!text || /\.(svg|json|csv|txt|sql|java)$/i.test(path)) continue; const put = [], taken = (a, b) => put.some(([x, y]) => a < y && b > x), add = (a, b, words) => { if (words !== null && words !== undefined && !taken(a, b)) put.push([a, b, words]); };
      const markup = PAGE.test(path) && !/\.(vue|svelte)$/i.test(path), sheet_ = SHEET.test(path), prog = PROGRAM.test(path), first = (list, ref, how) => { for (const b of list) { const r = again(b, ref, how); if (r !== null) return r; } return null; };
      const bases = /\.py$/i.test(path) || /\.(rb|lua)$/i.test(path) ? ["x"] : prog ? [path] : /\.php$/i.test(path) ? [path, "x"] : markup || sheet_ ? [path] : [...new Set([...pages, path])];
      // Between quotes. Each quote is tried on its own: an apostrophe in a sentence hides nothing
      for (const m of text.matchAll(/["'`]/g)) {
        const a = m.index + 1, e = text.indexOf(m[0], a); if (e < 0 || e - a > 400 || e === a) continue; const ref = text.slice(a, e); if (/[\n<>]/.test(ref) && !/<\?/.test(ref)) continue; const before = text.slice(Math.max(0, a - 60), a - 1);
        if (/@(use|import|forward)\s+(\([^)]*\)\s*)?$/.test(before) || (/@import\s+url\(\s*$/.test(before))) { add(a, e, again(path, ref, "sheet")); continue; }
        if (/(\bfrom|\bimport|\bimport\s*\(|\brequire\s*\()\s*$/.test(before) && !prog && !/\.php$/i.test(path)) { if (/^[./]/.test(ref)) add(a, e, again(path, ref, "code")); continue; }
        if (/\brequire_relative\s*\(?\s*$/.test(before)) { add(a, e, again(path, ref.replace(/\.rb$/, ""), "ruby")); continue; } if (/\brequire\s*\(?\s*$/.test(before) && /\.lua$/i.test(path)) { const r = again("x", `${ref.replaceAll(".", "/")}.lua`, ""); if (r) add(a, e, r.replace(/\.lua$/, "").replaceAll("/", ".")); continue; }
        if (/__DIR__\s*\.\s*$/.test(before) && ref[0] === "/") { const r = again(path, ref.slice(1), ""); if (r) add(a, e, `/${r}`); continue; }
        if (/srcset\s*=\s*$/i.test(before)) { for (const x of ref.matchAll(/(^|,\s*)([^\s,]+)/g)) { const s = a + x.index + x[1].length; add(s, s + x[2].length, first(bases, x[2], "")?.replace(/ /g, "%20")); } continue; }
        if (!/[./]/.test(ref)) continue; add(a, e, first(/\b(src|type)\s*=\s*$/i.test(before) && markup ? [path] : bases, ref, /\bhref\s*=\s*$/i.test(before) ? "page" : ""));
      }
      // Without quotes: url(a.png), src=a.png, [a link](page.md), include of Pug, {{> part}} of Handlebars, import of Python
      const bare = (re, how, list = bases) => { for (const m of text.matchAll(re)) { const a = m.index + m[1].length, r = first(list, m[2], how); if (r) add(a, a + m[2].length, r.replace(/ /g, "%20")); } }; if (!prog) { bare(/(url\(\s*)([^"')\s]+)/g, "", sheet_ || markup ? [path] : bases); bare(/(\b(?:src|href|poster|action)\s*=\s*)([^\s"'>`{]+)/gi, "page"); }
      if (/\.(md|markdown)$/i.test(path)) { bare(/(\]\(\s*<?)([^)\s>]+)/g, "page"); bare(/(^\s*\[[^\]]+\]:\s*)(\S+)/gm, "page"); }
      if (/\.(pug|jade)$/i.test(path) || /lang\s*=\s*["']pug/.test(text)) for (const m of text.matchAll(/^(\s*(?:include|extends)(?::\S+)?\s+)(\S+)/gm)) { const t_ = near(files, m[2][0] === "/" ? "" : path, m[2].replace(/^\//, ""), [".pug", ".jade", ".html"]); if (!t_) continue; const now = swap(t_); if (now === t_ && swap(path) === path) continue; let r = m[2][0] === "/" ? `/${now}` : from_(dirOf(swap(path)), now); if (!extOf(m[2])) r = noExt(r); if (t_.split("/").at(-1)[0] === "_" && m[2].split("/").at(-1)[0] !== "_") r = r.replace(/(^|\/)_([^/]*)$/, "$1$2"); const a = m.index + m[1].length; if (r !== m[2]) add(a, a + m[2].length, r); }
      if (/\.(hbs|handlebars)$/i.test(path)) for (const m of text.matchAll(/(\{\{>\s*)([\w./-]+)/g)) { const cut = (p) => p.replace(/^(partials|templates|views)\//, ""), t_ = [...files.keys()].find((p) => /\.(hbs|handlebars)$/i.test(p) && (noExt(p) === m[2] || cut(noExt(p)) === m[2] || noExt(p).split("/").at(-1).replace(/^_/, "") === m[2].replace(/^_/, ""))); if (!t_ || swap(t_) === t_) continue; const now = noExt(swap(t_)), r = m[2] === noExt(t_) ? now : m[2] === cut(noExt(t_)) && m[2].includes("/") ? cut(now) : m[2][0] === "_" ? now.split("/").at(-1) : now.split("/").at(-1).replace(/^_/, ""), a = m.index + m[1].length; if (r !== m[2]) add(a, a + m[2].length, r); }
      if (/\.py$/i.test(path)) for (const m of text.matchAll(/(^[ \t]*(?:from|import)[ \t]+)([\w.]+)/gm)) { const p = m[2].replaceAll(".", "/"), t_ = [`${p}.py`, `${p}/__init__.py`].find((x) => files.has(x)); if (!t_ || swap(t_) === t_) continue; const r = swap(t_).replace(/(\/__init__)?\.py$/, "").replaceAll("/", "."); if (!/^[A-Za-z_][\w.]*$/.test(r)) continue; const a = m.index + m[1].length, whole = /^[ \t]*import/.test(m[1]) && !/^\s+as\b/.test(text.slice(a + m[2].length, a + m[2].length + 6)) && !m[2].includes(".") && !r.includes("."); add(a, a + m[2].length, whole ? `${r} as ${m[2]}` : r); }
      if (put.length) out.set(path, put.sort((a, b) => a[0] - b[0]));
    }
    return out;
  }

  const seen = new Map(); // what was compiled and did not change is not compiled again
  function compile(path, text, how, live) {
    const key = `${path}|${how}|${live}${/\.(vue|svelte)$/i.test(path) ? sheetsKey() : ""}`, was = seen.get(key); if (was?.text === text) { if (was.fail) throw was.fail; return was.out; }
    const now = { text }; seen.set(key, now);
    try {
      let out = text, ts = /\.tsx?$/i.test(path), jsx = !/\.ts$/i.test(path);
      if (/\.(coffee|vue|svelte)$/i.test(path)) { const m = toJs(files_, path, text); out = m.code; ts = Boolean(m.ts); jsx = false; }
      if (how === "module" || NEEDS.test(path)) out = COMPILER.transform(out, { transforms: [ts && "typescript", jsx && "jsx", how === "module" && "imports"].filter(Boolean), jsxRuntime: "automatic", production: true, filePath: path }).code;
      if (live) out = guard(out, false); else COMPILER.parse(out, { ecmaVersion: "latest", sourceType: "script", allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowHashBang: true });
      return (now.out = out);
    } catch (e) {
      if (e.path) { now.fail = e; throw e; } const m = /\((\d+):(\d+)\)\s*$/.exec(e.message); now.fail = Object.assign(new Error(e.message.replace(/^Error transforming [^:]*: /, "").replace(/\s*\(\d+:\d+\)\s*$/, "")), { path, line: line(path, m ? +m[1] : 1), col: m && !/\.(coffee|vue|svelte)$/i.test(path) ? +m[2] + 1 : 1 }); throw now.fail;
    }
  }
  // The style sheets: @import and url() are put inside
  function css(ctx, path, stack = []) {
    if (stack.includes(path)) return ""; ctx.used.add(path); const own = ctx.files.get(path).text ?? "", kind = /\.(scss|sass|less)$/i.exec(path)?.[1].toLowerCase(); return cssText(ctx, path, wind.get(path) ?? (kind ? sheet(ctx.files, path, own, kind) : own), [...stack, path]);
  }
  function cssText(ctx, path, text, stack = []) {
    return text.replace(/@import\s+(?:url\(\s*)?(["']?)([^"')\s;]+)\1\s*\)?\s*([^;]*);/g, (all, _, ref, media) => { if (OUTSIDE.test(ref)) return all; const f = find(ctx.files, path, ref); if (!f) { miss(ctx, path, ref); return ""; } const c = css(ctx, f, stack); return media.trim() ? `@media ${media}{${c}}` : c; })
      .replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (all, _, ref) => { if (OUTSIDE.test(ref)) return all; const a = asset(ctx, path, ref); return a ? `url("${a}")` : all; });
  }
  const svgData = (text) => `data:image/svg+xml,${encodeURIComponent(text)}`;
  function miss(ctx, path, ref) { if (!/[{}$]/.test(ref)) ctx.errors.push({ path, line: lineOf(ctx.files.get(path)?.text || "", ref), message: ctx.say("File not found: {file}", ref), soft: true }); }
  function asset(ctx, from, ref) {
    const f = find(ctx.files, from, ref); if (!f) { miss(ctx, from, ref); return null; } const it = ctx.files.get(f); ctx.used.add(f);
    return it.data || (/\.svg$/i.test(f) ? svgData(it.text) : `data:text/plain;charset=utf-8,${encodeURIComponent(it.text)}`);
  }
  // A script that imports others: everything it needs, in one
  function bundle(ctx, entry, text, live) {
    const mods = new Map(), far = new Map(), bare = [];
    const add = (path, own) => {
      if (mods.has(path)) return; mods.set(path, ""); const it = ctx.files.get(path); if (own === undefined) ctx.used.add(path); ctx.inside.add(path);
      if (own === undefined && SHEET.test(path)) { mods.set(path, `var s=document.createElement("style");s.setAttribute("data-from",${js(path)});s.textContent=${js(css(ctx, path))};document.head.appendChild(s);exports.__esModule=true;exports.default=${/\.module\.css$/i.test(path) ? "new Proxy({},{get:function(_,k){return k}})" : "s.textContent"};`); return; }
      if (own === undefined && /\.json$/i.test(path)) { try { mods.set(path, `module.exports=${js(JSON.parse(it.text))};`); } catch (e) { throw Object.assign(new Error(e.message), { path, line: 1, col: 1 }); } return; }
      if (own === undefined && !CODE.test(path)) { const v = it.data || (/\.svg$/i.test(path) ? svgData(it.text) : it.text); mods.set(path, `exports.__esModule=true;exports.default=${js(v)};`); return; }
      let code = compile(path, own ?? it.text, "module", live);
      code = code.replace(/\brequire\((['"])([^'"]+)\1\)/g, (all, _, ref) => {
        if (/^(https?:)?\/\//i.test(ref)) { far.set(ref, ref); return `require(${js(ref)})`; }
        if (!/^[./]/.test(ref)) { bare.push(ref); return `require(${js(ref)})`; }
        const f = find(ctx.files, own !== undefined ? ctx.page : path, ref, true); if (!f) throw Object.assign(new Error(ctx.say("File not found: {file}", ref)), { path, line: lineOf(own ?? it.text, ref), col: 1 });
        add(f); return `require(${js(f)})`;
      });
      mods.set(path, code);
    };
    add(entry, text);
    const own = new Set(["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"]), here = (b) => b === "vue" || /^svelte(\/|$)/.test(b), vue = bare.includes("vue"), sv = bare.some((b) => here(b) && b !== "vue"), others = bare.some((b) => !own.has(b) && !here(b)); let react = "";
    for (const b of new Set(bare)) { if (here(b)) continue; // React is here; the other libraries come from the internet
      if (own.has(b) && !others) react = REACT_CODE; else { const [name, ...rest] = b[0] === "@" ? [b.split("/").slice(0, 2).join("/"), ...b.split("/").slice(2)] : b.split("/"), v = /^react(-dom)?$/.test(name) ? `@${REACT_V}` : ""; far.set(b, `https://esm.sh/${name}${v}${rest.length ? `/${rest.join("/")}` : ""}${v ? "" : `?deps=react@${REACT_V},react-dom@${REACT_V}`}`); }
    }
    const waits = /\bawait\b/.test(mods.get(entry)) ? "async " : "";
    const list = [...mods].map(([p, c]) => { const head = `(${p === entry ? waits : ""}function(module,exports,require){`; return `${js(p)}:${live ? `(0,eval)(${js(`${head}${c}\n})\n//# sourceURL=${encodeURI(p)}`)})` : `${head.slice(1)}${c}\n}`}`; }).join(",\n");
    const start = `var c={},far={},m={${list}};function r(p){if(far[p])return far[p];if(window.__REACT&&window.__REACT[p])return window.__REACT[p];if(window.__VUE&&window.__VUE[p])return window.__VUE[p];if(window.__SVELTE&&window.__SVELTE[p])return window.__SVELTE[p];if(c[p])return c[p].exports;var o=c[p]={exports:{}};m[p](o,o.exports,r);return o.exports}`;
    const urls = [...far]; const go = urls.length ? `Promise.all(${js(urls)}.map(function(u){return import(u[1]).then(function(n){var o={__esModule:true};Object.keys(n).forEach(function(k){o[k]=n[k]});if(!("default" in n))o.default=n;far[u[0]]=o},function(){throw new Error(${js(ctx.say("Library not found: {file}. It needs the internet.", "§"))}.replace("§",u[0]))})})).then(function(){r(${js(entry)})})` : `r(${js(entry)})`;
    return `${react ? `if(!window.__REACT){${react}\n}\n` : ""}${vue ? `if(!window.__VUE){${VUE_CODE}\n}\n` : ""}${sv ? `if(!window.__SVELTE){${SVELTE_CODE}\n}\n` : ""}(function(){${start}${go}})();`;
  }
  const lateOf = (e) => e.type === "module" || e.defer || e.async;

  // A page of the project in one text: its styles, scripts and photos are inside. live: for the small window, with the listener of the console
  function page(files, path, { live, say = (a, b) => a.replace("{file}", b), prelude = "", text: given } = {}) {
    files_ = files;
    const ctx = { files, page: path, errors: [], used: new Set([path]), inside: new Set(), say }; let text = given; if (text === undefined) try { text = pageText(ctx, path); } catch (e) { ctx.errors.push({ path: e.path || path, line: e.line || 1, col: e.col || 1, message: e.message }); text = ""; }
    const d = new DOMParser().parseFromString(text, "text/html"), late = [];
    const at = (bit) => lineOf(text, bit);
    d.querySelectorAll("link[href]").forEach((l) => {
      const ref = l.getAttribute("href"); if (OUTSIDE.test(ref)) return;
      if (/stylesheet/i.test(l.rel)) { const f = find(files, path, ref); if (!f) return miss(ctx, path, ref); const s = d.createElement("style"); s.setAttribute("data-from", f); if (l.media) s.media = l.media; let c = ""; try { c = css(ctx, f); } catch (e) { ctx.errors.push({ path: e.path || f, line: e.line || 1, col: e.col || 1, message: e.message }); } s.textContent = c.replace(/<\/style/gi, "<\\/style"); l.replaceWith(s); }
      else { const a = asset(ctx, path, ref); if (a) l.setAttribute("href", a); }
    });
    if (wind.has("")) { const s = d.createElement("style"); s.setAttribute("data-of", "tailwind"); s.textContent = wind.get(""); d.head.prepend(s); }
    d.querySelectorAll("style[type]").forEach((s) => { const k = /(scss|sass|less)/i.exec(s.type)?.[1].toLowerCase(); if (!k) return; const own = s.textContent; s.removeAttribute("type"); try { s.textContent = sheet(files, path, own, k); } catch (e) { ctx.errors.push({ path, line: at(own) + (e.line || 1) - 1, col: 1, message: e.message }); s.textContent = ""; } });
    d.querySelectorAll("style:not([data-from])").forEach((s) => { s.textContent = cssText(ctx, path, s.textContent); });
    d.querySelectorAll("[style*='url(']").forEach((e) => e.setAttribute("style", cssText(ctx, path, e.getAttribute("style"))));
    d.querySelectorAll("img[src],source[src],video[src],audio[src],embed[src],input[src],track[src],video[poster],image[href],object[data]").forEach((e) => { for (const k of ["src", "poster", "data", ...(e.localName === "image" ? ["href"] : [])]) { const ref = e.getAttribute(k); if (!ref || OUTSIDE.test(ref)) continue; const a = asset(ctx, path, ref); if (a) e.setAttribute(k, a); } });
    d.querySelectorAll("[srcset]").forEach((e) => e.setAttribute("srcset", e.getAttribute("srcset").split(/,\s+/).map((s) => { const [ref, ...size] = s.trim().split(/\s+/); return [OUTSIDE.test(ref) ? ref : asset(ctx, path, ref) || ref, ...size].join(" "); }).join(", ")));
    [...d.scripts].forEach((s) => {
      if (s.type && !/^(module|text\/(javascript|babel|typescript|jsx|coffeescript)|application\/javascript)$/i.test(s.type)) return; const ref = s.getAttribute("src"); if (ref && OUTSIDE.test(ref)) return;
      try {
        let from = path, code = s.textContent, line = 0;
        if (ref) { from = find(files, path, ref, true); if (!from) { s.remove(); miss(ctx, path, ref); return; } code = files.get(from).text ?? ""; ctx.used.add(from); } else { if (!code.trim()) return; line = at(code) - 1; if (/coffee/i.test(s.type)) code = COFFEE.compile(code, { bare: true }); }
        const mod = /module|babel|typescript|jsx/i.test(s.type) || NEEDS.test(from) || isModule(code), back = lateOf(s) || mod; let out;
        if (mod) out = ref ? bundle(ctx, from, undefined, live) : bundle(ctx, path, "\n".repeat(line) + code, live);
        else { out = compile(from, "\n".repeat(line) + code, "plain", live); if (live) out += `\n//# sourceURL=${encodeURI(from)}`; }
        const n = d.createElement("script"); if (s.id) n.id = s.id; for (const a of s.attributes) if (/^data-/.test(a.name)) n.setAttribute(a.name, a.value); n.textContent = inTag(out); if (back) { s.remove(); late.push(n); } else s.replaceWith(n);
      } catch (e) { s.remove(); ctx.errors.push({ path: e.path || path, line: e.line || 1, col: e.col || 1, message: e.message }); }
    });
    late.forEach((n) => d.body.append(n));
    if (!live && [...ctx.used, path].some((p) => /\bfetch\s*\(/.test(files.get(p)?.text || ""))) { // fetch("data.json") also works in the page that is alone
      const own = {}; for (const [p, it] of files) if (/\.(json|txt|csv|md|xml)$/i.test(p) && it.text.length < 2e6) own[p] = it.text;
      if (Object.keys(own).length) { const p = d.createElement("script"); p.textContent = inTag(`(function(){var own=${js(own)},was=window.fetch;window.fetch=function(r,o){var u=typeof r==="string"?r:r.url||String(r),k=u.replace(/[?#].*$/,"").replace(/^\\.?\\//,"");return Object.prototype.hasOwnProperty.call(own,k)?Promise.resolve(new Response(own[k],{status:200})):was(r,o)}})();`); d.head.prepend(p); }
    }
    if (prelude) { const p = d.createElement("script"); p.textContent = inTag(prelude); d.head.prepend(p); }
    return { html: `<!doctype html>\n${d.documentElement.outerHTML}`, errors: ctx.errors, used: ctx.used, sheets: () => Object.fromEntries([...d.querySelectorAll("style[data-from]")].map((s) => [s.dataset.from, 1])) };
  }
  // The finished website: its files, ready for any host, and that open with a double click
  function site(files, { say = (a, b) => a.replace("{file}", b) } = {}) {
    files_ = files;
    const out = new Map(), errors = [], inside = new Set(), plain = new Set(); let count = 0;
    for (const [path] of files) if (isPage(files, path) && !/\.php$/i.test(path)) {
      const ctx = { files, page: path, errors, used: new Set(), inside, say }, up = "../".repeat(path.split("/").length - 1), to = htmlName(files, path); let text; try { text = pageText(ctx, path); } catch (e) { errors.push({ path: e.path || path, line: e.line || 1, col: e.col || 1, message: e.message }); continue; }
      if (wind.has("")) { const l = `<link rel="stylesheet" href="${up}tailwind.css">\n`; text = /<head[^>]*>/i.test(text) ? text.replace(/<head[^>]*>/i, (h) => `${h}\n  ${l}`) : l + text; }
      text = text.replace(/(<link\b[^>]*\bhref\s*=\s*["']?[^"'\s>]+)\.(scss|sass|less)\b/gi, "$1.css").replace(/(<a\b[^>]*\bhref\s*=\s*["'])([^"'#?]+)/gi, (all, a, ref) => { if (OUTSIDE.test(ref)) return all; const f = find(files, path, ref); return f && isPage(files, f) && htmlName(files, f) !== f ? a + ref.replace(/[^/]+$/, htmlName(files, f).split("/").at(-1)) : all; });
      text = text.replace(/<style\b[^>]*\btype\s*=\s*["']?text\/(scss|sass|less)["']?[^>]*>([\s\S]*?)<\/style>/gi, (_, k, c) => { try { return `<style>${sheet(files, path, c, k.toLowerCase())}</style>`; } catch (e) { errors.push({ path, line: 1, col: 1, message: e.message }); return ""; } });
      out.set(to, text.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (all, attrs, code) => {
        const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1] || "", ref = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs), src = ref && (ref[1] ?? ref[2] ?? ref[3]);
        if ((type && !/^(module|text\/(javascript|babel|typescript|jsx|coffeescript)|application\/javascript)$/i.test(type)) || (src && OUTSIDE.test(src))) return all;
        try {
          if (src) { const f = find(files, path, src, true); if (!f) { miss(ctx, path, src); return all; } const text = files.get(f).text ?? "";
            if (!(/module|babel|typescript|jsx/i.test(type) || NEEDS.test(f) || isModule(text))) { compile(f, text, "plain", false); plain.add(f); return all; }
            const name = f.replace(CODE, ".js"); out.set(name, bundle(ctx, f, undefined, false)); return `<script defer src="${up}${name}"></script>`; }
          if (!code.trim()) return all; if (/coffee/i.test(type)) return `<script>${COFFEE.compile(code, { bare: true })}</script>`; const mod = /module|babel|typescript|jsx/i.test(type) || isModule(code); if (!mod) return all;
          const name = `${to.replace(/\.html?$/i, "")}-script${++count > 1 ? count : ""}.js`; out.set(name, bundle(ctx, path, code, false)); return `<script defer src="${up}${name}"></script>`;
        } catch (e) { errors.push({ path: e.path || path, line: e.line || 1, col: e.col || 1, message: e.message }); return all; }
      }));
    }
    if (wind.has("")) out.set("tailwind.css", wind.get(""));
    for (const [path, it] of files) if (/\.(scss|sass|less)$/i.test(path) && !/(^|\/)_[^/]*$/.test(path)) { const name = path.replace(/\.[^.]+$/, ".css"); if (!files.has(name)) try { out.set(name, sheet(files, path, it.text, /[^.]+$/.exec(path)[0].toLowerCase())); } catch (e) { errors.push({ path: e.path || path, line: e.line || 1, col: e.col || 1, message: e.message }); } }
    for (const [path] of files) if (wind.has(path)) out.set(path, wind.get(path));
    for (const [path, it] of files) if (!out.has(path) && !PROGRAM.test(path) && !/\.(scss|sass|less|pug|jade|hbs|handlebars)$/i.test(path) && !(isPage(files, path) && htmlName(files, path) !== path) && !NEEDS.test(path) && !(CODE.test(path) && inside.has(path) && !plain.has(path))) out.set(path, it.text ?? it.blob);
    return { out, errors: errors.filter((e, i) => errors.findIndex((x) => x.path === e.path && x.line === e.line && x.message === e.message) === i) };
  }

  // ---------- .zip: written and read here ----------
  const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1; return n >>> 0; }), crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  async function zip(list) {
    const parts = [], ends = [], now = new Date(), time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), day = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(); let at = 0;
    for (const [path, body] of list) {
      const name = new TextEncoder().encode(path), raw = new Uint8Array(await new Blob([body]).arrayBuffer()), sum = crc(raw); let data = raw, how = 0;
      if (raw.length > 200 && !/\.(png|jpe?g|webp|gif|mp4|webm|mp3|woff2?|zip|avif)$/i.test(path) && window.CompressionStream) { const small = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); if (small.length < raw.length) { data = small; how = 8; } }
      const head = (end) => { const v = new DataView(new ArrayBuffer(end ? 46 : 30)); let i = 0; const s = (n) => { v.setUint16(i, n, true); i += 2; }, l = (n) => { v.setUint32(i, n, true); i += 4; }; l(end ? 0x02014b50 : 0x04034b50); if (end) s(20); s(20); s(0x800); s(how); s(time); s(day); l(sum); l(data.length); l(raw.length); s(name.length); s(0); if (end) { s(0); s(0); s(0); l(0); l(at); } return v.buffer; };
      ends.push(head(true), name); const h = head(false); parts.push(h, name, data); at += 30 + name.length + data.length;
    }
    const size = ends.reduce((n, e) => n + e.byteLength, 0), v = new DataView(new ArrayBuffer(22)), n = list.size ?? list.length; v.setUint32(0, 0x06054b50, true); v.setUint16(8, n, true); v.setUint16(10, n, true); v.setUint32(12, size, true); v.setUint32(16, at, true);
    return new Blob([...parts, ...ends, v.buffer], { type: "application/zip" });
  }
  async function unzip(blob) {
    const b = await blob.arrayBuffer(), v = new DataView(b), out = []; let e = b.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("zip");
    let at = v.getUint32(e + 16, true);
    for (let i = v.getUint16(e + 10, true); i > 0; i--) {
      const flags = v.getUint16(at + 8, true), how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), nl = v.getUint16(at + 28, true), xl = v.getUint16(at + 30, true), cl = v.getUint16(at + 32, true), from = v.getUint32(at + 42, true), path = new TextDecoder(flags & 0x800 ? "utf-8" : "utf-8").decode(new Uint8Array(b, at + 46, nl)).replaceAll("\\", "/"); at += 46 + nl + xl + cl;
      if (path.endsWith("/") || flags & 1 || (how !== 0 && how !== 8)) continue; const start = from + 30 + v.getUint16(from + 26, true) + v.getUint16(from + 28, true), part = new Blob([new Uint8Array(b, start, size)]);
      out.push([path, how ? await new Response(part.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob() : part]);
    }
    return out;
  }
  return { relink, need, missing, prepare, isPage, pageAt, htmlName, line, SHEET, PAGE, PROGRAM, page, site, css: (files, path) => { files_ = files; const ctx = { files, page: path, errors: [], used: new Set(), inside: new Set(), say: (a) => a }; return css(ctx, path); }, find, join, dirOf, zip, unzip, CODE };
})();
