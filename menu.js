// ---------- Menus ----------
const toggles = document.querySelectorAll(".drop > button");
const burger = document.querySelector(".burger");
const closeMenus = (except) =>
  toggles.forEach((b) => b !== except && b.setAttribute("aria-expanded", "false"));
const flip = (b) => b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true");

toggles.forEach((b) => b.addEventListener("click", () => { closeMenus(b); flip(b); }));
burger.addEventListener("click", () => flip(burger));
document.addEventListener("click", (e) => {
  const link = e.target.closest(".bar nav a, [data-lang]");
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
