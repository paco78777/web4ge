// The last word of the headline rolls: change the words in index.html
const words = [...document.querySelectorAll("#roll > span")];
let at = 0;
function roll() {
  words.forEach((w) => w.classList.remove("gone"));
  words[at].classList.replace("now", "gone");
  at = (at + 1) % words.length;
  words[at].classList.add("now");
}
// People who ask their device for less motion get a still page
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const rolling = setInterval(roll, 2600);
  addEventListener("leaving", () => clearInterval(rolling)); // the page is about to change (slide.js)
}
