/* The Shape of Memory · Draft 14 · the senses.
   Each sheet of the box carries one sense, cut from what the person picked in the form:
   the light by the hour, the air by the weather, the sound by what they heard,
   smell and taste by what they named. The paper itself is chosen by touch. */
'use strict';
const Senses = (() => {
  const W = 1120, H = 630, TAU = Math.PI * 2;
  const has = (list, word) => (list || []).includes(word);
  const fillPath = (c, d) => c.fill(new Path2D(d));
  function line(c, d, w) { c.lineWidth = w; c.strokeStyle = c.fillStyle; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); }
  function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function cut(c, fn) { c.save(); c.globalCompositeOperation = 'destination-out'; fn(); c.restore(); }
  // The middle of the stage stays open for the people.
  const clear = (x, y) => x > 330 && x < 800 && y > 150 && y < 540;

  /* ---------- paper: the material of each sheet ---------- */
  const TOUCH = {Soft: 'felt', Rough: 'kraft', Smooth: 'gloss', Sharp: 'scored', Grainy: 'sand', Sticky: 'sticky', Wet: 'wash'};
  const MATERIAL_NAME = {laid: 'laid paper', vellum: 'vellum', tissue: 'mulberry tissue', ribbed: 'ribbed card', felt: 'felt paper',
    kraft: 'torn kraft', gloss: 'glossy card', scored: 'scored card', sand: 'sand-grain paper', sticky: 'lacquered paper',
    wash: 'watercolour paper', cotton: 'cotton rag', black: 'black card'};

  function material(c, kind, rand, opts = {}) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    const light = a => `rgba(255,250,236,${a})`, dark = a => `rgba(20,26,34,${a})`;
    if (kind === 'laid') {
      c.fillStyle = light(.06); for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
      c.fillStyle = dark(.05); for (let x = 12; x < W; x += 27) c.fillRect(x, 0, 1.3, H);
    } else if (kind === 'vellum') {
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, light(0)); g.addColorStop(.42, light(.2)); g.addColorStop(.5, light(.05)); g.addColorStop(.6, light(.16)); g.addColorStop(1, light(0));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { const r = 40 + rand() * 120, x = rand() * W, y = rand() * H, s = c.createRadialGradient(x, y, 0, x, y, r);
        s.addColorStop(0, light(.05)); s.addColorStop(1, light(0)); c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2); }
    } else if (kind === 'tissue' || kind === 'cotton' || kind === 'kraft') {
      if (kind === 'kraft') { c.fillStyle = 'rgba(146,112,72,.16)'; c.fillRect(0, 0, W, H); }
      c.lineWidth = .6;
      for (let i = 0; i < (kind === 'cotton' ? 900 : 1700); i++) {
        const x = rand() * W, y = rand() * H, a = rand() * TAU, l = 6 + rand() * (kind === 'tissue' ? 30 : 16);
        c.strokeStyle = rand() < .5 ? light(.12) : dark(.08);
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 1) * l * .5, y + Math.sin(a + 1) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
      }
      if (kind === 'kraft') { for (let i = 0; i < 2600; i++) { c.fillStyle = dark(.08 + rand() * .1); c.fillRect(rand() * W, rand() * H, 1 + rand() * 1.4, 1); } }
    } else if (kind === 'ribbed') {
      const gap = opts.gap || 6;
      for (let x = 0; x < W; x += gap) { c.fillStyle = dark(.07); c.fillRect(x, 0, gap * .45, H); c.fillStyle = light(.1); c.fillRect(x + gap * .5, 0, 1, H); }
    } else if (kind === 'felt') {
      for (let i = 0; i < 16000; i++) { c.fillStyle = rand() < .5 ? light(.09) : dark(.06); c.beginPath(); c.arc(rand() * W, rand() * H, .5 + rand() * 1.1, 0, TAU); c.fill(); }
    } else if (kind === 'gloss') {
      const g = c.createLinearGradient(0, H * .1, W * .7, H);
      g.addColorStop(0, light(0)); g.addColorStop(.46, light(0)); g.addColorStop(.5, light(.36)); g.addColorStop(.55, light(.04)); g.addColorStop(.62, light(.18)); g.addColorStop(.66, light(0));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (kind === 'scored') {
      c.strokeStyle = dark(.12); c.lineWidth = .7;
      for (let k = -H; k < W; k += 15) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + H, H); c.stroke(); c.beginPath(); c.moveTo(k + H, 0); c.lineTo(k, H); c.stroke(); }
      c.strokeStyle = light(.14); c.lineWidth = .5;
      for (let k = -H + 1.2; k < W; k += 15) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + H, H); c.stroke(); }
    } else if (kind === 'sand') {
      for (let i = 0; i < 22000; i++) { c.fillStyle = rand() < .5 ? light(.18) : dark(.14); c.fillRect(rand() * W, rand() * H, 1.1, 1.1); }
    } else if (kind === 'sticky') {
      for (let i = 0; i < 90; i++) { const x = rand() * W, y = rand() * H, r = 3 + rand() * 11, g = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r);
        g.addColorStop(0, light(.5)); g.addColorStop(.5, light(.08)); g.addColorStop(.85, dark(.12)); g.addColorStop(1, dark(0));
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    } else if (kind === 'wash') {
      for (let i = 0; i < 22; i++) {
        const x = rand() * W, y = rand() * H, r = 30 + rand() * 120;
        c.fillStyle = light(.05); c.beginPath();
        for (let a = 0; a <= TAU + .01; a += .3) { const rr = r * (.85 + .3 * Math.sin(a * 3 + i)); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
        c.fill(); c.strokeStyle = dark(.09); c.lineWidth = 1.6; c.stroke();
      }
    }
    c.restore();
  }
  /* Torn paper: the edges of a rough sheet break into fibres. */
  function deckle(mask, rand, depth = 3) {
    const c = mask.getContext('2d'), img = c.getImageData(0, 0, W, H), d = img.data, src = new Uint8ClampedArray(d);
    for (let y = depth; y < H - depth; y++) for (let x = depth; x < W - depth; x++) {
      const i = (y * W + x) * 4 + 3;
      if (src[i] < 128) continue;
      const k = depth;
      if (src[i - 4 * k] < 128 || src[i + 4 * k] < 128 || src[i - 4 * W * k] < 128 || src[i + 4 * W * k] < 128) {
        if (rand() < .42) d[i] = 0;
      }
    }
    c.putImageData(img, 0, 0);
  }

  /* ---------- the light, by the hour ---------- */
  function sun(c, x, y, r, rays, long) {
    dot(c, x, y, r);
    for (let i = 0; i < rays; i++) {
      const a = i / rays * TAU, w = .07, r0 = r + 9, r1 = r + (i % 2 ? long * .6 : long);
      fillPath(c, `M${x + Math.cos(a - w) * r0} ${y + Math.sin(a - w) * r0}L${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1}L${x + Math.cos(a + w) * r0} ${y + Math.sin(a + w) * r0}Z`);
    }
  }
  function moon(c, x, y, r) {
    dot(c, x, y, r); cut(c, () => dot(c, x + r * .48, y - r * .2, r * .86));
  }
  function star(c, x, y, r) {
    c.save(); c.translate(x, y); c.scale(r, r);
    fillPath(c, 'M0 -1L.18 -.18 1 0 .18 .18 0 1 -.18 .18 -1 0 -.18 -.18Z'); c.restore();
  }
  function light(c, m, inside, rand) {
    const t = m.a.time || 'Afternoon', glow = m.a.light || 'Soft';
    if (inside) {
      // Through the window: the sky as it was at that hour.
      const wx = 150, wy = 215;
      if (/Night/.test(t)) { moon(c, wx + 22, wy - 40, 17); for (let i = 0; i < 5; i++) star(c, wx - 50 + rand() * 120, wy - 85 + rand() * 120, 3 + rand() * 3); }
      else if (/Dusk|Golden/.test(t)) sun(c, wx, wy + 60, 24, 10, 16);
      else sun(c, wx + 18, wy - 46, 15, 12, 11);
      if (glow === 'Artificial' || glow === 'Dim' || /Night/.test(t)) {
        // A lamp on a cord, its light cut as rays beneath it.
        const lx = 862;
        c.fillRect(lx - 1, 0, 2, 92);
        fillPath(c, `M${lx - 34} 132Q${lx - 30} 96 ${lx} 92Q${lx + 30} 96 ${lx + 34} 132Z`);
        for (let i = 0; i < 7; i++) { const a = Math.PI * (.22 + i * .093); line(c, `M${lx + Math.cos(a) * 46} ${132 + Math.sin(a) * 30}L${lx + Math.cos(a) * 96} ${132 + Math.sin(a) * 82}`, 2.2); }
      }
      return;
    }
    const at = {Morning: [210, 190, 34, 14, 40], Midday: [780, 78, 26, 16, 30], Afternoon: [870, 120, 32, 14, 36],
      'Golden hour': [905, 292, 58, 18, 70], Dusk: [190, 318, 44, 12, 46]}[t];
    if (at) sun(c, ...at);
    if (/Dusk/.test(t)) moon(c, 905, 92, 20);
    if (/Night/.test(t)) {
      moon(c, 880, 104, t === 'Late night' ? 26 : 32);
      const n = t === 'Late night' ? 22 : 11;
      for (let i = 0; i < n; i++) { const x = 30 + rand() * (W - 60), y = 24 + rand() * 210; if (!clear(x, y) && Math.hypot(x - 880, y - 104) > 60) star(c, x, y, 2.5 + rand() * 5); }
    }
  }

  /* ---------- the air, by the weather ---------- */
  function air(c, m, inside, rand) {
    const w = m.a.weather || [], temp = m.a.air || 'Neutral';
    if (inside) {
      if (/Freezing|Cool/.test(temp) || has(w, 'Cold') || has(w, 'Snowing')) { frost(c, 0, 0, 1, rand); frost(c, W, 0, -1, rand); }
      else if (/Warm|Hot/.test(temp)) heat(c, rand, 5);
      for (let i = 0; i < 26; i++) { const x = 40 + rand() * (W - 80), y = 30 + rand() * 260; if (!clear(x, y)) dot(c, x, y, .8 + rand() * 1.4); }
      return;
    }
    if (has(w, 'Raining') || has(w, 'Monsoon')) {
      const heavy = has(w, 'Monsoon'), n = heavy ? 190 : 110;
      if (heavy) fillPath(c, `M0 0H${W}V54Q${W * .8} 78 ${W * .62} 60T${W * .3} 66Q${W * .14} 82 0 58Z`);
      for (let i = 0; i < n; i++) {
        const x = rand() * W, y = 40 + rand() * 470, l = 12 + rand() * (heavy ? 30 : 18);
        if (!clear(x, y)) line(c, `M${x} ${y}L${x - l * .28} ${y + l}`, heavy ? 1.7 : 1.3);
      }
    }
    if (has(w, 'Snowing')) {
      for (let i = 0; i < 90; i++) { const x = rand() * W, y = rand() * 520; if (!clear(x, y)) { const r = 1.6 + rand() * 3.4; dot(c, x, y, r); if (r > 3.8) star(c, x, y, r * 2.1); } }
    }
    if (has(w, 'Windy')) {
      for (let i = 0; i < 5; i++) {
        const y = 70 + i * 52 + rand() * 20, x0 = i % 2 ? 640 : -40, len = 460;
        line(c, `M${x0} ${y}C${x0 + len * .3} ${y - 26} ${x0 + len * .55} ${y + 22} ${x0 + len * .8} ${y - 6}Q${x0 + len * .92} ${y - 16} ${x0 + len * .86} ${y - 28}Q${x0 + len * .78} ${y - 30} ${x0 + len * .8} ${y - 20}`, 2.3);
      }
      for (let i = 0; i < 9; i++) { const x = rand() * W, y = 40 + rand() * 300; if (!clear(x, y)) { c.save(); c.translate(x, y); c.rotate(rand() * TAU); fillPath(c, 'M-7 0Q0 -6 9 -1Q2 5 -7 0Z'); c.restore(); } }
    }
    if (has(w, 'Hot')) heat(c, rand, 9);
    if (has(w, 'Humid')) {
      // Wet air: short strands of mist hanging at the sides.
      for (let i = 0; i < 6; i++) {
        const left = i % 2 === 0, x0 = left ? -20 + rand() * 60 : 800 + rand() * 80, y = 120 + Math.floor(i / 2) * 70 + rand() * 20, len = 190 + rand() * 90;
        fillPath(c, `M${x0} ${y}Q${x0 + len * .5} ${y - 8} ${x0 + len} ${y + 2}Q${x0 + len * .5} ${y + 7} ${x0} ${y + 5}Z`);
        cut(c, () => { for (let k = 0; k < 6; k++) dot(c, x0 + rand() * len, y + 2, 1.5 + rand() * 2.5); });
      }
    }
    if (has(w, 'Cold') && !has(w, 'Snowing')) { frost(c, 0, 0, 1, rand); frost(c, W, 0, -1, rand); }
  }
  function heat(c, rand, n) {
    for (let i = 0; i < n; i++) {
      const x = 60 + i * (W - 120) / Math.max(1, n - 1) + rand() * 20; if (x > 360 && x < 770) continue;
      let d = `M${x} 330`; for (let y = 330; y > 60; y -= 30) d += `Q${x + (y % 60 ? 9 : -9)} ${y - 15} ${x} ${y - 30}`;
      line(c, d, 1.6);
    }
  }
  function frost(c, x, y, side, rand) {
    // Ice ferns growing in from a corner.
    function branch(px, py, a, l, depth) {
      const qx = px + Math.cos(a) * l * side, qy = py + Math.sin(a) * l;
      line(c, `M${px} ${py}L${qx} ${qy}`, Math.max(.8, depth * .7));
      if (depth > 0) for (let k = 1; k <= 3; k++) {
        const t = k / 4, bx = px + (qx - px) * t, by = py + (qy - py) * t;
        branch(bx, by, a - .9, l * .34, depth - 1); branch(bx, by, a + .9, l * .34, depth - 1);
      }
    }
    for (let i = 0; i < 4; i++) branch(x, y + i * 26, .25 + i * .32 + rand() * .2, 110 + rand() * 50, 2);
  }

  /* ---------- the sound, by what was heard ---------- */
  const LOUD = {Silent: 0, Quiet: 1, Moderate: 2, Loud: 3, Overwhelming: 4};
  function sound(c, m, rand, people, feet) {
    const hear = m.a.hear || [], level = LOUD[m.a.loud] ?? 2, rings = Math.max(1, level + 1);
    if (has(hear, 'Silence') && hear.length === 1) {
      // Silence: one thin line, nothing else.
      c.fillRect(70, 132, W - 140, 1.6);
      return;
    }
    if (has(hear, 'Voices or laughter')) {
      for (const q of people.slice(0, 5)) {
        const s = q.size / 224, mx = q.x + (q.flip ? -18 : 18) * s, my = feet - q.size * .86, face = q.flip ? Math.PI : 0;
        for (let k = 1; k <= Math.min(4, rings); k++) {
          c.beginPath(); c.arc(mx, my, (12 + k * 10) * s, face - .55, face + .55); c.lineWidth = 2.6 * s + .8; c.strokeStyle = c.fillStyle; c.lineCap = 'round'; c.stroke();
        }
      }
    }
    if (has(hear, 'Music')) {
      // A loose stave drifting up out of the left of the room, notes riding it.
      for (let k = 0; k < 3; k++) {
        const o = k * 8;
        line(c, `M30 ${236 + o}C120 ${196 + o} 170 ${262 + o} 250 ${206 + o}S340 ${150 + o} 330 ${118 + o}`, 1.4);
      }
      for (const [x, y] of [[96, 214], [196, 222], [282, 166], [918, 128], [1010, 168]]) {
        c.save(); c.translate(x, y); c.rotate(-.25); c.beginPath(); c.ellipse(0, 0, 9, 6.5, 0, 0, TAU); c.fill(); c.restore();
        c.fillRect(x + 7, y - 40, 2.4, 40); fillPath(c, `M${x + 9} ${y - 40}Q${x + 24} ${y - 30} ${x + 20} ${y - 14}Q${x + 18} ${y - 26} ${x + 9} ${y - 28}Z`);
      }
    }
    if (has(hear, 'Traffic or city noise')) {
      for (let i = 0; i < 4 + level * 2; i++) { const y = 420 + i * 9, x = 30 + rand() * 120; c.fillRect(x, y, 60 + rand() * 140, 2); }
      fillPath(c, 'M60 486L66 466Q72 456 90 454L118 452Q132 440 152 440H190Q206 440 214 452L232 456Q246 460 246 474V486Z');
      cut(c, () => { dot(c, 98, 487, 9); dot(c, 212, 487, 9); fillPath(c, 'M136 452Q144 446 156 446H186Q196 446 200 452Z'); });
    }
    if (has(hear, 'Wind or nature')) {
      for (const [x, y, s] of [[186, 112, 1], [270, 76, .66], [120, 92, .5], [960, 140, .58]]) { c.save(); c.translate(x, y); c.scale(s, s); fillPath(c, 'M-51 -9Q-21 -19 1 4Q17 -13 46 -8Q17 -5 2 15Q-17 -6 -51 -9Z'); c.restore(); }
      for (let x = 10; x < W; x += 16 + rand() * 18) if (x < 300 || x > 830) { const h = 14 + rand() * 30; fillPath(c, `M${x} 540Q${x + 2} ${540 - h * .6} ${x + 8} ${540 - h}Q${x + 5} ${540 - h * .5} ${x + 6} 540Z`); }
    }
    if (has(hear, 'Rain or water')) {
      for (const [x, y] of [[150, 560], [940, 572], [520, 600]]) for (let k = 1; k <= Math.min(4, rings + 1); k++) {
        c.beginPath(); c.ellipse(x, y, 10 + k * 14, 3 + k * 3.2, 0, 0, TAU); c.lineWidth = 1.8; c.strokeStyle = c.fillStyle; c.stroke();
      }
    }
    if (has(hear, 'A machine or hum')) {
      for (const [a, b] of [[50, 320], [800, 1070]]) { let d = `M${a} 96`; for (let x = a; x < b; x += 12) d += `L${x + 6} ${x % 24 ? 89 : 103}`; line(c, d, 1.5); }
    }
    if (has(hear, 'Silence')) c.fillRect(70, 132, W - 140, 1.2);
  }

  /* ---------- smell, taste and touch ---------- */
  function curl(c, x, y, h, sway, width) {
    // A wisp of steam or scent, thick at the bottom and fraying at the top.
    for (let k = 0; k < 3; k++) {
      const off = (k - 1) * 13;
      line(c, `M${x + off} ${y}C${x + off + sway} ${y - h * .3} ${x + off - sway} ${y - h * .6} ${x + off + sway * .4} ${y - h}`, width * (1 - k * .18));
    }
  }
  function smell(c, m, rand) {
    const s = m.a.smell || [];
    if (has(s, 'Food or cooking')) {
      fillPath(c, 'M60 566Q66 604 128 606Q190 604 196 566Z'); c.fillRect(54, 560, 148, 7);
      curl(c, 128, 548, 120, 18, 3);
    }
    if (has(s, 'Flowers or plants')) {
      for (const [x, h] of [[1010, 140], [1046, 110], [978, 96]]) {
        line(c, `M${x} 600Q${x - 12} ${600 - h * .5} ${x + 4} ${600 - h}`, 2.2);
        for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.save(); c.translate(x + 4 + Math.cos(a) * 8, 600 - h + Math.sin(a) * 8); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 8, 4.5, 0, 0, TAU); c.fill(); c.restore(); }
      }
      for (let i = 0; i < 12; i++) { c.save(); c.translate(780 + rand() * 300, 220 + rand() * 260); c.rotate(rand() * TAU); c.beginPath(); c.ellipse(0, 0, 6, 3, 0, 0, TAU); c.fill(); c.restore(); }
    }
    if (has(s, 'Perfume or soap')) {
      c.lineWidth = 1.8; c.strokeStyle = c.fillStyle;
      for (let i = 0; i < 16; i++) { const x = 40 + rand() * 250, y = 140 + rand() * 360, r = 4 + rand() * 15; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .22, 0, TAU); c.fill(); }
    }
    if (has(s, 'Sea or water')) {
      fillPath(c, 'M760 630Q790 572 860 560Q930 552 960 586Q930 570 902 584Q930 590 940 610Q1010 590 1120 600V630Z');
      for (let i = 0; i < 40; i++) dot(c, 820 + rand() * 260, 470 + rand() * 90, .8 + rand() * 1.8);
    }
    if (has(s, 'Rain or earth')) {
      for (let i = 0; i < 9; i++) { const x = i < 5 ? 20 + i * 52 : 830 + (i - 5) * 66; line(c, `M${x} 610Q${x + 4} 590 ${x + 10} 584`, 2); c.save(); c.translate(x + 12, 582); c.rotate(-.6); c.beginPath(); c.ellipse(0, 0, 9, 4, 0, 0, TAU); c.fill(); c.restore(); }
      for (let i = 0; i < 46; i++) { const x = rand() * W, y = 360 + rand() * 220; if (!clear(x, y)) dot(c, x, y, .7 + rand() * 1.4); }
    }
  }
  function taste(c, m, rand) {
    const t = m.a.taste, x = 268, y = 592;
    c.save(); c.translate(x, y);
    if (t === 'Sweet') { for (const [dx, a] of [[0, -.3], [34, .4]]) { c.save(); c.translate(dx, -4); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 11, 7, 0, 0, TAU); c.fill(); fillPath(c, 'M-10 0L-22 -8 -20 8Z M10 0L22 -8 20 8Z'); c.restore(); } }
    else if (t === 'Salty') { for (let i = 0; i < 7; i++) { c.save(); c.translate(rand() * 40 - 6, -rand() * 16); c.rotate(rand()); c.fillRect(-3.5, -3.5, 7, 7); c.restore(); } }
    else if (t === 'Sour') { dot(c, 10, -12, 20); cut(c, () => { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; fillPath(c, `M${10 + Math.cos(a + .12) * 4} ${-12 + Math.sin(a + .12) * 4}L${10 + Math.cos(a + .1) * 16} ${-12 + Math.sin(a + .1) * 16}L${10 + Math.cos(a + .68) * 16} ${-12 + Math.sin(a + .68) * 16}Z`); } }); }
    else if (t === 'Bitter') { fillPath(c, 'M-8 -30H26V-8Q26 4 9 4Q-8 4 -8 -8Z'); line(c, 'M26 -24Q38 -22 26 -12', 3); c.fillRect(-16, 4, 50, 3); curl(c, 6, -36, 44, 6, 1.6); }
    else if (t === 'Spicy') { for (const [dx, a] of [[0, -.4], [24, .2]]) { c.save(); c.translate(dx, -6); c.rotate(a); fillPath(c, 'M-4 -14Q8 -6 6 8Q2 18 -8 22Q0 8 -6 -10Z'); line(c, 'M-4 -14Q-2 -20 4 -22', 2); c.restore(); } }
    c.restore();
  }
  function touch(c, m, rand) {
    const t = m.a.touch;
    if (t === 'Soft') {
      // A blanket over the foreground, knitted.
      fillPath(c, 'M0 630V598Q90 578 190 596T390 600Q520 586 640 602T880 596Q1000 584 1120 600V630Z');
      cut(c, () => { for (let row = 0; row < 3; row++) for (let x = 8 + row * 6; x < W; x += 13) { const y = 606 + row * 8; fillPath(c, `M${x} ${y}L${x + 4} ${y + 4}L${x + 8} ${y}L${x + 8} ${y + 2}L${x + 4} ${y + 6}L${x} ${y + 2}Z`); } });
    } else if (t === 'Rough') {
      for (let row = 0; row < 3; row++) for (let x = -20 + (row % 2) * 24; x < W; x += 48) { if (x > 300 && x < 780 && row < 2) continue; c.fillRect(x + 2, 630 - (row + 1) * 16 + 2, 44 + rand() * 2, 13); }
    } else if (t === 'Smooth') {
      for (let i = 0; i < 9; i++) { const x = i < 5 ? 30 + i * 52 : 840 + (i - 5) * 64; c.beginPath(); c.ellipse(x, 618 - rand() * 6, 20 + rand() * 12, 10 + rand() * 4, rand() * .3 - .15, 0, TAU); c.fill(); }
    } else if (t === 'Sharp') {
      let d = 'M0 630'; for (let x = 0; x <= W; x += 22) d += `L${x + 11} ${600 - rand() * 34 * (x < 320 || x > 800 ? 1 : .3)}L${x + 22} 630`; fillPath(c, d + 'Z');
    } else if (t === 'Grainy') {
      fillPath(c, 'M0 630V604Q160 572 320 600Q460 618 600 602Q780 580 940 596Q1040 606 1120 590V630Z');
      cut(c, () => { for (let i = 0; i < 260; i++) dot(c, rand() * W, 606 + rand() * 22, .6 + rand() * 1.2); });
    } else if (t === 'Sticky') {
      let d = 'M0 0H1120V12'; for (let x = W; x > 0; x -= 40) { const h = 14 + rand() * (x > 330 && x < 800 ? 20 : 70); d += `L${x - 8} 12Q${x - 12} ${h} ${x - 17} ${h + 6}Q${x - 22} ${h} ${x - 26} 12`; } fillPath(c, d + 'L0 12Z');
    } else if (t === 'Wet') {
      c.beginPath(); c.ellipse(900, 612, 150, 15, 0, 0, TAU); c.fill();
      cut(c, () => { for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(910, 612, k * 34, k * 3.4, 0, 0, TAU); c.lineWidth = 1.6; c.stroke(); } });
      for (let i = 0; i < 14; i++) { const x = rand() * W, y = 300 + rand() * 260; if (!clear(x, y)) { c.save(); c.translate(x, y); fillPath(c, 'M0 -6Q4 0 3 3Q0 6 -3 3Q-4 0 0 -6Z'); c.restore(); } }
    }
  }
  return {TOUCH, MATERIAL_NAME, material, deckle, light, air, sound, smell, taste, touch, sun, moon, star, curl};
})();
