// Plays the train video on a canvas, so browsers don't put their video toolbar over it
(() => {
const film = document.createElement("video");
// Phones and tablets get a lighter film (both are in 4:2:0, the only colours phones can play)
const touch = matchMedia("(pointer: coarse)").matches;
film.muted = film.defaultMuted = film.loop = film.playsInline = film.autoplay = true;
for (const name of ["muted", "playsinline", "autoplay"]) film.setAttribute(name, "");
film.preload = "auto";
film.src = touch ? "media/journey-phone.mp4" : "media/journey.mp4";
const canvas = document.getElementById("film");
if (touch) {
  canvas.width = 1600; canvas.height = 900;
  // Some phones only play a video that is in the page: it is there, but too small to be seen
  film.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none";
  film.tabIndex = -1;
  film.setAttribute("aria-hidden", "true");
  document.body.append(film);
}
const paint = canvas.getContext("2d", { alpha: false });
let shown = -1, still = false;
function draw() {
  if (still) return;
  if (film.readyState > 1 && film.currentTime !== shown) {
    shown = film.currentTime;
    paint.drawImage(film, 0, 0, canvas.width, canvas.height);
  }
  if (film.requestVideoFrameCallback) film.requestVideoFrameCallback(draw); else requestAnimationFrame(draw);
}
// People who ask their device for less motion keep the still picture
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const play = () => { if (!still && !document.hidden && film.paused) film.play().catch(() => {}); };
  play();
  // A phone can refuse to start at first (saving battery or data): it is asked again as soon as possible
  for (const name of ["loadeddata", "canplay"]) film.addEventListener(name, play);
  for (const name of ["pageshow", "focus", "touchend", "click"]) addEventListener(name, play, { passive: true });
  document.addEventListener("visibilitychange", play);
  draw();
  addEventListener("filmstop", () => { still = true; film.pause(); }); // the page is about to change (slide.js)
}
})();
