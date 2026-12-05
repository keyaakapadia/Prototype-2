/* The Shape of Memory · Draft 15 · the paper.
   A memory is a shadow box of cut sheets, back to front. The back sheet is the feeling, lit.
   Every sheet in front of it holds one sense, and leaves a trail back to the feeling:
   dense where the sheet is, fraying as it goes back. How far a trail holds together
   is how clear the memory still is. */
'use strict';
const Paper = (() => {
  const W = 1120, H = 630, GW = W / 2, GH = H / 2;
  const poses = FIGURES.rects;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const types = {
    coast: ['sea'], ridge: ['mountain', 'hills'], garden: ['park', 'courtyard', 'campus', 'wedding'],
    city: ['street', 'terrace', 'scooter'], carriage: ['car', 'train'],
    interior: ['room', 'bedroom', 'cafe', 'stage', 'hall', 'shop', 'studio', 'kitchen', 'corridor', 'ward', 'airport', 'market']
  };
  const CLARITY_LINE = {
    'Sharp, like it just happened': 'It is still sharp. Every thread reaches the feeling.',
    'Clear': 'It is still clear. Most threads reach the feeling.',
    'Patchy': 'It is patchy now. Some threads break on the way back.',
    'Hazy': 'It is hazy now. The threads fray before they get there.',
    'Mostly gone': 'It is mostly gone. Only the feeling is whole.'
  };
  const LOUD_GAP = {Silent: 11, Quiet: 8, Moderate: 6, Loud: 4.6, Overwhelming: 3.6};

  function canvas(w = W, h = H) { const n = document.createElement('canvas'); n.width = w; n.height = h; return n; }
  function path(c, d) { c.fill(new Path2D(d)); }
  function stroke(c, d, width) { c.lineWidth = width; c.strokeStyle = c.fillStyle; c.stroke(new Path2D(d)); }
  function mix(a, b, t) {
    const s = SOM.rgb(a), e = SOM.rgb(b);
    return '#' + s.map((v, i) => Math.round(v + (e[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img); img.onerror = () => reject(new Error('Could not open the paper artwork.'));
      img.src = src;
    });
  }
  const artwork = Promise.all([loadImage(FIGURES.image), ...Object.values(AVENUE).map(loadImage)])
    .then(([figures, ...images]) => ({figures, avenue: Object.fromEntries(Object.keys(AVENUE).map((key, i) => [key, images[i]]))}));

  function drawFigure(c, image, pose, x, feet, height, flip = false) {
    const rect = poses[pose] || poses.stand, width = height * rect[2] / rect[3];
    c.save(); c.translate(x, feet); c.scale(flip ? -1 : 1, 1);
    c.drawImage(image, ...rect, -width / 2, -height, width, height);
    c.restore();
  }
  function grain(c, rand, amount) {
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,250,235,.065)';
    for (let i = 0; i < amount; i++) c.fillRect(rand() * W, rand() * H, .6 + rand() * 1.2, .8);
    c.restore();
  }

  /* A printed face, a lit cut edge, and the sheet's own material. */
  function sheet(mask, paper, rand, ink, kind, opts) {
    const face = canvas(), c = face.getContext('2d');
    c.drawImage(mask, 0, 0);
    c.globalCompositeOperation = 'source-in';
    const wash = c.createRadialGradient(W * .52, H * .48, 22, W * .5, H * .5, W * .63);
    wash.addColorStop(0, mix(paper, '#fff5e0', .25)); wash.addColorStop(.55, paper); wash.addColorStop(1, mix(paper, '#242b36', .26));
    c.fillStyle = wash; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    grain(c, rand, 4600);
    Senses.material(c, kind, rand, opts);
    const edged = canvas(), e = edged.getContext('2d');
    e.drawImage(mask, 0, -1.4);
    e.globalCompositeOperation = 'source-in'; e.fillStyle = mix(paper, '#fff4d6', .59); e.fillRect(0, 0, W, H);
    e.globalCompositeOperation = 'source-over'; e.drawImage(face, 0, 0);
    if (ink) ink(e);
    return edged;
  }
  function printCast(c, draw, seed) {
    const plate = canvas(), ink = plate.getContext('2d');
    draw(ink);
    const rand = SOM.rand(seed);
    grain(ink, rand, 6500);
    ink.globalCompositeOperation = 'source-atop';
    ink.fillStyle = 'rgba(48,39,38,.085)';
    for (let i = 0; i < 4500; i++) ink.fillRect(rand() * W, rand() * H, 1.6, .8);
    c.drawImage(plate, 0, 0);
  }

  function shadow(face) {
    const node = canvas(), c = node.getContext('2d');
    c.filter = 'blur(4px)'; c.drawImage(face, 2, 5);
    c.filter = 'none'; c.globalCompositeOperation = 'source-in'; c.fillStyle = '#18202f'; c.fillRect(0, 0, W, H);
    return node;
  }

  /* ---------- trails: the sheet, echoed back toward the feeling ---------- */
  function noiseField(rand) {
    const out = new Float32Array(GW * GH);
    for (const [cell, amp] of [[46, .5], [13, .3], [3, .2]]) {
      const gw = Math.ceil(GW / cell) + 2, gh = Math.ceil(GH / cell) + 2, g = new Float32Array(gw * gh);
      for (let i = 0; i < g.length; i++) g[i] = rand();
      for (let y = 0; y < GH; y++) {
        const fy = y / cell, iy = fy | 0, ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < GW; x++) {
          const fx = x / cell, ix = fx | 0, tx = fx - ix, sx = tx * tx * (3 - 2 * tx), k = iy * gw + ix;
          const top = g[k] + (g[k + 1] - g[k]) * sx, bottom = g[k + gw] + (g[k + gw + 1] - g[k + gw]) * sx;
          out[y * GW + x] += (top + (bottom - top) * sy) * amp;
        }
      }
    }
    return out;
  }
  function ghosts(face, lamp, noise) {
    const small = canvas(GW, GH), s = small.getContext('2d');
    s.drawImage(face, 0, 0, GW, GH);
    const src = s.getImageData(0, 0, GW, GH).data;
    const blur = canvas(GW, GH), b = blur.getContext('2d');
    b.filter = 'blur(3px)'; b.drawImage(small, 0, 0);
    const soft = b.getImageData(0, 0, GW, GH).data;
    const [lr, lg, lb] = SOM.rgb(lamp);
    const out = [];
    for (let level = 0; level < 4; level++) {
      const node = canvas(GW, GH), c = node.getContext('2d'), img = c.createImageData(GW, GH), d = img.data;
      const thr = [0, .34, .5, .63][level], tint = [.12, .38, .62, .84][level];
      for (let i = 0; i < GW * GH; i++) {
        const a = src[i * 4 + 3]; if (a < 10) continue;
        const v = noise[i] * .82 + soft[i * 4 + 3] / 255 * .18;
        const keep = level ? clamp((v - thr) / .07) : 1; if (keep <= 0) continue;
        d[i * 4] = src[i * 4] + (lr - src[i * 4]) * tint;
        d[i * 4 + 1] = src[i * 4 + 1] + (lg - src[i * 4 + 1]) * tint;
        d[i * 4 + 2] = src[i * 4 + 2] + (lb - src[i * 4 + 2]) * tint;
        d[i * 4 + 3] = a * keep;
      }
      c.putImageData(img, 0, 0);
      out.push(node);
    }
    return out;
  }
  /* Dust lifted off the sheet's cut edges: thick by the sheet, thinning and spreading behind it.
     Packed for the GPU, seven numbers a grain: x, y, depth along the trail, drift x, drift y, phase, size. */
  const GRAIN = 7;
  function threads(face, rand, count) {
    const small = canvas(GW, GH), s = small.getContext('2d');
    s.drawImage(face, 0, 0, GW, GH);
    const a = s.getImageData(0, 0, GW, GH).data, edges = [], inner = [];
    for (let y = 3; y < GH - 3; y += 1) for (let x = 3; x < GW - 3; x += 1) {
      const i = (y * GW + x) * 4 + 3; if (a[i] < 140) continue;
      if (a[i - 8] < 60 || a[i + 8] < 60 || a[i - 8 * GW] < 60 || a[i + 8 * GW] < 60) edges.push(x, y);
      else if (rand() < .05) inner.push(x, y);
    }
    const out = new Float32Array(count * GRAIN);
    let n = 0;
    for (; n < count; n++) {
      const pool = rand() < .72 && edges.length ? edges : inner.length ? inner : edges;
      if (!pool.length) break;
      const k = Math.floor(rand() * pool.length / 2) * 2;
      const x = (pool[k] + rand()) * 2 - W / 2, y = (pool[k + 1] + rand()) * 2 - H / 2;
      const len = Math.hypot(x, y) || 1, out2 = .55 + rand() * .7, ang = rand() * Math.PI * 2;
      const spread = 20 + rand() * 70;
      out.set([x, y, rand() ** 1.9, (x / len * out2 + Math.cos(ang) * .8) * spread, (y / len * out2 + Math.sin(ang) * .8) * spread,
        rand() * 6.28, .7 + rand() * 1.3], n * GRAIN);
    }
    return out.subarray(0, n * GRAIN);
  }

  /* ---------- the sets ---------- */
  function backdrop(lamp, rand) {
    const node = canvas(), c = node.getContext('2d');
    const g = c.createRadialGradient(W * .51, H * .53, H * .06, W * .51, H * .53, W * .68);
    g.addColorStop(0, mix(lamp, '#fff6de', .88)); g.addColorStop(.31, mix(lamp, '#fff8e5', .72));
    g.addColorStop(.7, mix(lamp, '#c8dad6', .40)); g.addColorStop(1, mix(lamp, '#283747', .44));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    grain(c, rand, 15000);
    return node;
  }
  function band(c, y) { path(c, `M0 ${y + 1} Q185 ${y - 12} 357 ${y + 2} T662 ${y + 5} Q910 ${y - 5} 1120 ${y - 11} V630 H0Z`); }
  function hills(c, rand, base, amplitude) {
    c.beginPath(); c.moveTo(-25, H); c.lineTo(-25, base);
    for (let x = -25; x < W; x += 100) {
      const side = Math.min(1, Math.abs(x - W * .5) / (W * .40));
      c.quadraticCurveTo(x + 48, base - (.24 + side) * amplitude * rand(), x + 100, base - side * amplitude * rand());
    }
    c.lineTo(W + 100, H); c.closePath(); c.fill();
  }
  function skyline(c, rand) {
    for (let x = -10; x < W;) {
      const width = 19 + rand() * 47, side = Math.min(1, Math.abs(x - W * .50) / 420), y = 475 - (.18 + side * side) * rand() * 220;
      c.fillRect(x, y + 7, width, H - y); c.fillRect(x + 5, y, width - 12, 10);
      if (rand() > .65) c.fillRect(x + width * .55, y - 15, 3, 19);
      c.save(); c.globalCompositeOperation = 'destination-out';
      for (let row = y + 18; row < y + 105; row += 15) for (let col = x + 7; col < x + width - 5; col += 10) if (rand() > .59) c.fillRect(col, row, 3, 6);
      c.restore(); x += width;
    }
  }
  function foliage(c, x, y, length, angle, depth, rand, leafy) {
    const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length, tipX = x + dx, tipY = y + dy, thick = length * .065;
    c.beginPath(); c.moveTo(x - dy / length * thick, y + dx / length * thick);
    c.quadraticCurveTo(x + dx * .47 - dy * .09, y + dy * .47 + dx * .09, tipX, tipY);
    c.quadraticCurveTo(x + dx * .42 - dy * .03, y + dy * .42 + dx * .03, x + dy / length * thick, y - dx / length * thick);
    c.fill();
    if (depth > 0) {
      foliage(c, tipX, tipY, length * (.68 + rand() * .08), angle - .19 - rand() * .42, depth - 1, rand, leafy);
      foliage(c, x + dx * .71, y + dy * .71, length * (.56 + rand() * .10), angle + .32 + rand() * .55, depth - 1, rand, leafy);
    } else if (leafy) { c.save(); c.translate(tipX, tipY); c.rotate(angle); path(c, 'M-3 0 Q6 -8 17 -2 Q9 6 -3 0Z'); c.restore(); }
  }
  function arcade(c, family) {
    if (family === 'carriage') {
      path(c, 'M0 0H1120V68Q930 50 831 53Q590 36 356 51L64 84 48 464 0 512Z');
      path(c, 'M1120 0H1094L1055 429 1103 451 1120 503Z');
    } else {
      path(c, 'M0 0H1120V45H1086V62H1040V86Q957 71 915 51H205Q129 67 88 110V92H54V345L0 373Z');
      path(c, 'M1120 26H1069V354L1082 363V379H1120Z');
      c.clearRect(14, 50, 8, 223); c.clearRect(32, 74, 6, 161);
    }
  }
  function curtain(c, side) {
    c.save(); if (side) { c.translate(W, 0); c.scale(-1, 1); }
    path(c, 'M0 0H187Q173 50 141 105Q102 185 47 220Q65 286 91 353Q51 382 0 360Z');
    c.globalCompositeOperation = 'destination-out';
    path(c, 'M121 0Q104 102 53 178Q95 80 110 0Z M40 229Q53 291 72 341Q51 319 40 229Z');
    c.restore();
  }
  function pier(c) {
    path(c, 'M0 296L333 360V368L0 327Z');
    for (let x = 14; x < 330; x += 43) { const start = 316 + x * .14; c.fillRect(x, start, Math.max(3, 11 - x * .025), H - start); }
  }
  function lampPost(c, x, y) {
    c.save(); c.translate(x, y);
    path(c, 'M-16 0L-13 -7 -8 -12 -5 -183 -8 -185 -8 -190 -17 -211 -16 -214 -3 -222 0 -231 3 -222 16 -214 17 -211 8 -190 8 -185 5 -183 8 -12 14 -7 16 0Z');
    c.globalCompositeOperation = 'destination-out'; path(c, 'M-12 -210H-1V-191H-5Z M2 -210H12L5 -191H2Z'); c.restore();
  }
  function waves(c, rand) {
    for (let i = 0; i < 3; i++) {
      const y = 467 + i * 45 + rand() * 7;
      path(c, `M0 ${y} Q128 ${y - 17} 273 ${y + 5} T552 ${y + 9} Q749 ${y - 9} 874 ${y + 2} T1120 ${y - 7} V${y + 9} Q985 ${y + 21} 862 ${y + 8} T552 ${y + 14} Q370 ${y + 26} 269 ${y + 11} T0 ${y + 13} Z`);
    }
  }
  function cloud(c, x, y, scale) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    path(c, 'M-22 9Q36 15 84 5Q109 1 151 4Q183 8 223 -4Q193 15 155 12Q107 8 67 18Q24 27 -22 24Z'); c.restore();
  }
  function details(c, m) {
    // The thing that stayed, at the edge of the stage, where the narrator saw it.
    if (m.scene === 'sea') { for (const [x, y, s] of [[186, 168, 1], [281, 108, .66], [111, 131, .51]]) { c.save(); c.translate(x, y); c.scale(s, s); path(c, 'M-51 -9Q-21 -19 1 4Q17 -13 46 -8Q17 -5 2 15Q-17 -6 -51 -9Z'); c.restore(); } return; }
    if (m.object === 'stars') { for (const [dx, dy, r] of [[0, 0, 13], [62, 16, 7], [112, -19, 10], [-48, 31, 6]]) Senses.star(c, 789 + dx, 97 + dy, r); return; }
    if (m.id === 'w-eclipse') {
      c.beginPath(); c.arc(832, 128, 41, 0, Math.PI * 2); c.fill();
      c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(836, 126, 33, 0, Math.PI * 2); c.fill(); c.restore(); return;
    }
    c.save(); c.translate(862, 488);
    if (m.id === 'w-dog' || m.id === 'w-puppy' || m.id === 'w-band') {
      path(c, 'M-49 4Q-40 -3 -40 -19Q-37 -32 -23 -34L-20 -51 -12 -40 -2 -46 -4 -32 8 -28 5 -21 -7 -19 -8 -3 2 2 1 6 -14 6 -19 -10 -26 6 -44 6Q-58 2 -57 -16Q-54 -2 -49 4Z');
    } else if (m.object === 'sparkler') {
      stroke(c, 'M-35 0L5 -100 M8 -110L9 -142 M17 -103L48 -128 M20 -94L51 -91 M1 -111L-16 -139 M-3 -101L-38 -118', 3);
    } else if (m.object === 'notes') {
      // The microphone on its stand.
      c.fillRect(-2, -150, 4, 150); path(c, 'M-26 0L0 -10 26 0Z');
      stroke(c, 'M2 -150L22 -168', 4); c.save(); c.translate(26, -172); c.rotate(-.75); c.beginPath(); c.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2); c.fill(); c.restore();
    } else if (m.object === 'rakhi') {
      stroke(c, 'M-85 -19Q-56 -44 -20 -23 M14 -23Q50 -30 75 -63', 4);
      c.beginPath(); c.arc(-4, -23, 18, 0, Math.PI * 2); c.fill();
    } else if (m.id === 'w-abuela') {
      for (const [x, y] of [[-30, -14], [-2, -14], [24, -12], [-16, -37], [11, -37]]) { c.beginPath(); c.ellipse(x, y, 15, 12, -.3, 0, 7); c.fill(); }
      path(c, 'M-59 -4H57L45 14H-48Z');
    } else if (m.scene === 'kitchen' || /Maggi|Iftar/.test(m.title)) {
      path(c, 'M-65 -26Q-60 8 0 12Q61 7 64 -26Z M-40 -31L-33 -33Q-45 -52 -31 -64Q-55 -53 -40 -31Z M-2 -31Q-16 -53 -4 -72Q-25 -52 -8 -30Z');
    } else if (m.scene === 'airport' || m.people.some(p => p[1] === 'case')) {
      path(c, 'M-39 -69H-27V-87Q-27 -92 -21 -92H1Q7 -92 7 -86V-69H21Q29 -68 29 -59V0H-45V-57Q-45 -68 -39 -69Z'); c.clearRect(-21, -85, 21, 15);
    } else if (/box|screen|book|hat|sign/i.test(m.object + ' ' + m.title) || m.scene === 'shop') {
      path(c, 'M-69 -41L-11 -55 50 -33 50 1 -12 12 -67 -8Z');
      c.save(); c.globalCompositeOperation = 'destination-out'; stroke(c, 'M-66 -40L-9 -24 48 -34 M-9 -24V8', 3); c.restore();
    } else if (m.object === 'flake') { Senses.star(c, -10, -60, 26); }
    else if (m.object === 'steam') { Senses.curl(c, -8, -10, 90, 12, 3); path(c, 'M-26 -10H14V18H-26Z'); }
    else { path(c, 'M-84 2Q-39 -6 2 -3T88 -9Q65 2 37 4L-84 9Z'); }
    c.restore();
  }

  function airMaterial(w) {
    if (w.includes('Raining') || w.includes('Monsoon')) return 'wash';
    if (w.includes('Snowing')) return 'felt';
    if (w.includes('Windy')) return 'tissue';
    if (w.includes('Hot') || w.includes('Humid')) return 'cotton';
    return 'vellum';
  }

  function build(m, assets) {
    const hero = m.id === 'w-nani-call', rand = SOM.rand(m.seed);
    const lamp = (SOM.EMOTIONS[m.feeling] || SOM.EMOTIONS.Nostalgia).hex;
    const family = Object.keys(types).find(k => types[k].includes(m.scene)) || 'interior';
    const nature = ['garden', 'coast', 'ridge'].includes(family), inside = family === 'interior' || family === 'carriage';
    const cool = mix(lamp, '#8dabae', .44);
    const tones = ['', mix(cool, '#d9ded7', .65), mix(cool, '#a5b7b5', .37), mix(cool, '#526d78', .48),
      mix(cool, '#bfc3bd', .46), mix(cool, '#455964', .62), mix(cool, '#5a6472', .60), mix(cool, '#58616c', .72)];
    const noise = noiseField(SOM.rand(m.seed + 11));
    const touchKind = Senses.TOUCH[m.a.touch] || 'cotton';
    // How much the memory has frayed: clarity today, and time since.
    const worn = clamp((1 - m.clarity) * .85 + m.age * 1.4);
    const layers = [{key: 'feeling', sense: 'The feeling', label: m.feelingLabel || m.feeling, caption: m.panes.feeling,
      node: backdrop(lamp, rand), material: 'light'}];

    function add(spec, draw, ink) {
      const mask = canvas(), c = mask.getContext('2d'); c.fillStyle = '#fff'; c.lineCap = 'round';
      draw(c);
      if (spec.torn) Senses.deckle(mask, rand, 3);
      const tone = tones[layers.length], face = sheet(mask, tone, rand, ink, spec.material, spec.opts);
      const fade = m.fade[SOM.KEYS.indexOf(spec.key)] ?? .3;
      const mood = (SOM.EMOTIONS[m.moods[SOM.KEYS.indexOf(spec.key)]] || SOM.EMOTIONS[m.feeling] || SOM.EMOTIONS.Nostalgia).hex;
      layers.push({...spec, node: face, shadow: shadow(face), tone, mood,
        fray: clamp(.18 + worn * .7 + fade * .55), ghosts: ghosts(face, lamp, noise), points: threads(face, rand, 16000),
        dust: mix(mix(tone, '#fffaf0', .45), mood, .38)});
    }
    const stamp = (c, key) => c.drawImage(assets.avenue[key], 0, 0, W, H);
    const people = hero ? [{x: 554, size: 276, flip: false}] : People.layout(m, W, 510);

    add({key: 'place', sense: 'Sight', label: hero ? 'Fifth Avenue' : 'Where it was', caption: m.panes.place,
      material: {city: 'laid', interior: 'cotton', carriage: 'laid', coast: 'wash', ridge: 'kraft', garden: 'tissue'}[family]}, c => {
      if (hero) stamp(c, 'skyline');
      else if (nature) hills(c, rand, family === 'coast' ? 480 : 424, family === 'ridge' ? 246 : 126);
      else if (family === 'city' || family === 'carriage') skyline(c, rand);
      else { arcade(c, family); band(c, 496); }
    });
    add({key: 'hour', sense: 'Light', label: hero ? 'Shop windows at dusk' : 'The hour', caption: m.panes.hour, material: 'vellum'}, c => {
      if (hero) { stamp(c, 'shops'); return; }
      if (inside) {
        c.fillRect(70, 111, 161, 217); c.clearRect(81, 124, 139, 187);
        Senses.light(c, m, true, rand);
        c.fillRect(144, 123, 5, 190); c.fillRect(80, 196, 140, 5); c.fillRect(62, 325, 175, 8); band(c, 520);
        return;
      }
      Senses.light(c, m, false, rand);
      if (family === 'city') { lampPost(c, 230, 488); band(c, 504); }
      else if (family === 'coast') pier(c);
      else { foliage(c, -9, 460, 135, -1.25, 5, rand, family === 'garden'); hills(c, rand, 481, 130); }
    });
    add({key: 'sound', sense: 'Hearing', label: hero ? 'Rush hour, and her voice' : 'What I heard', caption: m.panes.sound,
      material: 'ribbed', opts: {gap: LOUD_GAP[m.a.loud] || 6}}, c => {
      if (hero) {
        stamp(c, 'traffic');
        return;
      }
      if (family === 'coast') waves(c, SOM.rand(m.seed + 3));
      else if (family === 'ridge') hills(c, SOM.rand(m.seed + 3), 508, 73);
      else band(c, 529);
      Senses.sound(c, m, rand, people, 510);
    }, hero || !People.castOf(m).crowds.length ? null : c => printCast(c, ink => People.drawCrowds(ink, m, W, 510), m.seed + 76));
    add({key: 'air', sense: 'Skin', label: hero ? 'November wind' : 'The air', caption: m.panes.air, material: hero ? 'tissue' : airMaterial(m.a.weather || [])}, c => {
      if (hero) { stamp(c, 'wind'); return; }
      if (inside) { curtain(c, 0); if (family !== 'carriage') curtain(c, 1); }
      else { cloud(c, -12, 50, 1.54); cloud(c, 825, 76, .98); if (!(m.a.weather || []).some(w => /Snow|Rain|Monsoon/.test(w))) foliage(c, 1128, 4, 118, 2.67, 5, rand, family === 'garden'); }
      Senses.air(c, m, inside, rand);
    });
    add({key: 'senses', sense: 'Smell · taste · touch', label: hero ? 'Cast iron and cold glass' : 'Smell, taste, touch', caption: m.panes.senses,
      material: touchKind, torn: touchKind === 'kraft'}, c => {
      if (hero) { stamp(c, 'lamp'); return; }
      if (nature) foliage(c, -18, 80, 118, -.33, 5, rand, true);
      else if (!inside) lampPost(c, 967, 495);
      else if (family === 'carriage') arcade(c, family);
      Senses.smell(c, m, rand); Senses.taste(c, m, rand); Senses.touch(c, m, rand);
    });
    const feet = hero ? 557 : 510;
    add({key: 'people', sense: 'Who was there', label: hero ? 'The caller' : 'The people', caption: m.panes.people, material: touchKind}, c => {
      if (hero) path(c, 'M364 561Q434 553 520 555Q599 554 637 559Q581 562 519 562Q416 569 364 561Z');
      else band(c, feet);
    }, c => {
      if (hero) { drawFigure(c, assets.figures, 'phone', 554, feet, 276); return; }
      printCast(c, ink => People.drawScene(ink, m, W, feet), m.seed + 77);
    });
    add({key: 'second', sense: 'The second', label: hero ? 'Nani’s window' : 'What stayed', torn: !hero, material: 'cotton',
      caption: hero ? 'I picture Nani in her chair, eight thousand miles away.' : m.panes.second}, c => {
      if (hero) { stamp(c, 'window'); return; }
      path(c, 'M0 589Q94 567 192 579Q229 587 284 586Q231 596 146 595Q78 594 0 612Z M1120 578Q1046 570 961 586Q1012 587 1058 582Q1094 581 1120 589Z');
      details(c, m);
      if (inside) { c.fillRect(0, 0, 16, H); c.fillRect(W - 16, 0, 16, H); c.fillRect(0, 0, W, 11); }
    }, hero ? c => {
      const glass = canvas(), g = glass.getContext('2d');
      stamp(g, 'glass'); g.globalCompositeOperation = 'source-in';
      const light = g.createLinearGradient(990, 195, 1090, 363);
      light.addColorStop(0, '#ffeec0'); light.addColorStop(1, '#efb966');
      g.fillStyle = light; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-atop';
      drawFigure(g, assets.figures, 'seatedElder', 1043, 365, 73, true);
      c.drawImage(glass, 0, 0);
    } : null);
    return {layers, lamp, focus: 6, worn, reading: CLARITY_LINE[m.a.clarity] || 'The threads run back to the feeling.',
      materials: layers.slice(1).map(l => [l.sense, Senses.MATERIAL_NAME[l.material] || l.material])};
  }
  return {build, artwork, width: W, height: H, GRAIN};
})();
