// Plays the train video on a canvas, so browsers don't put their video toolbar over it
(() => {
const film = document.createElement("video");
film.src = "media/journey.mp4";
film.muted = film.loop = film.playsInline = true;
const canvas = document.getElementById("film");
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
  const play = () => film.play().catch(() => {});
  play();
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !still) play(); });
  draw();
  addEventListener("freeze", () => { still = true; film.pause(); }); // the page is about to change (slide.js)
}
})();
