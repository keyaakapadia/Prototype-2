/* Draft 9 · the painters.
   Until a pane has its own image (img/<id>/<pane>.png, from the ChatGPT prompts), it draws itself from the memory:
   the place as a vague line drawing, the hour as light, the weather as particles, the people as figures,
   the sound as ripples, the senses as wisps and grain, the feeling as coloured light, the second as one sharp detail.
   Everything is drawn as light on black, so the panes add up when they are stacked. */
"use strict";
(function () {
const {rgba, rand, EMOTIONS, WHEN_X} = SOM;
const TAU = Math.PI * 2;

function kit(ctx, W, H, seed) {
  const r = rand(seed);
  const X = x => x * W, Y = y => y * H, S = v => v * H;
  const k = {ctx, W, H, r, X, Y, S,
    line(x1, y1, x2, y2, w, c) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, S(w)); ctx.beginPath(); ctx.moveTo(X(x1), Y(y1)); ctx.lineTo(X(x2), Y(y2)); ctx.stroke(); },
    rect(x, y, w, h, c, fill) { if (fill) { ctx.fillStyle = c; ctx.fillRect(X(x), Y(y), X(w), Y(h)); } else { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, S(.0018)); ctx.strokeRect(X(x), Y(y), X(w), Y(h)); } },
    poly(pts, c, fill, w = .002) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); if (fill) { ctx.fillStyle = c; ctx.fill(); } else { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, S(w)); ctx.stroke(); } },
    circle(x, y, rad, c, fill, w = .002) { ctx.beginPath(); ctx.arc(X(x), Y(y), S(rad), 0, TAU); if (fill) { ctx.fillStyle = c; ctx.fill(); } else { ctx.strokeStyle = c; ctx.lineWidth = S(w); ctx.stroke(); } },
    glow(x, y, rad, hex, a) { const g = ctx.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), S(rad)); g.addColorStop(0, rgba(hex, a)); g.addColorStop(.45, rgba(hex, a * .35)); g.addColorStop(1, rgba(hex, 0)); ctx.fillStyle = g; ctx.fillRect(X(x) - S(rad), Y(y) - S(rad), S(rad) * 2, S(rad) * 2); },
    text(s, x, y, size, c, align = "center", font = "500 %px ui-monospace, 'SF Mono', Menlo, monospace") { ctx.fillStyle = c; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.font = font.replace("%", Math.round(S(size))); ctx.fillText(s, X(x), Y(y)); },
    serif(s, x, y, size, c, align = "center") { k.text(s, x, y, size, c, align, "italic 400 %px 'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif"); }
  };
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  return k;
}

/* ---------- 1 · the place: a vague line drawing, like the back of a memory ---------- */
const GROUND = .84;
function persp(k, vx, vy, c) { // floor and ceiling lines running to one vanishing point
  for (let i = 0; i <= 10; i++) { const x = i / 10; k.line(x, 1, vx + (x - vx) * .12, vy + (1 - vy) * .12, .0016, c); }
}
function building(k, x, w, top, c, win, lit) {
  k.rect(x, top, w, GROUND - top, c);
  if (!win) return;
  for (let yy = top + .03; yy < GROUND - .05; yy += .055) for (let xx = x + .012; xx < x + w - .02; xx += .028) {
    k.rect(xx, yy, .012, .026, k.r() < lit ? lit > .5 ? c : c.replace(/[\d.]+\)$/, ".9)") : c.replace(/[\d.]+\)$/, ".12)"), k.r() < lit);
  }
}
function tree(k, x, y, len, ang, depth, c) {
  if (depth === 0 || len < .006) return;
  const x2 = x + Math.cos(ang) * len * .62, y2 = y - Math.sin(ang) * len;
  k.line(x, y, x2, y2, .0012 + depth * .0008, c);
  tree(k, x2, y2, len * .72, ang + .45 + k.r() * .2, depth - 1, c);
  tree(k, x2, y2, len * .7, ang - .42 - k.r() * .2, depth - 1, c);
}
function arch(k, x, y, w, h, c) { const {ctx, X, Y} = k; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(X(x), Y(y + h)); ctx.lineTo(X(x), Y(y + w / 2 * 1.6)); ctx.ellipse(X(x + w / 2), Y(y + w / 2 * 1.6), X(w / 2), Y(w / 2 * 1.6), 0, Math.PI, 0); ctx.lineTo(X(x + w), Y(y + h)); ctx.stroke(); }
function windowGrid(k, x, y, w, h, c, bars = 3) { k.rect(x, y, w, h, c); for (let i = 1; i < bars; i++) { k.line(x + w * i / bars, y, x + w * i / bars, y + h, .0012, c); k.line(x, y + h * i / bars, x + w, y + h * i / bars, .0012, c); } }
function dots(k, pts, rad, c) { pts.forEach(([x, y]) => k.circle(x, y, rad, c, true)); }
function stringLights(k, x1, y1, x2, y2, sag, n, hex, a) { for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag; k.glow(x, y, .018, hex, a); k.circle(x, y, .0035, rgba(hex, .9), true); } }

const SCENES = {
  courtyard(k, c, m) {
    k.line(0, GROUND, 1, GROUND, .002, c);
    for (let i = 0; i < 9; i++) k.line(.1 + i * .1, GROUND, -.2 + i * .175, 1, .0012, c);
    k.rect(.18, .22, .64, GROUND - .22, c); arch(k, .42, .4, .16, GROUND - .4, c);
    windowGrid(k, .24, .36, .1, .16, c); windowGrid(k, .66, .36, .1, .16, c);
    stringLights(k, .4, .4, .6, .4, .05, 12, "#ff9d2e", .35);
    k.line(.06, .1, .06, .62, .0015, c); k.line(.16, .1, .16, .62, .0015, c); k.rect(.04, .62, .14, .025, c, true); // jhoola
    k.poly([[.73, GROUND], [.75, .74], [.81, .74], [.83, GROUND]], c); k.glow(.78, .68, .05, "#5fd38a", .3); // tulsi
  },
  corridor(k, c) {
    const vx = .5, vy = .45; persp(k, vx, vy, c.replace(/[\d.]+\)$/, ".25)"));
    k.rect(.38, .32, .24, .27, c);
    for (let i = 0; i < 4; i++) { const t = .35 + i * .16; const x1 = vx - (vx - 0) * t, x2 = vx + (1 - vx) * t; const top = vy - .35 * t, bot = vy + .45 * t;
      k.line(x1 + .02 * t, top + .08 * t, x1 + .02 * t, bot, .0015, c); k.line(x1 + .1 * t, top + .1 * t, x1 + .1 * t, bot - .02 * t, .0015, c);
      k.line(x2 - .02 * t, top + .08 * t, x2 - .02 * t, bot, .0015, c); k.glow(.5, top, .03 + .02 * t, "#fff1c4", .25); }
    k.poly([[.66, .25], [.82, .18], [.82, .9], [.66, .8]], c); k.rect(.66, .79, .14, .012, "rgba(255,230,160,.8)", true);
  },
  street(k, c) {
    const vx = .55, vy = .5;
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 5; i++) { const t = 1 - i * .17, x = vx + s * .5 * t, top = vy - .42 * t;
      k.poly([[x, top], [x - s * .14 * t, top + .05 * t], [x - s * .14 * t, vy + .35 * t], [x, vy + .42 * t]], c);
      for (let yy = 0; yy < 5; yy++) k.rect(x - s * (.03 + .06 * (yy % 2)) * t - .01 * t, top + (.08 + yy * .07) * t, .016 * t, .03 * t, c, k.r() < .4); }
    k.line(0, .95, vx, vy, .0015, c); k.line(1, .95, vx, vy, .0015, c);
    for (let i = 0; i < 7; i++) k.rect(.32 + i * .05, .86, .03, .02, c, true);
    k.line(.2, GROUND, .2, .42, .002, c); k.glow(.2, .42, .05, "#ffcf7a", .4);
  },
  park(k, c) {
    k.line(0, .78, 1, .78, .0015, c);
    k.rect(.4, .28, .2, .5, c); arch(k, .455, .42, .09, .36, c); k.rect(.39, .26, .22, .03, c);
    [.1, .24, .76, .9].forEach((x, i) => tree(k, x, .78, .22 + (i % 2) * .04, Math.PI / 2, 6, c));
    [.3, .7].forEach(x => { k.line(x, .78, x, .5, .002, c); k.glow(x, .5, .05, "#ffc76b", .5); });
    k.poly([[.42, 1], [.48, .78], [.52, .78], [.58, 1]], c);
  },
  terrace(k, c) {
    building(k, .02, .14, .3, c, true, .08); building(k, .2, .1, .4, c, true, .08); building(k, .8, .16, .25, c, true, .08);
    k.line(0, .7, 1, .7, .003, c); k.line(0, .76, 1, .76, .002, c);
    k.rect(.62, .46, .1, .24, c); k.circle(.67, .46, .05, c); k.rect(.36, .52, .08, .18, c);
    for (let i = 0; i < 16; i++) { const x = .03 + i * .062; k.glow(x, .69, .028, "#ffb347", .55); k.circle(x, .69, .004, "rgba(255,210,120,1)", true); }
  },
  cafe(k, c) {
    k.line(0, .62, 1, .62, .002, c); k.line(0, .66, 1, .66, .0015, c);
    for (let i = 0; i < 6; i++) { const x = .08 + i * .15; k.rect(x, .4, .1, .18, c); k.rect(x + .01, .41, .08, .15, "rgba(120,170,255,.35)", true); k.line(x + .05, .58, x + .05, .62, .002, c); k.rect(x + .02, .74, .06, .02, c); }
    k.rect(.04, .06, .18, .012, "rgba(220,255,240,.9)", true); k.glow(.13, .07, .12, "#dfffee", .3);
    k.poly([[.86, .1], [.9, .1], [.93, .9], [.84, .9]], c);
  },
  airport(k, c) {
    for (let i = 0; i <= 12; i++) k.line(i / 12, .16, i / 12, GROUND, .0016, c);
    k.line(0, .16, 1, .16, .002, c); k.line(0, .48, 1, .48, .0012, c);
    for (let i = 0; i < 40; i++) k.circle(.02 + (i % 20) * .05, .05 + Math.floor(i / 20) * .05, .004, "rgba(255,214,120,.7)", true);
    k.poly([[.58, .4], [.8, .36], [.86, .37], [.8, .39], [.66, .41]], c, true); k.poly([[.7, .38], [.74, .3], [.76, .3], [.74, .38]], c, true);
    for (let i = 0; i < 4; i++) k.rect(.06 + i * .1, .66, .07, .12, c);
  },
  train(k, c) {
    k.line(0, .14, 1, .14, .002, c); k.line(0, .86, 1, .86, .002, c);
    for (let i = 0; i < 3; i++) k.rect(.06 + i * .22, .26, .14, .2, c);
    k.rect(.72, .18, .22, .68, c); for (let i = 0; i < 26; i++) { const x = .74 + k.r() * .18, y = .2 + k.r() * .6; k.line(x, y, x - .01, y + .05, .0012, "rgba(170,210,255,.6)"); }
    for (let i = 0; i < 7; i++) { const x = .06 + i * .1; k.line(x, .14, x, .2, .001, c); k.circle(x, .215, .014, c); }
    k.line(.68, .14, .68, .86, .003, c);
  },
  scooter(k, c) {
    const vx = .5, vy = .46;
    k.line(.08, 1, vx, vy, .0016, c); k.line(.92, 1, vx, vy, .0016, c);
    [.1, .22, .78, .88].forEach((x, i) => tree(k, x, .62 + (i % 2) * .04, .16, Math.PI / 2, 5, c));
    k.rect(.66, .5, .07, .1, c); k.text("MILK", .695, .53, .018, c);
    const {ctx, X, Y} = k; ctx.strokeStyle = c; ctx.lineWidth = k.S(.008); ctx.beginPath(); ctx.moveTo(X(.2), Y(.98)); ctx.quadraticCurveTo(X(.5), Y(.8), X(.8), Y(.98)); ctx.stroke();
    k.circle(.5, .88, .04, c); k.glow(.5, .88, .06, "#fff2c0", .3);
  },
  market(k, c) {
    for (let i = 0; i < 8; i++) k.line(.05 + i * .13, .06, .5, .3, .0012, c);
    k.poly([[0, .3], [.5, .06], [1, .3]], c);
    for (let i = 0; i < 5; i++) { const x = .04 + i * .2; k.poly([[x, .52], [x + .08, .44], [x + .16, .52]], c); k.rect(x, .52, .16, .26, c);
      for (let j = 0; j < 4; j++) for (let q = 0; q <= j; q++) k.circle(x + .08 - j * .012 + q * .024, .66 + j * .022, .009, ["rgba(255,170,60,.7)", "rgba(255,90,80,.7)", "rgba(120,220,90,.7)"][i % 3], true); }
    k.circle(.92, .36, .04, c); k.line(.88, .36, .96, .36, .0012, c);
  },
  studio(k, c) {
    k.line(0, .72, 1, .72, .002, c); k.rect(.3, .04, .4, .06, c);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = .14 + i * .15, y = .2 + j * .22; k.rect(x, y, .12, .18, c); k.rect(x + .01, y + .01, .1, .16, ["rgba(255,80,80,.35)", "rgba(255,255,255,.25)", "rgba(40,40,40,.4)"][(i + j) % 3], true); k.circle(x + .06, y + .005, .004, "rgba(255,80,80,.9)", true); }
    for (let i = 0; i < 6; i++) { const x = .08 + i * .14; k.line(x, .76, x + .05, .9, .0015, c); k.line(x + .05, .76, x, .9, .0015, c); k.line(x - .005, .76, x + .055, .76, .002, c); }
  },
  room(k, c) {
    k.line(0, .78, 1, .78, .002, c);
    windowGrid(k, .1, .2, .18, .3, c, 4); k.poly([[.6, .14], [.74, .14], [.74, .78], [.6, .78]], c); k.poly([[.6, .14], [.7, .2], [.7, .82], [.6, .78]], "rgba(255,226,150,.5)", true);
    k.poly([[.22, .78], [.22, .62], [.5, .62], [.5, .78]], c); k.rect(.2, .58, .32, .06, c);
    k.line(.86, .02, .86, .24, .0012, c); k.glow(.86, .28, .08, "#ffd27a", .5); k.poly([[.82, .28], [.86, .22], [.9, .28]], c, true);
  },
  wedding(k, c) {
    k.poly([[.3, .7], [.3, .26], [.5, .14], [.7, .26], [.7, .7]], c);
    for (let i = 0; i < 9; i++) { const x = .31 + i * .048; for (let j = 0; j < 9; j++) k.circle(x, .28 + j * .045 - Math.abs(4 - i) * .005, .006, "rgba(255,160,40,.8)", true); }
    [.08, .9].forEach(x => { tree(k, x, .8, .26, Math.PI / 2, 6, c); for (let i = 0; i < 18; i++) k.glow(x + (k.r() - .5) * .2, .3 + k.r() * .35, .012, "#ffe39a", .9); });
    for (let i = 0; i < 10; i++) k.rect(.08 + i * .085, .82, .04, .05, c);
  },
  kitchen(k, c) {
    k.line(0, .6, 1, .6, .002, c); k.rect(0, .6, 1, .26, c);
    windowGrid(k, .6, .12, .26, .34, c, 2); for (let i = 0; i < 5; i++) k.line(.62, .16 + i * .06, .84, .2 + i * .06, .0012, c);
    k.circle(.22, .58, .05, c); k.circle(.36, .58, .05, c); k.glow(.22, .58, .06, "#4f8dff", .35);
    k.poly([[.4, .58], [.44, .36], [.56, .36], [.54, .58]], c); k.rect(.445, .38, .1, .16, "rgba(140,190,255,.35)", true);
    k.line(.3, .02, .3, .1, .0012, c); k.glow(.3, .12, .07, "#ffd27a", .5);
  },
  compound(k, c) {
    building(k, .06, .88, .1, c, false);
    for (let f = 0; f < 5; f++) for (let i = 0; i < 6; i++) { const x = .09 + i * .145, y = .16 + f * .12; k.rect(x, y, .11, .07, c); k.line(x - .005, y + .085, x + .115, y + .085, .002, c); }
    k.line(0, GROUND, 1, GROUND, .002, c); k.rect(.04, .7, .2, .1, c); k.circle(.08, .82, .02, c); k.circle(.2, .82, .02, c);
  },
  sea(k, c) {
    k.line(0, .48, 1, .48, .002, c);
    for (let i = 0; i < 14; i++) { const x = i / 13 * .9, h = .06 + (i * 37 % 11) / 100; k.rect(x, .48 - h, .04, h, c); }
    for (let j = 0; j < 7; j++) { const {ctx, X, Y} = k; ctx.strokeStyle = c; ctx.lineWidth = k.S(.0012); ctx.beginPath(); for (let x = 0; x <= 1.001; x += .01) { const y = .55 + j * .05 + Math.sin(x * 22 + j * 1.7) * .006 * (1 + j * .4); x ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); }
  },
  stage(k, c) {
    k.rect(.08, .06, .84, .7, c); k.line(.08, .76, .92, .76, .004, c);
    for (let i = 0; i < 6; i++) { k.line(.1 + i * .012, .06, .1 + i * .015, .76, .0012, c); k.line(.9 - i * .012, .06, .9 - i * .015, .76, .0012, c); }
    [.22, .32, .68, .78].forEach(x => k.poly([[x - .05, .7], [x, .4], [x + .05, .7]], c));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 30; i++) k.circle(.03 + i * .033, .82 + j * .05, .006, "rgba(160,150,190,.4)", true);
  },
  car(k, c) {
    k.poly([[.06, .16], [.94, .16], [.84, .62], [.16, .62]], c);
    const {ctx, X, Y, S} = k; ctx.strokeStyle = c; ctx.lineWidth = S(.004); ctx.beginPath(); ctx.moveTo(X(0), Y(.74)); ctx.quadraticCurveTo(X(.5), Y(.6), X(1), Y(.74)); ctx.stroke();
    k.circle(.33, .8, .12, c, false, .006);
    k.line(.66, .18, .66, .6, .003, c); for (let i = 0; i < 9; i++) { k.line(.66, .2, .2 + i * .05, .62, .0012, c); k.line(.66, .2, .7 + i * .025, .62, .0012, c); }
    for (let i = 0; i < 6; i++) k.glow(.2 + i * .12, .56, .02, "#ffd27a", .6);
  },
  mountain(k, c) {
    [[.2, .2, .5], [.5, .14, .45], [.8, .24, .5]].forEach(([x, top]) => k.poly([[x - .32, .6], [x, top], [x + .32, .6]], c));
    for (let i = 0; i < 40; i++) k.glow(k.r(), .6 + k.r() * .1, .06, "#ffffff", .08);
    [.12, .22].forEach(x => k.poly([[x - .04, .86], [x, .76], [x + .04, .86], [x - .04, .86]], c));
    k.poly([[.26, GROUND], [.32, .78], [.6, .77], [.66, GROUND]], c);
  },
  bedroom(k, c) {
    k.line(0, .74, 1, .74, .002, c);
    windowGrid(k, .7, .14, .2, .3, c, 2);
    [[.1, .18, .12, .16], [.3, .12, .1, .14], [.46, .2, .12, .12]].forEach(([x, y, w, h]) => k.rect(x, y, w, h, "rgba(255,255,255,.08)", true));
    k.rect(.05, .58, .34, .16, c); k.rect(.05, .54, .34, .04, c);
    for (let i = 0; i < 4; i++) { const x = .46 + (i % 2) * .14, y = .58 - Math.floor(i / 2) * .12; k.rect(x, y, .12, .12, c); k.line(x, y + .06, x + .12, y + .06, .002, "rgba(255,220,150,.5)"); }
  },
  hills(k, c) {
    for (let j = 0; j < 3; j++) { const {ctx, X, Y} = k; ctx.strokeStyle = c; ctx.lineWidth = k.S(.0016); ctx.beginPath(); for (let x = 0; x <= 1.001; x += .01) { const y = .5 + j * .1 + Math.sin(x * (4 + j) + j) * .05; x ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); }
    [.14, .3, .8].forEach((x, i) => tree(k, x, .7 + i * .02, .14, Math.PI / 2, 5, c));
  },
  campus(k, c) {
    k.rect(.2, .24, .6, .5, c); k.poly([[.18, .24], [.5, .1], [.82, .24]], c);
    for (let i = 0; i < 7; i++) k.line(.25 + i * .085, .3, .25 + i * .085, .74, .002, c);
    for (let i = 0; i < 4; i++) k.line(.2 - i * .03, .74 + i * .025, .8 + i * .03, .74 + i * .025, .0015, c);
    [.08, .92].forEach(x => tree(k, x, .82, .2, Math.PI / 2, 6, c));
  },
  ward(k, c) {
    k.line(0, .76, 1, .76, .002, c); for (let i = 0; i < 9; i++) k.line(.6, .12 + i * .035, .9, .12 + i * .035, .0012, c);
    k.rect(.12, .54, .44, .1, c); k.line(.12, .46, .12, .76, .002, c); k.line(.56, .5, .56, .76, .002, c);
    k.line(.66, .2, .66, .76, .0015, c); k.rect(.63, .2, .06, .1, c);
  },
  hall(k, c) {
    for (let i = 0; i < 5; i++) arch(k, .06 + i * .18, .2, .14, .56, c);
    k.line(0, .76, 1, .76, .002, c); for (let i = 0; i < 4; i++) k.glow(.15 + i * .23, .12, .05, "#ffe2a8", .5);
  },
  shop(k, c) {
    const vx = .5, vy = .42; persp(k, vx, vy, c.replace(/[\d.]+\)$/, ".2)"));
    for (let s = -1; s <= 1; s += 2) for (let j = 0; j < 4; j++) { const y = .2 + j * .15; k.line(vx + s * .08, vy - .1 + j * .05, vx + s * .48, y + .2, .0015, c);
      for (let i = 0; i < 6; i++) k.circle(vx + s * (.12 + i * .06), vy - .1 + j * .05 + (i * .045 * (y + .2 - (vy - .1 + j * .05)) / .36) - .015, .008, ["rgba(255,214,74,.6)", "rgba(167,116,255,.6)", "rgba(255,122,184,.6)"][(i + j) % 3], true); }
  }
};

function paintPlace(k, m) {
  const tint = m.palette[0], {ctx, W, H} = k;
  const c = rgba(mixHex(tint, "#ffffff", .5), .85);
  const g = ctx.createLinearGradient(0, H * .3, 0, H); g.addColorStop(0, rgba(tint, 0)); g.addColorStop(1, rgba(tint, .16));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  (SCENES[m.scene] || SCENES.room)(k, c, m);
  // the back of a memory: the drawing glows and blurs into itself
  const copy = document.createElement("canvas"); copy.width = W; copy.height = H; copy.getContext("2d").drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.filter = `blur(${Math.max(1.5, H / 160)}px)`; ctx.globalAlpha = .9; ctx.drawImage(copy, 0, 0); ctx.restore();
}

/* ---------- 2 · the hour: the light ---------- */
const SKY = {Morning: ["#9cc7ff", "#ffe2b0"], Midday: ["#cfe6ff", "#ffffff"], Afternoon: ["#8fb8ff", "#ffd59a"], "Golden hour": ["#ff9a4d", "#ffd27a"],
  Dusk: ["#5b4fd6", "#ff7aa8"], Night: ["#1c2a6b", "#3d3f9e"], "Late night": ["#10184a", "#2b2f70"]};
const SUN = {Morning: [.18, .3], Midday: [.5, .06], Afternoon: [.74, .18], "Golden hour": [.82, .4], Dusk: [.6, .5], Night: [.78, .14], "Late night": [.2, .12]};
function paintHour(k, m) {
  const a = m.a, t = a.time || "Afternoon", [top, low] = SKY[t] || SKY.Afternoon, light = a.light || "Soft";
  const amt = {Bright: 1, Soft: .75, Dim: .45, Artificial: .6, "Almost dark": .25}[light] ?? .6;
  const night = t === "Night" || t === "Late night";
  const {ctx, W, H} = k;
  if (a.inout !== "Inside") {
    const g = ctx.createLinearGradient(0, 0, 0, H * .7); g.addColorStop(0, rgba(top, .32 * amt)); g.addColorStop(.75, rgba(low, .14 * amt)); g.addColorStop(1, rgba(low, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * .72);
    const [sx, sy] = SUN[t] || [.5, .2];
    if (night) { k.glow(sx, sy, .16, "#dfe8ff", .5); k.circle(sx, sy, .035, "rgba(240,245,255,.95)", true); for (let i = 0; i < 90; i++) k.circle(k.r(), k.r() * .6, .0015 + k.r() * .002, `rgba(255,255,255,${.3 + k.r() * .6})`, true); }
    else { k.glow(sx, sy, .35 * amt + .1, low, .7); k.glow(sx, sy, .1, "#ffffff", .8 * amt); k.circle(sx, sy, .045, rgba("#fff6dc", .95), true);
      if (light === "Bright") for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; k.line(sx + Math.cos(an) * .07, sy + Math.sin(an) * .07, sx + Math.cos(an) * .4, sy + Math.sin(an) * .4, .002, rgba(low, .25)); } }
  } else {
    if (!night && light !== "Artificial" && light !== "Almost dark") { // daylight through a window, falling in shafts
      for (let i = 0; i < 3; i++) k.poly([[.12 + i * .07, .18], [.18 + i * .07, .18], [.5 + i * .13, .95], [.38 + i * .13, .95]], rgba(low, .16 * amt), true);
      k.glow(.18, .3, .25, low, .55 * amt);
    }
    const lamps = light === "Artificial" ? 5 : night ? 2 : 1;
    for (let i = 0; i < lamps; i++) { const x = lamps === 1 ? .78 : .12 + i * (.76 / (lamps - 1)), y = .12 + (i % 2) * .08;
      k.glow(x, y, .22 * amt + .06, light === "Artificial" ? "#e8fff4" : "#ffcf7a", .55); k.circle(x, y, .012, "rgba(255,248,225,1)", true); }
    if (light === "Artificial") k.rect(.3, .04, .4, .01, "rgba(235,255,250,.95)", true);
  }
  if (light === "Dim" || light === "Almost dark") { const g = ctx.createRadialGradient(W / 2, H / 2, H * .1, W / 2, H / 2, W * .7); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.6)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}

/* ---------- 3 · the weather ---------- */
function paintAir(k, m) {
  const a = m.a, w = a.weather || [], air = a.air || "Neutral";
  const tone = {Freezing: "#bfe3ff", Cool: "#cfe6ff", Neutral: "#f0f0f0", Warm: "#ffdcae", Hot: "#ffb87a"}[air] || "#f0f0f0";
  const has = x => w.includes(x);
  if (has("Monsoon") || has("Raining")) {
    const n = has("Monsoon") ? 620 : 300;
    for (let i = 0; i < n; i++) { const x = k.r() * 1.1, y = k.r(), l = .03 + k.r() * .05; k.line(x, y, x - l * .25, y + l, .0012, rgba("#cfe3ff", .25 + k.r() * .45)); }
    for (let i = 0; i < 40; i++) { const x = k.r(), y = .86 + k.r() * .12; k.ctx.beginPath(); k.ctx.ellipse(k.X(x), k.Y(y), k.S(.02 + k.r() * .02), k.S(.004), 0, 0, TAU); k.ctx.strokeStyle = rgba("#cfe3ff", .4); k.ctx.lineWidth = 1; k.ctx.stroke(); }
  }
  if (has("Snowing")) for (let i = 0; i < 340; i++) { const rr = .002 + k.r() ** 3 * .012, x = k.r(), y = k.r(); if (rr > .007) k.glow(x, y, rr * 2.2, "#ffffff", .35); k.circle(x, y, rr, `rgba(255,255,255,${.45 + k.r() * .5})`, true); }
  if (has("Windy")) for (let i = 0; i < 26; i++) { const y = k.r(), {ctx, X, Y, S} = k; ctx.strokeStyle = rgba(tone, .18 + k.r() * .3); ctx.lineWidth = S(.0018); ctx.beginPath(); const x0 = -.1 + k.r() * .5, len = .3 + k.r() * .5; for (let t = 0; t <= 1; t += .05) { const x = x0 + t * len, yy = y + Math.sin(t * 5 + i) * .025 - t * .04; t ? ctx.lineTo(X(x), Y(yy)) : ctx.moveTo(X(x), Y(yy)); } ctx.stroke(); }
  if (has("Hot") || air === "Hot") { for (let j = 0; j < 9; j++) { const {ctx, X, Y, S} = k; ctx.strokeStyle = rgba("#ffb067", .2); ctx.lineWidth = S(.002); ctx.beginPath(); for (let x = 0; x <= 1.001; x += .01) { const y = .62 + j * .035 + Math.sin(x * 40 + j) * .006; x ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); } k.glow(.5, .9, .6, "#ff9a4d", .18); }
  if (has("Humid") || has("Monsoon")) for (let i = 0; i < 7; i++) { k.ctx.save(); k.ctx.filter = `blur(${k.S(.03)}px)`; k.ctx.fillStyle = rgba(tone, .12); k.ctx.beginPath(); k.ctx.ellipse(k.X(k.r()), k.Y(.3 + k.r() * .6), k.X(.25 + k.r() * .2), k.S(.04), 0, 0, TAU); k.ctx.fill(); k.ctx.restore(); }
  if (has("Cold") || air === "Freezing") for (let i = 0; i < 24; i++) { const x = k.r(), y = k.r(), s = .006 + k.r() * .01; for (let j = 0; j < 6; j++) { const an = j / 6 * TAU; k.line(x, y, x + Math.cos(an) * s * .62, y + Math.sin(an) * s, .001, "rgba(200,230,255,.55)"); } }
  if (has("Clear")) for (let i = 0; i < 60; i++) k.circle(k.r(), k.r() * .7, .0016, `rgba(255,255,255,${k.r() * .7})`, true);
  if (!w.length || (w.length === 1 && w[0] === "Indoors, no idea")) { // dust in the light
    k.poly([[.15, 0], [.32, 0], [.7, 1], [.45, 1]], rgba(tone, .05), true);
    for (let i = 0; i < 160; i++) { const t = k.r(), x = .15 + t * .4 + k.r() * .2, y = t; k.circle(x, y, .0015 + k.r() * .002, rgba(tone, .3 + k.r() * .5), true); }
  }
}

/* ---------- 4 · the people ---------- */
function body(k, at, gy, h, pose, face, hex) {
  const {ctx, X, Y} = k, hp = h * k.H, c0 = X(at), g = Y(gy);
  const child = pose === "child", sit = pose === "sit" || pose === "drive", floor = pose === "floor";
  // heights, from the top of the head down
  const top = g - hp * (sit ? .74 : floor ? .62 : 1), u = hp;          // u: one figure-height
  const headR = u * (child ? .1 : .074), neck = top + headR * 2.05, sh = neck + u * .035, waist = top + u * .42, hip = top + u * .53;
  const lean = pose === "elder" ? face * u * .05 : 0;
  ctx.save();
  const grad = ctx.createLinearGradient(0, top, 0, g);
  grad.addColorStop(0, rgba(mixHex(hex, "#ffffff", .7), .95)); grad.addColorStop(.4, rgba(hex, .78)); grad.addColorStop(1, rgba(hex, .22));
  ctx.fillStyle = grad; ctx.strokeStyle = grad; ctx.shadowColor = rgba(hex, .7); ctx.shadowBlur = u * .06;
  const L = (x1, y1, x2, y2, w) => { ctx.lineWidth = w * u; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const L3 = (x1, y1, x2, y2, x3, y3, w) => { ctx.lineWidth = w * u; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x2, y2, x3, y3); ctx.stroke(); };
  // head and neck
  ctx.beginPath(); ctx.ellipse(c0 + lean, top + headR, headR * .86, headR, 0, 0, TAU); ctx.fill();
  L(c0 + lean * .8, top + headR * 1.7, c0 + lean * .5, sh, .045);
  // torso: rounded shoulders, a waist, hips
  const sw = u * (child ? .09 : .112), ww = u * (child ? .07 : .074), hw = u * (child ? .08 : .092), cx = c0 + lean * .4;
  ctx.beginPath();
  ctx.moveTo(cx - u * .03, neck);
  ctx.quadraticCurveTo(cx - sw, neck, cx - sw, sh + u * .04);
  ctx.quadraticCurveTo(cx - ww - u * .01, waist - u * .06, cx - ww, waist);
  ctx.quadraticCurveTo(cx - hw, hip - u * .04, cx - hw * .9, hip + u * .03);
  ctx.lineTo(cx + hw * .9, hip + u * .03);
  ctx.quadraticCurveTo(cx + hw, hip - u * .04, cx + ww, waist);
  ctx.quadraticCurveTo(cx + ww + u * .01, waist - u * .06, cx + sw, sh + u * .04);
  ctx.quadraticCurveTo(cx + sw, neck, cx + u * .03, neck);
  ctx.closePath(); ctx.fill();
  // arms, from the shoulder: [elbow, hand] offsets in figure-heights
  const sL = [cx - sw * .92, sh + u * .03], sR = [cx + sw * .92, sh + u * .03], f = face;
  const ARMS = {
    stand: [[-.15, .17, -.16, .33], [.15, .17, .16, .33]], child: [[-.13, .15, -.14, .3], [.13, .15, .14, .3]],
    walk: [[-.16, .16, -.12, .32], [.14, .16, .2, .3]], elder: [[-.14, .17, -.14, .32], [.16 * f, .15, .2 * f, .28]],
    reach: [[-.15, .17, -.16, .33], [.24 * f, .07, .36 * f, .05]], phone: [[-.15, .17, -.16, .33], [.2, .1, .09, -.06]],
    arms: [[-.2, -.04, -.25, -.22], [.2, -.04, .25, -.22]], dance: [[-.24, .04, -.34, -.04], [.18, -.06, .24, -.2]],
    hug: [[.14 * f, .12, .28 * f, .1], [.18 * f, .08, .3 * f, .06]], drive: [[.16 * f, .14, .3 * f, .12], [.2 * f, .12, .34 * f, .1]],
    sit: [[-.12, .17, .02, .26], [.12, .17, .14 * f, .26]], floor: [[-.14, .15, -.16, .3], [.14, .15, .16, .3]]
  };
  const arm = ARMS[pose] || ARMS.stand;
  [[sL, arm[0]], [sR, arm[1]]].forEach(([s0, a]) => {
    const ey = sh + a[1] * u;
    L3(s0[0], s0[1], s0[0] + (a[0] * u - (s0[0] - cx)) * .55, ey, cx + a[2] * u, sh + a[3] * u, child ? .042 : .046);
  });
  // legs
  const hipL = cx - hw * .48, hipR = cx + hw * .48;
  if (sit) { L(hipL, hip, cx + f * u * .22, hip + u * .02, .07); L(hipR, hip, cx + f * u * .26, hip + u * .02, .07); L(cx + f * u * .22, hip + u * .02, cx + f * u * .23, g, .06); L(cx + f * u * .26, hip + u * .02, cx + f * u * .27, g, .06); }
  else if (floor) { ctx.beginPath(); ctx.ellipse(cx, hip + u * .02, u * .22, u * .065, 0, 0, TAU); ctx.fill(); }
  else {
    const spread = pose === "walk" || pose === "dance" ? .1 : pose === "arms" ? .07 : .045;
    L3(hipL, hip, hipL - u * .005, (hip + g) / 2, cx - u * spread, g - u * .01, .066);
    L3(hipR, hip, hipR + u * .005, (hip + g) / 2, cx + u * spread, pose === "dance" ? g - u * .07 : g - u * .01, .066);
  }
  ctx.restore();
}
function paintPeople(k, m) {
  const hex = SOM.EMOTIONS[m.moods[3]].hex, warm = m.palette[0];
  const gy = .86, base = .44;
  const ppl = m.people.slice().sort((p, q) => (p[1] === "crowd" ? -1 : 0) - (q[1] === "crowd" ? -1 : 0));
  ppl.forEach(([label, pose, x, s = 1, n = 8]) => {
    const face = x < .5 ? 1 : -1, h = base * s;
    if (pose === "crowd") {
      for (let i = 0; i < n; i++) { const xx = x + (k.r() - .5) * .28, hh = h * (.72 + k.r() * .3); k.ctx.globalAlpha = .55 + k.r() * .3; body(k, xx, gy - k.r() * .03, hh, k.r() < .2 ? "arms" : k.r() < .3 ? "walk" : "stand", xx < .5 ? 1 : -1, mixHex(hex, warm, .3 + k.r() * .4)); k.ctx.globalAlpha = 1; }
    } else if (pose === "case") {
      k.rect(x - .03, gy - .14, .06, .14, rgba(warm, .7), true); k.line(x - .012, gy - .14, x - .012, gy - .2, .004, rgba("#ffffff", .7)); k.line(x + .012, gy - .14, x + .012, gy - .2, .004, rgba("#ffffff", .7)); k.line(x - .012, gy - .2, x + .012, gy - .2, .004, rgba("#ffffff", .7));
    } else if (pose === "screen") {
      k.glow(x, gy - .22, .16, "#9fc7ff", .45); k.rect(x - .09, gy - .34, .18, .22, rgba("#bcd8ff", .55), true); body(k, x, gy - .14, .16, "stand", 1, "#ffffff");
    } else if (pose === "shoulders") {
      body(k, x, gy, h, "stand", face, hex); body(k, x, gy - h * .78, h * .42, "arms", face, mixHex(hex, "#ffffff", .3));
    } else body(k, x, gy, h, pose, face, mixHex(hex, warm, ((x * 997) % 1) * .45));
    if (label) k.text(label.toUpperCase(), x, gy + .055, .022, "rgba(255,255,255,.78)");
  });
}

/* ---------- 5 · the sound ---------- */
function paintSound(k, m) {
  const a = m.a, hex = SOM.EMOTIONS[m.moods[4]].hex, hear = a.hear || [];
  const loud = {Silent: .15, Quiet: .4, Moderate: .65, Loud: .85, Overwhelming: 1}[a.loud] ?? .6;
  const {ctx, X, Y, S} = k;
  const ring = (x, y, n, sp, al) => { for (let i = 1; i <= n; i++) { ctx.strokeStyle = rgba(hex, al * (1 - i / (n + 1))); ctx.lineWidth = S(.0022); ctx.beginPath(); ctx.arc(X(x), Y(y), S(i * sp), -1.1, 1.1); ctx.stroke(); ctx.beginPath(); ctx.arc(X(x), Y(y), S(i * sp), Math.PI - 1.1, Math.PI + 1.1); ctx.stroke(); } };
  const wave = (y, amp, freq, al, ph = 0, w = .0018, x0 = 0, x1 = 1) => { ctx.strokeStyle = rgba(hex, al); ctx.lineWidth = S(w); ctx.beginPath(); for (let x = x0; x <= x1 + .001; x += .004) { const yy = y + Math.sin(x * freq + ph) * amp * Math.sin((x - x0) / (x1 - x0) * Math.PI); x > x0 ? ctx.lineTo(X(x), Y(yy)) : ctx.moveTo(X(x), Y(yy)); } ctx.stroke(); };
  if (hear.includes("Voices or laughter")) m.people.filter(p => p[1] !== "case").forEach(([, pose, x, s = 1]) => ring(x, .86 - .5 * s * (pose === "sit" ? .7 : .9), Math.round(2 + loud * 4), .018 + loud * .01, .75));
  if (hear.includes("Music")) { for (let i = 0; i < 5; i++) wave(.2 + i * .018, .05 * loud, 9, .4, i * .2, .0014); for (let i = 0; i < 12; i++) { const x = .06 + i * .08, y = .2 + Math.sin(i * 1.3) * .05 + .04; k.circle(x, y, .009, rgba(hex, .85), true); k.line(x + .008, y, x + .008, y - .05, .0016, rgba(hex, .85)); } }
  if (hear.includes("Traffic or city noise")) for (let i = 0; i < 20; i++) { const y = .7 + k.r() * .2, x = k.r() * .8; k.line(x, y, x + .1 + k.r() * .25, y, .002, rgba(k.r() < .5 ? "#ff5a4d" : "#fff1c4", .25 + k.r() * .4)); }
  if (hear.includes("Wind or nature")) { for (let i = 0; i < 6; i++) wave(.3 + i * .08, .03, 7 + i, .35, i); for (let i = 0; i < 6; i++) { const x = .2 + k.r() * .6, y = .12 + k.r() * .2; k.poly([[x - .015, y - .008], [x, y], [x + .015, y - .008]], rgba(hex, .7)); } }
  if (hear.includes("Rain or water")) for (let i = 0; i < 9; i++) { const x = k.r(), y = .8 + k.r() * .15; for (let j = 1; j < 4; j++) { ctx.strokeStyle = rgba(hex, .5 / j); ctx.lineWidth = S(.0016); ctx.beginPath(); ctx.ellipse(X(x), Y(y), S(.02 * j), S(.006 * j), 0, 0, TAU); ctx.stroke(); } }
  if (hear.includes("A machine or hum")) for (let i = 0; i < 4; i++) wave(.5 + i * .012, .01, 60, .35, i, .0012);
  if (hear.includes("Silence") || !hear.length) { k.line(.08, .5, .92, .5, .0012, rgba(hex, .45)); k.text("· · ·", .5, .46, .03, rgba(hex, .5)); }
  wave(.5, .12 * loud, 18, .22, 0, .0014, .02, .98);
}

/* ---------- 6 · the senses ---------- */
function paintSenses(k, m) {
  const a = m.a, hex = SOM.EMOTIONS[m.moods[5]].hex, smell = (a.smell || []).filter(s => s !== "Nothing");
  const {ctx, X, Y, S} = k;
  const wisp = (x0, y0, h, col, n = 3) => { for (let j = 0; j < n; j++) { ctx.strokeStyle = rgba(col, .4 - j * .08); ctx.lineWidth = S(.006 - j * .0012); ctx.beginPath(); for (let t = 0; t <= 1.001; t += .02) { const x = x0 + Math.sin(t * 6 + j * 1.4) * .025 * (1 + t) + j * .01, y = y0 - t * h; t ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); } };
  const SMELL = {"Food or cooking": "#ffd2a0", "Flowers or plants": "#ffb3d1", "Perfume or soap": "#e6d4ff", "Rain or earth": "#b5d6a7", "Sea or water": "#bfe6ff"};
  smell.forEach((s, i) => { const col = SMELL[s] || "#ffffff";
    if (s === "Flowers or plants") for (let j = 0; j < 26; j++) { const x = k.r(), y = k.r() * .9; ctx.fillStyle = rgba(col, .6); ctx.beginPath(); ctx.ellipse(X(x), Y(y), S(.01), S(.005), k.r() * 3, 0, TAU); ctx.fill(); }
    else if (s === "Sea or water" || s === "Rain or earth") for (let j = 0; j < 5; j++) { ctx.save(); ctx.filter = `blur(${S(.02)}px)`; ctx.fillStyle = rgba(col, .16); ctx.beginPath(); ctx.ellipse(X(k.r()), Y(.75 + k.r() * .2), X(.2), S(.03), 0, 0, TAU); ctx.fill(); ctx.restore(); }
    else for (let j = 0; j < 3; j++) wisp(.3 + i * .25 + j * .06, .9, .55 + k.r() * .2, col);
  });
  const t = a.touch || "Soft";
  if (t === "Soft") for (let i = 0; i < 16; i++) k.glow(k.r(), k.r(), .05 + k.r() * .06, hex, .2);
  if (t === "Smooth") for (let i = 0; i < 9; i++) { ctx.strokeStyle = rgba(hex, .3); ctx.lineWidth = S(.002); ctx.beginPath(); ctx.moveTo(0, Y(.1 + i * .1)); ctx.bezierCurveTo(X(.3), Y(i * .1), X(.7), Y(.2 + i * .1), X(1), Y(.1 + i * .1)); ctx.stroke(); }
  if (t === "Rough") for (let i = 0; i < 60; i++) { const x = k.r(), y = k.r(); k.poly([[x, y], [x + .01, y - .012], [x + .02, y + .004], [x + .03, y - .01]], rgba(hex, .45)); }
  if (t === "Sharp") for (let i = 0; i < 26; i++) { const x = k.r(), y = k.r(), s = .02 + k.r() * .03; k.poly([[x, y], [x + s * .3, y - s], [x + s * .6, y]], rgba(hex, .5)); }
  if (t === "Grainy") for (let i = 0; i < 1400; i++) k.circle(k.r(), k.r(), .0012 + k.r() * .0015, rgba(hex, .25 + k.r() * .4), true);
  if (t === "Sticky") for (let i = 0; i < 14; i++) { const x = k.r(), l = .05 + k.r() * .2; k.line(x, 0, x, l, .003, rgba(hex, .45)); k.circle(x, l, .007, rgba(hex, .6), true); }
  if (t === "Wet") for (let i = 0; i < 40; i++) { const x = k.r(), y = k.r(), rr = .004 + k.r() * .01; k.circle(x, y, rr, rgba(hex, .45), true); k.circle(x - rr * .3, y - rr * .3, rr * .3, "rgba(255,255,255,.8)", true); }
  const TASTE = {Sweet: "#ffe6f2", Salty: "#ffffff", Sour: "#e9ff7a", Bitter: "#8a6d4d", Spicy: "#ff4d3a"};
  if (TASTE[a.taste]) for (let i = 0; i < 40; i++) k.circle(.35 + k.r() * .3, .55 + k.r() * .2, .002 + k.r() * .002, rgba(TASTE[a.taste], .8), true);
}

/* ---------- 7 · the feeling: coloured light ---------- */
function paintFeeling(k, m) {
  const mood = m.moods[6], hex = EMOTIONS[mood].hex, a = m.a;
  const str = {"Barely there": .4, Gentle: .55, Clear: .7, Strong: .85, Overwhelming: 1}[a.strength] ?? .7;
  const cx = m.people.filter(p => p[1] !== "crowd").reduce((s, p, _, arr) => s + p[2] / arr.length, 0) || .5, cy = .55;
  const {ctx, X, Y, S, W, H} = k;
  k.glow(cx, cy, .7 * str, hex, .55 * str);
  switch (mood) {
    case "Joy": case "Pride": for (let i = 0; i < 28; i++) { const an = i / 28 * TAU; k.line(cx + Math.cos(an) * .06, cy + Math.sin(an) * .06, cx + Math.cos(an) * (.4 + k.r() * .3), cy + Math.sin(an) * (.4 + k.r() * .3), .003, rgba(hex, .3)); } break;
    case "Love": for (let i = 1; i < 7; i++) { ctx.strokeStyle = rgba(hex, .5 - i * .06); ctx.lineWidth = S(.004); ctx.beginPath(); ctx.ellipse(X(cx), Y(cy), S(.07 * i * 1.3), S(.07 * i), 0, 0, TAU); ctx.stroke(); } break;
    case "Calm": case "Relief": for (let i = 0; i < 6; i++) { ctx.save(); ctx.filter = `blur(${S(.02)}px)`; ctx.fillStyle = rgba(hex, .14); ctx.fillRect(0, Y(.2 + i * .12), W, S(.035)); ctx.restore(); } break;
    case "Excitement": for (let i = 0; i < 70; i++) { const an = k.r() * TAU, d = .05 + k.r() * .45; const x = cx + Math.cos(an) * d * 1.4, y = cy + Math.sin(an) * d; k.line(x, y, x + Math.cos(an) * .03, y + Math.sin(an) * .03, .003, rgba(hex, .7)); } break;
    case "Awe": k.glow(.5, .05, .7, "#ffffff", .3); for (let i = 0; i < 16; i++) k.line(.5, -.05, (i + .5) / 16, 1, .004, rgba(hex, .14)); break;
    case "Nostalgia": { const g = ctx.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, W * .65); g.addColorStop(0, rgba(hex, 0)); g.addColorStop(1, rgba(hex, .5)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); k.glow(.95, .1, .3, "#ff6a3d", .5); k.glow(.03, .92, .25, "#ffd07a", .4); break; }
    case "Fear": for (let j = 1; j < 6; j++) { ctx.strokeStyle = rgba(hex, .45 - j * .06); ctx.lineWidth = S(.0025); ctx.beginPath(); for (let i = 0; i <= 60; i++) { const an = i / 60 * TAU, rr = .08 * j + (k.r() - .5) * .025 * j; i ? ctx.lineTo(X(cx + Math.cos(an) * rr * 1.3), Y(cy + Math.sin(an) * rr)) : ctx.moveTo(X(cx + Math.cos(an) * rr * 1.3), Y(cy + Math.sin(an) * rr)); } ctx.closePath(); ctx.stroke(); } break;
    case "Grief": case "Guilt": for (let i = 0; i < 40; i++) { const x = k.r(), y = k.r() * .5; k.line(x, y, x, y + .2 + k.r() * .4, .003, rgba(hex, .22)); } { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(hex, 0)); g.addColorStop(1, rgba(hex, .4)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } break;
    case "Loneliness": ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(0, 0, W, H); k.glow(cx, cy, .12, hex, .8); break;
  }
  const words = (a.words || []).map(w => w.toLowerCase()).join(" · ");
  if (words) k.serif(words, .5, .14, .07, rgba("#ffffff", .5));
  k.text((m.feelingLabel || mood).toUpperCase(), .5, .93, .024, rgba(hex, .9));
}

/* ---------- 8 · the second: the one thing that stayed sharp ---------- */
const OBJECTS = {
  rakhi(k, x, y) { k.circle(x, y, .07, "rgba(255,70,60,.95)", false, .012); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; k.ctx.fillStyle = "rgba(255,200,60,.95)"; k.ctx.beginPath(); k.ctx.ellipse(k.X(x + Math.cos(an) * .025 * .62), k.Y(y - .07 + Math.sin(an) * .025), k.S(.016), k.S(.008), an, 0, TAU); k.ctx.fill(); } k.circle(x, y - .07, .012, "rgba(255,80,60,1)", true); k.line(x + .07, y, x + .15, y + .04, .004, "rgba(255,70,60,.9)"); k.line(x - .07, y, x - .15, y + .05, .004, "rgba(255,70,60,.9)"); },
  flake(k, x, y) { for (let i = 0; i < 6; i++) { const an = i / 6 * TAU, c = Math.cos(an), s = Math.sin(an); k.line(x, y, x + c * .06, y + s * .1, .004, "rgba(235,245,255,1)"); for (let j = 1; j < 3; j++) { const bx = x + c * .02 * j, by = y + s * .033 * j; k.line(bx, by, bx + Math.cos(an + .7) * .015, by + Math.sin(an + .7) * .025, .003, "rgba(235,245,255,.9)"); k.line(bx, by, bx + Math.cos(an - .7) * .015, by + Math.sin(an - .7) * .025, .003, "rgba(235,245,255,.9)"); } } },
  sparkler(k, x, y) { k.line(x - .06, y + .2, x, y, .004, "rgba(200,200,200,.9)"); for (let i = 0; i < 40; i++) { const an = k.r() * TAU, d = .02 + k.r() * .08; k.line(x, y, x + Math.cos(an) * d * .62, y + Math.sin(an) * d, .002, "rgba(255,220,140,1)"); } k.glow(x, y, .1, "#ffd27a", .8); const {ctx, X, Y, S} = k; ctx.strokeStyle = "rgba(255,210,120,.8)"; ctx.lineWidth = S(.004); ctx.beginPath(); for (let t = 0; t <= 1; t += .01) { const xx = x - .3 + t * .28 + Math.sin(t * 30) * .015, yy = y - .02 + Math.cos(t * 30) * .04; t ? ctx.lineTo(X(xx), Y(yy)) : ctx.moveTo(X(xx), Y(yy)); } ctx.stroke(); },
  hand(k, x, y, flip = 1) { const c = "rgba(255,226,200,1)"; k.ctx.fillStyle = c; k.ctx.beginPath(); k.ctx.ellipse(k.X(x), k.Y(y), k.S(.045), k.S(.055), 0, 0, TAU); k.ctx.fill(); for (let i = 0; i < 4; i++) k.line(x - .03 + i * .02, y - .04, x - .036 + i * .024, y - .11 + Math.abs(i - 1.5) * .012, .018, c); k.line(x + flip * .04, y, x + flip * .08, y - .04, .018, c); },
  palms(k, x, y) { OBJECTS.hand(k, x - .05, y, -1); OBJECTS.hand(k, x + .05, y, 1); k.line(x, y - .2, x, y + .16, .003, "rgba(200,230,255,.9)"); k.glow(x, y, .12, "#bfe6ff", .4); },
  hands(k, x, y) { OBJECTS.hand(k, x - .045, y, 1); OBJECTS.hand(k, x + .045, y, -1); },
  "vada pav"(k, x, y) { k.ctx.fillStyle = "rgba(240,180,90,1)"; k.ctx.beginPath(); k.ctx.ellipse(k.X(x), k.Y(y), k.S(.08), k.S(.05), 0, Math.PI, 0); k.ctx.fill(); k.rect(x - .085, y, .17, .02, "rgba(255,120,60,1)", true); k.ctx.beginPath(); k.ctx.ellipse(k.X(x), k.Y(y + .025), k.S(.08), k.S(.025), 0, 0, Math.PI); k.ctx.fill(); },
  notes(k, x, y) { for (let i = 0; i < 4; i++) { const xx = x - .09 + i * .06, yy = y + Math.sin(i * 1.4) * .04; k.circle(xx, yy, .014, "rgba(255,240,200,1)", true); k.line(xx + .013, yy, xx + .013, yy - .08, .004, "rgba(255,240,200,1)"); } },
  box(k, x, y) { k.rect(x - .1, y - .02, .2, .1, "rgba(220,170,110,1)", true); k.poly([[x - .1, y - .02], [x - .06, y - .1], [x + .12, y - .08], [x + .1, y - .02]], "rgba(240,200,140,1)", true); k.ctx.fillStyle = "rgba(60,35,20,1)"; k.ctx.beginPath(); k.ctx.ellipse(k.X(x), k.Y(y - .03), k.S(.02), k.S(.014), 0, 0, TAU); k.ctx.fill(); k.circle(x - .006, y - .036, .004, "rgba(255,255,255,1)", true); },
  steam(k, x, y) { k.ctx.fillStyle = "rgba(255,200,80,1)"; k.ctx.beginPath(); k.ctx.ellipse(k.X(x), k.Y(y), k.S(.09), k.S(.05), 0, 0, Math.PI); k.ctx.fill(); for (let j = 0; j < 3; j++) { const {ctx, X, Y, S} = k; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = S(.005); ctx.beginPath(); for (let t = 0; t <= 1; t += .02) { const xx = x - .04 + j * .04 + Math.sin(t * 8 + j) * .015, yy = y - .02 - t * .22; t ? ctx.lineTo(X(xx), Y(yy)) : ctx.moveTo(X(xx), Y(yy)); } ctx.stroke(); } },
  gulal(k, x, y) { for (let i = 0; i < 500; i++) { const an = k.r() * TAU, d = k.r() ** 1.6 * .16; k.circle(x + Math.cos(an) * d, y + Math.sin(an) * d * .8, .002 + k.r() * .004, `rgba(255,${90 + k.r() * 60 | 0},${170 + k.r() * 50 | 0},${.5 + k.r() * .5})`, true); } },
  clap(k, x, y) { OBJECTS.hands(k, x, y); for (let i = 1; i < 4; i++) { k.ctx.strokeStyle = `rgba(255,240,220,${.8 - i * .2})`; k.ctx.lineWidth = k.S(.003); k.ctx.beginPath(); k.ctx.arc(k.X(x), k.Y(y - .02), k.S(.08 + i * .03), -2.4, -.7); k.ctx.stroke(); } },
  sun(k, x, y) { k.line(.05, y + .02, .95, y + .02, .004, "rgba(255,220,150,1)"); k.ctx.fillStyle = "rgba(255,200,90,1)"; k.ctx.beginPath(); k.ctx.arc(k.X(x), k.Y(y + .02), k.S(.05), Math.PI, 0); k.ctx.fill(); k.glow(x, y, .3, "#ffb347", .7); },
  stars(k) { for (let i = 0; i < 9; i++) { const x = .15 + (i * .37 % .7), y = .1 + (i * .23 % .3), s = .015 + (i % 3) * .006; k.glow(x, y, .05, "#b8ff9a", .6); k.poly([0, 1, 2, 3, 4, 5].map(j => { const an = -Math.PI / 2 + j * 4 * Math.PI / 5; return [x + Math.cos(an) * s * .62, y + Math.sin(an) * s]; }), "rgba(200,255,170,1)", true); } },
};

function paintSecond(k, m) {
  const a = m.a, hex = EMOTIONS[m.moods[7]].hex;
  const xs = a.when === "I'm not sure" ? [.26, .5, .74] : [WHEN_X[a.when] ?? .5];
  xs.forEach((x, i) => {
    const ghost = xs.length > 1 && i !== 1, y = .5;
    k.ctx.globalAlpha = ghost ? .35 : 1;
    k.glow(x, y, .2, hex, .45);
    const obj = OBJECTS[m.object];
    if (obj) obj(k, x, y);
    else switch (a.detail) {
      case "An object": k.rect(x - .05, y - .05, .1, .1, "rgba(255,255,255,1)"); k.rect(x - .03, y - .03, .06, .06, rgba(hex, 1), true); break;
      case "A gesture": OBJECTS.hand(k, x, y); break;
      case "Something someone said": k.serif("“ ”", x, y, .2, "rgba(255,255,255,1)"); break;
      case "A sound": for (let j = 1; j < 5; j++) k.circle(x, y, j * .025, `rgba(255,255,255,${1 - j * .2})`, false, .004); break;
      case "A smell": OBJECTS.steam(k, x, y + .06); break;
      default: k.glow(x, y, .12, "#ffffff", 1); for (let j = 0; j < 4; j++) { const an = j / 4 * Math.PI; k.line(x - Math.cos(an) * .16, y - Math.sin(an) * .1, x + Math.cos(an) * .16, y + Math.sin(an) * .1, .003, "rgba(255,255,255,.9)"); }
    }
    if (m.said && !ghost) k.serif("“" + m.said + "”", Math.min(.8, Math.max(.2, x)), y + .23, m.said.length > 18 ? .055 : .075, "rgba(255,255,255,1)");
    k.circle(x, y, .14, rgba("#ffffff", .5), false, .0016);
    k.ctx.globalAlpha = 1;
  });
  k.text("THE SECOND", xs[xs.length > 1 ? 1 : 0], .32, .018, "rgba(255,255,255,.7)");
}

const PAINT = {place: paintPlace, hour: paintHour, air: paintAir, people: paintPeople, sound: paintSound, senses: paintSenses, feeling: paintFeeling, second: paintSecond};

function mixHex(a, b, t) { const A = SOM.rgb(a), B = SOM.rgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
SOM.mixHex = mixHex;

/* Draw one pane's source picture: the memory's own image if there is one, otherwise the painter. */
SOM.paintSource = function (m, i, W, H, img) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d", {willReadFrequently: true});
  if (img) { const s = Math.max(W / img.naturalWidth, H / img.naturalHeight); ctx.drawImage(img, (W - img.naturalWidth * s) / 2, (H - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s); return c; }
  const k = kit(ctx, W, H, m.seed + i * 7919);
  PAINT[SOM.KEYS[i]](k, m);
  return c;
};

/* Turn a source picture into the pane you see: a soft copy, faded by how much is gone, broken into dust.
   Returns the pane and a set of points for the particles that drift off it. */
SOM.dissolve = function (src, fade, seed, n, crisp) {
  const W = src.width, H = src.height, out = document.createElement("canvas"); out.width = W; out.height = H;
  const o = out.getContext("2d"), r = rand(seed);
  o.filter = crisp ? "none" : `blur(${(W / 600) * (.6 + fade * 4)}px)`;
  o.globalAlpha = crisp ? 1 : Math.max(.12, .92 - fade * .9);
  o.drawImage(src, 0, 0); o.filter = "none"; o.globalAlpha = 1;
  let data;
  try { data = src.getContext("2d").getImageData(0, 0, W, H).data; } catch (e) { return {canvas: out, points: []}; } // an image from file:// can't be read back
  const step = Math.max(2, Math.round(W / 300)), keep = 1 - fade * .8, cand = [];
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
    const j = ((y + (r() * step | 0)) * W + x + (r() * step | 0)) * 4, al = data[j + 3] / 255;
    const lum = al * Math.max(data[j], data[j + 1], data[j + 2]) / 255;
    if (lum < .05) continue;
    if (r() < keep * Math.min(1, lum * 1.6)) { o.fillStyle = `rgba(${data[j]},${data[j + 1]},${data[j + 2]},${Math.min(1, .35 + lum)})`; const s = step * (.3 + lum * .55); o.fillRect(x + (r() - .5) * step * fade * 3, y + (r() - .5) * step * fade * 3, s, s); }
    if (lum > .12) cand.push([x / W, y / H, data[j], data[j + 1], data[j + 2], lum]);
  }
  const points = [];
  for (let i = 0; i < n && cand.length; i++) points.push(cand[(r() * cand.length) | 0]);
  return {canvas: out, points};
};
})();
