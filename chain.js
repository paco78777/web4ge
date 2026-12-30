// ---------- The chain: a real 3D chain, drawn with WebGL, that turns in space. The jewels hang from it and swing ----------
// One drawing board is shared by every chain of the page; each section copies its picture
const CHAIN3D = (() => {
  let gl = null, cv = null, prog = null, at_ = {}, count = 0, dead = false;
  const VS = "attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform vec4 cam;uniform vec2 half_;varying vec3 vn;varying vec3 vp;void main(){vec4 w=m*vec4(p,1.);vn=mat3(m)*n;vp=w.xyz;float d=cam.x-w.z;gl_Position=vec4(w.x*cam.y/half_.x,(w.y*cam.y+cam.z*d)/half_.y,(d-1200.)/3000.*d*2.-d,d);}";
  const FS = "precision highp float;varying vec3 vn;varying vec3 vp;uniform vec4 cam;uniform vec3 tint;uniform vec3 room;uniform float turn;" +
    "float band(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}" +
    "vec3 sky(vec3 r){float y=r.y,a=atan(r.x,r.z);float v=mix(.05,.5,smoothstep(-.9,.55,y));v=mix(v,.96,smoothstep(.35,.8,y));v=mix(v,.03,band(y,-.16,.12,.07)*.92);v+=band(y,.2,.33,.03)*.55;v+=band(y,-.55,-.34,.06)*.5;v+=.55*band(sin(a*2.+.6),.72,1.2,.07)*band(y,-.5,.85,.1);vec3 c=vec3(v);return mix(c,c*room*1.35,.3+.3*smoothstep(.2,-.7,y));}" +
    "void main(){vec3 n=normalize(vn),v=normalize(vec3(0.,cam.w,cam.x)-vp);vec3 r=reflect(-v,n);vec3 c=sky(r);float f=pow(1.-max(dot(n,v),0.),4.);c=mix(c*tint,vec3(1.),f*.55);vec3 l=normalize(vec3(-.35,.8,.5));c+=pow(max(dot(r,l),0.),70.)*1.3;float far=smoothstep(900.,-1100.,vp.z);c=mix(c,c*.72+room*.2,far*.55);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.92)),1.);}";
  const start = () => {
    if (gl || dead) return !dead; cv = document.createElement("canvas"); gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) { dead = true; return false; }
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { dead = true; return false; } gl.useProgram(prog);
    // One link: a long ring. Its middle line is two straight sides and two half circles; the tube goes around it
    const V = [], I = [], S = 56, T = 14, a = 26, b = 27, r = 12.5; // a: half of the straight side, b: half of the width, r: how thick
    for (let i = 0; i <= S; i++) {
      const t = (i / S) * (4 * a + 2 * Math.PI * b); let x, y, nx, ny; const arc = Math.PI * b;
      if (t < 2 * a) [x, y, nx, ny] = [-a + t, b, 0, 1]; else if (t < 2 * a + arc) { const q = (t - 2 * a) / b; [nx, ny] = [Math.sin(q), Math.cos(q)]; [x, y] = [a + nx * b, ny * b]; } else if (t < 4 * a + arc) [x, y, nx, ny] = [a - (t - 2 * a - arc), -b, 0, -1]; else { const q = (t - 4 * a - arc) / b; [nx, ny] = [-Math.sin(q), -Math.cos(q)]; [x, y] = [-a + nx * b, ny * b]; }
      for (let j = 0; j <= T; j++) { const q = (j / T) * 2 * Math.PI, c = Math.cos(q), s = Math.sin(q); V.push(x + nx * c * r, y + ny * c * r, s * r, nx * c, ny * c, s); if (i < S && j < T) { const k = i * (T + 1) + j; I.push(k, k + T + 1, k + 1, k + 1, k + T + 1, k + T + 2); } }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); count = I.length;
    for (const [k, o] of [["p", 0], ["n", 12]]) { const l = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, o); } for (const k of ["m", "cam", "half_", "tint", "room", "turn"]) at_[k] = gl.getUniformLocation(prog, k);
    gl.enable(gl.DEPTH_TEST); return true;
  };
  // links: [[4 × 4 of each link]]; o: { w, h, cx, cy, D, f, tint, room }
  const draw = (to, links, o) => {
    const w = to.width, h = to.height, c = to.getContext("2d"); if (!start()) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(at_.cam, o.D, o.f, o.h / 2 - o.cy, 0); gl.uniform2f(at_.half_, o.w / 2, o.h / 2); gl.uniform3fv(at_.tint, o.tint); gl.uniform3fv(at_.room, o.room);
    for (const m of links) { gl.uniformMatrix4fv(at_.m, false, m); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); }
    c.clearRect(0, 0, w, h); c.drawImage(cv, 0, 0);
  };
  return { draw };
})();
// k: the helpers of the special sections (scenes.js)
function chainScene(k) {
  const { box, p, live, stage, list, n, W, H, small, card, name, price, turner, tap, touch, around, mod, lim, linkTurn, still, at, said, hot } = k, all = [...list]; while (all.length < 8) all.push(...list);
  const N = all.length, PI2 = Math.PI * 2, R = small ? 520 : 1000, D = 2600, f = 1600, size = small ? 168 : Math.min(290, H * 0.4), front = small ? 210 : Math.max(250, H * 0.4), back = (small ? 90 : (p.top || 40) + 62), lean0 = Math.asin((front - back) / (R * (f / (D - R) + f / (D + R)))), M = small ? 34 : 64, cx = W / 2, cy = front - R * Math.sin(lean0) * (f / (D - R));
  const cv = make("canvas", { className: "s_chain3" }); cv.setAttribute("aria-hidden", "true"); const sharp = live ? Math.min(2, Math.max(1, (devicePixelRatio || 1) * (box.getBoundingClientRect().width / W || document.documentElement.clientWidth / 1440))) : 1; cv.width = Math.round(W * sharp); cv.height = Math.round(H * sharp); cv.style.cssText = `width:${W}px;height:${H}px`; stage.append(cv); const thrift_ = live && typeof SMOOTH !== "undefined" ? SMOOTH.thrift(cv, W, H, sharp) : null;
  const cards = all.map((q, i) => { const e = card(q, i, "s_charm", make("div", { className: "s_swing" }, pic(q.front, small ? "" : t("Image")), soldTag(q))); e.style.width = e.style.height = `${size}px`; return e; }), swings = cards.map((e) => e.firstChild);
  const tell = make("div", { className: "s_mid s_said" }); box.append(tell); const hint = make("p", { className: "s_hint" }, said(p, "span", "Pull the chain")); box.append(hint);
  let turn = null, drift = 0, lean = lean0, aim = 0, yaw = 0, aimYaw = 0, swing = 0, speed = 0, was = null, gold = 0, wantGold = 0, front_ = "", seen = !live, frame = 0, time = 0, over = false;
  const rgb = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c || ""); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255) : [0.92, 0.92, 0.94]; }, room = rgb(p.bg), U = () => turn.u() + drift;
  const spot = (a, y0 = 0, r = R) => { const x = r * Math.sin(a), z = r * Math.cos(a), c = Math.cos(lean), s = Math.sin(lean), y = -z * s + y0 * c, z1 = z * c + y0 * s; return [x, y, z1]; };
  const rounded = (a) => { const Y = [0, Math.cos(lean), Math.sin(lean)], T = [Math.cos(a), Math.sin(a) * Math.sin(lean), -Math.sin(a) * Math.cos(lean)], O = [T[1] * Y[2] - T[2] * Y[1], T[2] * Y[0] - T[0] * Y[2], T[0] * Y[1] - T[1] * Y[0]]; return [T, Y, O]; };
  const paint = () => {
    const u = U(), links = [], k_ = small ? 0.72 : 1.02;
    for (let i = 0; i < M; i++) { const a = ((i - (u * M) / N) / M) * PI2, [T, Y, O] = rounded(a), q = (i % 2 ? 1 : -1) * 0.785, c = Math.cos(q), s = Math.sin(q), Q = [0, 1, 2].map((j) => Y[j] * c + O[j] * s), Z = [0, 1, 2].map((j) => O[j] * c - Y[j] * s), P = spot(a); links.push(new Float32Array([...T.map((v) => v * k_), 0, ...Q.map((v) => v * k_), 0, ...Z.map((v) => v * k_), 0, ...P, 1])); }
    cards.forEach((e, i) => {
      const d = around(i, u, N), a = (d / N) * PI2, P = spot(a), g = f / (D - P[2]), x = cx + P[0] * g, y = cy - P[1] * g, z = (P[2] / R + 1) / 2, s = (g * (D - R)) / f, sw = swing * (0.75 + 0.25 * Math.sin(i * 2.1)) + (live && !still.matches ? Math.sin(time * 1.25 + i * 1.7) * 1.4 : 0);
      const c = Math.cos((sw * Math.PI) / 180), n_ = Math.sin((sw * Math.PI) / 180), J = k_ * 0.52, hang = (small ? 34 : 50); links.push(new Float32Array([n_ * J, -c * J, 0, 0, 0, 0, J, 0, -c * J, -n_ * J, 0, 0, P[0] + n_ * hang * 0.75, P[1] - c * hang * 0.75, P[2] + 6, 1])); // the small ring that holds it
      e.style.transform = `translate(${(x - size / 2).toFixed(1)}px,${(y + (small ? 40 : 62) * s).toFixed(1)}px) scale(${s.toFixed(4)})`; e.style.zIndex = z > 0.5 ? Math.round(60 + z * 100) : Math.round(z * 80); e.style.filter = z < 0.62 ? `brightness(${(0.8 + z * 0.32).toFixed(2)})` : ""; swings[i].style.transform = `rotate(${sw.toFixed(2)}deg) rotateY(${lim((a * 180) / Math.PI * 0.55, -62, 62).toFixed(1)}deg)`;
    });
    const g = gold; CHAIN3D.draw(cv, links, { w: W, h: H, cx, cy, D, f, tint: p.pt?.metal ? rgb(p.pt.metal).map((v) => v * 1.12) : [1 + 0.02 * g, 1 - 0.2 * g, 1 - 0.56 * g], room });
    const now = at(mod(Math.round(u), N) % n); if (!over) say(now);
  };
  const say = (q) => { if (!q || front_ === q.id) return; front_ = q.id; wantGold = q.gold ? 1 : 0; if (!live) gold = wantGold; hot(tell, { product: q.id }); tell.replaceChildren(name(q, "h2", "s_title s_name"), price(q)); if (live && !still.matches) tell.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: "ease-out" }); };
  let last = 0; const loop_ = (now) => {
    frame = 0; if (!box.isConnected) return; if (!seen || document.hidden) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; time += dt;
    if (!still.matches && !over && !box.classList.contains("s_held") && !document.querySelector(".win_.on")) drift += dt * 0.16;
    thrift_?.(dt); const u = U(), v = was === null ? 0 : (u - was) / dt; was = u; speed += ((-v * 26 - swing) * 46 - speed * 4.6) * dt; swing = lim(swing + speed * dt, -38, 38); lean += (lean0 + aim - lean) * Math.min(1, dt * 4); gold += (wantGold - gold) * Math.min(1, dt * 5); paint(); frame = requestAnimationFrame(loop_);
  };
  turn = turner({ box, p, live, loop: true, snap: false, per: small ? 150 : 330, link: 0.0016, put: () => { if (!frame && turn) paint(); } }); k.mine(turn); const step = (by) => turn.go(turn.u() + by); turn.by = (b) => turn.go(turn.u() + (Math.round(U()) + b - U()));
  cards.forEach((e, i) => { tap(e, () => touch(all[i])); if (live) { e.addEventListener("pointerenter", (x) => { if (x.pointerType !== "mouse" || x.buttons) return; over = true; say(all[i]); }); e.addEventListener("pointerleave", () => { over = false; }); } });
  if (live && !still.matches) { const eye = new IntersectionObserver(([s]) => { seen = s.isIntersecting; if (seen && !frame) { last = performance.now(); frame = requestAnimationFrame(loop_); } }); eye.observe(box); document.addEventListener("visibilitychange", () => { if (!document.hidden && seen && !frame && box.isConnected) { last = performance.now(); frame = requestAnimationFrame(loop_); } }); }
  turn.turns = n; turn.start(); paint(); return { near: (i) => { let best = 1e9; for (let j = i; j < N; j += n) { const d = around(j, U(), N); if (Math.abs(d) < Math.abs(best)) best = d; } step(best); }, link: linkTurn(n, () => mod(turn.u(), n), (d, soft) => turn.go(turn.u() + d, soft ? 90 : 1050), (d) => turn.by(d)) };
}
