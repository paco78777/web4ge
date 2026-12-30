// The colour picker: a square of shades, the colours of the rainbow, a dropper that takes a colour anywhere on the screen,
// the colours already in the website and some that go well together. Every colour square of the editor opens it.
const DROPPER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 6.500l4 4M11.500 8.500l4 4-7.200 7.200a2 2 0 0 1-1.400.600H4v-2.900a2 2 0 0 1 .600-1.400zM14 6l1.900-1.900a2.300 2.300 0 0 1 3.300 0l.700.700a2.300 2.300 0 0 1 0 3.300L18 10"/></svg>';
const NICE = ["#ffffff", "#f3efe9", "#e4d9cb", "#c9b8a3", "#8c7560", "#4a3b30", "#15181a", "#d6e2ea", "#b4d3d3", "#7fa8a3", "#2f5d5b", "#1f3a5f", "#c7cde6", "#f0d0cc", "#d98c86", "#b3262e", "#f6e6ae", "#e9b44c", "#e8602c", "#b9c9a8", "#5d7a4f"];
let hue_ = null; // the open picker
const toHsv = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), v = Math.max(r, g, b), d = v - Math.min(r, g, b); return [d ? ((v === r ? (g - b) / d + 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360 : 0, v ? d / v : 0, v]; };
const toHex = (h, s, v) => { const f = (n) => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, "0"); }; return `#${f(5)}${f(3)}${f(1)}`; };
function siteColours() { // the ones used the most first
  const seen = new Map(); (JSON.stringify(site.pages).match(/#[0-9a-f]{6}\b/gi) || []).forEach((c) => { c = c.toLowerCase(); seen.set(c, (seen.get(c) || 0) + 1); });
  return [...seen].sort((a, b) => b[1] - a[1]).slice(0, 14).map((x) => x[0]);
}
function openColour(from) {
  hue_?.close(); let [h, s, v] = toHsv(from.value), start = from.value;
  const square = make("div", { className: "shade_", tabIndex: 0, ariaLabel: t("Shade") }, make("i")), rainbow = make("input", { type: "range", min: 0, max: 359, value: h, className: "rain_", ariaLabel: t("Colour") }), hex = make("input", { className: "hex_", maxLength: 7, spellcheck: false, ariaLabel: "#" }), now = make("span", { className: "now_" });
  const show = () => { const c = toHex(h, s, v); square.style.setProperty("--h", toHex(h, 1, 1)); square.firstChild.style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%;background:${c}`; now.style.background = c; rainbow.style.setProperty("--h", toHex(h, 1, 1)); if (document.activeElement !== hex) hex.value = c; box.querySelectorAll(".dots_ button").forEach((b) => b.classList.toggle("on_", b.value === c)); return c; };
  const send = () => { from.value = show(); from.dispatchEvent(new Event("input", { bubbles: true })); };
  const take = (c) => { const [a, b, d] = toHsv(c); if (b && d) h = a; s = b; v = d; rainbow.value = h; send(); };
  const dots = (title, list) => list.length ? make("div", {}, make("p", { textContent: title }), make("div", { className: "dots_" }, ...list.map((c) => { const b = make("button", { type: "button", value: c, title: c, ariaLabel: c }); b.style.background = c; b.addEventListener("click", () => take(c)); return b; }))) : "";
  const drop = make("button", { type: "button", className: "drop_", title: t("Take a colour on the screen"), ariaLabel: t("Take a colour on the screen"), innerHTML: DROPPER });
  drop.addEventListener("click", async () => { box.classList.add("away_"); try { take((await new EyeDropper().open()).sRGBHex.toLowerCase()); } catch { /* the person pressed Escape */ } box.classList.remove("away_"); });
  if (!window.EyeDropper) drop.hidden = true;
  const box = make("div", { className: "hue_", role: "dialog", ariaLabel: t("Colour") }, square, make("div", { className: "mid_" }, drop, rainbow), make("div", { className: "mid_" }, now, hex), dots(t("Colours of the website"), siteColours()), dots(t("Colours that go together"), NICE));
  const at = (e) => { const r = square.getBoundingClientRect(); s = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1); v = 1 - Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1); send(); };
  square.addEventListener("pointerdown", (e) => { e.preventDefault(); square.focus({ preventScroll: true }); square.setPointerCapture(e.pointerId); at(e); square.onpointermove = at; });
  square.addEventListener("pointerup", () => { square.onpointermove = null; }); square.addEventListener("pointercancel", () => { square.onpointermove = null; });
  square.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[e.key]; if (!k) return; e.preventDefault(); s = Math.min(Math.max(s + k[0], 0), 1); v = Math.min(Math.max(v + k[1], 0), 1); send(); });
  rainbow.addEventListener("input", () => { h = Number(rainbow.value); if (!s && v > 0.95) s = 0.5; send(); });
  hex.addEventListener("input", () => { let c = hex.value.trim().toLowerCase(); if (c[0] !== "#") c = `#${c}`; if (/^#[0-9a-f]{3}$/.test(c) && hex.value.length < 5) return; if (/^#[0-9a-f]{6}$/.test(c)) take(c); });
  hex.addEventListener("focus", () => hex.select());
  box.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (e.target.closest("button")) e.preventDefault(); });
  const out = (e) => { if (!box.contains(e.target) && !box.classList.contains("away_")) close(); }, keys = (e) => { e.stopPropagation(); if (e.key === "Escape" || (e.key === "Enter" && e.target === hex)) { e.preventDefault(); close(); } };
  const close = () => { if (hue_?.box !== box) return; hue_ = null; removeEventListener("pointerdown", out, true); box.remove(); if (from.value !== start) from.dispatchEvent(new Event("change", { bubbles: true })); };
  box.addEventListener("keydown", keys); const r = from.getBoundingClientRect(); document.body.append(box); show();
  const w = box.offsetWidth, high = box.offsetHeight, fit = (x, most) => Math.min(Math.max(x, 8), Math.max(8, most));
  const right = r.right + 12 + w < innerWidth - 8; box.style.left = `${fit(right && innerWidth > 700 ? r.right + 12 : r.left + r.width / 2 - w / 2, innerWidth - w - 8)}px`;
  box.style.top = `${fit(right && innerWidth > 700 ? r.top - 40 : r.bottom + 10 + high < innerHeight ? r.bottom + 10 : r.top - high - 10, innerHeight - high - 8)}px`;
  hue_ = { box, close }; setTimeout(() => addEventListener("pointerdown", out, true));
}
document.addEventListener("click", (e) => { const c = e.target.closest?.("input[type=color]"); if (!c || c.disabled) return; e.preventDefault(); openColour(c); }, true);
