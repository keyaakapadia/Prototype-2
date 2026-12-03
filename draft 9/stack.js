/* Draft 9 · the stack: eight panes of glass in real perspective, and the dust that drifts off them.
   The panes are canvases placed with CSS matrix3d; the dust is drawn on one canvas in front, with the same matrices,
   so both agree exactly. The camera can stand to the side (the panes recede horizontally, a sinkhole seen from its edge),
   face the stack (the panes register into one picture), or move through it. */
"use strict";
(function () {
const PW = 1.6, PH = 1, GAP = .5, N = 8;

/* ---------- 4×4 matrices, column-major (the same order CSS matrix3d reads) ---------- */
const M = {
  mul(a, b) { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), o = new Float64Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  look(e, c, up = [0, 1, 0]) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; const zl = Math.hypot(...z); z = z.map(v => v / zl);
    let x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]]; const xl = Math.hypot(...x); x = x.map(v => v / xl);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return Float64Array.from([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]);
  },
  model(tx, ty, tz, s) { return Float64Array.from([s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1, 0, tx, ty, tz, 1]); },
  apply(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; }
};
SOM.M = M;

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
SOM.ease = ease; SOM.mix = mix; SOM.clamp = clamp;

class Stack {
  /* opt: res [w, h] of each pane's picture; css [w, h] of each pane element; dust: particles per pane */
  constructor(host, m, opt) {
    this.host = host; this.m = m; this.opt = opt;
    this.cam = {tx: 0, ty: 0, tz: -3.5 * GAP, yaw: .9, pitch: .1, dist: 6, fov: .42, reg: 0, spread: 1, ox: 0, oy: 0, eyeRef: 2.2};
    this.lift = new Float32Array(N); this.dim = new Float32Array(N); this.burst = new Float32Array(N);
    this.focus = -1; this.points = []; this.ready = 0;
    host.classList.add("stack");
    this.layer = document.createElement("div"); this.layer.className = "panes"; host.appendChild(this.layer);
    this.panes = SOM.LAYERS.map((L, i) => {
      const c = document.createElement("canvas"); c.className = "pane"; c.width = opt.res[0]; c.height = opt.res[1];
      c.style.width = opt.css[0] + "px"; c.style.height = opt.css[1] + "px";
      c.dataset.i = i; c.setAttribute("aria-hidden", "true");
      this.layer.appendChild(c); return c;
    });
    this.dust = document.createElement("canvas"); this.dust.className = "dust"; host.appendChild(this.dust);
    this.dctx = this.dust.getContext("2d");
    this.resize();
  }
  /* paint the panes a few at a time, so scrolling stays smooth */
  paint(done) {
    const m = this.m, media = ((window.SOM_MEDIA || {})[m.id] || {}).img || {};
    let i = 0;
    const next = () => {
      if (i >= N) { this.ready = 1; done && done(); return; }
      const k = i, key = SOM.KEYS[k], finish = img => {
        const src = SOM.paintSource(m, k, this.opt.res[0], this.opt.res[1], img);
        let d = SOM.dissolve(src, m.fade[k], m.seed + k, this.opt.dust, k === 7);
        if (img && !d.points.length) { // an image we can't read back (opened from file://): take the dust from the drawing instead
          const p = SOM.dissolve(SOM.paintSource(m, k, 320, 200), m.fade[k], m.seed + k, this.opt.dust, k === 7); d.points = p.points;
        }
        const ctx = this.panes[k].getContext("2d"); ctx.clearRect(0, 0, this.opt.res[0], this.opt.res[1]); ctx.drawImage(d.canvas, 0, 0);
        this.panes[k].classList.toggle("has-image", !!img);
        this.points[k] = d.points.map(([u, v, r, g, b, l], j) => {
          const a = (m.seed * 13 + j * 7919 + k * 31) % 1000 / 1000, an = a * 6.283;
          return {x: (u - .5) * PW, y: (.5 - v) * PH, c: `rgb(${r},${g},${b})`, l, ph: (j * .618) % 1, sp: .05 + ((j * 37) % 100) / 100 * .12,
                  dx: Math.cos(an) * .6, dy: .35 + Math.sin(an) * .5, dz: .4 + a * .8};
        });
        i++; setTimeout(next, 0);
      };
      if (media[key]) { const img = new Image(); img.onload = () => finish(img); img.onerror = () => finish(null); img.src = media[key]; }
      else finish(null);
    };
    next();
  }
  resize() {
    const r = this.host.getBoundingClientRect();
    this.VW = Math.max(1, r.width); this.VH = Math.max(1, r.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.dust.width = Math.round(this.VW * dpr); this.dust.height = Math.round(this.VH * dpr);
    this.dust.style.width = this.VW + "px"; this.dust.style.height = this.VH + "px";
    this.dpr = dpr;
  }
  z(i, c = this.cam) { return -(N - 1 - i) * GAP * c.spread; }
  scaleOf(i, c = this.cam) { return mix(1, (c.eyeRef - this.z(i, c)) / c.eyeRef, c.reg); }
  eye(c = this.cam) { return [c.tx + c.dist * Math.sin(c.yaw) * Math.cos(c.pitch), c.ty + c.dist * Math.sin(c.pitch), c.tz + c.dist * Math.cos(c.yaw) * Math.cos(c.pitch)]; }
  viewProj(c = this.cam) {
    const S = Float64Array.from([this.VW / 2, 0, 0, 0, 0, -this.VH / 2, 0, 0, 0, 0, 1, 0, this.VW / 2 + c.ox, this.VH / 2 + c.oy, 0, 1]);
    const P = M.persp(c.fov, this.VW / this.VH, .05, 100);
    const V = M.look(this.eye(c), [c.tx, c.ty, c.tz]);
    return {SP: M.mul(S, P), V};
  }
  paneMatrix(i, vp, c = this.cam) {
    const s = this.scaleOf(i, c);
    return M.mul(vp.SP, M.mul(vp.V, M.model(0, this.lift[i] * .22, this.z(i, c), s)));
  }
  /* where the pane sits in front of the eye (positive = ahead); used to hide panes the camera has passed */
  depth(i, vp, c = this.cam) { const p = M.apply(M.mul(vp.V, M.model(0, 0, this.z(i, c), 1)), 0, 0, 0); return -p[2]; }
  /* fit the side view: the whole stack inside the box, seen from in front of every pane */
  fit(c, wFrac, hFrac) {
    c.ox = 0; c.oy = 0;
    let lo = .5, hi = 60;
    for (let k = 0; k < 26; k++) { c.dist = (lo + hi) / 2; const b = this.bbox(c); if (b.ok && b.w <= this.VW * wFrac && b.h <= this.VH * hFrac) hi = c.dist; else lo = c.dist; }
    c.dist = hi;
    while (this.eye(c)[2] < .35) c.dist *= 1.06; // stand in front of the front pane, so no pane is seen from behind
    const b = this.bbox(c); c.ox = this.VW / 2 - (b.x0 + b.x1) / 2; c.oy = this.VH / 2 - (b.y0 + b.y1) / 2;
    return c;
  }
  bbox(c) {
    const vp = this.viewProj(c); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ok = true;
    for (let i = 0; i < N; i++) { const pm = this.paneMatrix(i, vp, c);
      for (const [x, y] of [[-PW / 2, -PH / 2], [PW / 2, -PH / 2], [PW / 2, PH / 2], [-PW / 2, PH / 2]]) { const p = M.apply(pm, x, y, 0); if (p[3] <= .01) { ok = false; continue; } const sx = p[0] / p[3], sy = p[1] / p[3]; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); } }
    return {x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, ok};
  }
  /* screen point of a pane's local point, e.g. the middle of its bottom edge, for labels */
  project(i, x, y, vp = this.viewProj()) { const p = M.apply(this.paneMatrix(i, vp), x, y, 0); return p[3] > .01 ? [p[0] / p[3], p[1] / p[3]] : null; }

  place(vp = this.viewProj()) {
    const cw = this.opt.css[0], ch = this.opt.css[1];
    const E = Float64Array.from([PW / cw, 0, 0, 0, 0, -PH / ch, 0, 0, 0, 0, 1, 0, -PW / 2, PH / 2, 0, 1]);
    this.vis = [];
    for (let i = 0; i < N; i++) {
      const el = this.panes[i], d = this.depth(i, vp);
      const near = clamp((d - .12) / .55);
      this.vis[i] = near;
      if (d < .14) { el.style.display = "none"; continue; }
      el.style.display = "";
      const m = M.mul(this.paneMatrix(i, vp), E);
      el.style.transform = "matrix3d(" + Array.from(m, v => +v.toFixed(6)).join(",") + ")";
      const op = near * (1 - this.dim[i] * .78);
      el.style.opacity = op.toFixed(3);
    }
    this.vp = vp;
  }
  drawDust(t, amount = 1) {
    const ctx = this.dctx, dpr = this.dpr, vp = this.vp || this.viewProj();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, this.dust.width, this.dust.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < N; i++) {
      const pts = this.points[i]; if (!pts || !this.vis || !this.vis[i]) continue;
      const pm = this.paneMatrix(i, vp), fade = this.m.fade[i], b = this.burst[i];
      const amp = (.025 + fade * .38) * (1 + b * 4) * amount, vis = this.vis[i] * (1 - this.dim[i] * .8) + b * .6;
      const sz = this.opt.dustSize || 1.4;
      for (let j = 0; j < pts.length; j++) {
        const p = pts[j], life = (t * p.sp + p.ph) % 1, e = life * life;
        const x = p.x + p.dx * e * amp, y = p.y + p.dy * e * amp, z = p.dz * e * amp * (1 + b * 2);
        const q = M.apply(pm, x, y, z); if (q[3] <= .02) continue;
        const a = Math.sin(Math.PI * life) * (.25 + p.l * .75) * vis;
        if (a < .02) continue;
        const s = Math.min(4.5, sz * (.6 + p.l) * Math.min(2.6, 2.4 / q[3]) * (1 + b * .4));
        ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = p.c;
        ctx.fillRect(q[0] / q[3] - s / 2, q[1] / q[3] - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  /* which pane is under a point (screen px in the host): the frontmost one whose quad holds it */
  hit(px, py) {
    const vp = this.vp || this.viewProj();
    for (let i = N - 1; i >= 0; i--) {
      if (!this.vis || !this.vis[i]) continue;
      const pm = this.paneMatrix(i, vp), q = [[-PW / 2, -PH / 2], [PW / 2, -PH / 2], [PW / 2, PH / 2], [-PW / 2, PH / 2]].map(([x, y]) => { const p = M.apply(pm, x, y, 0); return [p[0] / p[3], p[1] / p[3]]; });
      let inside = false;
      for (let a = 0, b = 3; a < 4; b = a++) { const [xa, ya] = q[a], [xb, yb] = q[b]; if ((ya > py) !== (yb > py) && px < (xb - xa) * (py - ya) / (yb - ya) + xa) inside = !inside; }
      if (inside) return i;
    }
    return -1;
  }
  destroy() { this.host.innerHTML = ""; this.host.classList.remove("stack"); }
}
Stack.PW = PW; Stack.PH = PH; Stack.GAP = GAP;
SOM.Stack = Stack;
})();
