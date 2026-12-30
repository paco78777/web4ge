// Edit the questions and suggestions here. "Other" is added to each one.
// Translations are in lang.js.
const questions = [
  { key: "heard", text: "Where did you hear about us?",
    options: ["Instagram", "Facebook", "TikTok", "Google search", "A friend or family", "School or work"] },
  { key: "goal", text: "What’s your main goal?",
    options: ["Start my first business", "Bring my existing shop online", "Earn extra money", "Sell something I make", "Build a shop for a client", "Just looking around"] },
  { key: "sells", text: "What do you want to sell?",
    options: ["Clothes and shoes", "Food and drinks", "Crafts and home", "Beauty products", "Electronics", "I don’t know yet"] },
  { key: "sellsNow", text: "Where do you sell today?",
    options: ["Nowhere yet", "Instagram or Facebook", "A physical shop", "Markets and fairs", "WhatsApp", "Another website"] },
  { key: "when", text: "When do you want to open?",
    options: ["Today", "This week", "This month", "In a few months", "No date yet"] },
];

const $ = (id) => document.getElementById(id);
const answers = {}; // { key: { choice, other } }
let step = 0;

function draw(focus) {
  const q = questions[step];
  const a = answers[q.key] || {};
  $("count").textContent = t("Question {n} of {m}", { n: step + 1, m: questions.length });
  $("q").textContent = t(q.text);
  $("options").innerHTML =
    q.options.map((o) => `<label class="opt"><input type="radio" name="a" value="${o}"><span>${t(o)}</span></label>`).join("") +
    `<label class="opt other"><input type="radio" name="a" value="other"><span>${t("Other")}</span>
     <input type="text" id="other" maxlength="120" placeholder="${t("Type your answer")}" aria-label="${t("Type your answer")}" hidden></label>`;
  const picked = a.choice && [...document.getElementsByName("a")].find((r) => r.value === a.choice);
  if (picked) picked.checked = true;
  $("other").value = a.other || "";
  $("other").hidden = a.choice !== "other";
  $("back").textContent = t(step ? "Back" : "Cancel");
  $("next").textContent = t(step === questions.length - 1 ? "Finish" : "Continue");
  $("error").textContent = "";
  drawStops();
  if (focus) $("q").focus();
}
const answered = (q) => {
  const a = answers[q.key];
  return a && (a.choice !== "other" || a.other.trim());
};
function drawStops() {
  document.querySelectorAll(".stops li").forEach((li, i) => {
    li.classList.toggle("on", !!answered(questions[i]));
    li.classList.toggle("here", i === step);
  });
}
function read() {
  const r = document.querySelector("[name=a]:checked");
  if (r) answers[questions[step].key] = { choice: r.value, other: $("other").value };
  drawStops();
}

$("options").addEventListener("change", (e) => {
  if (e.target.type === "radio") {
    $("other").hidden = e.target.value !== "other";
    if (e.target.value === "other") $("other").focus();
  }
  $("error").textContent = "";
  read();
});
$("options").addEventListener("input", () => { $("error").textContent = ""; read(); });

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (document.documentElement.classList.contains("closing")) return;
  read();
  const q = questions[step];
  if (!answered(q)) {
    const other = answers[q.key];
    $("error").textContent = t(other ? "Type your answer to continue." : "Choose an answer to continue.");
    (other ? $("other") : document.querySelector("[name=a]")).focus();
    return;
  }
  if (step < questions.length - 1) { step++; draw(true); } else finish();
});
$("back").addEventListener("click", () => {
  if (!step) { location.href = "index.html"; return; }
  read(); step--; draw(true);
});

function finish() {
  const plain = {};
  for (const q of questions) {
    const a = answers[q.key];
    plain[q.key] = a.choice === "other" ? a.other.trim() : a.choice;
  }
  let shop = {};
  try { shop = JSON.parse(localStorage.getItem("myShop")) || {}; } catch {}
  shop.answers = plain;
  try { localStorage.setItem("myShop", JSON.stringify(shop)); sessionStorage.setItem("welcome", "1"); } catch {}
  document.activeElement.blur();
  document.documentElement.classList.add("closing");
  $("status").textContent = t("Welcome. Opening your dashboard.");
  setTimeout(() => location.replace("dashboard.html"), 2900);
}
draw();
