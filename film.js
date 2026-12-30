// The train video behind the welcome page.
// The browser shows it itself (no copy on a canvas): this is the smoothest way on a computer and on a phone.
(() => {
const film = document.getElementById("film");
// People who ask their device for less motion keep the still picture
if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
const small = matchMedia("(pointer: coarse), (max-width: 860px)").matches; // phones and tablets get a lighter film
const file = small ? "media/journey-phone.mp4" : "media/journey.mp4";
let still = false;
film.muted = film.defaultMuted = true;
film.disablePictureInPicture = film.disableRemotePlayback = true;
const play = () => { if (!still && !document.hidden && film.paused && film.src) film.play().catch(() => {}); };
film.addEventListener("playing", () => film.classList.add("on")); // the still picture stays until the film really moves
// A phone can refuse to start at first (saving battery or data): it is asked again as soon as possible
for (const name of ["loadeddata", "canplay"]) film.addEventListener(name, play);
for (const name of ["pageshow", "focus", "touchend", "click"]) addEventListener(name, play, { passive: true });
document.addEventListener("visibilitychange", play);
addEventListener("filmstop", () => { still = true; film.pause(); }); // the page is about to change (slide.js)
const start = (src) => { if (still) return; film.src = src; play(); };
// Online, the whole film arrives first: it never stops in the middle to wait for the internet
if (/^https?:$/.test(location.protocol))
  fetch(file).then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => start(URL.createObjectURL(b))).catch(() => start(file));
else start(file);
})();
