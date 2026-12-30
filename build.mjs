// Makes "online/": the copy of Web4ge that visitors receive. Cloudflare runs this by itself after each upload to GitHub.
// Only what a visitor needs is in it, and the code is squeezed: no comments, no line breaks, short names.
import { build } from "esbuild";
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
const OUT = "online", FOLDERS = ["code", "collection", "cutout", "fonts", "media", "templates"], KEEP = /\.(?:html|css|js)$/;
const PRIVATE = /^(?:mon site jojo|transitions|start)\b/; // old tests and personal pages stay out
await rm(OUT, { recursive: true, force: true }); await mkdir(join(OUT, "pack"), { recursive: true });
const root = (await readdir(".", { withFileTypes: true })).filter((f) => f.isFile() && KEEP.test(f.name) && !PRIVATE.test(f.name)).map((f) => f.name);
const squeeze = (files, outdir) => build({ entryPoints: files, outdir, outbase: ".", bundle: false, minify: true, charset: "utf8", legalComments: "none", logLevel: "warning", target: "es2022" });
await squeeze(root.filter((f) => /\.(?:js|css)$/.test(f)), OUT);
for (const f of root.filter((n) => n.endsWith(".html"))) await writeFile(join(OUT, f), (await readFile(f, "utf8")).replace(/<!--[\s\S]*?-->\n?/g, ""));
for (const d of FOLDERS) await cp(d, join(OUT, d), { recursive: true });
await cp("pack/site.js", join(OUT, "pack/site.js"));
// The rules the server gives to the browser with each page
await writeFile(join(OUT, "_headers"), `/*
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: camera=(), microphone=(), geolocation=(self), payment=(), usb=()
`);
let n = 0, big = []; const count = async (d) => { for (const f of await readdir(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) await count(p); else { n++; if ((await stat(p)).size > 25 * 1024 * 1024) big.push(p); } } };
await count(OUT); if (big.length) throw new Error(`Too big for Cloudflare (25 MB): ${big.join(", ")}`);
console.log(`online/ is ready: ${n} files`);
