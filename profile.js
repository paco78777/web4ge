// ---------- The profile popup: the numbers, the account, and logging out ----------
Object.assign(WORDS, {
  "Account": ["Compte", "الحساب"], "1 website": ["1 site", "موقع واحد"], "Websites_": ["Sites", "المواقع"], "Visits_": ["Visites", "الزيارات"], "Sold_": ["Ventes", "المبيعات"],
  "Change_": ["Modifier", "تعديل"], "Add_": ["Ajouter", "إضافة"], "Signed in with Google": ["Connecté avec Google", "تم الدخول عبر Google"], "Signed in with your email": ["Connecté avec votre e-mail", "تم الدخول ببريدك"],
  "Your current password": ["Mot de passe actuel", "كلمة المرور الحالية"], "You can also sign in with your email.": ["Pour vous connecter aussi avec votre e-mail.", "لتسجيل الدخول ببريدك أيضًا."],
  "New email": ["Nouvel e-mail", "البريد الجديد"], "Your password is changed.": ["Votre mot de passe est changé.", "تم تغيير كلمة المرور."], "The current password is wrong.": ["Le mot de passe actuel est incorrect.", "كلمة المرور الحالية غير صحيحة."],
  "This is already your password.": ["C’est déjà votre mot de passe.", "هذه كلمة مرورك الحالية."], "This is already your email.": ["C’est déjà votre e-mail.", "هذا بريدك الحالي."], "Log out, sign in again, then change it.": ["Déconnectez-vous, reconnectez-vous, puis changez-le.", "سجّل الخروج ثم الدخول من جديد، ثم غيّرها."], "Sign in again first.": ["Reconnectez-vous d’abord.", "سجّل الدخول من جديد أولًا."],
  "Your websites online": ["Vos sites en ligne", "مواقعك على الإنترنت"], "Save now": ["Enregistrer", "احفظ الآن"], "Other devices": ["Autres appareils", "الأجهزة الأخرى"], "They have to sign in again, within an hour.": ["Ils devront se reconnecter, d’ici une heure.", "عليها تسجيل الدخول من جديد خلال ساعة."], "Log them out": ["Les déconnecter", "تسجيل خروجها"], "The other devices are logged out.": ["Les autres appareils sont déconnectés.", "تم تسجيل خروج الأجهزة الأخرى."],
  "You are not signed in": ["Vous n’êtes pas connecté", "لم تسجّل الدخول"], "Sign in to find your websites on all your devices.": ["Connectez-vous pour retrouver vos sites sur tous vos appareils.", "سجّل الدخول لتجد مواقعك على كل أجهزتك."],
});
Object.assign(ENGLISH_, { "Websites_": "Websites", "Visits_": "Visits", "Sold_": "Sales", "Change_": "Change", "Add_": "Add" });
(() => {
  const el = (tag, cls = "", ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((x) => x != null)); return e; };
  const note = (text = "") => { $("accNote").textContent = text && t(text); }, has = () => typeof ACCOUNT !== "undefined";
  let open = "", drawn = "", far = ""; // the row being changed, what is shown, the state told by the editor
  const say = { coming: "Your websites are coming…", saving: "Saving…", ok: "Saved in your account", offline: "No internet_", setup: "Account not ready", big: "A file is too big", space: "Your account is full", full: "This browser is full", bad: "Not saved online" };
  const state = () => say[solo ? far : typeof CLOUD !== "undefined" ? CLOUD.state : ""] || "";
  const act = (word, run) => { const b = el("button", "act", t(word)); b.type = "button"; b.addEventListener("click", () => run(b)); return b; };
  const row = (title, small, ...right) => { const s = el("small", "", small || ""); s.dir = "auto"; return el("div", "set_", el("span", "", el("b", "", t(title)), small ? s : null), ...right); };
  // The small form under a row. fields: [name, type, autocomplete]
  function form(fields, save) {
    const bad = el("p", "error"), go = el("button", "act", t("Save")), no = act("Cancel", () => { open = ""; draw(true); }), f = el("form", "fill_"); f.noValidate = true; bad.setAttribute("role", "alert");
    const all = fields.map(([word, type, auto]) => { const i = el("input"); i.type = type; i.autocomplete = auto; i.dir = type === "email" ? "ltr" : "auto"; i.maxLength = 200; const l = el("label", "", el("span", "", t(word)), i); f.append(l); i.addEventListener("input", () => { bad.textContent = ""; }); return i; });
    f.append(bad, el("div", "fillgo_", no, go));
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); if (go.disabled) return; bad.textContent = ""; go.disabled = true; go.textContent = t("One moment…");
      try { const done = await save(...all.map((i) => i.value)); open = ""; draw(true); $("accNote").textContent = done; } catch (x) { bad.textContent = t(x.message); go.disabled = false; go.textContent = t("Save"); }
    });
    setTimeout(() => all[0].focus(), 0); return f;
  }
  const stop = (text) => { throw new Error(text); }, turn = (what) => () => { note(); open = open === what ? "" : what; draw(true); };
  function rows(who) {
    if (!who) return [row("You are not signed in", t("Sign in to find your websites on all your devices."), act("Sign in", leave))];
    const ways = ACCOUNT.ways(), mail = ways.includes("email"), out = [];
    out.push(row("Email", who.email, mail ? act("Change_", turn("mail")) : null));
    if (open === "mail") out.push(form([["New email", "email", "email"]], async (v) => { v = v.trim(); if (!/^\S+@\S+\.\S{2,}$/.test(v)) stop("Write a full email, like name@example.com."); if (v.toLowerCase() === who.email.toLowerCase()) stop("This is already your email."); await ACCOUNT.newEmail(v); return t("We sent a link to {email}. Open it to finish.", { email: v }); }));
    out.push(row("Password", mail ? t(ways.includes("google") ? "Signed in with Google" : "Signed in with your email") : t("You can also sign in with your email."), act(mail ? "Change_" : "Add_", turn("pass"))));
    if (!mail) out.at(-2).querySelector("small").textContent += ` · ${t("Signed in with Google")}`;
    if (open === "pass") {
      out.push(form([...(mail ? [["Your current password", "password", "current-password"]] : []), ["New password", "password", "new-password"]], async (...v) => { const next = v.pop(), old = mail ? v[0] : null; if (old === "") stop("Write your password."); if (next.length < 8) stop("8 characters at least"); await ACCOUNT.newPassword(old, next); return t("Your password is changed."); }));
      if (mail) { const f = el("button", "text_", t("Forgotten password?")); f.type = "button"; f.addEventListener("click", async () => { f.disabled = true; try { await ACCOUNT.forgot(who.email); open = ""; draw(true); $("accNote").textContent = t("We sent a link to {email}. Open it to finish.", { email: who.email }); } catch (x) { f.disabled = false; note(x.message); } }); out.at(-1).querySelector(".fillgo_").prepend(f); }
    }
    const word = state(); if (word) { const s = row("Your websites online", t(word), solo ? null : act("Save now", async (b) => { b.disabled = true; try { await CLOUD.sync(); } catch {} b.disabled = false; })); s.id = "netRow"; out.push(s); }
    out.push(row("Other devices", t("They have to sign in again, within an hour."), act("Log them out", async (b) => { b.disabled = true; note(); try { await ACCOUNT.others(); note("The other devices are logged out."); } catch (x) { note(x.message); } b.disabled = false; })));
    return out;
  }
  function numbers() {
    const loc = { fr: "fr-FR", ar: "ar-TN-u-nu-latn", en: "en-GB" }[lang], num = (n) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(n), mine = mySites(), orders = mine.flatMap((s) => SHOPDATA.orders(s.id));
    const sold = orders.filter((o) => !["no", "back", "got"].includes(o.st)).reduce((n, o) => n + SHOPDATA.total(o), 0), visits = mine.reduce((n, s) => n + SHOPDATA.visits(s.id).length, 0);
    $("sums").replaceChildren(...[["Websites_", num(mine.length)], ["Orders_", num(orders.length)], ["Sold_", `${num(sold)} ${lang === "ar" ? "د.ت" : "DT"}`], ["Visits_", num(visits)]].map(([w, n]) => el("div", "", el("dt", "", t(w)), el("dd", "", n))));
  }
  function draw(all) {
    if (!$("panel-profiles").open && !all) return; numbers(); const who = has() ? ACCOUNT.now() : null;
    $("faceMore").textContent = who?.email || ""; $("proOut").lastElementChild.textContent = t(who ? "Log out" : "Sign in"); $("proOut").hidden = !has() || !who;
    const now = [who?.email, ACCOUNT?.ways?.().join(), state(), open, lang].join("|"); if (!all && (now === drawn || open)) return; drawn = now; $("accRows").replaceChildren(...rows(who)); // a form being written is not touched
  }
  const leave = () => { if (solo) return parent.postMessage("webforge:out", "*"); $("logOut").click(); };
  $("proOut").addEventListener("click", leave);
  window.drawAccount = () => draw(false);
  new MutationObserver(() => { if ($("panel-profiles").open) { if (solo) parent.postMessage("webforge:cloud", "*"); draw(true); } else { open = ""; note(); } }).observe($("panel-profiles"), { attributes: true, attributeFilter: ["open"] });
  addEventListener("cloudstate", () => draw(false)); document.addEventListener("languagechange", () => { note(); draw($("panel-profiles").open); });
  if (solo) { addEventListener("message", (e) => { if (e.source === parent && e.data && "cloud" in Object(e.data)) { far = String(e.data.cloud); draw(false); } }); setInterval(() => { if ($("panel-profiles").open) parent.postMessage("webforge:cloud", "*"); }, 3000); parent.postMessage("webforge:cloud", "*"); }
  if ($("panel-profiles").open) draw(true);
})();
