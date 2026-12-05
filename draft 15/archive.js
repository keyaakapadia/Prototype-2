/* The Shape of Memory · Draft 15 · the tunnel.
   The box opens into a tunnel. Scroll and the sheets draw apart into depth, then you travel in
   through them, one sense at a time, until only the feeling is left, lit, in its frame at the back.
   Drag to turn the tunnel all the way round to either side. */
'use strict';
const byId = id => document.getElementById(id);
const field = byId('field');
const records = SOM.all();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const smooth = value => { const u = clamp(value); return u * u * (3 - 2 * u); };
const hex3 = hex => SOM.rgb(hex).map(v => v / 255);
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cssColor = c => '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
/* The page takes the colour of the memory's backdrop: the same mix paper.js paints the feeling sheet with. */
let room = {bg: [.53, .64, .86], centre: [.7, .76, .9], edge: [.27, .37, .62], fog: [.45, .55, .79]};
function paint(lamp) {
  const L = hex3(lamp), bg = blend(L, hex3('#c8dad6'), .40), light = blend(L, hex3('#fff8e5'), .72), edge = blend(L, hex3('#283747'), .44);
  room = {bg, centre: blend(bg, light, .45), edge, fog: blend(bg, edge, .3)};
  const root = document.documentElement.style;
  root.setProperty('--bg', cssColor(bg)); root.setProperty('--paper', cssColor(light));
  document.querySelector('meta[name=theme-color]').content = cssColor(bg);
}


const PW = Paper.width, PH = Paper.height, MOUNT = 34, GRAIN = Paper.GRAIN;
const FOV = 50 * Math.PI / 180, TAN = Math.tan(FOV / 2);
const OPEN = .12;          // the share of the scroll spent opening the box into a tunnel
const CLOSED_GAP = 5;      // sheets nearly touching, as cut paper in a frame
const YAW = 1.5, PITCH = .72;

let scene, memory, assets, bag = [], progress = 0, frame = 0, chosen = -1;
let yaw = 0, pitch = 0, drawnYaw = 0, drawnPitch = 0, lean = [0, 0], drag = null;
let stageWidth = 1, stageHeight = 1, pixelRatio = 1;

/* ---------- WebGL ---------- */
const gl = field.getContext('webgl2', {antialias: true, alpha: false, premultipliedAlpha: true});
function shader(type, source) {
  const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function program(vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
  return {p, u};
}
const ROOM = program(`#version 300 es
in vec2 a_corner; void main(){ gl_Position = vec4(a_corner * 2., 0., 1.); }`, `#version 300 es
precision mediump float;
uniform vec2 u_res; uniform vec3 u_centre, u_bg, u_edge; out vec4 o;
void main(){
  // The memory's own backdrop colour, carried out to the edges of the screen.
  float r = length(gl_FragCoord.xy - u_res * vec2(.5, .54)) / max(u_res.x, u_res.y);
  vec3 c = mix(u_centre, u_bg, smoothstep(0., .42, r));
  o = vec4(mix(c, u_edge, smoothstep(.42, .8, r) * .2), 1.);
}`);
// Every flat thing in the box is a quad: sheets, their echoes and shadows, the tunnel frames, the case.
const QUAD = program(`#version 300 es
in vec2 a_corner;
uniform mat4 u_vp; uniform vec4 u_rect; uniform float u_z;
out vec2 v_uv; out float v_depth;
void main(){
  vec4 clip = u_vp * vec4(u_rect.xy + a_corner * u_rect.zw, u_z, 1.);
  v_uv = vec2(a_corner.x + .5, .5 - a_corner.y); v_depth = clip.w; gl_Position = clip;
}`, `#version 300 es
precision highp float;
uniform sampler2D u_tex; uniform int u_mode; uniform float u_alpha, u_cut, u_fogAmount, u_edge, u_pass;
uniform vec4 u_color; uniform vec3 u_fog, u_edgeColor; uniform vec2 u_size, u_near, u_fogRange;
in vec2 v_uv; in float v_depth; out vec4 o;
void main(){
  vec4 c;
  if (u_mode == 0) c = texture(u_tex, v_uv);
  else if (u_mode == 1) {
    // A tunnel frame: the sheet's own rectangle, a faint film with a lit rim.
    vec2 p = v_uv * u_size;
    float d = min(min(p.x, u_size.x - p.x), min(p.y, u_size.y - p.y)), w = fwidth(d);
    float rim = 1. - smoothstep(max(u_edge, w), max(u_edge, w) + w * 1.5, d);
    c = vec4(u_color.rgb * u_color.a, u_color.a) * (1. - rim) + vec4(u_edgeColor * .62, .62) * rim;
  } else c = vec4(u_color.rgb * u_color.a, u_color.a);
  float fog = smoothstep(u_fogRange.x, u_fogRange.y, v_depth) * u_fogAmount;
  c.rgb = mix(c.rgb, u_fog * c.a, fog);
  c *= u_alpha * u_pass * smoothstep(u_near.x, u_near.y, v_depth);
  if (c.a < u_cut) discard;
  o = c;
}`);
// Dust: every grain knows where it left its sheet and how far back toward the feeling it has drifted.
const DUST = program(`#version 300 es
in vec2 a_pos; in float a_u; in vec2 a_off; in float a_phase; in float a_size;
uniform mat4 u_vp; uniform float u_z, u_fray, u_time, u_grow, u_px, u_alpha, u_target, u_gap, u_facing; uniform vec2 u_near, u_fogRange;
out float v_alpha; out float v_fog;
void main(){
  float u = a_u, f = u_fray, e = pow(u, 1.25), spread = .5 + f * 1.7, flare = 1. + u * (.05 + f * .13);
  float wob = sin(a_phase + u_time * .0006 + u * 4.) * 7. * u;
  vec3 w = vec3((a_pos.x + a_off.x * e * spread + wob) * flare, -(a_pos.y + a_off.y * e * spread + wob * .6 + u * 9. * f) * flare, u_z * (1. - u));
  vec4 clip = u_vp * vec4(w, 1.);
  gl_Position = clip;
  gl_PointSize = clamp(a_size * u_px / clip.w, 1., 7.);
  // Dust from sheets you have passed thins out, but some keeps drifting past you.
  float passed = mix(1., .4 + .6 * (1. - smoothstep(.15 * u_gap, .9 * u_gap, w.z - u_target)), u_facing);
  v_alpha = u_alpha * passed * pow(1. - u, .45 + f * 1.1) * u_grow * smoothstep(u_near.x, u_near.y, clip.w);
  v_fog = smoothstep(u_fogRange.x, u_fogRange.y, clip.w) * .5;
}`, `#version 300 es
precision mediump float;
uniform vec3 u_color, u_fog; in float v_alpha; in float v_fog; out vec4 o;
void main(){
  vec2 d = gl_PointCoord - .5;
  float a = v_alpha * (1. - smoothstep(.12, .25, dot(d, d)));
  o = vec4(mix(u_color, u_fog, v_fog) * a, a);
}`);

const corners = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, corners);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, -.5, .5, .5, -.5, .5, .5]), gl.STATIC_DRAW);
function quadVao(prog) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const at = gl.getAttribLocation(prog.p, 'a_corner');
  gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null); return vao;
}
const roomVao = quadVao(ROOM), quadVaoMain = quadVao(QUAD);
const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
function texture(source, mips) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (mips) {
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return t;
}
function dustVao(points) {
  const vao = gl.createVertexArray(), buffer = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  const stride = GRAIN * 4;
  for (const [name, size, offset] of [['a_pos', 2, 0], ['a_u', 1, 2], ['a_off', 2, 3], ['a_phase', 1, 5], ['a_size', 1, 6]]) {
    const at = gl.getAttribLocation(DUST.p, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset * 4);
  }
  gl.bindVertexArray(null);
  return {vao, buffer, count: points.length / GRAIN};
}
let gpu = null;
function release() {
  if (!gpu) return;
  for (const t of gpu.textures) gl.deleteTexture(t);
  for (const d of gpu.dust) { gl.deleteBuffer(d.buffer); gl.deleteVertexArray(d.vao); }
  gpu = null;
}
function upload() {
  release();
  const textures = [], keep = t => (textures.push(t), t);
  gpu = {textures, dust: [], caseTex: keep(texture(makeCase(scene.lamp), true)), layers: scene.layers.map((L, i) => ({
    node: keep(texture(L.node, true)),
    shadow: L.shadow ? keep(texture(L.shadow, false)) : null,
    ghosts: L.ghosts ? L.ghosts.map(g => keep(texture(g, false))) : null,
    dust: L.points ? dustVao(L.points) : null,
    dustColor: L.dust ? hex3(L.dust) : null,
    film: L.tone ? hex3(L.tone) : null,
    rim: L.dust ? hex3(L.dust) : null
  }))};
  gpu.dust = gpu.layers.map(l => l.dust).filter(Boolean);
}

/* ---------- the case: it stays at the back, framing the feeling ---------- */
/* The case round the feeling, cut from the memory's own colour: the backdrop's edge, lit and shaded. */
function makeCase(lamp) {
  const edge = blend(hex3(lamp), hex3('#283747'), .44);
  const light = t => cssColor(blend(edge, [1, 1, 1], t)), dark = t => cssColor(blend(edge, [0, 0, 0], t));
  const box = document.createElement('canvas'); box.width = PW + MOUNT * 2; box.height = PH + MOUNT * 2;
  const c = box.getContext('2d'), w = box.width, h = box.height;
  function bevel(from, to, colors) {
    const outer = [[from, from], [w - from, from], [w - from, h - from], [from, h - from]];
    const inner = [[to, to], [w - to, to], [w - to, h - to], [to, h - to]];
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      c.beginPath(); c.moveTo(...outer[i]); c.lineTo(...outer[next]); c.lineTo(...inner[next]); c.lineTo(...inner[i]); c.closePath();
      c.fillStyle = colors[i]; c.fill();
    }
  }
  bevel(0, 2, [light(.42), dark(.15), dark(.4), light(.36)]);
  bevel(2, 24, [light(.06), light(.02), dark(.03), light(.1)]);
  bevel(24, 27, [dark(.38), dark(.2), light(.28), dark(.28)]);
  bevel(27, MOUNT + 1, [dark(.62), dark(.45), light(.08), dark(.55)]);
  const rand = SOM.rand(927);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(247,241,221,.12)';
  for (let i = 0; i < 12000; i++) c.fillRect(rand() * w, rand() * h, 1.4, .65);
  return box;
}

/* ---------- the camera ---------- */
const M4 = {
  persp(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  },
  look(e, c, up) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], l = Math.hypot(...z); z = z.map(v => v / l);
    let x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]]; l = Math.hypot(...x); x = x.map(v => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  },
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  }
};
/* Where everything is for a given scroll: how far apart the sheets are, and where the eye is. */
function rig(p) {
  const count = scene.layers.length, gaps = count - 1, aspect = stageWidth / stageHeight;
  const fitH = PH / 2 / TAN, fitW = PW / 2 / (TAN * aspect);
  const cover = Math.min(fitH, fitW), contain = Math.max((PH / 2 + MOUNT) / TAN, (PW / 2 + MOUNT) / (TAN * aspect));
  const closed = contain / cover < 1.3 ? cover : contain;
  const view = Math.max(fitH, fitW) * 1.1;              // a sheet whole, with its edges showing
  const far = view * .36;                               // open, each sheet sits about three quarters the size of the one before
  const open = smooth(p / OPEN), gap = CLOSED_GAP + (far - CLOSED_GAP) * open;
  const travel = clamp((p - OPEN) / (1 - OPEN)) * gaps;
  const distance = closed + (view - closed) * open;
  // Sheets you have already travelled through dissolve; the dust keeps going past you.
  return {count, gaps, gap, open, view, far, distance, at: gaps - travel,
    near: [distance * .04, distance * .18], dustNear: [distance * .03, distance * .2]};
}

function requestDraw() { if (!frame) frame = requestAnimationFrame(render); }
function resize() {
  stageWidth = Math.max(1, innerWidth); stageHeight = Math.max(1, innerHeight);
  pixelRatio = Math.min(devicePixelRatio || 1, 2);
  field.width = Math.round(stageWidth * pixelRatio); field.height = Math.round(stageHeight * pixelRatio);
  requestDraw();
}

function render(now) {
  frame = 0;
  if (!scene || !gpu) return;
  const animating = !reduced.matches && !document.hidden, time = animating ? now : 0;
  const ease = animating ? .16 : 1;
  drawnYaw += (yaw + lean[0] - drawnYaw) * ease; drawnPitch += (pitch + lean[1] - drawnPitch) * ease;
  const R = rig(progress), {count, gap, open} = R, layers = scene.layers;
  const z = i => i * gap, total = R.gaps * gap;
  // Turned to the side, the eye swings round the middle of the tunnel and pulls back just enough to see all of it.
  const sideways = Math.abs(Math.sin(drawnYaw)), up = Math.abs(Math.sin(drawnPitch)), turned = Math.max(sideways, up * .8);
  const target = [0, 0, R.at * gap + (total / 2 - R.at * gap) * smooth(turned * 1.15) * open];
  const fit = (total / 2 + PW * .42) / (TAN * Math.min(stageWidth / stageHeight, 1.5));
  const reach = R.distance + (Math.max(R.distance, fit) * 1.05 - R.distance) * smooth(turned * 1.1) + PH * .3 * up;
  const eye = [target[0] + reach * Math.sin(drawnYaw) * Math.cos(drawnPitch), target[1] + reach * Math.sin(drawnPitch),
    target[2] + reach * Math.cos(drawnYaw) * Math.cos(drawnPitch)];
  const vp = M4.mul(M4.persp(FOV, stageWidth / stageHeight, Math.max(4, R.distance * .02), reach + total + 4000), M4.look(eye, target, [0, 1, 0]));
  const near = R.near, fogRange = [reach * 1.03, reach + R.far * 7.5], fog = room.fog;

  gl.viewport(0, 0, field.width, field.height);
  gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(...room.bg, 1); gl.clearDepth(1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);

  // The room is the colour of the memory's own backdrop.
  gl.useProgram(ROOM.p); gl.bindVertexArray(roomVao);
  gl.uniform2f(ROOM.u.u_res, field.width, field.height);
  gl.uniform3fv(ROOM.u.u_centre, room.centre); gl.uniform3fv(ROOM.u.u_bg, room.bg); gl.uniform3fv(ROOM.u.u_edge, room.edge);
  gl.drawArrays(gl.TRIANGLES, 0, 6);

  // Everything flat in the box, sorted from the far side of the eye to the near.
  const items = [], slices = 14;
  for (let i = 0; i < count; i++) {
    const L = layers[i], G = gpu.layers[i], d = z(i);
    if (!i) {
      items.push({z: -1.2, kind: 'solid', w: PW + MOUNT * 2, h: PH + MOUNT * 2, color: [...blend(room.edge, [0, 0, 0], .55), 1]});
      items.push({z: 0, kind: 'sheet', i, tex: G.node, back: true});
      items.push({z: .3, kind: 'tex', tex: gpu.caseTex, w: PW + MOUNT * 2, h: PH + MOUNT * 2, alpha: 1});
      continue;
    }
    const grow = smooth(d / 60);
    items.push({z: d - .4, kind: 'frame', i, alpha: open});
    const shade = .49 * (1 - smooth(gap / 28));
    if (shade > .004) items.push({z: z(i - 1) + .25, kind: 'tex', tex: G.shadow, alpha: shade});
    if (d > 3) for (let s = 1; s <= slices; s++) {
      const u = (s / slices) ** 1.55, f = L.fray, alpha = .13 * (1 - u) ** (.75 + f * 2.3) * grow;
      if (alpha < .004) continue;
      const level = Math.min(3, Math.floor(u * (1.6 + f * 3.2))), flare = 1 + u * (.05 + f * .13);
      const sway = Math.sin(i * 1.7 + u * 3 + time * .00035) * u * 12 * f;
      items.push({z: d * (1 - u) - .01, kind: 'tex', tex: G.ghosts[level], alpha, w: PW * flare, h: PH * flare, x: sway, y: -u * 9 * f, of: d});
    }
    items.push({z: d, kind: 'sheet', i, tex: G.node});
  }
  const eyeZ = eye[2], facing = (Math.cos(drawnYaw) * Math.cos(drawnPitch)) ** 2;
  // Facing down the tunnel, sheets you have travelled through dissolve; turned to the side, they come back.
  const focusZ = R.at * gap, pass = zz => 1 - facing * smooth((zz - focusZ - .12 * gap) / (.72 * gap));
  // An echo goes when its sheet goes.
  items.forEach((it, n) => { it.n = n; it.far = Math.abs(eyeZ - it.z); it.pass = pass(it.of ?? it.z); });
  items.sort((a, b) => b.far - a.far || a.n - b.n);

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(QUAD.p); gl.bindVertexArray(quadVaoMain);
  const U = QUAD.u;
  gl.uniformMatrix4fv(U.u_vp, false, vp); gl.uniform2fv(U.u_near, near); gl.uniform2fv(U.u_fogRange, fogRange);
  gl.uniform3fv(U.u_fog, fog); gl.uniform1i(U.u_tex, 0); gl.activeTexture(gl.TEXTURE0);
  function quad(it, cut) {
    gl.uniform4f(U.u_rect, it.x || 0, it.y || 0, it.w || PW, it.h || PH); gl.uniform1f(U.u_z, it.z); gl.uniform1f(U.u_pass, it.pass);
    gl.uniform1f(U.u_cut, cut);
    if (it.kind === 'solid') { gl.uniform1i(U.u_mode, 2); gl.uniform4fv(U.u_color, it.color); gl.uniform1f(U.u_alpha, 1); gl.uniform1f(U.u_fogAmount, 0); }
    else if (it.kind === 'frame') {
      const G = gpu.layers[it.i];
      gl.uniform1i(U.u_mode, 1); gl.uniform4f(U.u_color, ...G.film, .055); gl.uniform3fv(U.u_edgeColor, G.rim);
      gl.uniform2f(U.u_size, PW, PH); gl.uniform1f(U.u_edge, 2.2); gl.uniform1f(U.u_alpha, it.alpha); gl.uniform1f(U.u_fogAmount, .55);
    } else {
      gl.uniform1i(U.u_mode, 0); gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.uniform1f(U.u_alpha, it.kind === 'sheet' ? 1 : it.alpha); gl.uniform1f(U.u_fogAmount, it.back ? 0 : it.kind !== 'sheet' ? .3 : .58);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  for (const it of items) if (it.pass > .003) quad(it, 0);

  // The solid parts of each sheet hide the dust behind them.
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.colorMask(false, false, false, false);
  for (const it of items) if (it.kind === 'sheet') quad(it, .5);
  gl.colorMask(true, true, true, true); gl.depthMask(false);

  // The dust, drifting from each sheet's cut edges back toward the feeling.
  gl.useProgram(DUST.p);
  const D = DUST.u;
  gl.uniformMatrix4fv(D.u_vp, false, vp); gl.uniform1f(D.u_time, time); gl.uniform2fv(D.u_near, R.dustNear); gl.uniform2fv(D.u_fogRange, fogRange);
  gl.uniform3fv(D.u_fog, fog); gl.uniform1f(D.u_px, field.height / 2 / TAN); gl.uniform1f(D.u_alpha, 1);
  gl.uniform1f(D.u_target, focusZ); gl.uniform1f(D.u_gap, gap); gl.uniform1f(D.u_facing, facing);
  for (let i = 1; i < count; i++) {
    const G = gpu.layers[i], grow = smooth(z(i) / 60);
    if (!G.dust || grow < .01) continue;
    gl.uniform1f(D.u_z, z(i)); gl.uniform1f(D.u_fray, layers[i].fray); gl.uniform1f(D.u_grow, grow); gl.uniform3fv(D.u_color, G.dustColor);
    gl.bindVertexArray(G.dust.vao); gl.drawArrays(gl.POINTS, 0, G.dust.count);
  }
  gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);

  byId('poster').hidden = true; byId('status').hidden = true;
  const settling = Math.abs(yaw + lean[0] - drawnYaw) + Math.abs(pitch + lean[1] - drawnPitch) > .0005;
  if (animating && (progress > .004 || settling)) requestDraw();
}

/* ---------- reading the scroll ---------- */
function scrollHeight() { return Math.max(1, document.documentElement.scrollHeight - innerHeight); }
function setText(...words) { byId('live').textContent = words.filter(Boolean).join('. '); }
function update() {
  progress = clamp(scrollY / scrollHeight());
  if (!scene) return;
  const R = rig(progress), layers = scene.layers;
  const at = progress < .01 ? -1 : clamp(Math.round(R.at), 0, R.gaps);
  if (at !== chosen) {
    chosen = at;
    if (at < 0) { const {name, line} = Names.of(memory); setText(name, line); }
    else if (at === 0) setText('The feeling · ' + (memory.feelingLabel || memory.feeling), layers[0].caption, scene.reading);
    else { const L = layers[at]; setText(L.sense + ' · ' + L.label, L.caption); }
  }
  Soundscape.listen(progress < .01 ? null : layers[clamp(Math.round(R.at), 0, R.gaps)].key, progress);
  requestDraw();
}

/* ---------- sound: on unless you turn it off ---------- */
function soundLabel() {
  const button = byId('sound'), on = Soundscape.wanted, has = Soundscape.ready;
  const label = !has ? 'No sound for this memory' : on ? 'Sound on' : 'Sound off';
  button.setAttribute('aria-label', label); button.title = label;
  button.setAttribute('aria-pressed', String(on && has));
  button.classList.toggle('waiting', on && has && !Soundscape.playing);
  button.disabled = !has;
}
Soundscape.onchange = soundLabel;
byId('sound').onclick = () => { if (Soundscape.wanted && !Soundscape.playing) Soundscape.start(); else Soundscape.toggle(); };
// Browsers hold sound until the first touch: start it then.
for (const type of ['pointerdown', 'keydown', 'touchend']) addEventListener(type, () => { if (Soundscape.wanted && !Soundscape.playing) Soundscape.start(); }, {capture: true});

/* ---------- the note ---------- */
byId('pull').onclick = () => byId('note').showModal();
byId('note').addEventListener('click', event => {
  if (event.target !== byId('note')) return;
  const r = byId('note').getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) byId('note').close();
});
function writeNote(m) {
  const {name, line} = Names.of(m);
  byId('note-title').textContent = name; byId('note-line').textContent = line;
  const credits = Soundscape.credits();
  byId('sources').replaceChildren(...credits.map(c => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = c.page; a.target = '_blank'; a.rel = 'noopener'; a.textContent = c.name + ' ↗';
    li.append(a, document.createTextNode(' · ' + c.role + (c.license ? ' · ' + c.license : ''))); return li;
  }));
  byId('listening').hidden = !credits.length;
}

function show(m) {
  memory = m; chosen = -1; progress = 0; yaw = pitch = drawnYaw = drawnPitch = 0; drag = null;
  if (byId('note').open) byId('note').close();
  scene = Paper.build(m, assets);
  upload(); paint(scene.lamp);
  const {name} = Names.of(m);
  document.title = name + ' · The Shape of Memory · Draft 15';
  Soundscape.load(m);
  writeNote(m);
  field.setAttribute('aria-label', name + '. A tunnel of cut paper, one sense to a sheet. Scroll, swipe or use the left and right arrow keys to travel in through the sheets; drag to turn the tunnel.');
  soundLabel();
  scrollTo(0, 0); update();
}
byId('shuffle').onclick = () => {
  if (!assets) return;
  if (!bag.length) {
    bag = records.filter(r => r !== memory);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  }
  show(bag.pop());
};

/* ---------- turning: drag all the way round to either side ---------- */
field.addEventListener('pointerdown', e => {
  drag = {id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch};
  field.setPointerCapture(e.pointerId);
});
field.addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.id) {
    yaw = clamp(drag.yaw - 3.6 * (e.clientX - drag.x) / stageWidth, -YAW, YAW);
    pitch = clamp(drag.pitch + 2.2 * (e.clientY - drag.y) / stageHeight, -PITCH, PITCH);
  } else if (e.pointerType === 'mouse') lean = [-.05 * (2 * e.clientX / stageWidth - 1), .035 * (2 * e.clientY / stageHeight - 1)];
  requestDraw();
});
field.addEventListener('lostpointercapture', () => { drag = null; });
field.addEventListener('pointercancel', () => { drag = null; });
field.addEventListener('dblclick', () => { yaw = pitch = 0; requestDraw(); });

/* ← and → travel one sheet at a time; a sideways swipe does the same, freely. */
let aim = -1;
function stops() {
  const gaps = scene.layers.length - 1;
  return [0, OPEN, ...Array.from({length: gaps}, (_, k) => OPEN + (1 - OPEN) * (k + 1) / gaps)];
}
function stepThrough(direction) {
  const list = stops(), moving = aim >= 0 && Math.abs(scrollY - list[aim] * scrollHeight()) > 3;
  let at = moving ? aim : direction > 0 ? list.findIndex(v => v > progress + .004) - 1 : list.findIndex(v => v >= progress - .004);
  if (at < 0) at = direction > 0 ? list.length - 1 : 0;
  aim = clamp(at + direction, 0, list.length - 1);
  scrollTo({top: list[aim] * scrollHeight(), behavior: reduced.matches ? 'auto' : 'smooth'});
}
addEventListener('keydown', e => {
  if (byId('note').open || !scene || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); stepThrough(e.key === 'ArrowRight' ? 1 : -1); }
});
addEventListener('wheel', e => {
  if (byId('note').open || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault(); aim = -1; scrollBy(0, e.deltaX * 1.4);
}, {passive: false});
addEventListener('scroll', update, {passive: true});
addEventListener('resize', resize);
document.addEventListener('visibilitychange', requestDraw);
resize();
if (!gl) { byId('status').textContent = 'This memory needs WebGL 2, which this browser has turned off.'; }
else Paper.artwork.then(loaded => {
  assets = loaded;
  const first = new URLSearchParams(location.search).get('memory');
  aim = -1;
  show(records.find(m => m.id === first) || records.find(m => m.id === 'w-nani-call') || records[0]);
}).catch(error => { console.error(error); byId('status').hidden = false; byId('status').textContent = 'The paper artwork could not open. Reload this page to try again.'; });
