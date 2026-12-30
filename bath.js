// ---------- The bath: the products float on moving water, drawn with WebGL. The mouse makes rings on it, and pulling makes everything drift ----------
const WATER = (() => { // one drawing board for every bath of the page
  let gl = null, cv = null, at_ = {}, dead = false; const names = ["size", "time", "base", "lite", "drops", "wells"];
  const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;uniform vec2 size;uniform float time;uniform vec3 base;uniform vec3 lite;uniform vec3 drops[14];uniform vec4 wells[9];
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float web(vec2 x,float t){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=h2(n+g);o=.5+.42*sin(t+6.2831*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float swell(vec2 q){return sin(q.x*.0052+time*.55)*sin(q.y*.0067-time*.42)*2.2+sin((q.x+q.y)*.0101-time*.8)*.8;}
float rings(vec2 q){float s=0.;for(int i=0;i<14;i++){vec3 d=drops[i];float r=length(q-d.xy),w=r-d.z*190.;s+=sin(w*.105)*exp(-w*w*.0011)*exp(-d.z*1.15)*2.6*step(.0001,d.z);}
for(int i=0;i<9;i++){vec4 d=wells[i];float r=length((q-d.xy)*vec2(1.,1.06))-d.z*.42;s+=sin(r*.13-time*2.1)*exp(-max(r,0.)*.022)*smoothstep(-20.,10.,r)*.42*d.w;}return s;}
float high(vec2 q){return swell(q)+rings(q);}
void main(){vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);q*=1440./size.x*WK;float e=2.5,h=high(q);vec2 g=vec2(high(q+vec2(e,0.))-h,high(q+vec2(0.,e))-h)/e;
vec2 s=q+g*150.;float a=web(s/215.+vec2(time*.03,0.),time*.55),b=web(s/330.+7.3,time*.4);float l=pow(1.-smoothstep(0.,.34,a),3.4)*.5+pow(1.-smoothstep(0.,.42,b),3.2)*.34;
vec3 deep=base*vec3(.86,.8,.82),c=mix(base,deep,.35+.3*sin(q.x*.0021+q.y*.0033+time*.12));c+=l*(lite-c)*.72;vec3 n=normalize(vec3(-g*2.4,1.));float k=pow(max(dot(n,normalize(vec3(-.42,-.6,.68))),0.),34.);c+=k*.55;c-=max(dot(g,vec2(.55,.8)),0.)*.42*vec3(.7,1.,.9);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
  const start = (wk) => {
    if (gl || dead) return !dead; cv = document.createElement("canvas"); gl = cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) { dead = true; return false; }
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS.replace("WK", "wide").replace("uniform float time;", "uniform float time;uniform float wide;"))); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { dead = true; return false; } gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); for (const k of [...names, "wide"]) at_[k] = gl.getUniformLocation(pr, k); return true;
  };
  return { draw(to, o) { // o: { W, time, base, drops: [[x, y, age]], wells: [[x, y, size, 1]] }
    if (!start()) return; const w = to.width, h = to.height; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); const D = new Float32Array(42), Q = new Float32Array(36); o.drops.slice(-14).forEach((d, i) => D.set(d, i * 3)); o.wells.slice(0, 9).forEach((d, i) => Q.set(d, i * 4));
    gl.uniform2f(at_.size, w, h); gl.uniform1f(at_.time, o.time); gl.uniform1f(at_.wide, o.W / 1440); gl.uniform3fv(at_.base, o.base); gl.uniform3fv(at_.lite, o.lite || [1, 1, 1]); gl.uniform3fv(at_.drops, D); gl.uniform4fv(at_.wells, Q); gl.drawArrays(gl.TRIANGLES, 0, 3); to.getContext("2d").drawImage(cv, 0, 0);
  } };
})();
// k: the helpers of the special sections (scenes.js)
function bathScene(k) {
  const { box, p, live, stage, list, n, W, H, small, card, name, price, turner, tap, touch, around, mod, lim, linkTurn, still, at, said, hot } = k, all = [...list]; while (all.length < (small ? 5 : 9)) all.push(...list);
  const N = all.length, size = small ? 150 : Math.min(262, (H - (p.top || 0)) * 0.42), step_ = Math.max(small ? 100 : 192, (W + size * 1.3) / N), L = N * step_, top_ = (small ? 62 : p.top || 0) + size * 0.5, low_ = H - (small ? 128 : 100) - size * 0.46;
  // Where each product floats: thrown at random on the water, never on top of another one. The same shop always gets the same places
  const spots = (() => { let k_ = 11.7; const rnd = () => { k_ += 1; const v = Math.sin(k_ * 127.1 + N * 3.7) * 43758.5453; return v - Math.floor(v); }; let far = size * 1.35; for (let go = 0; go < 900; go++, far *= 0.997) { const l = []; for (let i = 0; i < N; i++) for (let j = 0; j < 40; j++) { const x = rnd() * L, y = top_ + rnd() * Math.max(1, low_ - top_); if (l.every((o) => { const d = Math.abs(o.x - x); return Math.hypot(Math.min(d, L - d), o.y - y) > far; })) { l.push({ x, y }); break; } } if (l.length === N) return l.sort((a, b) => a.x - b.x).map((o) => ({ at: o.x / step_, y: o.y, s: 0.8 + rnd() * 0.3, r: rnd() * 74 - 37, a: rnd() * 6.28, b: rnd() * 6.28 })); } return all.map((_, i) => ({ at: i, y: i % 2 ? top_ : low_, s: 0.85, r: 0, a: i, b: i })); })();
  const cv = make("canvas", { className: "s_water" }); cv.setAttribute("aria-hidden", "true"); const q_ = live ? 0.8 : 0.55; cv.width = Math.round(W * q_); cv.height = Math.round(H * q_); cv.style.cssText = `width:${W}px;height:${H}px`; stage.append(cv); const thrift_ = live && typeof SMOOTH !== "undefined" ? SMOOTH.thrift(cv, W, H, q_) : null;
  const cards = all.map((q, i) => { const e = card(q, i, "s_float", make("div", { className: "s_bob" }, pic(q.front, small ? "" : t("Image")), soldTag(q))); e.style.width = e.style.height = `${size}px`; return e; }), bobs = cards.map((e) => e.firstChild);
  const tell = make("div", { className: "s_said s_label_" }); box.append(tell, make("p", { className: "s_hint" }, said(p, "span", "Pull the water")));
  let turn = null, drift = 0, time = 4, last = 0, frame = 0, seen = !live, front_ = "", over = false, was = 0, drops = [], lastDrop = 0;
  const m = /^#([0-9a-f]{6})$/i.exec(p.bg || ""), base = m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255) : [0.95, 0.66, 0.58], l_ = /^#([0-9a-f]{6})$/i.exec(p.pt?.light || ""), lite = l_ ? [0, 2, 4].map((i) => parseInt(l_[1].slice(i, i + 2), 16) / 255) : [1, 1, 1], U = () => turn.u() + drift;
  const say = (q) => { if (!q || front_ === q.id) return; front_ = q.id; hot(tell, { product: q.id }); tell.replaceChildren(name(q, "h2", "s_title s_name"), price(q)); if (live && !still.matches) tell.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 630, easing: "ease-out" }); };
  const paint = () => {
    const u = U(), wells = []; let best = 1e9, first = 0; cards.forEach((e, i) => {
      const o = spots[i], x = W / 2 + around(o.at, u, N) * step_ + Math.sin(time * 0.31 + o.a) * size * 0.09, y = o.y + Math.sin(time * 0.43 + o.b) * size * 0.08, s = o.s; if (x < -size * 0.75 || x > W + size * 0.75) { e.style.visibility = "hidden"; return; }
      const c = Math.abs(x - W / 2) + Math.abs(y - H / 2) * 0.3; if (c < best) { best = c; first = i; }
      e.style.visibility = ""; e.style.transform = `translate(${(x - size / 2).toFixed(1)}px,${(y - size / 2).toFixed(1)}px) scale(${s.toFixed(3)})`; e.style.zIndex = 20 + i; bobs[i].style.transform = `rotate(${(o.r + Math.sin(time * 0.27 + o.b) * 5).toFixed(2)}deg)`; wells.push([x, y, size * s, 1]);
    });
    wells.sort((a, b) => Math.abs(a[0] - W / 2) - Math.abs(b[0] - W / 2)); WATER.draw(cv, { W, time, base, lite, drops: drops.map(([x, y, z]) => [x, y, Math.max(0.0002, time - z)]), wells }); if (!over) say(all[first]);
  };
  const loop_ = (now) => { frame = 0; if (!box.isConnected || !seen || document.hidden) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; time += dt; thrift_?.(dt); if (!over && !box.classList.contains("s_held") && !document.querySelector(".win_.on")) drift += dt * 0.07; drops = drops.filter((d) => time - d[2] < 4.5); paint(); frame = requestAnimationFrame(loop_); };
  turn = turner({ box, p, live, loop: true, snap: false, per: step_, link: 0.0016, put: () => { if (!frame && turn) paint(); } }); k.mine(turn); turn.by = (b) => turn.go(turn.u() + (Math.round(U()) + b - U()));
  cards.forEach((e, i) => { tap(e, () => touch(all[i])); if (live) { e.addEventListener("pointerenter", (x) => { if (x.pointerType !== "mouse" || x.buttons) return; over = true; say(all[i]); }); e.addEventListener("pointerleave", () => { over = false; }); } });
  if (live && !still.matches) {
    const drop = (e, far) => { const r = box.getBoundingClientRect(), z = r.width / W, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, l = drops.at(-1); if (far && l && (time - lastDrop < 0.13 || Math.hypot(x - l[0], y - l[1]) < 46)) return; lastDrop = time; drops.push([x, y, time]); if (drops.length > 14) drops.shift(); }; box.addEventListener("pointermove", (e) => drop(e, true)); box.addEventListener("pointerdown", (e) => drop(e, false));
    const go = () => { if (!frame && seen && box.isConnected) { last = performance.now(); frame = requestAnimationFrame(loop_); } }, eye = new IntersectionObserver(([s]) => { seen = s.isIntersecting; go(); }); eye.observe(box); document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });
  }
  if (!live) time = 9; turn.turns = n; turn.start(); paint(); return { near: (i) => { let best = 1e9; for (let j = i; j < N; j += n) { const d = around(spots[j].at, U(), N); if (Math.abs(d) < Math.abs(best)) best = d; } turn.go(turn.u() + best); }, link: linkTurn(n, () => mod(turn.u(), n), (d, soft) => turn.go(turn.u() + d, soft ? 90 : 1050), (d) => turn.by(d)) };
}
