/* The Shape of Memory · Draft 14 · the room.
   Scroll to pull the sheets apart. As they separate the room goes dark, each sheet trails
   back to the feeling, and at the end only the feeling is left lit. */
'use strict';
const byId = id => document.getElementById(id);
const field = byId('field'), brush = field.getContext('2d');
const records = SOM.all(), audio = new Audio();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const smooth = value => { const u = clamp(value); return u * u * (3 - 2 * u); };
People.prepare(records);

let scene, memory, assets, bag = [], progress = 0, turn = .45, drawnTurn = .45, frame = 0;
let wantSound = true, playing = false, playback = 0, chosen = -1, drag = null, lastDraw = 0, quality = 1, cost = 16;
let stageWidth = 1, stageHeight = 1, pixelRatio = 1;
const PW = Paper.width, PH = Paper.height, mount = 34, SEPARATE = .86;

function requestDraw() { if (!frame) frame = requestAnimationFrame(render); }
function resize() {
  stageWidth = Math.max(1, innerWidth); stageHeight = Math.max(1, innerHeight);
  pixelRatio = Math.min(devicePixelRatio || 1, 1.7);
  field.width = Math.round(stageWidth * pixelRatio); field.height = Math.round(stageHeight * pixelRatio);
  requestDraw();
}
function makeCase() {
  const box = document.createElement('canvas'); box.width = PW + mount * 2; box.height = PH + mount * 2;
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
  bevel(0, 2, ['#9a9b90', '#525952', '#353d39', '#94988d']);
  bevel(2, 24, ['#555b55', '#50554f', '#4e544e', '#5b615a']);
  bevel(24, 27, ['#343b36', '#464c44', '#7f8478', '#41473f']);
  bevel(27, mount + 1, ['#1e2726', '#303a38', '#616c63', '#283332']);
  const rand = SOM.rand(927);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(247,241,221,.12)';
  for (let i = 0; i < 12000; i++) c.fillRect(rand() * w, rand() * h, 1.4, .65);
  return box;
}
const box = makeCase();

/* The room around the box: a lit gallery wall that dims as the memory opens. */
function room(dim, open, lamp) {
  const w = stageWidth, h = stageHeight, c = brush;
  c.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const wall = c.createRadialGradient(w * .5, h * .42, 0, w * .5, h * .5, Math.max(w, h) * .75);
  wall.addColorStop(0, '#f4f2ea'); wall.addColorStop(.6, '#e8e6db'); wall.addColorStop(1, '#d6d6c9');
  c.fillStyle = wall; c.fillRect(0, 0, w, h);
  if (dim > 0) {
    const night = c.createRadialGradient(w * .5, h * .46, 0, w * .5, h * .5, Math.max(w, h) * .8);
    night.addColorStop(0, '#2c2e2a'); night.addColorStop(.7, '#181a17'); night.addColorStop(1, '#0e0f0d');
    c.globalAlpha = dim * .94; c.fillStyle = night; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  }
  if (open > 0) {
    // The feeling's light spills out of the box onto the wall.
    const [r, g, b] = SOM.rgb(lamp), spill = c.createRadialGradient(w * .5, h * .47, 0, w * .5, h * .47, Math.max(w, h) * .55);
    spill.addColorStop(0, `rgba(${r},${g},${b},${.22 * open * (.4 + dim)})`); spill.addColorStop(1, `rgba(${r},${g},${b},0)`);
    c.fillStyle = spill; c.fillRect(0, 0, w, h);
  }
}

function render(now) {
  frame = 0;
  if (!scene) return;
  const p = progress, sep = clamp(p / SEPARATE), open = smooth(sep / .5), dim = smooth((p - .03) / .45);
  const animating = !reduced.matches && !document.hidden;
  if (animating && p > .005 && now - lastDraw < 27) { requestDraw(); return; }
  lastDraw = now;
  const started = performance.now();
  drawnTurn = animating ? drawnTurn + (turn - drawnTurn) * .28 : turn;
  document.documentElement.classList.toggle('dark', dim > .45);
  const layers = scene.layers, count = layers.length, gaps = count - 1;
  const fit = Math.min(stageWidth * .96 / (PW + 2 * mount), stageHeight * .92 / (PH + 2 * mount));
  const scale = fit * (1 - .25 * open), w = PW * scale, h = PH * scale, k = w / PW;
  const yaw = (.48 + drawnTurn * .86) * open, tilt = .2 * open;
  const co = Math.cos(yaw), si = Math.sin(yaw), cp = Math.cos(tilt), sp = Math.sin(tilt);
  const depth = Math.min(stageWidth * .52, stageHeight * 1.08);
  const offset = [0];
  for (let i = 1; i < count; i++) offset.push(offset[i - 1] + depth / gaps * smooth(sep * gaps - (gaps - i)));
  const total = offset[gaps], pivot = total * .45 + offset[scene.focus] * .13;
  const cx = stageWidth * .5, cy = stageHeight * .5;
  const time = animating ? now : 0;

  brush.setTransform(1, 0, 0, 1, 0, 0); brush.clearRect(0, 0, field.width, field.height);
  room(dim, open, scene.lamp);
  function projectPlane(d) {
    brush.setTransform(pixelRatio * co, pixelRatio * si * sp, 0, pixelRatio * cp,
      pixelRatio * (cx + (d - pivot) * si), pixelRatio * (cy - (d - pivot) * co * sp));
  }
  const rim = mount * scale;
  projectPlane(0);
  brush.shadowColor = 'rgba(20,22,18,.4)'; brush.shadowBlur = Math.max(4, scale * 17) * pixelRatio;
  brush.shadowOffsetX = 3 * scale * pixelRatio; brush.shadowOffsetY = 10 * scale * pixelRatio;
  brush.fillStyle = '#343b35'; brush.fillRect(-w / 2 - rim, -h / 2 - rim, w + rim * 2, h + rim * 2);
  brush.shadowColor = 'transparent'; brush.shadowBlur = 0; brush.shadowOffsetX = 0; brush.shadowOffsetY = 0;

  // Everything in the box, sorted back to front: sheets, their echoes, and their dust.
  const slices = Math.round(8 + 16 * quality), buckets = 6, items = [];
  for (let i = 0; i < count; i++) {
    const d = offset[i];
    items.push({z: i ? d : -1, o: 2, i});
    if (i && d > 3) {
      for (let s = 1; s <= slices; s++) { const u = (s / slices) ** 1.55; items.push({z: d * (1 - u) - .01, o: 0, i, u}); }
      for (let b = 0; b < buckets; b++) items.push({z: d * (1 - (b + .5) / buckets), o: 1, i, b});
    }
  }
  items.sort((a, b) => a.z - b.z || a.o - b.o || a.i - b.i);

  for (const it of items) {
    const L = layers[it.i], d = offset[it.i], grow = smooth(d / 60);
    if (it.o === 2) {
      projectPlane(d);
      if (L.shadow) {
        const gap = d - offset[it.i - 1];
        brush.globalAlpha = .49 * (1 - smooth(gap / 28));
        brush.drawImage(L.shadow, -w / 2, -h / 2, w, h);
      }
      brush.globalAlpha = 1;
      brush.drawImage(L.node, -w / 2, -h / 2, w, h);
      if (it.i === 0 && p > 0) brush.drawImage(box, -w / 2 - rim, -h / 2 - rim, w + rim * 2, h + rim * 2);
    } else if (it.o === 0) {
      // An echo of the sheet, a step further back: thinner, more frayed, closer to the feeling's colour.
      const u = it.u, f = L.fray;
      const alpha = .15 * (1 - u) ** (.75 + f * 2.3) * grow;
      if (alpha < .004) continue;
      const level = Math.min(3, Math.floor(u * (1.6 + f * 3.2)));
      const flare = 1 + u * (.05 + f * .13);
      const sway = Math.sin(it.i * 1.7 + u * 3 + time * .00035) * u * 12 * f * k;
      projectPlane(d * (1 - u));
      brush.globalAlpha = alpha;
      brush.drawImage(L.ghosts[level], -w / 2 * flare + sway, -h / 2 * flare + u * 9 * f * k, w * flare, h * flare);
    } else {
      // Dust: dense by the sheet, scattering behind it.
      const pts = L.points, n = pts.length, from = L.cuts[it.b], to = L.cuts[it.b + 1], f = L.fray;
      const mid = (it.b + .5) / buckets, alpha = (1 - mid) ** (.45 + f * 1.1) * grow;
      if (alpha < .01) continue;
      brush.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      brush.fillStyle = L.dust; brush.globalAlpha = alpha;
      const step = quality < .55 ? 2 : 1;
      for (let j = from; j < to && j < n; j += step) {
        const pt = pts[j], e = pt.u ** 1.25, spread = .5 + f * 1.7, flare = 1 + pt.u * (.05 + f * .13);
        const wob = time ? Math.sin(pt.phase + time * .0006 + pt.u * 4) * 7 * pt.u : 0;
        const x = (pt.x + pt.ox * e * spread + wob) * flare * k, y = (pt.y + pt.oy * e * spread + wob * .6 + pt.u * 9 * f) * flare * k;
        const z = d * (1 - pt.u);
        brush.fillRect(cx + x * co + (z - pivot) * si, cy + y * cp + x * si * sp - (z - pivot) * co * sp, pt.size, pt.size);
      }
    }
  }
  brush.globalAlpha = 1;
  if (p < .04) {
    projectPlane(0); brush.globalAlpha = 1 - smooth(p / .04);
    brush.drawImage(box, -w / 2 - rim, -h / 2 - rim, w + rim * 2, h + rim * 2); brush.globalAlpha = 1;
  }
  byId('poster').hidden = true; byId('status').hidden = true;
  // Keep the frame rate steady: fewer echoes when the machine is struggling.
  cost = cost * .9 + (performance.now() - started) * .1;
  if (cost > 20) quality = Math.max(.3, quality - .05); else if (cost < 11) quality = Math.min(1, quality + .02);
  if (animating && (p > .006 || Math.abs(turn - drawnTurn) > .002)) requestDraw();
}

/* ---------- reading the scroll ---------- */
function scrollHeight() { return Math.max(1, document.documentElement.scrollHeight - innerHeight); }
function setText(...words) { byId('live').textContent = words.filter(Boolean).join('. '); }
function update() {
  progress = clamp(scrollY / scrollHeight());
  if (!scene) return;
  const layers = scene.layers, gaps = layers.length - 1, sep = clamp(progress / SEPARATE);
  const step = progress < .01 ? 0 : progress > .9 ? gaps + 1 : clamp(Math.ceil(sep * gaps - .00001), 1, gaps);
  if (step !== chosen) {
    chosen = step;
    if (!step) setText(memory.title, [memory.whereText, memory.year].filter(Boolean).join(' · '));
    else if (step > gaps) setText('The feeling · ' + (memory.feelingLabel || memory.feeling), layers[0].caption, scene.reading);
    else { const L = layers[layers.length - step]; setText(L.sense + ' · ' + L.label, L.caption); }
  }
  audio.volume = .3 + .5 * progress;
  requestDraw();
}

/* ---------- sound: on unless you turn it off ---------- */
function soundLabel() {
  const button = byId('sound');
  button.textContent = !audio.src ? 'No sound' : wantSound ? 'Sound on' : 'Sound off';
  button.setAttribute('aria-pressed', String(wantSound && !!audio.src));
  button.classList.toggle('waiting', wantSound && !playing && !!audio.src);
}
async function play() {
  const ticket = ++playback;
  if (wantSound && audio.src) {
    try { await audio.play(); if (ticket === playback) playing = true; }
    catch { if (ticket === playback) playing = false; }
  } else { audio.pause(); playing = false; }
  if (ticket === playback) soundLabel();
}
audio.loop = true; audio.preload = 'auto';
byId('sound').onclick = () => { if (wantSound && !playing && audio.src) play(); else { wantSound = !wantSound; play(); } };
// Browsers hold sound until the first touch: start it then.
for (const type of ['pointerdown', 'keydown', 'touchend']) addEventListener(type, () => { if (wantSound && !playing && audio.src) play(); }, {capture: true});

/* ---------- the note ---------- */
byId('pull').onclick = () => byId('note').showModal();
byId('note').addEventListener('click', event => {
  if (event.target !== byId('note')) return;
  const r = byId('note').getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) byId('note').close();
});
function writeNote(m) {
  byId('note-title').textContent = m.title;
  byId('kind').textContent = (m.source === 'written' ? 'Written memory' : 'Submitted memory') + ' · ' + String(records.indexOf(m) + 1).padStart(2, '0') + ' / ' + records.length;
  byId('words').textContent = [m.panes.place, m.panes.people, m.panes.sound].filter(Boolean).join(' · ');
  byId('quote').hidden = !m.said; byId('quote').textContent = m.said ? '“' + m.said + '”' : '';
  const material = Senses.MATERIAL_NAME[Senses.TOUCH[m.a.touch]] || 'cotton rag';
  byId('interpretation').textContent = m.id === 'w-nani-call'
    ? 'The caller stands in the blue light of the avenue. Wind catches her scarf, and her voice goes out in rings toward a single lit window, where Nani sits, so the two ends of the call share a frame.'
    : `Every person here is cut from their own pattern, dressed for the weather that day. The memory felt ${(m.a.touch || 'soft').toLowerCase()}, so the senses and the floor are cut from ${material}.`;
  byId('sheets').replaceChildren(...scene.layers.slice(1).reverse().map(L => {
    const row = document.createElement('li');
    row.innerHTML = '<span></span><em></em>';
    row.children[0].textContent = L.sense; row.children[1].textContent = Senses.MATERIAL_NAME[L.material] || L.material;
    return row;
  }));
  byId('read').textContent = `Each sheet holds one sense. Behind it, a trail runs back to the light at the back of the box, which is ${(m.feelingLabel || m.feeling).toLowerCase()}. ${scene.reading}`;
}

function show(m) {
  memory = m; chosen = -1; progress = 0; turn = .45; drawnTurn = .45; drag = null;
  if (byId('note').open) byId('note').close();
  scene = Paper.build(m, assets);
  for (const L of scene.layers.slice(1)) {
    // Where each band of dust starts, so the renderer can draw them back to front.
    L.cuts = [0]; let j = 0;
    for (let b = 1; b <= 6; b++) { while (j < L.points.length && L.points[j].u < b / 6) j++; L.cuts.push(j); }
  }
  document.title = m.title + ' · The Shape of Memory · Draft 14';
  writeNote(m);
  field.setAttribute('aria-label', m.title + '. A shadow box of cut paper, one sense to a sheet. Scroll, swipe sideways or use the left and right arrow keys to move through the sheets; drag to turn the box.');
  const recording = RECORDINGS[m.id];
  audio.pause(); playing = false;
  byId('source').hidden = !recording;
  if (recording) {
    audio.src = recording.url;
    byId('source').href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(recording.file);
    byId('source').textContent = recording.file.replace(/\.og[g a]$/i, '') + ' · Field recording ↗';
  } else audio.removeAttribute('src');
  byId('sound').disabled = !recording;
  soundLabel(); play();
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
field.addEventListener('pointerdown', e => { drag = {id: e.pointerId, x: e.clientX, turn}; field.setPointerCapture(e.pointerId); });
field.addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.id) turn = clamp(drag.turn + 3 * (e.clientX - drag.x) / stageWidth, -1, 1);
  else if (e.pointerType === 'mouse') turn = clamp(2 * e.clientX / stageWidth - 1, -1, 1);
  requestDraw();
});
field.addEventListener('lostpointercapture', () => { drag = null; });
/* ← and → move through the box one sheet at a time; a sideways swipe does the same, freely. */
let aim = -1;
function stops() {
  const gaps = scene.layers.length - 1;
  return [0, ...Array.from({length: gaps}, (_, k) => SEPARATE * (k + 1) / gaps), 1];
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
Paper.artwork.then(loaded => {
  assets = loaded;
  const first = new URLSearchParams(location.search).get('memory');
  aim = -1;
  show(records.find(m => m.id === first) || records.find(m => m.id === 'w-nani-call') || records[0]);
}).catch(error => { console.error(error); byId('status').hidden = false; byId('status').textContent = 'The paper artwork could not open. Reload this page to try again.'; });
