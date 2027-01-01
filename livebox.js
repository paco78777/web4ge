"use strict";
// ---------- From a folder (file://), a closed frame can't read the files next to it: this page reads them, and gives them to it. Nothing of the website runs here ----------
(() => {
  const script = (src) => new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src, onload: ok, onerror: () => no(new Error(src)) })));
  const un64 = async (t) => new Uint8Array(await (await fetch(`data:application/octet-stream;base64,${t}`)).arrayBuffer()), ends = { webp: "image/webp", png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", woff2: "font/woff2" }, url = (p, b) => `data:${ends[p.split(".").at(-1)] || "application/octet-stream"};base64,${b}`;
  const font = async (n) => { let got = null; window.fontPack = (...a) => { got = a; }; await script(`fonts/library/${n}.js`).catch(() => {}); return got ? `fontPack(${got.map((x) => JSON.stringify(x)).join(",")});` : ""; };
  let frame = null;
  addEventListener("message", async (e) => {
    const d = e.data; if (d?.wf !== 1) return; if (frame && e.source === frame.contentWindow) { if (!d.hello) parent.postMessage(d, "*"); return; } if (e.source !== parent || !d.out || frame) return;
    await script("pack/site.js"); const all = JSON.parse(new TextDecoder().decode(new Uint8Array(await new Response(new Blob([await un64(PACK.text)]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()))), page = all["index.html"];
    const pics = { ...PACK.always, ...PACK.more }, names = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== "js/website.js"), css = [...page.matchAll(/href="(css\/[^"]+\.css)"/g)].map((m) => all[m[1]]).join("\n").replace(/url\((["']?)\.\.\/([^"')]+)\1\)/g, (x, q, p) => (pics[p] ? `url("${url(p, pics[p])}")` : x));
    const fonts = (await Promise.all((d.fonts || []).map(font))).filter(Boolean), said = JSON.stringify(d.out.site), files = { ...d.out.files }; for (const p in pics) if (said.includes(p)) files[p] = url(p, pics[p]);
    frame = document.createElement("iframe"); frame.sandbox = "allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads"; frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><script>(${LIVE_})()</${"script"}></head><body></body></html>`;
    addEventListener("message", (k) => { if (k.source === frame.contentWindow && k.data?.hello) frame.contentWindow.postMessage({ ...d, out: { ...d.out, files }, looks: [], css, text: [names.map((p) => all[p]).join("\n"), ...fonts] }, "*"); }); document.body.append(frame);
  });
  parent.postMessage({ wf: 1, hello: 1 }, "*");
})();
