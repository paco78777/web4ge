// ---------- Menus ----------
const toggles = document.querySelectorAll(".drop > button");
const burger = document.querySelector(".burger");
const closeMenus = (except) =>
  toggles.forEach((b) => b !== except && b.setAttribute("aria-expanded", "false"));
const flip = (b) => b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true");

toggles.forEach((b) => b.addEventListener("click", () => { closeMenus(b); flip(b); }));
burger.addEventListener("click", () => flip(burger));
document.addEventListener("click", (e) => {
  const link = e.target.closest(".bar nav a");
  if (link || !e.target.closest(".bar")) { closeMenus(); burger.setAttribute("aria-expanded", "false"); }
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const open = document.querySelector(".drop > [aria-expanded=true]") ||
    (burger.getAttribute("aria-expanded") === "true" && burger);
  closeMenus();
  burger.setAttribute("aria-expanded", "false");
  if (open) open.focus();
});

// ---------- Live shop preview ----------
const pic = (id, color) => `<svg style="--c:${color}"><use href="#${id}"/></svg>`;
const item = (id, color, name, price) => `<div>${pic(id, color)}<span>${name}</span><i>${price} DT</i></div>`;

const templates = {
  atelier: { awning: "#C92C74", html: `<div class="s atelier">
    <div class="top"><span class="name"></span><span class="links">New &nbsp; Shirts &nbsp; Shoes</span><span>Bag (0)</span></div>
    <div class="big"><div><b>The heavy tee</b>45 DT</div>${pic("tee", "#7A1F4B")}</div>
    <div class="row">${item("tee", "#1D6FC2", "Blue tee", 39)}${item("shoe", "#C8433A", "Red slippers", 65)}${item("bag", "#B9763A", "Market bag", 52)}</div></div>` },
  epicerie: { awning: "#2F6B3A", html: `<div class="s epicerie">
    <div class="name"></div><div class="cats"><span>Oil</span><span>Baskets</span><span>Bowls</span></div>
    <div class="shelf">${[["oil", "#4C7A34", 28], ["oil", "#A8842A", 32], ["bag", "#D99B52", 40], ["bowl", "#C8433A", 18], ["bowl", "#1D6FC2", 18], ["vase", "#2A7F9E", 55], ["oil", "#7A3B1E", 24], ["bag", "#B9763A", 46]]
      .map(([id, c, p]) => `<div>${pic(id, c)}<i>${p} DT</i></div>`).join("")}</div></div>` },
  terre: { awning: "#1F7A8C", html: `<div class="s terre">
    <div class="top"><span class="name"></span><span>Bag (0)</span></div>
    <div class="wall"><div>${pic("vase", "#8C3B1F")}<i>Tall vase, 120 DT</i></div><div>${pic("bowl", "#1F4E5F")}<i>Bowl, 35 DT</i></div><div>${pic("vase", "#F6F2E8")}<i>Small vase, 60 DT</i></div></div></div>` },
};

const input = document.getElementById("shop");
const view = document.getElementById("view");
const sign = document.getElementById("sign");

function showName() {
  const name = input.value.trim() || "Your shop";
  view.querySelector(".name").textContent = name;
  sign.textContent = name;
  // keep long names inside the sign board
  sign.removeAttribute("textLength");
  if (sign.getComputedTextLength() > 590) {
    sign.setAttribute("textLength", 590);
    sign.setAttribute("lengthAdjust", "spacingAndGlyphs");
  }
  save();
}
function showTemplate() {
  const t = templates[document.querySelector("[name=tpl]:checked").value];
  view.innerHTML = t.html;
  document.documentElement.style.setProperty("--awn", t.awning);
  showName();
}
// Remembered so the sign-up page can pick it up later
function save() {
  try {
    localStorage.setItem("draftShop", JSON.stringify({
      name: input.value.trim(), template: document.querySelector("[name=tpl]:checked").value }));
  } catch {}
}
try {
  const d = JSON.parse(localStorage.getItem("draftShop"));
  if (d) {
    input.value = d.name || "";
    if (templates[d.template]) document.querySelector(`[value=${d.template}]`).checked = true;
  }
} catch {}

input.addEventListener("input", showName);
document.querySelectorAll("[name=tpl]").forEach((r) => r.addEventListener("change", showTemplate));
document.querySelectorAll(".sizes button").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".sizes button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  document.querySelector(".frame").classList.toggle("phone", b.dataset.size === "phone");
}));
showTemplate();
document.fonts.ready.then(showName);
