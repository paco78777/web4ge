// ---------- Drawing products: light on a round body, on a flat face, and the shadow under them ----------
(() => {
  let n = 0; const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => `#${a.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); }, dark = (c, t) => mix(c, "#000000", t), light = (c, t) => mix(c, "#ffffff", t);
  class Draw { // d.round(c), d.face(c) give a paint; d.svg(w, h, body) closes the drawing
    constructor() { this.k = `a${++n}`; this.i = 0; this.defs = ""; }
    grad(stops, x2 = 1, y2 = 0, more = "") { const id = `${this.k}g${this.i++}`; this.defs += `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}" ${more}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("")}</linearGradient>`; return `url(#${id})`; }
    round(c, s = 1) { return this.grad([[0, dark(c, 0.34 * s)], [0.1, dark(c, 0.12 * s)], [0.24, light(c, 0.34 * s)], [0.36, light(c, 0.08 * s)], [0.62, c], [0.86, dark(c, 0.2 * s)], [0.95, dark(c, 0.4 * s)], [1, dark(c, 0.24 * s)]]); }
    metal(c = "#c9cbd0") { return this.grad([[0, dark(c, 0.5)], [0.08, light(c, 0.2)], [0.2, light(c, 0.75)], [0.32, dark(c, 0.12)], [0.55, c], [0.7, light(c, 0.55)], [0.84, dark(c, 0.35)], [1, dark(c, 0.55)]]); }
    face(c, s = 1) { return this.grad([[0, light(c, 0.2 * s)], [0.55, c], [1, dark(c, 0.16 * s)]], 0.5, 1); }
    ball(c) { const id = `${this.k}g${this.i++}`; this.defs += `<radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${light(c, 0.5)}"/><stop offset=".35" stop-color="${c}"/><stop offset=".85" stop-color="${dark(c, 0.35)}"/><stop offset="1" stop-color="${dark(c, 0.5)}"/></radialGradient>`; return `url(#${id})`; }
    blur(v) { const id = `${this.k}f${this.i++}`; this.defs += `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${v}"/></filter>`; return `url(#${id})`; }
    clip(d) { const id = `${this.k}c${this.i++}`; this.defs += `<clipPath id="${id}">${d}</clipPath>`; return `url(#${id})`; }
    floor(x, y, w, a = 0.35) { return `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${Math.max(5, w * 0.045)}" fill="#000" opacity="${a}" filter="${this.blur(w * 0.03)}"/><ellipse cx="${x + w * 0.1}" cy="${y + 2}" rx="${w * 0.62}" ry="${w * 0.07}" fill="#000" opacity="${a * 0.35}" filter="${this.blur(w * 0.06)}"/>`; }
    svg(w, h, body, more = "") { return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" ${more}><defs>${this.defs}</defs>${body}</svg>`; }
  }
  window.ART = { Draw, mix, dark, light };
})();
