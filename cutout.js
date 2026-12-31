// ---------- Takes the background of a photo away ----------
// A model (cutout/) finds the person or the clothes, then the edges are cleaned with the colours of the photo.
// Everything happens on this computer, in a worker, so the page never freezes. The photo is not sent anywhere.
const CUTOUT = { model: [], engine: "", wasm: "", light: "", sharp: "" };
{
  // This function runs inside the worker
  const work = () => {
    let ready;
    const open_ = async (parts) => { const raw = new Blob(parts.map((p) => Uint8Array.from(atob(p), (c) => c.charCodeAt(0)))); return new Uint8Array(await new Response(raw.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); };
    async function start(d) {
      const ort = self.ORT_;
      ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = (await open_([d.wasm])).buffer;
      const make = async (m, on) => ort.InferenceSession.create(await open_(m), { executionProviders: [on], graphOptimizationLevel: "all" });
      const lite = d.light && (await make([d.light], "wasm")); if (lite) await lite.run({ [lite.inputNames[0]]: new ort.Tensor("float32", new Float32Array(3 * 320 * 320), [1, 3, 320, 320]) }); // once for nothing: the first photo is then as fast as the others
      return { ort, run: d.model && (await make(d.model, d.on)), lite };
    }
    // How much of each square of 2r + 1 is filled (sum over the square), for one or several layers
    function sums(src, w, h, r) {
      const mid = new Float32Array(w * h), out = new Float32Array(w * h);
      for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x < w; x++) { if (x + r < w) s += src[o + x + r]; if (x - r - 1 >= 0) s -= src[o + x - r - 1]; if (x >= 0) mid[o + x] = s; } }
      const s = new Float32Array(w); for (let y = -r; y < h; y++) { if (y + r < h) { const o = (y + r) * w; for (let x = 0; x < w; x++) s[x] += mid[o + x]; } if (y - r - 1 >= 0) { const o = (y - r - 1) * w; for (let x = 0; x < w; x++) s[x] -= mid[o + x]; } if (y >= 0) out.set(s, y * w); }
      return out;
    }
    // Sharper and twice (or four times) bigger: the photo goes through a second model, square by square
    let fine = null;
    let resting = false; // the quiet work stops as soon as someone does something
    async function sharpen(ort, d, on, bitmap, times, share, tell, gentle) {
      fine ??= ort.InferenceSession.create(await open_([d]), { executionProviders: [on], graphOptimizationLevel: "all" });
      const run = await fine, w = bitmap.width, h = bitmap.height, n = w * h, c = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true }); c.drawImage(bitmap, 0, 0);
      const px = c.getImageData(0, 0, w, h).data, A = new Float32Array(n), rgb = [0, 1, 2].map(() => new Float32Array(n)), t = new Float32Array(n);
      for (let i = 0; i < n; i++) A[i] = px[i * 4 + 3] / 255;
      const near = sums(A, w, h, 10); // the see-through part takes the colours next to it, so that no edge appears
      for (let k = 0; k < 3; k++) { for (let i = 0; i < n; i++) t[i] = A[i] * px[i * 4 + k]; const s = sums(t, w, h, 10); for (let i = 0; i < n; i++) { const o = near[i] > 0.05 ? s[i] / near[i] : 128; rgb[k][i] = (A[i] > 0.5 ? px[i * 4 + k] : px[i * 4 + k] * A[i] * 2 + o * (1 - A[i] * 2)) / 255; } }
      const todo = [], T = on === "wasm" ? 224 : 112, P = 10, G = T + 2 * P, out = new ImageData(w * times, h * times), D = out.data, W = w * times, step = 4 / times;
      for (let ty = 0; ty < h; ty += T) { let from_ = w, to_ = 0; for (let y = ty; y < Math.min(ty + T, h); y += 2) for (let x = 0; x < w; x += 2) if (A[y * w + x] > 0.02) { if (x < from_) from_ = x; if (x > to_) to_ = x; } // the squares start where the thing starts
      for (let tx = Math.max(0, from_ - 2); tx <= to_; tx += T) {
        let any = false; for (let y = ty; y < Math.min(ty + T, h) && !any; y += 3) for (let x = tx; x < Math.min(tx + T, w); x += 3) if (A[y * w + x] > 0.02) { any = true; break; }
        if (any) todo.push([tx, ty]);
      } }
      let made = 0; const mine = todo.filter((_, i) => i % share[1] === share[0]); // several workers: each one has its own squares
      for (const [tx, ty] of mine) {
        while (gentle && resting) await new Promise((ok) => setTimeout(ok, 150));
        const input = new Float32Array(3 * G * G);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = Math.min(Math.max(ty + y - P, 0), h - 1) * w + Math.min(Math.max(tx + x - P, 0), w - 1); for (let k = 0; k < 3; k++) input[k * G * G + y * G + x] = rgb[k][i]; }
        const r = await run.run({ x: new ort.Tensor("float32", input, [1, 3, G, G]) }), y4 = r.y.data, S4 = G * 4;
        for (let y = 0; y < Math.min(T, h - ty) * times; y++) for (let x = 0; x < Math.min(T, w - tx) * times; x++) {
          const o = ((ty * times + y) * W + tx * times + x) * 4;
          const u = Math.min(Math.max(tx + (x + 0.5) / times - 0.5, 0), w - 1.001), v = Math.min(Math.max(ty + (y + 0.5) / times - 0.5, 0), h - 1.001), x0 = Math.max(u | 0, 0), y0 = Math.max(v | 0, 0), fx = u - x0, fy = v - y0, i = y0 * w + x0, r1 = x0 < w - 1 ? 1 : 0, d1 = y0 < h - 1 ? w : 0;
          const mixed = (a) => (a[i] * (1 - fx) + a[i + r1] * fx) * (1 - fy) + (a[i + d1] * (1 - fx) + a[i + d1 + r1] * fx) * fy;
          for (let k = 0; k < 3; k++) { let q = 0; for (let a = 0; a < step; a++) for (let b = 0; b < step; b++) q += y4[k * S4 * S4 + ((y + P * times) * step + a) * S4 + (x + P * times) * step + b]; D[o + k] = Math.max(0, Math.min(255, (0.85 * (q / (step * step)) + 0.15 * mixed(rgb[k])) * 255)); }
          const al = mixed(A); D[o + 3] = al <= 0.004 ? 0 : 255 * Math.max(0, Math.min(1, (al - 0.5) * 1.3 + 0.5));
        }
        tell(++made, mine.length); await new Promise((ok) => setTimeout(ok, gentle ? 160 : on === "wasm" ? 4 : 14)); // small squares and a breath after each one: the page goes first
      }
      const canvas = new OffscreenCanvas(W, h * times); canvas.getContext("2d").putImageData(out, 0, 0);
      return canvas.transferToImageBitmap();
    }
    // A part of a photo, bigger and crisp, at once: a smooth zoom, then what is finer than its blurred copy is made stronger. The skin and the fabric stay real
    function crisp({ bitmap, w, h, at, by, power }) {
      const canvas = new OffscreenCanvas(w, h), x = canvas.getContext("2d", { willReadFrequently: true }), n = w * h; x.imageSmoothingQuality = "high"; x.drawImage(bitmap, ...at);
      const im = x.getImageData(0, 0, w, h), d = im.data, A = new Float32Array(n), t = new Float32Array(n), R = by > 2.4 ? 2 : 1, soft = (a) => sums(sums(a, w, h, R), w, h, R);
      for (let i = 0; i < n; i++) A[i] = d[i * 4 + 3];
      const a = soft(A), whole = 252 * (2 * R + 1) ** 4; power ??= 0.55 + 0.75 * Math.min(1, Math.max(0, by - 0.8));
      for (let k = 0; k < 3; k++) { for (let i = 0; i < n; i++) t[i] = d[i * 4 + k] * A[i]; const b = soft(t); for (let i = 0; i < n; i++) if (A[i] > 8) { const q = i * 4 + k; let more = d[q] - b[i] / a[i]; if (more > 0 && a[i] < whole) more = 0; /* no white rim along the edges */ if (more > 1.5 || more < -1.5) d[q] = d[q] + Math.max(-34, Math.min(34, more * power)); } }
      // Then depth: the light and the shadows of a bigger area are separated a little more, and the colours are a little stronger
      const Q = Math.round(Math.max(w, h) / 70), L = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]; t[i] = L[i] * A[i]; }
      const wide = (v) => sums(sums(v, w, h, Q), w, h, Q), la = wide(A), lb = wide(t);
      for (let i = 0; i < n; i++) if (A[i] > 8) { const l = L[i], mid = 1 - Math.abs(l - 128) / 150, up = Math.max(-16, Math.min(16, (l - lb[i] / la[i]) * 0.26)) * Math.max(0, mid); for (let k = 0; k < 3; k++) { const q = i * 4 + k; d[q] = l + up + (d[q] - l) * 1.06; } }
      x.putImageData(im, 0, 0); return canvas.transferToImageBitmap();
    }
    // On a plain background the photo itself tells what is background: what can be reached from the outside without crossing the thing.
    // White that is inside the thing (a logo, a stripe, a collar) is part of it, even when it is exactly as white as the background.
    // Gives true when the thing is nearly as light as the background. m is corrected in place
    function plainly(px, m, w, h, far_, edge_, bg, keep) {
      const n = w * h, big = Math.max(w, h), raw = new Float32Array(n); for (let i = 0; i < n; i++) raw[i] = far_(i);
      const S = sums(raw, w, h, 1); for (let i = 0; i < n; i++) S[i] /= 9;
      const noise = edge_.map((p) => raw[p]).sort((a, b) => a - b)[Math.floor(edge_.length * 0.95)], T = Math.max(5, noise + 3);
      // 1: exactly the background. 2: a soft shadow on it (grey, a little darker, no sharp edge)
      const pass = new Uint8Array(n), shade = new Uint8Array(n), soft_ = new Uint8Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (S[i] < T) { pass[i] = 1; continue; }
        const a = px[i * 4] - bg[0], b = px[i * 4 + 1] - bg[1], c = px[i * 4 + 2] - bg[2]; if (a > 2 || b > 2 || c > 2 || Math.max(a, b, c) - Math.min(a, b, c) > 12) continue;
        shade[i] = 1; if (S[i] > 150 || m[i] > 0.8) continue;
        const l = i - Math.min(x, 2), r = i + Math.min(w - 1 - x, 2), u = i - Math.min(y, 2) * w, d = i + Math.min(h - 1 - y, 2) * w;
        if (Math.abs(S[l] - S[r]) + Math.abs(S[u] - S[d]) < 9 + S[i] * 0.1) { pass[i] = 2; soft_[i] = 1; }
      }
      const st = new Int32Array(n);
      // From the edges of the photo, a ball of this size rolls everywhere it can go
      const roll = (r) => {
        const wall = new Float32Array(n); for (let i = 0; i < n; i++) wall[i] = pass[i] ? 0 : 1;
        const shut = sums(wall, w, h, r), seen = new Float32Array(n); let k = 0, e = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((!x || !y || x === w - 1 || y === h - 1) && shut[y * w + x] < 0.5) { const i = y * w + x; if (!seen[i]) { seen[i] = 1; st[e++] = i; } }
        while (k < e) { const p = st[k++], x = p % w; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && !seen[q] && shut[q] < 0.5) { seen[q] = 1; st[e++] = q; } }
        const wide = sums(seen, w, h, r), out = new Uint8Array(n); for (let i = 0; i < n; i++) out[i] = wide[i] > 0.5 && pass[i] ? 1 : 0; return out;
      };
      // First what is exactly the background, then the shadow: it only gets darker on the way to the thing, and it never enters by a small door
      const out = (() => {
        for (let i = 0; i < n; i++) if (pass[i] === 2) pass[i] = 0;
        const seen = roll(Math.max(1, Math.round(big / 700))), R = Math.max(2, Math.round(big / 220)), wall = new Float32Array(n); for (let i = 0; i < n; i++) { if (soft_[i]) pass[i] = 2; wall[i] = pass[i] ? 0 : 1; }
        const shut = sums(wall, w, h, R), W2 = sums(S, w, h, 2), go = new Float32Array(n); let k = 0, e = 0;
        for (let i = 0; i < n; i++) if (seen[i] && shut[i] < 0.5) { go[i] = 1; st[e++] = i; }
        while (k < e) { const p = st[k++], x = p % w; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && !go[q] && pass[q] === 2 && shut[q] < 0.5 && W2[q] > W2[p] - 20) { go[q] = 1; st[e++] = q; } }
        const wide = sums(go, w, h, R); for (let i = 0; i < n; i++) if (wide[i] > 0.5 && pass[i]) seen[i] = 1; return seen;
      })(), easy = roll(Math.max(4, Math.round(big / 24)));
      // The pieces of a mask: [pixels, ...]
      const pieces = (is, least) => { const seen = new Uint8Array(n), list = []; for (let i = 0; i < n; i++) if (!seen[i] && is(i)) { let k = 0, e = 1; st[0] = i; seen[i] = 1; while (k < e) { const p = st[k++], x = p % w; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && !seen[q] && is(q)) { seen[q] = 1; st[e++] = q; } } if (e >= least) list.push(st.slice(0, e)); } return list; };
      const mean = (l, a) => { let s = 0; for (const p of l) s += a[p]; return s / l.length; };
      const own = new Uint8Array(n); let area = 0; for (let i = 0; i < n; i++) if (!out[i]) { own[i] = 1; area++; }
      const label = new Int32Array(n), parts = pieces((i) => own[i], 1).filter((l) => { if (mean(l, m) < 0.12 && l.length < area * 0.25) { for (const p of l) own[p] = 0; return false; } return true; });
      const main = parts.filter((l) => l.length > area * 0.03); main.forEach((l, k) => { for (const p of l) label[p] = k + 1; });
      // A narrow passage between two halves of the thing is a white stripe, not a gap. The other passages (between two legs...) are gaps, if the model agrees
      const by = Math.max(3, Math.round(big / 300));
      for (const l of pieces((i) => out[i] && !easy[i], 12)) {
        const met = new Map(); for (const p of l) { const x = p % w; for (const q of [x >= by ? p - by : -1, x < w - by ? p + by : -1, p - by * w, p + by * w]) if (q >= 0 && q < n && label[q]) met.set(label[q], (met.get(label[q]) || 0) + 1); }
        const sides = [...met.values()].filter((v) => v > Math.max(12, l.length * 0.02)).length;
        if (mean(l, m) > 0.95 && l.length > 60) { for (const p of l) own[p] = 1; continue; }
        if (sides < 2) continue;
        // A stripe has the same height all along, and is much longer than high. The space between two shoes is not like that
        let x1 = w, x2 = 0, y1 = h, y2 = 0; for (const p of l) { const x = p % w, y = (p / w) | 0; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
        const flat = x2 - x1 >= y2 - y1, at_ = (p) => (flat ? (p % w) - x1 : ((p / w) | 0) - y1), long = flat ? x2 - x1 + 1 : y2 - y1 + 1, high = new Int32Array(long); for (const p of l) high[at_(p)]++;
        const mid = [...high].sort((a, b) => a - b)[long >> 1], even = high.reduce((v, a) => v + (Math.abs(a - mid) < mid * 0.3 + 2 ? 1 : 0), 0) / long;
        if (even > 0.55 && long > mid * 4 && mid < big * 0.08) for (const p of l) if (high[at_(p)] < mid * 1.7 + 3) own[p] = keep[p] = 1;
      }
      // The same for each point: just above and just below there is the same fabric, and it is wider than high. (Between an arm and the body, the fabric is on the left and on the right)
      const ends_ = [], later = []; let striped = 0, first_ = 0, end_ = h;
      { const most = Math.round(big * 0.075), up = new Int32Array(n), wide = new Int32Array(n), fill = [];
        const ink = (p) => S[p] > 120; // clearly another colour than the background
        for (let y = 0; y < h; y++) for (let x = 0, from = 0; x <= w; x++) if (x === w || ink(y * w + x)) { for (let a = from; a < x; a++) wide[y * w + a] = x - from; from = x + 1; }
        for (let x = 0; x < w; x++) for (let y = 0, from = 0; y < h; y++) { const p = y * w + x; if (!ink(p)) continue; const high = y - from; if (high > 1 && high < most && from > 4 && y < h - 5) {
          const a = (from - 4) * w + x, b = (y + 3) * w + x, mid = (from + (high >> 1)) * w + x;
          if (ink(a) && ink(b) && own[a] && own[b] && Math.abs(px[a * 4] - px[b * 4]) + Math.abs(px[a * 4 + 1] - px[b * 4 + 1]) + Math.abs(px[a * 4 + 2] - px[b * 4 + 2]) < 130 && wide[mid] > high * 1.1) { ends_.push(a, b); for (let q = from; q < y; q++) fill.push(q * w + x); } } from = y + 1; }
        for (const p of fill) up[p] = 1;
        for (let y = 0; y < h; y++) for (let x = 0, last = -1e9; x < w; x++) if (up[y * w + x]) { if (x - last > 1 && x - last < big * 0.07) for (let a = last + 1; a < x; a++) up[y * w + a] = 1; last = x; } // a fold of the fabric does not stop the stripe
        for (let y = 0; y < h; y++) for (let x = 0, from = 0; x <= w; x++) if (x === w || !up[y * w + x]) { if (x - from < big * 0.02) for (let a = from; a < x; a++) up[y * w + a] = 0; from = x + 1; } // a thin line is not a stripe
        for (let x = 0; x < w; x++) for (let y = 0, last = -1e9, mine = 0; y < h; y++) { const p = y * w + x, u = up[p]; if (u || (own[p] && ink(p))) { if (y - last > 1 && y - last < big * 0.035 && (u || mine)) for (let b = last + 1; b < y; b++) up[b * w + x] = 1; last = y; mine = u; } }
        for (const l of pieces((i) => up[i], Math.max(40, n * 0.00015))) { let x1 = w, x2 = 0; for (const p of l) { const x = p % w; if (x < x1) x1 = x; if (x > x2) x2 = x; } const tall = ((l.reduce((a, p) => Math.max(a, p), 0) / w) | 0) - ((l.reduce((a, p) => Math.min(a, p), n) / w) | 0); if (x2 - x1 > tall * 0.7) for (const p of l) later.push(p); } }
      // Striped clothes: where a white stripe meets the background nobody sees its edge. It is drawn from the end of the stripe above to the end of the stripe below
      const dark = [0, 1, 2].map((k) => { const v = ends_.map((p) => px[p * 4 + k]).sort((a, b) => a - b); return v[v.length >> 1] || 0; }), isDark = (p) => S[p] > 120 && Math.abs(px[p * 4] - dark[0]) + Math.abs(px[p * 4 + 1] - dark[1]) + Math.abs(px[p * 4 + 2] - dark[2]) < 95; // the colour of the other stripes
      const rows_ = ends_.map((p) => (p / w) | 0).sort((a, b) => a - b), first = rows_[Math.floor(rows_.length * 0.04)] - big * 0.03, last_ = rows_[Math.floor(rows_.length * 0.99)] + big * 0.03;
      first_ = first; end_ = last_;
      let have = 0, whole = 0; for (let i = 0; i < n; i += 3) { const y = (i / w) | 0; if (own[i] && y > first && y < last_) { whole++; if (isDark(i)) have++; } }
      if (ends_.length > big && have > whole * 0.25 && dark.reduce((v, c, k) => v + Math.abs(c - bg[k]), 0) > 260) for (const side of [1, -1]) {
        const end = new Int32Array(h).fill(-1), K = Math.round(big * 0.085), line = new Float32Array(h).fill(-1);
        for (let y = Math.max(0, Math.round(first)); y < Math.min(h, last_); y++) for (let i = 0; i < w - 6; i++) { const x = side > 0 ? i : w - 1 - i, p = y * w + x; if (own[p] && isDark(p) && isDark(p + 4 * side)) { end[y] = i; break; } }
        for (let y = 2; y < h - 2; y++) { if (end[y] < 0) continue; let best = 1e9; for (let a = Math.max(0, y - K); a < y; a += 2) if (end[a] >= 0 && end[a] < end[y]) for (let b = y + 1; b < Math.min(h, a + K); b += 2) if (end[b] >= 0 && end[b] < end[y]) if (Math.abs(end[a] - end[b]) < (b - a) * 0.7) best = Math.min(best, end[a] + ((end[b] - end[a]) * (y - a)) / (b - a)); if (best < end[y] - big * 0.005) line[y] = best; }
        let many = 0, run = 0; for (let y = 0; y < h; y++) { if (line[y] >= 0) run++; else { if (run > big * 0.012) many++; run = 0; } }
        if (many < 3) continue; // at least three stripes, or it is not one
        striped++;
        // One smooth line for each stripe
        for (let y = 0; y < h; y++) if (line[y] >= 0) { let z = y; while (z + 1 < h && line[z + 1] >= 0) z++; const own_ = line.slice(y, z + 1), mid = own_.map((_, i) => { const v = [...own_.slice(Math.max(0, i - 8), i + 9)].sort((a, b) => a - b); return v[v.length >> 1]; }); for (let i = 0; i <= z - y; i++) { let q = 0, c = 0; for (let e = Math.max(0, i - 6); e <= Math.min(z - y, i + 6); e++) { q += mid[e]; c++; } line[y + i] = q / c; } y = z; }
        for (let y = 0; y < h; y++) if (line[y] >= 0) { const at = Math.round(line[y]); for (let i = Math.max(0, at - Math.round(big * 0.05)); i < Math.min(end[y], at + big * 0.17); i++) { const p = y * w + (side > 0 ? i : w - 1 - i); if (i >= at) { own[p] = 1; keep[p] = 2; } else if (S[p] < 150) { own[p] = keep[p] = 0; m[p] = 0; } } }
      }
      striped = striped === 2; if (striped) for (const p of later) if (!keep[p]) own[p] = keep[p] = 1;
      if (striped) { const all_ = pieces((i) => !own[i], 8); for (const l of all_) { if (l.length > n * 0.004) continue; let x1 = w, x2 = 0, y1 = h, y2 = 0; for (const p of l) { const x = p % w, y = (p / w) | 0; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } if (x1 && y1 && x2 < w - 1 && y2 < h - 1 && x2 - x1 > (y2 - y1) * 1.3) for (const p of l) own[p] = keep[p] = 1; } } // a hole wider than high is fabric
      // What is shut inside stays, unless it really is a gap: exactly the background, close to the outside, and the model sees nothing there
      const o_ = new Float32Array(n); for (let i = 0; i < n; i++) o_[i] = own[i] ? 0 : 1;
      const reach = sums(o_, w, h, Math.round(Math.sqrt(area) * 0.16)), thin = sums(o_, w, h, Math.round(Math.sqrt(area) * 0.06)), cord = sums(o_, w, h, Math.round(Math.sqrt(area) * 0.035));
      for (const l of pieces((i) => own[i] && pass[i] && !out[i] && keep[i] !== 2 && !(striped && keep[i]), Math.max(12, n * 0.00002))) {
        const v = mean(l, m); let near = 0, rim = 0, close = 0, by_ = 0, x1 = w, x2 = 0; const tall = ((l.reduce((a, p) => Math.max(a, p), 0) / w) | 0) - ((l[0] / w) | 0); for (const p of l) { const x = p % w; if (x < x1) x1 = x; if (x > x2) x2 = x; if (!pass[p - 1] || !pass[p + 1] || !pass[p - w] || !pass[p + w]) { rim++; if (reach[p]) near++; } if (thin[p]) close++; if (cord[p]) by_++; }
        const s_ = mean(l, S); if ((s_ < 34 && v < 0.3 && near > rim * 0.45 && l.length > n * 0.004 && Math.min(tall, x2 - x1) > Math.max(tall, x2 - x1) * 0.4 && l.reduce((c, p) => c + (pass[p] === 1 ? 1 : 0), 0) > l.length * 0.25) /* a handle, with the shadow of the bag */ || s_ < T * 0.6 && ((s_ < 2.9 && tall > Math.sqrt(area) * 0.16 && x2 - x1 < tall * 0.4) /* between two legs, an arm and the body */ || (v < 0.4 && near > rim * 0.45 && l.length > n * 0.00008) || (l.length < n * 0.01 && ((v < 0.75 && close) || (v < 0.97 && by_ > l.length * 0.25))))) for (const p of l) own[p] = 0;
      }
      if (striped) { // striped clothes, at the end: nothing is missing inside them, and nothing white hangs over them
        for (const l of pieces((i) => !own[i], 1)) { if (l.length > n * 0.006) continue; let x1 = w, x2 = 0, y1 = h, y2 = 0; for (const p of l) { const x = p % w, y = (p / w) | 0; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } if (x1 && y1 && x2 < w - 1 && y2 < h - 1 && y1 > first_ && y2 < end_ && y2 - y1 < (x2 - x1) * 1.6 + 6) for (const p of l) own[p] = 1; }
        for (const l of pieces((i) => own[i], 1)) if (l.length < area * 0.004) for (const p of l) own[p] = keep[p] = m[p] = 0; // crumbs around
        const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = own[i]; const full = sums(f, w, h, 3);
        for (let i = 0; i < n; i++) { const y = (i / w) | 0; if (y > first_ && y < end_) { if (full[i] > 48.5) { keep[i] = 1; m[i] = 1; } } else if (y <= first_ - big * 0.06 && own[i] && !keep[i] && S[i] < 40 && m[i] < 0.5) own[i] = 0; }
      }
      let all = 0, light = 0; for (let i = 0; i < n; i += 3) if (own[i]) { all++; if (S[i] > T && S[i] < 160 && (S[i] < 80 || shade[i])) light++; }
      const pale = light > all * 0.3, o2 = new Float32Array(n); for (let i = 0; i < n; i++) o2[i] = own[i];
      if (pale) { for (let i = 0; i < n; i++) if (o2[i] && !keep[i] && m[i] < 0.04 && S[i] < 28) o2[i] = 0; const soft = sums(o2, w, h, 1); for (let i = 0; i < n; i++) m[i] = soft[i] / 9; return true; }
      // The model decides, but the white pieces of the thing are given back to it: a logo, a print, a stripe. Not the thin upright gaps, not the ground
      let foot = 0; for (let i = n - 1; i >= 0; i--) if (label[i]) { foot = (i / w) | 0; break; }
      const core = sums(o2, w, h, 3); // without the edge, where the model is never sure
      for (const l of pieces((i) => core[i] > 48.5 && !keep[i] && !out[i] && (pass[i] || m[i] < 0.5), Math.max(12, n * 0.00012))) {
        let rim = 0, out_ = 0, x1 = w, x2 = 0, y1 = h, y2 = 0; const mine = new Set(l);
        for (const p of l) { const x = p % w, y = (p / w) | 0; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; for (const q of [p - 1, p + 1, p - w, p + w]) if (!mine.has(q)) { rim++; if (q < 0 || q >= n || core[q] < 48.5) out_++; } }
        const tall = y2 - y1 > (x2 - x1) * 2, s_ = mean(l, S), v = mean(l, m);
        if (out_ > rim * 0.4 || (tall && (s_ < 8 || (x2 - x1 < big / 22 && l.reduce((c, p) => c + (pass[p] === 1 ? 1 : 0), 0) > l.length * 0.01))) || (y2 > foot - (big / 25) && v < 0.3 && out_)) continue;
        for (const p of l) keep[p] = 1;
      }
      for (let i = 0; i < n; i++) if (out[i] && !own[i] && pass[i] === 1) m[i] = 0;
      const near = new Float32Array(n); for (let i = 0; i < n; i++) near[i] = keep[i];
      const by2 = sums(near, w, h, 4), deep = sums(o2, w, h, 2);
      for (let i = 0; i < n; i++) if (own[i] && (by2[i] || (deep[i] > 24.5 && !shade[i] && S[i] > 60))) { m[i] = 1; if (by2[i]) keep[i] = 1; }
      return pale;
    }
    const c01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    function clean(d, m, w, h, wider, keep) {
      const n = w * h, r = Math.max(2, Math.round(Math.max(w, h) / (wider ? 190 : 420))), H = new Float32Array(n);
      for (let i = 0; i < n; i++) H[i] = m[i] > 0.5 ? 1 : 0;
      // Small islands far from the rest are dust
      const mark = new Int32Array(n), stack = new Int32Array(n), sizes = [0]; let id = 0;
      for (let i = 0; i < n; i++) if (H[i] && !mark[i]) { id++; let k = 1, c = 0; stack[0] = i; mark[i] = id; while (k) { const p = stack[--k], x = p % w; c++; if (x && H[p - 1] && !mark[p - 1]) { mark[p - 1] = id; stack[k++] = p - 1; } if (x < w - 1 && H[p + 1] && !mark[p + 1]) { mark[p + 1] = id; stack[k++] = p + 1; } if (p >= w && H[p - w] && !mark[p - w]) { mark[p - w] = id; stack[k++] = p - w; } if (p < n - w && H[p + w] && !mark[p + w]) { mark[p + w] = id; stack[k++] = p + w; } } sizes.push(c); }
      const most = Math.max(...sizes); if (most < n * 0.004) return false;
      for (let i = 0; i < n; i++) if (H[i] && sizes[mark[i]] < most * 0.004) { H[i] = 0; m[i] = 0; }
      let pale = false;
      // What has exactly the colour of the background, and that the model is not sure of, is background too (between an arm and the body...)
      { const bg = [0, 0, 0]; let bn = 0; for (let i = 0; i < n; i += 5) if (m[i] < 0.02) { bn++; for (let k = 0; k < 3; k++) bg[k] += d[i * 4 + k]; }
        let all_ = 0, light = 0; for (let i = 0; i < n; i += 3) if (H[i]) { all_++; const o = Math.abs(d[i * 4] - bg[0] / bn) + Math.abs(d[i * 4 + 1] - bg[1] / bn) + Math.abs(d[i * 4 + 2] - bg[2] / bn); if (o > 9 && o < 80) light++; }
        pale = bn > 0 && light > all_ * 0.3; // white clothes on white
        if (bn > n * 0.01) { const off_ = (p) => Math.abs(d[p * 4] - bg[0] / bn) + Math.abs(d[p * 4 + 1] - bg[1] / bn) + Math.abs(d[p * 4 + 2] - bg[2] / bn), same = (p) => H[p] && !keep?.[p] && off_(p) < 34, seen = new Uint8Array(n);
          for (let i = 0; i < n; i++) if (!seen[i] && same(i)) { let k = 1, c = 0, sum = 0; const list = []; stack[0] = i; seen[i] = 1; while (k) { const p = stack[--k], x = p % w; list.push(p); c++; sum += m[p]; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && !seen[q] && same(q)) { seen[q] = 1; stack[k++] = q; } } const pure = () => { // exactly the background, close to the outside, with something very different all around
              const mean = list.reduce((v, p) => v + off_(p), 0) / c; if (c < 30 || mean > 18) return false; const deep = c > n * 0.0001 && mean < 9; /* a gap far inside, between an arm and the body */ let around = 0, k_ = 0, out_ = false; const R_ = Math.round(Math.max(w, h) / 85);
              for (const p of list) { const x = p % w, y = (p / w) | 0; for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h) { const q = Y * w + X; if (!seen[q]) { around += off_(q); k_++; } } } if (!out_) for (const [a, b] of [[R_, 0], [-R_, 0], [0, R_], [0, -R_]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h || !H[Y * w + X]) out_ = true; } }
              return (out_ || deep) && k_ && around / k_ > 170;
            };
            let rim = 0; if (c > 10) { const own = new Set(list); for (const p of list) if (!own.has(p - 1) || !own.has(p + 1) || !own.has(p - w) || !own.has(p + w)) rim++; } const mean_ = () => list.reduce((v, p) => v + off_(p), 0) / c;
            const inHair = () => { const a = [0, 0, 0]; let k_ = 0; for (const p of list) { const x = p % w, y = (p / w) | 0; for (const [u, v] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) { const X = x + u, Y = y + v, q = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !seen[q] && H[q]) { for (let e = 0; e < 3; e++) a[e] += d[q * 4 + e]; k_++; } } } return k_ > 0 && Math.max(...a) / k_ < 185 && (Math.max(...a) - Math.min(...a)) / k_ < 55; }; // dark and grey all around: hair
            const thick = (2 * c) / Math.max(rim, 1) > (5 * Math.max(w, h)) / 1254; // a thin white line on a collar is part of the clothes
            if ((c > 10 && sum / c < (wider ? 0.62 : keep ? 0.92 : 0.7) && (thick || sum / c < 0.5 || inHair()) && (!pale || mean_() < 6)) || (!pale && c > 25 && sum / c < 0.97 && mean_() < 26 && inHair()) || (thick && !pale && (keep || sum / c < 0.8) && pure())) {
              for (const p of list) { H[p] = 0; m[p] = 0; }
              // Around it, what is half background (thin hair over it) is weighed by its colour
              let edge = list; for (let g = 0; g < Math.round(Math.max(w, h) / 90); g++) { const more = []; for (const p of edge) { const x = p % w; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && H[q] && m[q] < 0.985 && off_(q) < 330) { H[q] = 0; m[q] = 0.45; more.push(q); } } edge = more; }
            } } } }
      // Very small holes that do not have the colour of the background are not holes
      const gone = new Uint8Array(n), bg = [0, 0, 0]; let bn = 0; for (let i = 0; i < n; i += 5) if (m[i] < 0.02) { bn++; for (let k = 0; k < 3; k++) bg[k] += d[i * 4 + k]; }
      for (let i = 0; i < n; i++) if (!H[i] && !gone[i]) { let k = 1, c = 0, edge = false, off = 0, clean_ = 0; const list = []; stack[0] = i; gone[i] = 1; while (k) { const p = stack[--k], x = p % w; c++; if (c < 3000 || pale) list.push(p); if (!x || x === w - 1 || p < w || p >= n - w) edge = true; let o_ = 0; for (let q = 0; q < 3; q++) o_ += Math.abs(d[p * 4 + q] - bg[q] / Math.max(bn, 1)); off += o_; if (o_ < 34) clean_++; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && !H[q] && !gone[q]) { gone[q] = 1; stack[k++] = q; } } if (!edge && ((c < Math.min(most * 0.002, 3000) && off / c > 60 && clean_ < Math.max(c * 0.08, 3)) || (pale && off / c > 6))) for (const p of list) { H[p] = 1; m[p] = 1; } }
      const near = sums(H, w, h, r), full = (2 * r + 1) ** 2, inn = new Float32Array(n), out = new Float32Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = (Math.min(x, r) + Math.min(w - 1 - x, r) + 1) * (Math.min(y, r) + Math.min(h - 1 - y, r) + 1); if (near[i] >= a - 0.5) inn[i] = 1; else if (near[i] < 0.5 && m[i] < 0.05) out[i] = 1; }
      // The colours of the thing and of the background, just next to each point of the edge
      const R = r * 4, wi = sums(inn, w, h, R), wo = sums(out, w, h, R), F = [], B = [], t = new Float32Array(n);
      for (let k = 0; k < 3; k++) { for (let i = 0; i < n; i++) t[i] = inn[i] * d[i * 4 + k]; F.push(sums(t, w, h, R)); for (let i = 0; i < n; i++) t[i] = out[i] * d[i * 4 + k]; B.push(sums(t, w, h, R)); }
      let far = [0, 0, 0], many = 0; for (let i = 0; i < n; i += 7) if (out[i]) { many++; for (let k = 0; k < 3; k++) far[k] += d[i * 4 + k]; } far = far.map((v) => v / Math.max(many, 1));
      for (let i = 0; i < n; i++) {
        const q = i * 4;
        if (inn[i]) { d[q + 3] = 255; continue; }
        if (out[i]) { d[q + 3] = 0; continue; }
        const f = [0, 0, 0], b = [0, 0, 0]; let dd = 0, dot = 0, cb = 0;
        for (let k = 0; k < 3; k++) { b[k] = wo[i] > 3 ? B[k][i] / wo[i] : far[k]; f[k] = wi[i] > 3 ? F[k][i] / wi[i] : d[q + k]; const u = f[k] - b[k], v = d[q + k] - b[k]; dd += u * u; dot += u * v; cb += v * v; }
        const dist = Math.sqrt(dd), own = Math.sqrt(cb), sure = c01((dist - 28) / 50), soft = c01((m[i] - 0.3) / 0.45);
        const lo = c01((m[i] - 0.5) / 0.4) * c01((own - 10) / Math.max(dist * 0.4, 18)), hi = c01(m[i] / 0.3);
        // What differs from the background in any way belongs to the thing (a white line on a red collar...)
        const a = sure * Math.min(Math.max(c01(dot / Math.max(dd, 1)), lo), hi) + (1 - sure) * soft;
        d[q + 3] = Math.round(a * 255);
        if (a > 0.02 && a < 0.99) for (let k = 0; k < 3; k++) { const real = Math.max(0, Math.min(255, (d[q + k] - (1 - a) * b[k]) / a)), mix_ = c01((a - 0.15) / 0.5); d[q + k] = real * mix_ + f[k] * (1 - mix_); }
      }
      return true;
    }
    let line = Promise.resolve(), on = "wasm"; // one photo after the other
    onmessage = ({ data }) => {
      if (data.wasm) { on = data.on; ready = start(data); ready.catch(() => {}); return; }
      if (data.rest !== undefined) { resting = data.rest; return; }
      if (data.crisp) { const b = crisp(data); return postMessage({ key: data.key, blob: b }, [b]); }
      line = line.then(() => (data.times ? bigger(data) : cut(data)));
    };
    async function bigger(data) { try { const { ort } = await ready; const b = await sharpen(ort, data.sharp, on, data.bitmap, data.times, data.share || [0, 1], (a, b) => postMessage({ key: data.key, part: a / b }), data.gentle); postMessage({ key: data.key, blob: b }, [b]); } catch (e) { postMessage({ key: data.key, blob: null, error: String(e) }); } }
    async function cut(data) {
      try {
        const { ort, run, lite } = await ready, { bitmap, key } = data, w = bitmap.width, h = bitmap.height;
        // Looks at a part of the photo (x0, y0, ww, hh) and gives how much each pixel belongs to the thing
        const look = async (x0, y0, ww, hh, S) => {
        const small = new OffscreenCanvas(S, S).getContext("2d", { willReadFrequently: true }); small.imageSmoothingQuality = "high"; small.fillStyle = "#fff"; small.fillRect(0, 0, S, S); small.drawImage(bitmap, x0, y0, ww, hh, 0, 0, S, S);
        const px = small.getImageData(0, 0, S, S).data, input = new Float32Array(3 * S * S); for (let i = 0, k = S * S; i < k; i++) for (let c = 0; c < 3; c++) input[c * k + i] = data.lite ? (px[i * 4 + c] / 255 - [0.485, 0.456, 0.406][c]) / [0.229, 0.224, 0.225][c] : px[i * 4 + c] / 255 - 0.5;
        const net = data.lite ? lite : run, feed = { [net.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, S, S]) }; if (!data.lite) feed.size = new ort.Tensor("int64", BigInt64Array.of(BigInt(S)), []);
        const res = await net.run(feed), o = res[net.outputNames[0]].data;
        if (data.lite) { let a = 1, b = 0; for (let i = 0; i < o.length; i++) { if (o[i] < a) a = o[i]; if (o[i] > b) b = o[i]; } for (let i = 0; i < o.length; i++) o[i] = (o[i] - a) / Math.max(b - a, 0.2); }
        const m = new Float32Array(w * h); for (let y = 0; y < hh; y++) { const v = Math.max(0, Math.min(S - 1.001, ((y + 0.5) * S) / hh - 0.5)), yy = v | 0, fy = v - yy; for (let x = 0; x < ww; x++) { const u = Math.max(0, Math.min(S - 1.001, ((x + 0.5) * S) / ww - 0.5)), xx = u | 0, fx = u - xx, i = yy * S + xx; m[(y + y0) * w + x + x0] = c01((o[i] * (1 - fx) + o[i + 1] * fx) * (1 - fy) + (o[i + S] * (1 - fx) + o[i + S + 1] * fx) * fy); } }
        return m;
        };
        const canvas = new OffscreenCanvas(w, h), x = canvas.getContext("2d", { willReadFrequently: true }); x.drawImage(bitmap, 0, 0);
        const before = x.getImageData(0, 0, w, h).data; x.globalCompositeOperation = "destination-over"; x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "source-over";
        const im = x.getImageData(0, 0, w, h), px_ = new Uint8ClampedArray(im.data);
        // On a plain background, one closer look is enough: twice faster
        // The light of a studio changes a little from one side to the other: it is measured on the edges and made even (px_, only to look)
        const sides_ = [], low_ = []; for (let i = 0; i < w; i += 4) { sides_.push(i); low_.push((h - 1) * w + i); } for (let i = 0; i < h; i += 4) sides_.push(i * w, i * w + w - 1);
        const midd = [0, 1, 2].map((k) => sides_.map((p) => px_[p * 4 + k]).sort((a, b) => a - b)[sides_.length >> 1]), far_ = (p) => Math.abs(px_[p * 4] - midd[0]) + Math.abs(px_[p * 4 + 1] - midd[1]) + Math.abs(px_[p * 4 + 2] - midd[2]);
        let edge_ = [...sides_, ...low_].filter((p) => far_(p) < 60);
        if (edge_.length > sides_.length * 0.6) {
          let cof = null; const row = (p) => { const u = (p % w) / w - 0.5, v = ((p / w) | 0) / h - 0.5; return [1, u, v, u * v, v * v, u * u]; }, at_ = (p, k) => { const a = row(p); let q = 0; for (let e = 0; e < 6; e++) q += a[e] * cof[k][e]; return q; };
          for (let turn = 0; turn < 3; turn++) {
            const list = cof ? edge_.filter((p) => Math.abs(px_[p * 4] - at_(p, 0)) + Math.abs(px_[p * 4 + 1] - at_(p, 1)) + Math.abs(px_[p * 4 + 2] - at_(p, 2)) < (turn < 2 ? 24 : 14)) : edge_; if (list.length < edge_.length * 0.5) break;
            const A = Array.from({ length: 6 }, () => new Float64Array(9)); for (const p of list) { const a = row(p); for (let e = 0; e < 6; e++) { for (let f = 0; f < 6; f++) A[e][f] += a[e] * a[f]; for (let k = 0; k < 3; k++) A[e][6 + k] += a[e] * px_[p * 4 + k]; } }
            for (let e = 0; e < 6; e++) A[e][e] += list.length * 0.0005;
            for (let e = 0; e < 6; e++) { let top = e; for (let f = e + 1; f < 6; f++) if (Math.abs(A[f][e]) > Math.abs(A[top][e])) top = f; [A[e], A[top]] = [A[top], A[e]]; for (let f = 0; f < 6; f++) if (f !== e) { const q = A[f][e] / A[e][e]; for (let g = e; g < 9; g++) A[f][g] -= q * A[e][g]; } }
            cof = [0, 1, 2].map((k) => A.map((a, e) => a[6 + k] / a[e]));
          }
          let most_ = 0; if (cof) for (const p of edge_) most_ = Math.max(most_, Math.abs(at_(p, 0) - midd[0]));
          if (cof && most_ > 1.5) for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const u = x / w - 0.5, v = y / h - 0.5; for (let k = 0; k < 3; k++) { const c = cof[k]; px_[i * 4 + k] = px_[i * 4 + k] - (c[0] + c[1] * u + c[2] * v + c[3] * u * v + c[4] * v * v + c[5] * u * u) + midd[k]; } }
        }
        // The thing may touch the bottom of the photo (a model cut at the knees)
        const plain = sides_.filter((p) => far_(p) < 24).length > sides_.length * 0.93; edge_ = [...sides_, ...low_].filter((p) => far_(p) < 24);
        let white_ = false, keep_ = null; let m = null;
        if (data.lite && !plain && !data.only) return postMessage({ key, blob: null, need: true }); // the small model is for plain backgrounds only
        if (plain) {
          let a1 = w, b1 = h, a2 = 0, b2 = 0; for (let y = 0; y < h; y += 2) { let c = 0, l = w, r = 0; for (let x = 0; x < w; x += 2) if (far_(y * w + x) > 40) { c++; if (x < l) l = x; if (x > r) r = x; } if (c > 2) { if (y < b1) b1 = y; b2 = y; if (l < a1) a1 = l; if (r > a2) a2 = r; } }
          const g_ = Math.round(Math.max(w, h) * 0.05); a1 = Math.max(0, a1 - g_); b1 = Math.max(0, b1 - g_); a2 = Math.min(w, a2 + g_); b2 = Math.min(h, b2 + g_);
          if (a2 - a1 > 60 && b2 - b1 > 60) m = await look(a1, b1, a2 - a1, b2 - b1, data.lite ? 320 : 704);
          if (m) { // the background is made even once more, close to the thing: what the model is sure to be outside gives its real colour, place by place
            const n = w * h, big = Math.max(w, h), on_ = new Float32Array(n); for (let i = 0; i < n; i++) on_[i] = m[i] > 0.2 ? 1 : 0;
            const by = sums(on_, w, h, Math.round(big / 50)), ok = new Float32Array(n), t = new Float32Array(n); for (let i = 0; i < n; i++) ok[i] = by[i] < 0.5 && far_(i) < 45 ? 1 : 0;
            const cor = [16, 6].map((q) => { const R = Math.round(big / q), c = sums(ok, w, h, R); return [c, [0, 1, 2].map((k) => { for (let i = 0; i < n; i++) t[i] = ok[i] ? px_[i * 4 + k] - midd[k] : 0; return sums(t, w, h, R); })]; });
            for (let i = 0; i < n; i++) { const a = cor[0][0][i] > 200 ? cor[0] : cor[1][0][i] > 200 ? cor[1] : null; if (a) for (let k = 0; k < 3; k++) px_[i * 4 + k] = Math.round(px_[i * 4 + k] - a[1][k][i] / a[0][i]); }
          }
          if (m) { keep_ = new Uint8Array(w * h); white_ = plainly(px_, m, w, h, far_, edge_, midd, keep_); }
        }
        const once = Boolean(m); m ??= await look(0, 0, w, h, data.lite ? 320 : 512);
        // The second look is closer, only on what was found: the hair, the straps and the gaps come out finer
        let x1 = w, y1 = h, x2 = 0, y2 = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (m[y * w + x] > 0.4) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
        const gap = Math.round(Math.max(w, h) * 0.05); x1 = Math.max(0, x1 - gap); y1 = Math.max(0, y1 - gap); x2 = Math.min(w, x2 + gap); y2 = Math.min(h, y2 + gap);
        if (!once && x2 - x1 > 60 && y2 - y1 > 60 && (x2 - x1) * (y2 - y1) < w * h * 2) { const near = await look(x1, y1, x2 - x1, y2 - y1, data.lite ? 320 : 896); for (let i = 0; i < near.length; i++) m[i] = m[i] > 0.9 && near[i] > 0.35 ? Math.max(near[i], 0.75) : near[i]; }
        if (m.some(Number.isNaN)) throw new Error("no result");
        if (!clean(im.data, m, w, h, data.lite && !white_, keep_)) return postMessage({ key, blob: null });
        for (let i = 3; i < before.length; i += 4) if (before[i] < 255) im.data[i] = Math.min(im.data[i], before[i]); // what was already see-through stays so
        x.putImageData(im, 0, 0);
        const done = canvas.transferToImageBitmap(); postMessage({ key, blob: done }, [done]);
      } catch (e) { postMessage({ key: data.key, blob: null, error: String(e) }); }
    }
  };
  // An engine is loaded once and kept as the code of its workers
  const engines = {}; let turn_ = Promise.resolve();
  const engineOf = (name) => (engines[name] ? Promise.resolve() : (turn_ = turn_.then(async () => { if (engines[name]) return; await file(`cutout/${name}.js`); engines[name] = { url: URL.createObjectURL(new Blob([`${CUTOUT.engine}\n(${work})()`], { type: "text/javascript" })), wasm: CUTOUT.wasm }; CUTOUT.engine = CUTOUT.wasm = ""; })));
  let worker = null; const waiting = new Map(); let count = 0;
  const file = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = () => { s.remove(); ok(); }; s.onerror = no; document.head.append(s); });
  // With a real graphics card everything goes many times faster; if not, or if it fails, the processor does the work
  let slow = false;
  const card = async () => { try { if (slow || !navigator.gpu) return false; const a = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" }); return Boolean(a) && !a.isFallbackAdapter && !a.info?.isFallbackAdapter && !/swiftshader|llvmpipe|basic/i.test(`${a.info?.architecture} ${a.info?.description}`); } catch { return false; } };
  const answer = ({ data }) => { if (data.part !== undefined) return; waiting.get(data.key)?.(data); waiting.delete(data.key); };
  const start = () => (worker ??= (async () => {
    CUTOUT.fast = await card(); CUTOUT.model = []; const name = CUTOUT.fast ? "engine-gpu" : "engine";
    await Promise.all([engineOf(name), ...["model-1", "model-2", "model-3", "model-4"].map((n) => file(`cutout/${n}.js`))]);
    const w = new Worker(engines[name].url);
    w.onerror = (e) => { console.warn("cutout", e.message); for (const [k, f] of waiting) f({ key: k, blob: null, error: "worker" }); waiting.clear(); };
    w.onmessage = answer;
    w.postMessage({ on: CUTOUT.fast ? "webgpu" : "wasm", wasm: engines[name].wasm, model: CUTOUT.model });
    CUTOUT.model = [];
    CUTOUT.works = true;
    return w;
  })());
  // Without a graphics card, sharpening is shared between half of the cores of the processor: the other half is for the page
  let team = null;
  const crew = () => (team ??= engineOf("engine").then(() => Array.from({ length: Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 4) >> 1)) }, () => { const w = new Worker(engines.engine.url); w.onmessage = answer; w.postMessage({ on: "wasm", wasm: engines.engine.wasm }); return w; })));
  // With a graphics card, one worker is enough
  let brush = null;
  const card_ = () => (brush ??= engineOf("engine-gpu").then(() => { const w = new Worker(engines["engine-gpu"].url); w.onmessage = answer; w.postMessage({ on: "webgpu", wasm: engines["engine-gpu"].wasm }); return w; }));
  async function ask(make_) {
    for (;;) {
      const w = await start(), key = ++count, { message, move } = await make_(), done = new Promise((ok) => waiting.set(key, ok));
      w.postMessage({ ...message, key }, move);
      const { blob, error } = await done;
      if (!error) return blob;
      console.warn(error);
      if (slow || !CUTOUT.fast) return null;
      slow = true; w.terminate(); worker = null; // the graphics card did not manage: once more with the processor
    }
  }
  // The small model has its own worker: light, ready in a moment, on the processor
  let small_ = null;
  const quick = () => (small_ ??= (async () => {
    await Promise.all([file("cutout/light.js"), engineOf("engine")]);
    const w = new Worker(engines.engine.url); w.onmessage = answer;
    w.onerror = (e) => { console.warn("cutout", e.message); for (const [k, f] of waiting) f({ key: k, blob: null, error: "worker" }); waiting.clear(); };
    w.postMessage({ on: "wasm", wasm: engines.engine.wasm, light: CUTOUT.light }); CUTOUT.light = ""; CUTOUT.works = true; return w;
  })());
  // Gives a picture (bitmap) without its background, or null
  // On a phone only the small model works, for every photo: the big one needs more memory than a phone gives
  const phone_ = matchMedia("(pointer: coarse)").matches || (navigator.deviceMemory || 8) < 4, late = (p) => (phone_ ? Promise.race([p, new Promise((ok) => setTimeout(() => ok({ blob: null, error: "late" }), 90000))]) : p);
  const smaller_ = async (image, f) => { const W = Math.round(image.naturalWidth * f), H = Math.round(image.naturalHeight * f), c = document.createElement("canvas"); if (!phone_) return createImageBitmap(image, { resizeWidth: W, resizeHeight: H, resizeQuality: "high" }); c.width = W; c.height = H; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(image, 0, 0, W, H); const b = await createImageBitmap(c); c.width = c.height = 0; return b; };
  CUTOUT.cut = async (image) => {
    const w = await quick(), f = Math.min(1, (phone_ ? 1300 : 2200) / Math.max(image.naturalWidth, image.naturalHeight)), key = ++count, done = new Promise((ok) => waiting.set(key, ok)), bitmap = await smaller_(image, f);
    w.postMessage({ bitmap, key, lite: true, only: phone_ }, [bitmap]); const r = await late(done);
    if (r.error) console.warn(r.error); if (phone_) { CUTOUT.bad = r.error || ""; return r.blob; } return r.need || r.error ? CUTOUT.careful(image) : r.blob;
  };
  // The big model, for a photo with a real background behind
  CUTOUT.careful = (image) => ask(async () => {
    const f = Math.min(1, 2200 / Math.max(image.naturalWidth, image.naturalHeight)), bitmap = await createImageBitmap(image, { resizeWidth: Math.round(image.naturalWidth * f), resizeHeight: Math.round(image.naturalHeight * f), resizeQuality: "high" });
    return { message: { bitmap }, move: [bitmap] };
  });
  // Draws a part of a photo in a picture of w x h, crisp. It has its own small worker, so it never waits for the rest
  let painter = null;
  CUTOUT.crisp = async (canvas, w, h, at, by, power) => {
    painter ??= Object.assign(new Worker(URL.createObjectURL(new Blob([`(${work})()`], { type: "text/javascript" }))), { onmessage: answer });
    const bitmap = await createImageBitmap(canvas), key = ++count, done = new Promise((ok) => waiting.set(key, ok));
    painter.onerror = () => { waiting.get(key)?.({ blob: null }); waiting.delete(key); };
    painter.postMessage({ crisp: true, key, bitmap, w, h, at, by, power }, [bitmap]); return (await done).blob;
  };
  // Gives the same picture (a canvas) 2 or 4 times bigger, and sharp.
  const quiet_ = []; // the workers of the quiet work
  CUTOUT.rest = (v) => quiet_.forEach((w) => w.postMessage({ rest: v }));
  CUTOUT.bigger = async (canvas, times, gentle = false) => {
    if (!CUTOUT.sharp) await file("cutout/sharp.js");
    CUTOUT.fast ??= await card();
    const run_ = async (all) => {
      const out = document.createElement("canvas"); out.width = canvas.width * times; out.height = canvas.height * times; const c = out.getContext("2d"); let bad = false;
      if (gentle) { all = all.slice(0, 1); if (!quiet_.includes(all[0])) quiet_.push(all[0]); }
      await Promise.all(all.map(async (w, i) => {
        const bitmap = await createImageBitmap(canvas), key = ++count, done = new Promise((ok) => waiting.set(key, ok));
        w.postMessage({ key, bitmap, times, sharp: CUTOUT.sharp, share: [i, all.length], gentle }, [bitmap]);
        const r = await done; if (r.blob) c.drawImage(r.blob, 0, 0); else { bad = true; console.warn(r.error); }
      }));
      return bad ? null : out;
    };
    if (CUTOUT.fast && !slow) { const o = await run_([await card_()]); if (o) return o; slow = true; CUTOUT.fast = false; }
    return run_(await crew());
  };
  // Everything is loaded before it is needed, so that the first photo does not wait
  CUTOUT.warm = () => quick().catch(() => {});
}
