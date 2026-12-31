// Back from the editor: the dashboard is there at once, without its soft entrance
try { if (sessionStorage.getItem("quick")) { sessionStorage.removeItem("quick"); window.quick_ = true; setTimeout(() => { window.quick_ = false; }, 700); } } catch {}
// ---------- Profiles, each with its website (saved in this browser for now) ----------
let data = { now: 0, people: [{ name: "", site: "" }] };
try {
  const old = JSON.parse(localStorage.getItem("mySite")); // from the first version of the dashboard
  if (old && old.name) data.people[0].site = old.name;
  const saved = JSON.parse(localStorage.getItem("profiles"));
  if (saved && saved.people[saved.now]) data = saved;
} catch {}
const save = () => { try { localStorage.setItem("profiles", JSON.stringify(data)); } catch {} };
const me = () => data.people[data.now];

const $ = (id) => document.getElementById(id);
const all = (s) => document.querySelectorAll(s);
const ways = all(".choice"), designs = all(".design");
let typed = ""; // the website name being written
let way = "template"; // the chosen way: "template", "code" or "drag"
const nameOf = (p) => p.name || t("My profile");

// ---------- Showing a step ----------
// The page fades before another one opens
function leaveTo(address, first) {
  document.body.animate({ opacity: [1, 0] }, { duration: still() ? 0 : 110, easing: "ease-in-out", fill: "forwards" }).finished.then(() => { first?.(); location.href = address; });
}
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
// The websites of this profile, on the side. The open one shows its three places
const ICONS = { view: "M3 5h18v11H3zM12 16v4M8 20h8", edit: "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3", board: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z", seo: "M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.500 15.500L20 20", stock: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8", stats: "M5 20v-7M12 20V5M19 20v-10", orders: "M5 8h14l-1 12H6zM9 10V7a3 3 0 0 1 6 0v3", away: "M7 7l10 10M17 7L7 17", tip: "M6 9l6 6 6-6" };
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const mySites = (i = data.now) => SITES.list().filter((s) => s.profile === i);
// What was seen last in each website: kept for the next time. The rows are always shut, until they are opened; back on this page they are shut again
const unfolded = new Set(); // one at a time
const unfold = (id) => { unfolded.clear(); if (id) unfolded.add(id); };
const kept = (() => { try { return JSON.parse(localStorage.getItem("webs-seen")) || {}; } catch { return {}; } })(), keepSeen = (id, more) => { kept[id] = { ...kept[id], ...more }; try { localStorage.setItem("webs-seen", JSON.stringify(kept)); } catch {} };
const place = () => { const [a, id, part] = location.hash.slice(1).split("/"); return a === "site" ? { id, part: ["stats", "orders", "stock", "seo", "view"].includes(part) ? part : "board" } : null; };
const PLACES = [["board", "Dashboard_"], ["stats", "Analytics_"], ["orders", "Orders_"], ["stock", "Stock"], ["seo", "SEO"], ["view", "See the website"]];
const deskOf = (id) => (SITES.list().find((s) => s.id === id)?.design === "code" ? "code.html" : "editor.html"); // a website made with code opens in the code editor
function goEdit(id) { return (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); leaveTo(`${deskOf(id)}#${id}`, () => history.replaceState(null, "", `#site/${id}/board`)); }; } // the Back button of the browser opens its dashboard too
function drawSites() {
  const mine = mySites(), here = place();
  document.body.classList.add("shelved"); // the side is always there
  document.querySelector("#webs h2").hidden = !mine.length;
  // The rows stay the same elements, so that the arrow and the unfolding stay smooth
  const old = new Map([...$("sites").children].map((r) => [r.dataset.id, r]));
  const rows = mine.map((s) => {
    const row = old.get(s.id) || siteRow(s), open = unfolded.has(s.id);
    row.querySelector(".name").textContent = s.name;
    row.classList.toggle("open", open);
    row.querySelector(".web_").setAttribute("aria-expanded", open); if (here?.id === s.id && !open) row.querySelector(".web_").setAttribute("aria-current", "page"); else row.querySelector(".web_").removeAttribute("aria-current"); row.querySelector(".new_").textContent = WEB.waiting(s.id) || "";
    row.querySelector(".places").inert = !open;
    row.querySelectorAll("[data-word]").forEach((e) => { e.textContent = t(e.dataset.word); });
    row.querySelectorAll("[data-part]").forEach((e) => (here?.id === s.id && e.dataset.part === here.part ? e.setAttribute("aria-current", "page") : e.removeAttribute("aria-current")));
    const away = row.querySelector(".away");
    away.title = away.ariaLabel = t("Delete {page}", { page: s.name });
    return row;
  });
  // The list is only touched when it changed: a row taken out and put back would jump instead of unfolding softly
  const list = $("sites"); if (rows.length !== list.children.length || rows.some((r, i) => r !== list.children[i])) list.replaceChildren(...rows);
}
// A question in the middle of the page. Gives true for Delete, false for anything else
function sure(name, more = t("This website will be permanently deleted. This can’t be undone.")) {
  const box = $("ask");
  $("askTitle").textContent = t("Delete {page}?", { page: name });
  $("askMore").textContent = more;
  box.returnValue = "";
  box.showModal();
  $("askYes").focus();
  return new Promise((done) => box.addEventListener("close", () => done(box.returnValue === "yes"), { once: true }));
}
$("askNo").addEventListener("click", () => $("ask").close());
$("askYes").addEventListener("click", () => $("ask").close("yes"));
$("ask").addEventListener("click", (e) => { if (e.target === $("ask")) $("ask").close(); }); // next to the box
// On a phone the side comes in over the page
function openSide(yes) { if (!yes) openOptions(false); document.body.classList.toggle("side-open", yes); $("burger").setAttribute("aria-expanded", yes); }
$("burger").addEventListener("click", () => openSide(!document.body.classList.contains("side-open")));
$("shade").addEventListener("click", () => openSide(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") openSide(false); });
$("webs").addEventListener("click", (e) => { if (e.target.closest("a,.new")) openSide(false); });
function siteRow(s) {
  const row = document.createElement("li");
  row.dataset.id = s.id;
  row.innerHTML = `<div class="line_"><button type="button" class="web_"><span class="name"></span>${icon("tip")}</button><button type="button" class="away">${icon("away")}</button></div>
    <div class="places"><div>${PLACES.map(([p, w]) => `<a data-part="${p}" href="#site/${s.id}/${p}">${icon(p)}<span data-word="${w}"></span>${p === "orders" ? '<b class="new_"></b>' : ""}</a>`).join("")}<a class="edit" href="${deskOf(s.id)}#${s.id}">${icon("edit")}<span data-word="Edit"></span></a></div></div>`;
  row.querySelector(".web_").addEventListener("click", (e) => {
    // The arrow opens and closes the list. The name only opens the dashboard
    if (e.target.closest("svg")) { unfold(unfolded.has(s.id) ? null : s.id); return drawSites(); }
    openSide(false); location.hash = `site/${s.id}/board`;
  });
  row.querySelector(".web_").addEventListener("keydown", (e) => { if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; e.preventDefault(); unfold(e.key === "ArrowDown" ? s.id : null); drawSites(); }); // without the mouse
  row.querySelector(".edit").addEventListener("click", goEdit(s.id));
  row.querySelector(".away").addEventListener("click", async () => {
    if (prefs().ask && !(await sure(row.querySelector(".name").textContent))) return;
    SITES.remove(s.id);
    if (!still()) { row.style.overflow = "hidden"; await row.animate([{ height: `${row.offsetHeight}px`, opacity: 1 }, { height: 0, opacity: 0 }], { duration: 260, easing: "ease", fill: "forwards" }).finished; }
    if (place()?.id === s.id) location.hash = ""; else drawSites();
  });
  return row;
}
// The website itself, alive, or its dashboard, its analytics, its orders (webboard.js)
function drawWeb() {
  const { id, part } = place(), s = SITES.list().find((x) => x.id === id);
  $("webName").textContent = s.name; if (typeof NET !== "undefined") NET.mark(id); keepSeen(id, { part });
  try { localStorage.setItem("last", id); } catch {}
  $("screen").hidden = part !== "view"; $("board").hidden = part === "view";
  $("webNav").replaceChildren(...PLACES.map(([p, w]) => { const a = document.createElement("a"); a.href = `#site/${id}/${p}`; a.textContent = t(w); if (p === part) a.setAttribute("aria-current", "page"); return a; })); WEB.slide($("webNav"), "nav");
  if (part !== "view") { $("screen").replaceChildren(); $("screen").dataset.id = ""; return WEB.open(id, part); }
  WEB.shut(); if ( $("screen").dataset.id === id + lang) return;
  $("screen").dataset.id = id + lang;
  const page = document.createElement("iframe");
  page.title = s.name; page.name = "website"; // its visits are counted (track.js)
  page.src = `${deskOf(id)}?view#${id}`;
  page.addEventListener("load", () => page.classList.add("ready"), { once: true });
  $("screen").replaceChildren(page);
}
function drawNames() {
  drawSites();
  $("meName").textContent = nameOf(me());
  $("meFace").innerHTML = faceHtml(me());
  drawPeople();
}
// The popup of the profile: mine at the top, then all of them
function drawPeople() {
  $("bigFace").innerHTML = faceHtml(me());
  if (document.activeElement !== $("setPerson")) $("setPerson").value = me().name;
  $("setPerson").placeholder = t("My profile"); $("newPerson").placeholder = t("Name of the new profile");
  $("hues").setAttribute("aria-label", t("Your colour"));
  $("hues").replaceChildren(...["", "#E8602C", "#C2456B", "#7A5BC7", "#3E6FD0", "#2A8C8C", "#4C8A4A", "#B98518", "#4A5753"].map((c) => {
    const b = document.createElement("button"); b.type = "button"; b.ariaLabel = c || t("No colour"); b.setAttribute("aria-pressed", (me().hue || "") === c); if (c) b.style.background = c; else b.className = "bare";
    b.addEventListener("click", () => { me().hue = c; save(); drawNames(); }); return b;
  }), ...(me().photo ? [(() => { const b = document.createElement("button"); b.type = "button"; b.className = "text_"; b.textContent = t("Remove the photo"); b.addEventListener("click", () => { delete me().photo; save(); drawNames(); }); return b; })()] : []));
  $("people").replaceChildren(...data.people.map((p, i) => {
    const row = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.innerHTML = `${faceHtml(p)}<span class="who_"><bdi></bdi><small></small></span>`;
    b.querySelector("bdi").textContent = nameOf(p); const n_ = mySites(i).length; b.querySelector("small").textContent = t(n_ === 1 ? "1 website" : "{n} websites", { n: n_ });
    if (i === data.now) b.setAttribute("aria-current", "true"); const on = document.createElement("i"), said = document.createElement("span"); on.className = "dot_"; if (i === data.now) { said.className = "say"; said.textContent = t("Active"); on.append(said); } b.append(on); // green: the profile in use, grey: the others
    b.addEventListener("click", () => i !== data.now && use(i)); row.append(b);
    if (data.people.length > 1) {
      const x = document.createElement("button"); x.type = "button"; x.className = "away"; x.innerHTML = icon("away"); x.ariaLabel = t("Delete {page}", { page: nameOf(p) });
      x.addEventListener("click", async () => {
        const its = mySites(i); if (!(await sure(nameOf(p), t(its.length ? "This profile and its {n} websites will be permanently deleted. This can’t be undone." : "This profile will be permanently deleted. This can’t be undone.", { n: its.length })))) return;
        its.forEach((s) => SITES.remove(s.id)); SITES.write(SITES.list().map((s) => (s.profile > i ? { ...s, profile: s.profile - 1 } : s)));
        data.people.splice(i, 1); data.now = data.now === i ? 0 : data.now > i ? data.now - 1 : data.now; save(); if (place() && !SITES.list().some((s) => s.id === place().id)) location.hash = ""; drawNames();
      });
      row.append(x);
    }
    return row;
  }));
  window.drawAccount?.(); // profile.js
}
const still = () => !prefs().motion || matchMedia("(prefers-reduced-motion: reduce)").matches;
// From one step to the next: the old one fades, then the pieces of the new one rise (dashboard.css)
let turnNumber = 0, waiting; // waiting: the store about to load
function show(step, focus = true, keepStore = false, faded = false) {
  if (!focus) return draw(step, focus);
  document.body.classList.add("moving");
  const mine = ++turnNumber;
  if (still() || faded) return draw(step, focus, keepStore);
  const fading = document.querySelector("[data-step]:not([hidden])").animate({ opacity: [1, 0] }, { duration: 80, easing: "ease-out", fill: "forwards" });
  fading.finished.then(() => {
    if (mine === turnNumber) draw(step, focus, keepStore);
    fading.cancel();
  });
}
// The templates and the store: the browser takes a picture before and after, and moves smoothly from one to the other
function glide(update) {
  if (still() || !document.startViewTransition) { update(); return Promise.resolve(); }
  const root = document.documentElement;
  root.dataset.move = "shelf";
  return document.startViewTransition(update).finished.finally(() => { delete root.dataset.move; });
}
function draw(step, focus, keepStore) {
  tour(null);
  if (step !== "name" && !keepStore) closeStore(); // after the name, the arrow finds the template as it was
  all("[data-step]").forEach((s) => { s.hidden = s.dataset.step !== step; });
  drawNames(); if (step === "domain") $("domGo").setAttribute("aria-current", "page"); else $("domGo").removeAttribute("aria-current");
  if (step === "name") {
    $("siteName").value = typed; $("nameError").textContent = "";
    $("siteName").placeholder = t("My shop");
    fitName();
  }
  if (step === "later") $("laterTitle").textContent = t("{page} isn’t built yet.", { page: t(wayButton().querySelector("b").dataset.t) });
  if (step === "web") drawWeb();
  clearTimeout(waiting);
  $("main").scrollTop = 0;
  if (step === "templates" && !keepStore) hold(designs[0]); // always starts with the first one
  if (step === "ways") later(900, prepareAll); if (step === "templates" && !keepStore) later(1100, prepareAll); // the stores load behind once the templates have arrived
  if (focus) (step === "name" ? $("siteName") : step === "add" ? $("add") : document.querySelector(`[data-step=${step}] h1`)).focus({ preventScroll: true });
}
$("domGo").addEventListener("click", () => { openSide(false); location.hash = "domain"; });
function route(focus = true) {
  const page = location.hash.slice(1), here = place();
  if (here) {
    const s = SITES.list().find((x) => x.id === here.id);
    if (!s) return void (location.hash = "");
    if (data.people[s.profile] && s.profile !== data.now) { data.now = s.profile; save(); }
    // Already on this website: only the inside changes
    if (focus && !document.querySelector("[data-step=web]").hidden) { drawNames(); return drawWeb(); }
    return show("web", focus);
  }
  if (/^domain(\/|$)/.test(page)) { const on = !document.querySelector("[data-step=domain]").hidden; if (!on) show("domain", focus); DOMAIN.open(page.slice(7)); return; }
  if (["settings", "profiles"].includes(page)) { history.replaceState(null, "", "#"); openPanel(page); if (focus) return; }
  show("add", focus);
}
// ---------- The settings and the profile: popups over the page ----------
const solo = document.documentElement.classList.contains("solo"); // opened over the editor: only the popup is there
function openPanel(name) { const d = $(`panel-${name}`); openSide(false); openOptions(false); drawPrefs(); drawNames(); $("newError").textContent = ""; if (!d.open) d.showModal(); d.querySelector(".pbody").scrollTop = 0; d.focus(); }
all(".panel").forEach((d) => {
  d.tabIndex = -1;
  d.querySelector("[data-close]").addEventListener("click", () => d.close());
  let down = false; d.addEventListener("pointerdown", (e) => { down = e.target === d; }); d.addEventListener("click", (e) => { if (down && e.target === d) d.close(); });
  d.addEventListener("close", () => { if (solo) parent.postMessage("webforge:close", "*"); });
});
all("[data-panel]").forEach((b) => b.addEventListener("click", () => openPanel(b.dataset.panel)));
if (solo) document.addEventListener("click", (e) => { if (e.target.closest("[data-look]")) setTimeout(() => parent.postMessage("webforge:theme", "*")); });
$("fold").addEventListener("click", () => setPref("fold", prefs().fold ? 0 : 1));
// The photo of the profile, small and square
$("facePick").addEventListener("click", () => { $("faceFile").value = ""; $("faceFile").click(); });
$("faceFile").addEventListener("change", async () => {
  try { const b = await createImageBitmap($("faceFile").files[0]), c = document.createElement("canvas"), k = Math.min(b.width, b.height); c.width = c.height = 200; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(b, (b.width - k) / 2, (b.height - k) / 3, k, k, 0, 0, 200, 200); me().photo = c.toDataURL("image/webp", 0.88); save(); drawNames(); } catch {}
});
addEventListener("hashchange", () => { if (!place() && unfolded.size) { unfolded.clear(); drawSites(); } route(); });
document.addEventListener("languagechange", () => { drawNames(); if (place() && !document.querySelector("[data-step=web]").hidden) drawWeb(); });
$("new").addEventListener("click", () => { if (location.hash) history.pushState(null, "", "#"); typed = ""; show("ways"); });

// ---------- + button, three ways, website name ----------
// Template: ways, templates, name, store. Code, drag and drop: ways, name
// The pictures of the three ways are made ready before they are needed: preparing them during the entrance made it stop
const readyWays = () => ways.forEach((b) => b.querySelector("img").decode().catch(() => {}));
(window.requestIdleCallback || setTimeout)(readyWays); $("new").addEventListener("pointerenter", readyWays); $("add").addEventListener("pointerenter", readyWays);
const wayButton = () => document.querySelector(`[data-way=${way}]`);
$("add").addEventListener("click", async () => {
  if (still()) return show("ways");
  if ($("add").classList.contains("leaving")) return;
  $("add").classList.add("leaving");
  // The + folds back into its circle, and the circle closes softly
  const [circle, label] = $("add").children, move = { fill: "forwards", easing: "cubic-bezier(.5,0,.3,1)" };
  const moves = [
    circle.animate({ backgroundSize: ["20px 2px, 2px 20px, auto", "0px 2px, 2px 0px, auto"] }, { ...move, duration: 160 }),
    label.animate({ opacity: [1, 0], translate: ["0 0", "0 -8px"] }, { ...move, duration: 180 }),
    circle.animate({ scale: [1, 1.1, 0], opacity: [1, 1, 0.4], offset: [0, 0.28, 1] }, { ...move, duration: 300, easing: "cubic-bezier(.4,0,.5,1)" }),
  ];
  await new Promise((done) => setTimeout(done, 260));
  show("ways", true, false, true);
  moves.forEach((m) => m.cancel());
  $("add").classList.remove("leaving");
});
all("[data-go]").forEach((b) => b.addEventListener("click", () => show(b.dataset.go)));
ways.forEach((b) => b.addEventListener("click", () => {
  way = b.dataset.way;
  show(way === "template" ? "templates" : "name");
}));
$("naming").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("siteName").value.trim();
  if (!name) { $("nameError").textContent = t("Type a name to continue."); $("siteName").focus(); return; }
  // The editor opens with the blank version of the template, or with an empty page
  const id = SITES.create(name, way === "template" ? chosen.dataset.design : way === "code" ? "code" : "empty", data.now);
  typed = ""; gone = true;
  history.replaceState(null, "", `#site/${id}/view`); // the Back button of the browser finds the new website
  leaveTo(`${way === "code" ? "code" : "editor"}.html#${id}`);
});
$("nameBack").addEventListener("click", () => (way === "template" ? show("templates", true, true) : show("ways")));
// The name is written big; a long one gets smaller so it always fits on its line
function fitName() { $("siteName").style.setProperty("--long", Math.max($("siteName").value.length, 12)); }
$("siteName").addEventListener("input", () => { typed = $("siteName").value; $("nameError").textContent = ""; fitName(); });

// ---------- Templates: a grid, two on each line; the page goes down ----------
const shelf = $("shelf");
const isOpen = () => $("gallery").classList.contains("open");
// Next to an open store, its small picture shows the whole page (in the list, nothing moves): it stays still for half a second, goes down slowly, then comes back to the top
let touring = null, tourAt = 0;
function tour(design) {
  if (touring?.design === design) return;
  clearTimeout(tourAt); touring?.move?.cancel(); touring = null;
  if (!design || still()) return;
  const me_ = (touring = { design }), box = design.querySelector(".shot"); let long = box.querySelector(".long_");
  if (!long) { long = new Image(); long.className = "long_"; long.alt = ""; long.src = `media/templates/${design.dataset.design}-long.webp?34`; box.append(long); }
  const ready = long.decode().catch(() => {});
  const go = async () => {
    await ready; const far = long.offsetHeight - box.offsetHeight; if (touring !== me_ || far < 10) return;
    const run = (from, to, time) => { me_.move = long.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], { duration: time, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" }); return me_.move.finished; };
    try { await run(0, -far, isOpen() ? Math.max(4500, Math.min(19000, (far / box.offsetWidth) * ($("store").offsetWidth || 900) * 3.4)) : Math.max(3500, Math.min(15000, far * 5))); await new Promise((done) => { tourAt = setTimeout(done, 1000); }); if (touring !== me_) return; await run(-far, 0, 1300); } catch { return; } // it was stopped
    if (touring === me_) tourAt = setTimeout(go, 1500);
  };
  tourAt = setTimeout(go, 500);
}
// The template that was open is seen again when the grid comes back
function hold(design) { design.scrollIntoView({ block: "nearest", behavior: "instant" }); requestAnimationFrame(() => { if (!isOpen()) design.scrollIntoView({ block: "nearest", behavior: "instant" }); }); }
addEventListener("resize", () => { tour(null); if (isOpen()) tour(chosen); });

// ---------- The example store: a click puts the chosen template on the side and opens its store ----------
// Each one is a full store in templates/<name>/index.html
const SHOPS_ = { rekto: "29-chairs", nawa: "07-fashion" }; // finished shops, each in its folder
let chosen = designs[0];
function fill(box, design, name = "", extra = "") {
  const page = document.createElement("iframe");
  page.title = name || design.querySelector("b").textContent;
  const which = design.dataset.design; // the first two are pages of their own, the others are drawn by the editor
  page.src = SHOPS_[which] ? `collection/shops/${SHOPS_[which]}/index.html` : ["badhabit", "runway"].includes(which) ? `templates/${which}/index.html?name=${encodeURIComponent(name)}&lang=${lang}${extra}` : `editor.html?demo=${which}&name=${encodeURIComponent(name)}`;
  page.done = new Promise((done) => { const on = () => { removeEventListener("message", told); page.classList.add("ready"); done(); }, told = (e) => { if (e.source === page.contentWindow && e.data === "webforge:drawn") on(); }; addEventListener("message", told); if (page.src.includes("editor.html")) setTimeout(on, 15000); else page.addEventListener("load", on, { once: true }); }); // it is drawn, or all of it has arrived
  box.append(page); if (page.src.includes("editor.html")) { page.boot = page.done; engines.push(page); }
  return page;
}
// The templates that the editor draws share one or two pages that are already running: only the drawing changes
const engines = [], MOST = matchMedia("(pointer:coarse),(max-width:860px)").matches ? 1 : 2, alone_ = (d) => SHOPS_[d.dataset.design] || ["badhabit", "runway"].includes(d.dataset.design);
function reuse(design) {
  const free = engines.length < MOST ? null : engines.find((p) => !p.classList.contains("shown") && !p.classList.contains("going")) || engines.find((p) => !p.classList.contains("shown")) || engines[0]; if (!free) return null;
  const which = design.dataset.design; for (const [d, p] of stores) if (p === free) stores.delete(d);
  free.classList.remove("ready"); free.title = design.querySelector("b").textContent; free.contentWindow?.postMessage("webforge:rest", "*");
  free.done = new Promise((done) => { const told = (e) => { if (e.source !== free.contentWindow || e.data?.drawn !== which) return; removeEventListener("message", told); if (stores.get(design) === free) free.classList.add("ready"); done(); }; addEventListener("message", told); });
  free.boot.then(() => stores.get(design) === free && free.contentWindow.postMessage({ demo: which }, "*")); return free;
}
// A store is heavy to load: it only starts once nothing moves any more, so the movement stays smooth
function later(ms, load) { clearTimeout(waiting); waiting = setTimeout(load, still() ? 0 : ms); }
// The open store shows its whole page by itself (tour.js)
const showAll = (page) => { stores.forEach((s) => s.contentWindow?.postMessage(s === page && isOpen() ? "webforge:tour" : "webforge:rest", "*")); tour(page && isOpen() ? chosen : null); }; // its small picture on the side goes down with it
const stores = new Map(); // the example stores already loaded
function prepare(design) {
  if (!stores.has(design)) stores.set(design, (!alone_(design) && reuse(design)) || fill($("store"), design, "", "&still"));
  return stores.get(design);
}
// While it loads, its picture is there (on a slow phone it can take several seconds)
function waitFor(design, page) {
  $("store").querySelectorAll(".wait_").forEach((e) => e.remove()); if (page.classList.contains("ready")) return false;
  const box = document.createElement("div"), img = new Image(), name = design.dataset.design; box.className = "wait_"; img.alt = ""; img.src = `media/templates/${name}-long.webp?34`; img.onerror = () => { img.onerror = null; img.src = design.querySelector(".shot img")?.src || ""; }; box.append(img); $("store").append(box);
  page.done.then(() => setTimeout(() => { box.classList.add("gone_"); setTimeout(() => box.remove(), 450); }, 120)); return true;
}
// One after the other, the one in the middle first
async function prepareAll() {
  for (const d of [chosen, ...designs].filter((d, i, l) => !alone_(d) && l.indexOf(d) === i).slice(0, MOST)) if (engines.length < MOST && !stores.has(d)) { await prepare(d).done; await new Promise((ok) => setTimeout(ok, 400)); } // the page that draws them starts in advance
}
document.addEventListener("languagechange", () => { stores.clear(); engines.length = 0; $("store").replaceChildren(); });
async function openStore(design) {
  if (isOpen()) { // the side shows all the templates: a click goes from one to the other
    if (design === chosen) return;
    chosen = design;
    designs.forEach((d) => d.classList.toggle("chosen", d === design));
    const page = prepare(design), late = waitFor(design, page);
    const old = [...stores.values()].find((s) => s.classList.contains("shown"));
    if (chosen !== design) return; if (old === page) return void page.done.then(() => chosen === design && showAll(page)); // the same page draws it
    stores.forEach((s) => { if (s !== old && s !== page) s.classList.remove("shown", "going"); });
    page.classList.add("shown"); page.classList.remove("going"); old?.classList.remove("shown"); setTimeout(() => chosen === design && page.done.then(() => showAll(page)), old && !still() ? 780 : 0);
    if (still() || !old || late) return;
    // The new store comes from the side where its picture is, over the old one that steps back
    const way_ = [...designs].indexOf(design) > [...designs].findIndex((d) => stores.get(d) === old) ? 1 : -1, move = { duration: 780, easing: "cubic-bezier(.3,.75,.1,1)" };
    old.classList.add("going");
    old.animate([{ transform: "none", filter: "none" }, { transform: `translateY(${-way_ * 22}%) scale(.96)`, filter: "brightness(.72)" }], move).finished.catch(() => {}).then(() => old.classList.remove("going"));
    page.animate([{ transform: `translateY(${way_ * 100}%)` }, { transform: "none" }], move);
    return;
  }
  clearTimeout(waiting); tour(null);
  chosen = design;
  const page = prepare(design); ++turnNumber; waitFor(design, page);
  stores.forEach((s) => s.classList.toggle("shown", s === page));
  glide(() => {
    designs.forEach((d) => d.classList.toggle("chosen", d === design));
    $("gallery").classList.add("open");
    $("main").scrollTop = 0;
    shelf.scrollTop = design.offsetTop - shelf.offsetTop - 60; // the chosen one is seen on the side
  }).then(() => page.done).then(() => chosen === design && isOpen() && showAll(page));
}
function closeStore() {
  $("gallery").classList.remove("open"); showAll(null);
}
designs.forEach((d) => d.addEventListener("click", () => openStore(d)));
$("use").addEventListener("click", () => {
  me().design = chosen.dataset.design;
  save();
  show("name");
});
$("shelfBack").addEventListener("click", () => {
  if (!isOpen()) return show("ways");
  glide(() => { closeStore(); hold(chosen); chosen.focus({ preventScroll: true }); });
});

// ---------- Account button and its small menu ----------
function openOptions(open) {
  $("options").hidden = !open;
  $("me").setAttribute("aria-expanded", open);
}
$("me").addEventListener("click", () => openOptions($("options").hidden));
// Logging out goes back to the welcome page. The websites stay on this computer
// Nobody is logged in when the dashboard was opened without the account page: the same button then goes to the login
const drawLog = () => { const who = ACCOUNT.now(), word = $("logOut").querySelector("span"); word.dataset.t = who ? "Log out" : "Sign in"; word.textContent = t(word.dataset.t); $("logOut").title = who?.email || ""; $("logOut").hidden = false; };
if (typeof ACCOUNT !== "undefined") { drawLog(); $("me").addEventListener("click", drawLog); $("logOut").addEventListener("click", async () => { const who = ACCOUNT.now(); if (who) { $("logOut").disabled = true; if (typeof CLOUD !== "undefined" && !(await CLOUD.leave((text) => confirm(text)))) { $("logOut").disabled = false; return; } ACCOUNT.out(); } leaveTo(who ? "index.html" : "index.html#login"); }); }
document.addEventListener("click", (e) => { if (!e.target.closest(".me,.tongue")) openOptions(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("options").hidden) { openOptions(false); $("me").focus(); }
});

// ---------- Settings and profiles ----------
// Everything is saved while it is changed
$("setPerson").addEventListener("input", () => { me().name = $("setPerson").value.trim(); save(); drawNames(); });
function drawPrefs() { const p = prefs(); all("[data-pref]").forEach((e) => (e.matches("select") ? (e.value = p[e.dataset.pref], e.show?.()) : e.setAttribute("aria-checked", Boolean(p[e.dataset.pref])))); }
all("[data-pref]:not(select)").forEach((e) => e.addEventListener("click", () => { setPref(e.dataset.pref, prefs()[e.dataset.pref] ? 0 : 1); drawPrefs(); }));
// The lists open in a small box of WebForge, with a tick on the chosen line
const FACES = { arial: "Arial,Arimo,sans-serif", system: "system-ui,sans-serif", round: 'ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,"Trebuchet MS",sans-serif', serif: 'Georgia,Cambria,"Times New Roman",serif' };
let shutList = () => {};
all("select[data-pref]").forEach((select) => {
  const b = document.createElement("button"), key = select.dataset.pref;
  b.type = "button"; b.className = "picked"; b.setAttribute("aria-haspopup", "listbox"); b.setAttribute("aria-expanded", "false");
  b.id = `b-${key}`; document.querySelector(`label[for=${select.id}]`).htmlFor = b.id;
  select.hidden = true; select.before(b);
  select.show = () => { b.textContent = select.selectedOptions[0]?.textContent || ""; b.style.fontFamily = key === "font" && lang !== "ar" ? FACES[select.value] : ""; };
  b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") === "true";
    shutList(); if (open) return;
    const list = document.createElement("div");
    list.className = "list_"; list.setAttribute("role", "listbox"); list.setAttribute("aria-labelledby", b.id);
    list.append(...[...select.options].map((o) => {
      const line = document.createElement("button"), text = document.createElement("span");
      line.type = "button"; line.setAttribute("role", "option"); line.setAttribute("aria-selected", o.value === select.value);
      text.textContent = o.textContent; if (key === "font" && lang !== "ar") text.style.fontFamily = FACES[o.value];
      line.append(text); line.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.700 4.700L19.500 7"/></svg>');
      line.addEventListener("click", () => { setPref(key, o.value); drawPrefs(); shutList(); b.focus({ preventScroll: true }); });
      return line;
    }));
    (b.closest("dialog") || document.body).append(list);
    const r = b.parentElement.getBoundingClientRect(), up = r.bottom + list.offsetHeight + 14 > innerHeight;
    list.classList.toggle("up", up);
    list.style.top = `${up ? r.top - list.offsetHeight - 6 : r.bottom + 6}px`;
    list.style.left = `${Math.max(10, Math.min(document.documentElement.dir === "rtl" ? r.left : r.right - list.offsetWidth, innerWidth - list.offsetWidth - 10))}px`;
    b.setAttribute("aria-expanded", "true");
    (list.querySelector("[aria-selected=true]") || list.firstChild).focus({ preventScroll: true });
    const away_ = (e) => { if (!list.contains(e.target) && !b.contains(e.target)) shutList(); }, slip = () => shutList();
    const keys = (e) => {
      const lines = [...list.children], at = lines.indexOf(document.activeElement), to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: lines.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); lines[(to + lines.length) % lines.length].focus(); }
      if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); shutList(); b.focus(); }
    };
    document.addEventListener("pointerdown", away_, true); list.addEventListener("keydown", keys); document.addEventListener("scroll", slip, true); addEventListener("resize", slip); addEventListener("hashchange", slip);
    shutList = () => {
      shutList = () => {}; b.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", away_, true); document.removeEventListener("scroll", slip, true); removeEventListener("resize", slip); removeEventListener("hashchange", slip);
      list.style.pointerEvents = "none";
      if (still()) list.remove(); else list.animate({ opacity: [1, 0] }, { duration: 130 }).finished.then(() => list.remove());
    };
  });
});
document.addEventListener("languagechange", drawPrefs);
document.addEventListener("DOMContentLoaded", drawPrefs); // once the choices are translated
drawPrefs();
// The websites follow the account (cloud.js): what was changed on another device shows here, and a word says if all is saved
if (typeof CLOUD !== "undefined" && CLOUD.on) {
  const WORD = { coming: "Your websites are coming…", saving: "Saving…", ok: "Saved in your account", offline: "No internet_", setup: "Account not ready", big: "A file is too big", space: "Your account is full", full: "This browser is full", bad: "Not saved online" };
  const say_ = () => { const s = ACCOUNT.uid() && WORD[CLOUD.state]; $("meMore").textContent = s ? t(s) : ""; const more = $("copyOut").parentElement.querySelector("small"); more.dataset.t = ACCOUNT.uid() ? "Your websites are saved in your account. A copy is one more safety." : "Your websites are only in this browser. A copy protects them."; more.textContent = t(more.dataset.t); };
  addEventListener("cloudstate", () => { say_(); drawLog(); }); document.addEventListener("languagechange", say_); say_();
  addEventListener("cloud", (e) => {
    try { const saved = JSON.parse(localStorage.getItem("profiles")); if (saved?.people[saved.now]) data = saved; } catch {}
    drawNames(); const here = place(); if (!here) return;
    if (!SITES.list().some((s) => s.id === here.id)) location.hash = "";
    else if (e.detail.has(here.id) && !document.querySelector("dialog[open]") && !document.activeElement?.matches("#board input,#board textarea,#board select")) { $("screen").dataset.id = ""; drawWeb(); }
  });
}
// A copy of the websites in one file, with their photos, and back
const toText = (blob) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(blob); });
$("copyOut").addEventListener("click", async () => {
  const mine = mySites(), note = $("copyNote");
  if (!mine.length) { note.textContent = t("No website to save yet."); return; }
  note.textContent = t("Preparing the copy…");
  const sites = [];
  for (const s of mine) {
    const files = {}, body = SITES.read(s.id);
    for (const key of await SITES.keys(s.id)) if (JSON.stringify(body).includes(key)) { const f = await SITES.getFile(key); if (f) files[key] = await toText(f); }
    sites.push({ id: s.id, name: s.name, design: s.design, body, files, shop: Object.fromEntries(["orders", "count", "visits", "stock", "seo"].map((k) => [k, SHOPDATA.get(k, s.id, null)])) });
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ webforge: 1, sites })], { type: "application/json" }));
  a.download = `webforge-${new Date().toISOString().slice(0, 10)}.webforge`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  note.textContent = "";
});
$("copyIn").addEventListener("click", () => { $("copyFile").value = ""; $("copyFile").click(); });
$("copyFile").addEventListener("change", async () => {
  const note = $("copyNote"); let copy = null;
  try { copy = JSON.parse(await $("copyFile").files[0].text()); } catch {}
  if (copy?.webforge !== 1 || !Array.isArray(copy.sites)) { note.textContent = t("This file is not a WebForge copy."); return; }
  let n = 0;
  for (const s of copy.sites) try {
    const id = SITES.create(String(s.name).slice(0, 30), s.design, data.now), swap = (text) => text.replaceAll(`${s.id}/`, `${id}/`);
    for (const [key, text] of Object.entries(s.files || {})) if (key.startsWith(`${s.id}/`) && /^data:/.test(text)) await SITES.putFile(swap(key), await (await fetch(text)).blob());
    if (s.body) SITES.save({ ...JSON.parse(swap(JSON.stringify(s.body))), id });
    for (const k of ["orders", "count", "visits", "stock", "seo"]) if (s.shop?.[k]) SHOPDATA.set(k, id, s.shop[k]);
    n++; await new Promise((ok) => setTimeout(ok, 3)); // two websites never have the same number
  } catch {}
  note.textContent = t("Websites added: {n}", { n });
  drawSites();
});
function use(i) {
  data.now = i;
  save();
  $("newPerson").value = ""; if (place()) location.hash = ""; else drawNames(); // its own websites are on the side
}
$("newForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("newPerson").value.trim();
  if (!name) { $("newError").textContent = t("Type a name to continue."); $("newPerson").focus(); return; }
  use(data.people.push({ name, site: "" }) - 1);
});
$("newPerson").addEventListener("input", () => { $("newError").textContent = ""; });

// ---------- Refreshing the page stays at the same place ----------
let gone = false;
addEventListener("pagehide", () => {
  if (solo) return;
  const step = document.querySelector("[data-step]:not([hidden])").dataset.step, inside = !gone && ["ways", "templates", "name", "later"].includes(step);
  try {
    if (inside) sessionStorage.setItem("place", JSON.stringify({ step, way, typed, design: chosen.dataset.design, open: isOpen() }));
    else sessionStorage.removeItem("place");
  } catch {}
});
let stay = null;
try {
  if (sessionStorage.getItem("again") || performance.getEntriesByType("navigation")[0]?.type === "reload") stay = JSON.parse(sessionStorage.getItem("place"));
  sessionStorage.removeItem("again");
} catch {}
if (stay && location.hash.length < 2) {
  ({ way, typed } = stay);
  const design = [...designs].find((d) => d.dataset.design === stay.design) || designs[0];
  draw(stay.step, false);
  chosen = design;
  if (stay.step === "templates") hold(design);
  if (stay.open) {
    const page = prepare(design);
    stores.forEach((s) => s.classList.toggle("shown", s === page));
    designs.forEach((d) => d.classList.toggle("chosen", d === design));
    $("gallery").classList.add("open"); page.done.then(() => showAll(page));
  }
} else {
  // The settings say what opens first. A refresh stays where it was
  const last = localStorage.getItem("last"), first = performance.getEntriesByType("navigation")[0]?.type !== "reload" && !document.documentElement.classList.contains("intro");
  if (first && location.hash.length < 2 && prefs().start === "last" && SITES.list().some((s) => s.id === last)) history.replaceState(null, "", `#site/${last}/board`);
  route(false);
}

// The pictures are prepared in advance, so none of them is unpacked in the middle of a movement
setTimeout(() => all("#main img").forEach((i) => i.decode().catch(() => {})), 300);
if (solo) openPanel(new URLSearchParams(location.search).get("panel"));
