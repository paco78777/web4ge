// The background of the first page: a sun made of dots, that rises and breathes, and follows the mouse a little.
// The screen draws it itself (a few lines of WebGL): there is no picture and no video to wait for.
(() => {
  const box = document.getElementById("glow"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, G = box.getContext("webgl", { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: "low-power" }); if (!G) return; // the colours of home.css stay
  const LOOK = `precision highp float;uniform vec2 S,C,M;uniform float T,Z,R,D,A;
float wave(vec2 p){return sin(p.x*1.7+T*.23)*sin(p.y*2.1-T*.19)+.6*sin((p.x+p.y)*2.6+T*.31);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y),id=floor(px/Z)+.5,at=id*Z/S.y,c=C/S.y;
  float d=length((at-c)*vec2(1.,1.06)),w=wave(at*2.2);
  float sun=smoothstep(R*1.12,R*.70,d+w*.010),halo=exp(-max(d-R*.8,0.)*(3.3+w*.35)/R*.62);
  float near=exp(-pow(length(at-M/S.y)*4.6,2.))*A;
  float f=clamp(halo*(.62+w*.05)+sun*.6+near*.24+.045+w*.028,0.,1.);
  vec3 wall=mix(vec3(.498,.353,.867),vec3(.722,.627,.969),D>1.5?smoothstep(.30,.92,at.y):smoothstep(.12,1.05,length((vec2(D>.5?S.x/S.y-at.x:at.x,1.-at.y))*vec2(.62,1.))));
  wall=mix(wall,vec3(.50,.35,.87),.60*smoothstep(.21,0.,at.y)); // a little darker behind the menu, so that it is easy to read
  vec3 soft=mix(wall,vec3(.86,.76,1.),halo*.62);soft=mix(soft,vec3(.965,.92,1.),sun*.90);
  vec2 q=abs(fract(px/Z)-.5);float r=.09+.40*f,spot=1.-smoothstep(r-.7/Z,r+.7/Z,length(q));
  vec3 ink=mix(wall*1.08+vec3(.05),vec3(.93,.87,1.),clamp(f*1.5,0.,1.));ink=mix(ink,vec3(1.,.995,1.),sun);
  gl_FragColor=vec4(mix(soft,ink,spot*(.35+.65*f)),1.);}`;
  const part = (kind, text) => { const s = G.createShader(kind); G.shaderSource(s, text); G.compileShader(s); G.attachShader(P, s); }, P = G.createProgram();
  part(G.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"); part(G.FRAGMENT_SHADER, LOOK); G.linkProgram(P); if (!G.getProgramParameter(P, G.LINK_STATUS)) return;
  G.useProgram(P); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.vertexAttribPointer(G.getAttribLocation(P, "p"), 2, G.FLOAT, false, 0, 0);
  const U = Object.fromEntries([..."SCMTZRDA"].map((n) => [n, G.getUniformLocation(P, n)]));
  let W = 0, H = 0, k = 1, still = false, asked = 0, born = 0, mouse = [0, 0], seen = [0, 0], wish = 0, power = 0, before = 0, less = 1, slow = 0, seenFrames = 0, odd = false, frozen = false, now_ = false;
  function size() { k = Math.min(devicePixelRatio || 1, 1.5) * less; W = Math.round(box.clientWidth * k); H = Math.round(box.clientHeight * k); if (box.width !== W || box.height !== H) { box.width = W; box.height = H; G.viewport(0, 0, W, H); return true; } }
  function draw(now) {
    asked = 0; if (still) return; born ||= now;
    // Once the sun is up it moves slowly: every second picture is enough
    if (!now_ && now - born > 3000 && (odd = !odd) && !wish) return go();
    // A computer that cannot follow gets a lighter picture, then a still one: the page itself always stays smooth
    if (!calm && ++seenFrames > 4 && now - before < 1000) { slow += now - before > (now - born > 3000 ? 70 : 45) ? 1 : -slow / 8; if (slow > 7) { slow = 0; seenFrames = 0; if (less > 0.5) { less *= 0.6; size(); } else frozen = true; } }
    const t = (now - born) / 1000, dt = Math.min(now - before, 60); before = now;
    const up = calm || frozen ? 1 : 1 - (1 - Math.min(t / 2.6, 1)) ** 4, rtl = document.documentElement.dir === "rtl", tall = W < H, far = 1 - Math.exp(-dt / 260), breath = calm ? 0 : Math.sin(t * 0.55);
    seen = seen.map((v, i) => v + (mouse[i] - v) * far); power += (wish - power) * far;
    // On a wide screen the sun rises on the other side of the words; on a tall one it is half a circle at the bottom, under them
    const x = tall ? 0.5 : rtl ? 0.26 : 0.74, y = tall ? 1.03 : 1.06, R = tall ? Math.min(W * 0.46 / H, 0.34) : Math.min(0.52, W * 0.24 / H), lean = power * 0.02;
    G.uniform2f(U.S, W, H); G.uniform2f(U.C, W * x + (seen[0] * k - W * x) * lean, H * (y + (1 - up) * (tall ? 0.34 : 0.5) + breath * 0.008) + (seen[1] * k - H * y) * lean); G.uniform2f(U.M, seen[0] * k, seen[1] * k);
    G.uniform1f(U.T, calm ? 3 : t + 3); G.uniform1f(U.Z, (innerWidth < 700 ? 8 : Math.max(9, innerWidth / 150)) * k); G.uniform1f(U.R, R * (0.75 + 0.25 * up) * (1 + breath * 0.022)); G.uniform1f(U.D, tall ? 2 : rtl ? 1 : 0); G.uniform1f(U.A, power);
    G.drawArrays(G.TRIANGLES, 0, 3); box.classList.add("on"); if (!calm && !frozen) go();
  }
  const go = () => { if (!asked && !still && !document.hidden) asked = requestAnimationFrame(draw); };
  size(); go(); addEventListener("resize", () => { if (!size() || still) return go(); cancelAnimationFrame(asked); now_ = true; draw(performance.now()); now_ = false; }); // a new size empties the picture: it is drawn again at once
  document.addEventListener("visibilitychange", go); document.addEventListener("languagechange", go);
  if (matchMedia("(hover: hover)").matches && !calm) { addEventListener("pointermove", (e) => { if (!wish && power < 0.05) seen = [e.clientX, e.clientY]; mouse = [e.clientX, e.clientY]; wish = 1; }, { passive: true }); document.documentElement.addEventListener("pointerleave", () => { wish = 0; }); }
  box.addEventListener("webglcontextlost", () => { still = true; box.classList.remove("on"); }); // the colours of home.css come back
  addEventListener("filmstop", () => { still = true; }); // the page is about to change (slide.js)
})();
