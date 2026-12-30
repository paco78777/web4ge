// ---------- What an icon does when it is clicked: open the bag, open the side menu, go to a page... ----------
const ORDERS = [["bag", "Open the bag", "shopping-bag"], ["side", "Open the side menu", "menu-2"], ["back", "Go back", "chevron-left"], ["top", "Back to the top_", "arrow-up"], ["home", "Go to the home page", "home"]];
const orderIcon = (n) => iconSvg(ICON_PATH[n] ? n : "star", 1.6), shopPages = () => site.pages.filter((g) => g.role !== "studio"), homeOf = () => `#${shopPages()[0]?.id}`;
const goOf = (k) => (k === "home" ? homeOf() : k);
function openSideNow() { openSide({ ...shopStyle(), ...(burgerOf(page()) || {}) }); }
function toTop() { const s = $("show"); [s, ...s.querySelectorAll("*")].filter((e) => e.scrollTop > 0).forEach((e) => e.scrollTo({ top: 0, behavior: "smooth" })); }
// Ready icons, that already have their order; then all the icons
function iconRows() {
  const small = () => (page().h <= 160 ? { w: 36, h: 36 } : { w: 48, h: 48 }), tile = ([k, label, n]) => { const b = make("button", { type: "button", className: "order_", innerHTML: orderIcon(n) }, make("span", { textContent: t(label) })); pullable(b, "Icon", { n: ICON_PATH[n] ? n : "star", go: goOf(k), thick: 1.6, ...small() }); return b; };
  return [make("div", { className: "orderbox_" }, make("h4", { textContent: t("Ready, with an order") }), make("div", { className: "orders_" }, ...ORDERS.map(tile)), make("p", { className: "vsay_", textContent: t("Click any icon on the page to change what it does.") }), make("h4", { textContent: t("All the icons") })), iconPicker()];
}
// The order of the icon that is chosen
function orderFields(p, title = true) {
  const box = make("div", { className: "orderbox_" }); let list_ = p.go?.[0] === "#" && p.go !== homeOf() ? "page" : p.go && p.go[0] !== "#" && !["back", "bag", "side", "top"].includes(p.go) ? "web" : "";
  const draw = (focus) => {
    const set = (v, kind = "") => { list_ = kind; p.go = v; keep(); drawOver(); draw(); }, now = p.go || "", cell = (label, icon, on, click) => { const b = make("button", { type: "button", className: "order_", ariaPressed: String(on), innerHTML: icon }, make("span", { textContent: t(label) })); b.addEventListener("click", click); return b; };
    const no = '<svg viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:1.6"><path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM6.4 6.4l11.2 11.2"/></svg>', u = list_ === "web" ? make("input", { type: "url", placeholder: "https://", value: now === "web" ? "" : now, ariaLabel: t("Open a web address"), spellcheck: false, dir: "ltr" }) : null;
    u?.addEventListener("input", () => { p.go = u.value.trim() || "web"; keepSoon(); }); u?.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") u.blur(); });
    box.replaceChildren(...[title ? make("h4", { textContent: t("When it is clicked") }) : null, make("div", { className: "orders_" }, cell("Nothing", no, !now && !list_, () => set("")), ...ORDERS.map(([k, label, n]) => cell(label, orderIcon(n), !list_ && now === goOf(k), () => set(goOf(k)))), cell("Another page_", orderIcon("file-text"), list_ === "page", () => { list_ = "page"; draw(); }), cell("A website_", orderIcon("world"), list_ === "web", () => { if (list_ !== "web") { p.go = "web"; list_ = "web"; keep(); } draw(true); })),
      list_ === "page" ? make("div", { className: "opages_" }, ...shopPages().map((g) => { const b = make("button", { type: "button", ariaPressed: String(now === `#${g.id}`), innerHTML: svg("slot") }, make("span", { textContent: g.name })); b.addEventListener("click", () => set(`#${g.id}`, "page")); return b; }), (() => { const b = make("button", { type: "button", innerHTML: svg("more") }, make("span", { textContent: t("Make a new page") })); b.addEventListener("click", () => { const q = pageFrom(((p.k ? nameOf(p) : p.name) || t("New page")).trim()); set(`#${q.id}`, "page"); say(t("The page {page} is ready: it is at the top.", { page: q.name })); }); return b; })()) : null, u].filter(Boolean)); if (focus) u?.focus({ preventScroll: true });
  }; draw(); return box;
}
