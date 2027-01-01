// ---------- Accounts: create one, log in, forgotten password, Google ----------
// ACCOUNT talks to Supabase (account-keys.js). The page itself is at the end: it opens over the welcome page.
Object.assign(WORDS, {
  "Create an account": ["Créer un compte", "إنشاء حساب"], "Sign in": ["Se connecter", "تسجيل الدخول"], "Continue with Google": ["Continuer avec Google", "المتابعة باستخدام Google"], "or": ["ou", "أو"],
  "Name": ["Nom", "الاسم"], "Email": ["E-mail", "البريد الإلكتروني"], "Password": ["Mot de passe", "كلمة المرور"], "New password": ["Nouveau mot de passe", "كلمة مرور جديدة"], "8 characters at least": ["8 caractères au moins", "8 أحرف على الأقل"],
  "First page": ["Page d’accueil de WebForge", "الصفحة الأولى"], "Create my account": ["Créer mon compte", "إنشاء حسابي"], "Forgotten password?": ["Mot de passe oublié ?", "نسيت كلمة المرور؟"], "Send me a link": ["Recevoir un lien", "أرسل لي رابطًا"], "Save the password": ["Enregistrer le mot de passe", "حفظ كلمة المرور"], "Show_": ["Voir", "إظهار"], "Hide_": ["Cacher", "إخفاء"], "One moment…": ["Un instant…", "لحظة…"], "Log out": ["Se déconnecter", "تسجيل الخروج"], "Back to sign in": ["Retour à la connexion", "العودة إلى تسجيل الدخول"],
  "Write your email: we send you a link to choose a new password.": ["Écrivez votre e-mail : nous vous envoyons un lien pour choisir un nouveau mot de passe.", "اكتب بريدك: نرسل لك رابطًا لاختيار كلمة مرور جديدة."],
  "Write your name.": ["Écrivez votre nom.", "اكتب اسمك."], "Write a full email, like name@example.com.": ["Écrivez un e-mail complet, comme nom@exemple.com.", "اكتب بريدًا كاملًا مثل name@example.com."], "Write your password.": ["Écrivez votre mot de passe.", "اكتب كلمة المرور."],
  "Check your email": ["Vérifiez vos e-mails", "تحقق من بريدك"], "We sent a link to {email}. Open it to finish.": ["Nous avons envoyé un lien à {email}. Ouvrez-le pour terminer.", "أرسلنا رابطًا إلى {email}. افتحه للإكمال."], "If {email} has an account, a link is on its way.": ["Si {email} a un compte, un lien arrive.", "إذا كان لدى {email} حساب، فالرابط في الطريق."],
  "Wrong email or password.": ["E-mail ou mot de passe incorrect.", "البريد أو كلمة المرور غير صحيحة."], "This email already has an account. Sign in.": ["Cet e-mail a déjà un compte. Connectez-vous.", "لهذا البريد حساب بالفعل. سجّل الدخول."], "Open the link we sent to your email first.": ["Ouvrez d’abord le lien envoyé à votre e-mail.", "افتح أولًا الرابط المرسل إلى بريدك."], "Too many tries. Wait a little.": ["Trop d’essais. Attendez un peu.", "محاولات كثيرة. انتظر قليلًا."], "This password is too easy to guess.": ["Ce mot de passe est trop facile à deviner.", "كلمة المرور هذه سهلة التخمين."], "No internet. Check your connection and try again.": ["Pas d’internet. Vérifiez votre connexion et réessayez.", "لا يوجد إنترنت. تحقق من الاتصال وحاول مرة أخرى."], "It didn’t work. Try again.": ["Ça n’a pas marché. Réessayez.", "لم ينجح الأمر. حاول مرة أخرى."], "This link is too old. Ask for a new one.": ["Ce lien n’est plus valable. Demandez-en un autre.", "انتهت صلاحية هذا الرابط. اطلب رابطًا جديدًا."],
  "Google only works on the online website, not from the folder.": ["Google marche seulement sur le site en ligne, pas depuis le dossier.", "يعمل Google على الموقع المنشور فقط، وليس من المجلد."], "Google is not switched on yet. Use your email.": ["Google n’est pas encore activé. Utilisez votre e-mail.", "لم يتم تفعيل Google بعد. استخدم بريدك."], "This part will work once the accounts are connected.": ["Cette partie marchera quand les comptes seront branchés.", "سيعمل هذا الجزء عند ربط الحسابات."],
  "Trial: the accounts are not connected yet. Your password is not checked or kept.": ["Essai : les comptes ne sont pas encore branchés. Le mot de passe n’est ni vérifié ni gardé.", "تجربة: الحسابات غير مربوطة بعد. لا تُفحص كلمة المرور ولا تُحفظ."],
});
const ACCOUNT = (() => {
  const K = typeof ACCOUNT_KEYS === "undefined" ? {} : ACCOUNT_KEYS, on = Boolean(K.url && K.key), base = String(K.url || "").replace(/\/+$/, "") + "/auth/v1/", online = /^https?:$/.test(location.protocol);
  const now = () => { try { const a = JSON.parse(localStorage.getItem("account")); return on && a?.trial ? null : a; } catch { return null; } }; // a trial is not an account once the real ones are connected
  const WHY = { invalid_credentials: "Wrong email or password.", user_already_exists: "This email already has an account. Sign in.", email_exists: "This email already has an account. Sign in.", email_not_confirmed: "Open the link we sent to your email first.", over_request_rate_limit: "Too many tries. Wait a little.", over_email_send_rate_limit: "Too many tries. Wait a little.", weak_password: "This password is too easy to guess.", same_password: "This is already your password.", reauthentication_needed: "Log out, sign in again, then change it.", email_address_invalid: "Write a full email, like name@example.com.", validation_failed: "Write a full email, like name@example.com." };
  async function ask(path, body, token, method = "POST") {
    let r, j = {};
    try { r = await fetch(base + path, { method, headers: { apikey: K.key, "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body && JSON.stringify(body) }); } catch { throw new Error("No internet. Check your connection and try again."); }
    try { j = await r.json(); } catch {}
    if (!r.ok) throw Object.assign(new Error(WHY[j.error_code] || (r.status === 429 ? "Too many tries. Wait a little." : "It didn’t work. Try again.")), { status: r.status });
    return j;
  }
  // Keeps who is logged in. The name goes to the profile when that one has no name yet
  function keep(name, email, s = {}) {
    try {
      localStorage.setItem("account", JSON.stringify(s.access_token ? { name, email, token: s.access_token, again: s.refresh_token, until: Date.now() + (s.expires_in || 3600) * 1000 } : { name, email, trial: 1 }));
      const p = JSON.parse(localStorage.getItem("profiles")) || { now: 0, people: [{ name: "", site: "" }] };
      if (name && p.people[p.now] && !p.people[p.now].name) { p.people[p.now].name = name.slice(0, 30); localStorage.setItem("profiles", JSON.stringify(p)); }
    } catch {}
    return "in";
  }
  const who = (u, email) => [u?.user_metadata?.name || u?.user_metadata?.full_name || "", u?.email || email];
  const here = () => (online ? location.href.split("#")[0] : undefined), back = () => (here() ? `?redirect_to=${encodeURIComponent(here())}` : "");
  return {
    on, now,
    // Who it is, for the websites kept online (cloud.js). The pass lasts one hour, then a new one is asked
    uid() { const a = on && now(); if (!a?.token) return ""; try { return JSON.parse(atob(a.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub || ""; } catch { return ""; } },
    async token() {
      const good = () => { const a = on && now(); return a?.token && a.until > Date.now() + 60000 ? a.token : ""; }; if (good()) return good(); if (!on || !now()?.again) return "";
      const renew = async () => {
        if (good()) return good(); const a = now(); if (!a?.again) return "";
        try { const j = await ask("token?grant_type=refresh_token", { refresh_token: a.again }); keep(a.name, j.user?.email || a.email, j); return j.access_token; }
        catch (e) { if (e.status !== 400 && e.status !== 401 && e.status !== 403) throw e; if (now()?.again !== a.again) return good(); try { localStorage.removeItem("account"); } catch {} return ""; } // the account has to log in again
      };
      return navigator.locks ? navigator.locks.request("web4ge-token", renew) : renew();
    },
    async create(name, email, password) {
      if (!on) return keep(name, email);
      const j = await ask(`signup${back()}`, { email, password, data: { name } });
      if (j.access_token) return keep(name, email, j);
      if (j.identities && !j.identities.length) throw new Error("This email already has an account. Sign in.");
      return "mail"; // the email has to be confirmed first
    },
    async enter(email, password) { if (!on) return keep("", email); const j = await ask("token?grant_type=password", { email, password }); return keep(...who(j.user, email), j); },
    async forgot(email) { if (!on) throw new Error("This part will work once the accounts are connected."); await ask(`recover${back()}`, { email }); return "sent"; },
    // Changes of somebody already signed in (profile.js). ways: how this account can come in ("email", "google")
    ways() { try { const a = now(), m = JSON.parse(atob(a.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).app_metadata || {}; return m.providers || [m.provider]; } catch { return []; } },
    async newPassword(old, password) {
      let a = now(), s; if (old !== null) { try { s = await ask("token?grant_type=password", { email: a.email, password: old }); } catch (e) { throw e.message === WHY.invalid_credentials ? new Error("The current password is wrong.") : e; } }
      const tk = s?.access_token || (await this.token()); if (!tk) throw new Error("Sign in again first."); await ask("user", { password }, tk, "PUT"); if (s) keep(a.name, a.email, s);
    },
    async newEmail(email) { const tk = await this.token(); if (!tk) throw new Error("Sign in again first."); await ask(`user${back()}`, { email }, tk, "PUT"); },
    async others() { const tk = await this.token(); if (!tk) throw new Error("Sign in again first."); let r; try { r = await fetch(`${base}logout?scope=others`, { method: "POST", headers: { apikey: K.key, Authorization: `Bearer ${tk}` } }); } catch { throw new Error("No internet. Check your connection and try again."); } if (!r.ok) throw new Error("It didn’t work. Try again."); },
    async change(password, s) { const u = await ask("user", { password }, s.access_token, "PUT"); return keep(...who(u, ""), s); },
    async google() {
      if (!on) throw new Error("This part will work once the accounts are connected."); if (!online) throw new Error("Google only works on the online website, not from the folder.");
      if ((await ask("settings", null, null, "GET")).external?.google === false) throw new Error("Google is not switched on yet. Use your email.");
      location.href = `${base}authorize?provider=google&prompt=select_account&redirect_to=${encodeURIComponent(here())}`;
    },
    // Coming back from Google or from a link in an email: the address holds the answer
    async returned() {
      const q = new URLSearchParams(location.hash.slice(1)); if (!on || !(q.has("access_token") || q.has("error_code") || q.has("error"))) return null;
      history.replaceState(null, "", location.pathname + location.search);
      if (!q.has("access_token")) return { bad: q.get("error_code") === "otp_expired" ? "This link is too old. Ask for a new one." : "It didn’t work. Try again." };
      const s = { access_token: q.get("access_token"), refresh_token: q.get("refresh_token"), expires_in: Number(q.get("expires_in")) };
      if (q.get("type") === "recovery") return { s };
      try { keep(...who(await ask("user", null, s.access_token, "GET"), ""), s); return { in: 1 }; } catch (e) { return { bad: e.message }; }
    },
    out() { const a = now(); if (on && a?.token) fetch(`${base}logout?scope=local`, { method: "POST", keepalive: true, headers: { apikey: K.key, Authorization: `Bearer ${a.token}` } }).catch(() => {}); try { localStorage.removeItem("account"); sessionStorage.removeItem("inside"); } catch {} },
  };
})();

// ---------- The page: beside the film, or the whole screen on a phone ----------
(() => {
  const box = document.getElementById("acc"); if (!box) return;
  const root = document.documentElement, bar = document.querySelector(".bar"), calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const el = (tag, cls = "", ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.flat().filter((k) => k !== null && k !== "")); return e; };
  const say = (tag, cls, text) => { const e = el(tag, cls); e.dataset.t = text; e.textContent = t(text); return e; };
  const main = box.querySelector(".accin"); let view = "", shown = false, recovery = null, from = null;
  const kept = { name: "", email: "" }; // what is written stays when going from one side to the other

  function field(id, label, type, auto, hint) {
    const i = el("input"); Object.assign(i, { id, name: id, type, autocomplete: auto, required: true }); i.value = kept[id] || ""; if (type === "email") { i.inputMode = "email"; i.dir = "ltr"; } if (id === "name") i.maxLength = 60;
    const bad = el("p", "accbad"); bad.id = `${id}Bad`; bad.setAttribute("role", "alert"); i.setAttribute("aria-describedby", bad.id);
    const l = say("label", "", label); l.htmlFor = id; const row = el("div", "accrow", i, el("i", "accline")); if (hint) i.dataset.hint = hint, (i.placeholder = t(hint));
    if (type === "password") { const eye = say("button", "acceye", "Show_"); eye.type = "button"; eye.addEventListener("click", () => { const see = i.type === "password"; i.type = see ? "text" : "password"; eye.dataset.t = see ? "Hide_" : "Show_"; eye.textContent = t(eye.dataset.t); i.focus(); }); row.append(eye); }
    i.addEventListener("input", () => { if (id in kept) kept[id] = i.value; tell(i, ""); });
    return el("div", "accfield", l, row, bad);
  }
  const tell = (i, text) => { const p = document.getElementById(`${i.id}Bad`); p.textContent = text ? t(text) : ""; if (text) p.dataset.t = text; else delete p.dataset.t; i.setAttribute("aria-invalid", Boolean(text)); };
  const RIGHT = { name: (v) => (v.trim() ? "" : "Write your name."), email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Write a full email, like name@example.com."), password: (v) => (view === "login" ? (v ? "" : "Write your password.") : v.length >= 8 ? "" : "8 characters at least") };

  function form(fields, button, run) {
    const f = el("form", "accform"), note = el("p", "accbad"), go = say("button", "accgo", button); f.noValidate = true; note.setAttribute("role", "alert"); go.type = "submit"; f.append(...fields, note, go);
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); if (go.disabled) return; const all = [...f.querySelectorAll("input")], wrong = all.filter((i) => { const w = RIGHT[i.id](i.value); tell(i, w); return w; }); note.textContent = ""; if (wrong.length) return wrong[0].focus();
      const V = Object.fromEntries(all.map((i) => [i.id, i.id === "password" ? i.value : i.value.trim()])); go.disabled = true; go.dataset.t = "One moment…"; go.textContent = t("One moment…");
      try { const r = await run(V); if (r === "in") return enter(); mail(r, V.email); } catch (x) { note.dataset.t = x.message; note.textContent = t(x.message); }
      go.disabled = false; go.dataset.t = button; go.textContent = t(button);
    });
    return f;
  }
  const google = () => { const b = el("button", "accgoogle"), note = el("p", "accbad"); b.type = "button"; b.innerHTML = '<svg viewBox="0 0 256 262" aria-hidden="true"><path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"/><path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"/><path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"/><path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"/></svg>'; b.append(say("span", "", "Continue with Google")); note.setAttribute("role", "alert"); b.addEventListener("click", async () => { note.textContent = ""; try { await ACCOUNT.google(); } catch (x) { note.dataset.t = x.message; note.textContent = t(x.message); } }); return [b, note, el("div", "accor", say("span", "", "or"))]; };
  // The two sides: the line under the words slides from one to the other
  const tabs = el("div", "acctabs", ["signup", "login"].map((v) => { const a = say("a", "", v === "signup" ? "Create an account" : "Sign in"); a.href = `#${v}`; a.dataset.v = v; return a; }), el("i", "")), body = el("div", "accbody");
  const rules = el("p", "accrules", [["privacy", "Privacy"], ["terms", "Terms"]].map(([f, w]) => { const a = say("a", "", w); a.href = `${f}.html`; return a; }));
  main.append(tabs, body, rules); if (!ACCOUNT.on) main.append(say("p", "acctrial", "Trial: the accounts are not connected yet. Your password is not checked or kept."));
  const line = () => { const a = tabs.querySelector("[aria-current]"), i = tabs.lastChild; if (a) { i.style.width = `${a.offsetWidth}px`; i.style.transform = `translateX(${a.offsetLeft}px)`; } };

  function swap(kids) { // the old side fades, the new one comes
    const put = () => { body.replaceChildren(...kids.flat()); line(); }; if (!shown || !body.firstChild || calm()) return put();
    body.animate({ opacity: [1, 0] }, { duration: 150, easing: "ease-in", fill: "forwards" }).finished.then((a) => { put(); a.cancel(); body.animate({ opacity: [0, 1], translate: ["0 8px", "0 0"] }, { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" }); });
  }
  function draw(v, bad) {
    view = v; tabs.hidden = !["signup", "login"].includes(v); tabs.querySelectorAll("a").forEach((a) => (a.dataset.v === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    const email = () => field("email", "Email", "email", "email"), note = bad ? [say("p", "accbad top_", bad)] : [];
    if (v === "signup") swap([note, google(), form([field("name", "Name", "text", "name"), email(), field("password", "Password", "password", "new-password", "8 characters at least")], "Create my account", (V) => ACCOUNT.create(V.name, V.email, V.password))]);
    if (v === "login") { const lost = say("a", "acclost", "Forgotten password?"); lost.href = "#forgot"; swap([note, google(), form([email(), field("password", "Password", "password", "current-password"), lost], "Sign in", (V) => ACCOUNT.enter(V.email, V.password))]); }
    if (v === "forgot") swap([say("h2", "", "Forgotten password?"), say("p", "accsay", "Write your email: we send you a link to choose a new password."), note, form([email()], "Send me a link", (V) => ACCOUNT.forgot(V.email)), back()]);
    if (v === "password") swap([say("h2", "", "New password"), form([field("password", "Password", "password", "new-password", "8 characters at least")], "Save the password", (V) => ACCOUNT.change(V.password, recovery))]);
  }
  const back = () => { const a = say("a", "acclost", "Back to sign in"); a.href = "#login"; return a; };
  function mail(kind, email) { view = "mail"; tabs.hidden = true; const text = kind === "mail" ? "We sent a link to {email}. Open it to finish." : "If {email} has an account, a link is on its way.", p = el("p", "accsay"), write = () => (p.textContent = t(text, { email })); write(); document.addEventListener("languagechange", write); swap([say("h2", "", "Check your email"), p, back()]); }

  // Into the dashboard, through the W
  function enter() { history.replaceState(null, "", location.pathname + location.search); document.getElementById("enter").click(); }
  function open(v, bad) {
    draw(v, bad); if (shown) return; shown = true; box.hidden = false; void box.offsetWidth; root.classList.add("acc_"); from = document.activeElement;
    [bar.querySelector("nav"), bar.querySelector(".burger"), document.querySelector(".copy .cta")].forEach((e) => { e.inert = true; }); document.title = `${t(v === "login" ? "Sign in" : "Create an account")} | WebForge`; requestAnimationFrame(line);
    if (matchMedia("(hover:hover)").matches) setTimeout(() => shown && body.querySelector("input")?.focus({ preventScroll: true }), calm() ? 0 : 700);
  }
  function close() {
    if (!shown) return; shown = false; root.classList.remove("acc_"); [bar.querySelector("nav"), bar.querySelector(".burger"), document.querySelector(".copy .cta")].forEach((e) => { e.inert = false; }); document.title = t("WebForge: create your own website"); from?.focus?.({ preventScroll: true });
    setTimeout(() => { if (!shown) box.hidden = true; }, calm() ? 0 : 750);
  }
  const look = () => { if (!document.contains(box)) return; const v = location.hash.slice(1); if (["signup", "login", "forgot"].includes(v)) { if (v !== view || !shown) open(v); } else if (!recovery) close(); };
  addEventListener("hashchange", look);
  box.querySelector(".accback").addEventListener("click", () => { history.pushState(null, "", location.pathname + location.search); recovery = null; close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && shown && document.contains(box)) box.querySelector(".accback").click(); });
  document.addEventListener("languagechange", () => { if (!document.contains(box)) return; box.querySelectorAll("[data-hint]").forEach((i) => { i.placeholder = t(i.dataset.hint); }); line(); });
  addEventListener("resize", line); document.fonts?.ready.then(line);
  // Already logged in: the buttons go straight to the dashboard
  document.querySelectorAll('a[href="#signup"],.login').forEach((a) => a.addEventListener("click", (e) => { if (ACCOUNT.now() && !e.ctrlKey && !e.metaKey) { e.preventDefault(); enter(); } }));
  ACCOUNT.returned().then((r) => { if (!r) return look(); if (r.in) return enter(); if (r.s) { recovery = r.s; return open("password"); } open("login", r.bad); });
})();
