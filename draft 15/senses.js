/* The Shape of Memory · Draft 15 · the senses.
   Each sheet of the box carries one sense, cut from what the person picked in the form:
   the light by the hour, the air by the weather, the sound by what they heard,
   smell and taste by what they named. The paper itself is chosen by touch.
   Draft 15: only things you could point at in the room. No rings, squiggles or scattered dots. */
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
  function pendant(c, lx) {
    // A lamp on a cord.
    c.fillRect(lx - 1, 0, 2, 92);
    fillPath(c, `M${lx - 34} 132Q${lx - 30} 96 ${lx} 92Q${lx + 30} 96 ${lx + 34} 132Z`);
    cut(c, () => { c.beginPath(); c.ellipse(lx, 132, 22, 5, 0, 0, TAU); c.fill(); });
  }
  function light(c, m, inside, rand) {
    const t = m.a.time || 'Afternoon', glow = m.a.light || 'Soft';
    if (inside) {
      // Through the window: the sky as it was at that hour.
      const wx = 150, wy = 215;
      if (/Night/.test(t)) { moon(c, wx + 22, wy - 40, 17); for (let i = 0; i < 5; i++) star(c, wx - 50 + rand() * 120, wy - 85 + rand() * 120, 3 + rand() * 3); }
      else if (/Dusk|Golden/.test(t)) sun(c, wx, wy + 60, 24, 10, 16);
      else sun(c, wx + 18, wy - 46, 15, 12, 11);
      if (glow === 'Artificial' || glow === 'Dim' || /Night/.test(t)) pendant(c, 862);
      return;
    }
    const at = {Morning: [210, 190, 34, 14, 40], Midday: [780, 78, 26, 16, 30], Afternoon: [870, 120, 32, 14, 36],
      'Golden hour': [905, 292, 58, 18, 70], Dusk: [190, 318, 44, 12, 46]}[t];
    if (at) sun(c, ...at);
    if (/Dusk/.test(t)) moon(c, 905, 92, 20);
    if (/Night/.test(t)) {
      moon(c, 880, 104, t === 'Late night' ? 26 : 32);
      const n = t === 'Late night' ? 14 : 7;
      for (let i = 0; i < n; i++) { const x = 30 + rand() * (W - 60), y = 24 + rand() * 190; if (!clear(x, y) && Math.hypot(x - 880, y - 104) > 60) star(c, x, y, 4 + rand() * 5); }
    }
  }

  /* ---------- the air, by the weather ---------- */
  function leaf(c, x, y, a, s = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); fillPath(c, 'M-9 0Q0 -8 12 -1Q3 7 -9 0Z'); c.restore(); }
  function flake(c, x, y, r) {
    c.save(); c.translate(x, y); c.lineWidth = Math.max(1, r * .2); c.strokeStyle = c.fillStyle; c.lineCap = 'round';
    for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * .55); c.lineTo(r * .25, -r * .78); c.moveTo(0, -r * .55); c.lineTo(-r * .25, -r * .78); c.stroke(); }
    c.restore();
  }
  function air(c, m, inside, rand) {
    const w = m.a.weather || [], temp = m.a.air || 'Neutral';
    if (inside) {
      // Weather seen from in here: through the window only.
      if (has(w, 'Raining') || has(w, 'Monsoon')) for (let i = 0; i < 26; i++) { const x = 84 + rand() * 130, y = 128 + rand() * 170; line(c, `M${x} ${y}L${x - 3} ${y + 14}`, 1.3); }
      if (has(w, 'Snowing')) for (let i = 0; i < 9; i++) flake(c, 90 + rand() * 120, 130 + rand() * 170, 4 + rand() * 3);
      if (/Hot|Warm/.test(temp) || has(w, 'Hot')) {
        // A pedestal fan in the corner.
        const x = 1010, y = 520;
        c.fillRect(x - 3, y - 150, 6, 150); fillPath(c, `M${x - 34} ${y}Q${x} ${y - 12} ${x + 34} ${y}Z`);
        c.beginPath(); c.arc(x, y - 178, 42, 0, TAU); c.fill();
        cut(c, () => { for (let k = 0; k < 3; k++) { c.save(); c.translate(x, y - 178); c.rotate(k * TAU / 3 + .3); fillPath(c, 'M4 -4Q30 -30 36 -6Q30 6 6 4Z'); c.restore(); } });
      }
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
      for (let i = 0; i < 60; i++) { const x = rand() * W, y = rand() * 520; if (!clear(x, y)) flake(c, x, y, 3 + rand() * 6); }
    }
    if (has(w, 'Windy')) {
      // Leaves torn off and carried sideways.
      for (let i = 0; i < 22; i++) { const x = rand() * W, y = 40 + rand() * 330; if (!clear(x, y)) leaf(c, x, y, -.4 + rand() * .8, .9 + rand() * .7); }
    }
  }

  /* ---------- the sound: the things that made it ---------- */
  const LOUD = {Silent: 0, Quiet: 1, Moderate: 2, Loud: 3, Overwhelming: 4};
  function car(c, x, y, s = 1, bus = false) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (bus) { fillPath(c, 'M0 0V-78Q0 -86 8 -86H196Q208 -86 210 -74L214 0Z'); cut(c, () => { for (let k = 0; k < 6; k++) c.fillRect(14 + k * 31, -74, 25, 22); dot(c, 40, 1, 12); dot(c, 172, 1, 12); }); }
    else { fillPath(c, 'M0 0L6 -20Q12 -30 30 -32L58 -34Q72 -46 92 -46H130Q146 -46 154 -34L172 -30Q186 -26 186 -12V0Z'); cut(c, () => { dot(c, 38, 1, 10); dot(c, 152, 1, 10); fillPath(c, 'M76 -34Q84 -40 96 -40H126Q136 -40 140 -34Z'); }); }
    c.restore();
  }
  function bird(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); fillPath(c, 'M-51 -9Q-21 -19 1 4Q17 -13 46 -8Q17 -5 2 15Q-17 -6 -51 -9Z'); c.restore(); }
  function speaker(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillRect(-36, -120, 72, 120);
    cut(c, () => { dot(c, 0, -82, 20); dot(c, 0, -32, 11); });
    dot(c, 0, -82, 7);
    c.restore();
  }
  function radio(c, x, y) {
    c.save(); c.translate(x, y);
    fillPath(c, 'M-46 0V-46Q-46 -52 -40 -52H40Q46 -52 46 -46V0Z'); c.fillRect(-30, -78, 3, 28);
    cut(c, () => { dot(c, -20, -24, 14); c.fillRect(8, -40, 28, 6); c.fillRect(8, -26, 28, 3); });
    c.restore();
  }
  function ceilingFan(c, x) {
    c.fillRect(x - 2, 0, 4, 60); c.beginPath(); c.ellipse(x, 66, 16, 8, 0, 0, TAU); c.fill();
    fillPath(c, `M${x - 12} 64L${x - 120} 74Q${x - 124} 66 ${x - 116} 60Z M${x + 12} 64L${x + 120} 74Q${x + 124} 66 ${x + 116} 60Z`);
  }
  function fridge(c, x, y) {
    c.save(); c.translate(x, y);
    fillPath(c, 'M0 0V-200Q0 -206 6 -206H84Q90 -206 90 -200V0Z');
    cut(c, () => { c.fillRect(2, -138, 86, 3); c.fillRect(72, -190, 4, 40); c.fillRect(72, -126, 4, 50); });
    c.restore();
  }
  function spout(c, x) {
    // A gutter pouring: rain heard as water hitting the ground.
    c.fillRect(x, 0, 14, 300); fillPath(c, `M${x} 300Q${x} 320 ${x + 26} 324V338H${x + 34}V316Q${x + 14} 310 ${x + 14} 300Z`);
    for (let k = 0; k < 4; k++) line(c, `M${x + 30 + k * 2} 340Q${x + 36 + k * 4} 420 ${x + 30 + k * 5} 510`, 1.6);
  }
  function sound(c, m, rand, people, feet) {
    const hear = m.a.hear || [], level = LOUD[m.a.loud] ?? 2;
    const inside = !/street|terrace|sea|mountain|hills|park|campus|courtyard|wedding|scooter/.test(m.scene);
    if (has(hear, 'Traffic or city noise')) {
      car(c, 30, 492, .9); if (level >= 2) car(c, 836, 494, .95, true);
      if (level >= 3) car(c, 236, 500, .7);
    }
    if (has(hear, 'Music')) { if (inside) speaker(c, 950, 512, 1 + level * .08); else radio(c, 990, 520); }
    if (has(hear, 'Wind or nature')) {
      for (const [x, y, s] of [[186, 112, 1], [270, 76, .66], [120, 92, .5], [960, 140, .58]]) bird(c, x, y, s);
      for (let x = 10; x < W; x += 16 + rand() * 18) if (x < 300 || x > 830) { const h = 14 + rand() * 30; fillPath(c, `M${x} 540Q${x + 2} ${540 - h * .6} ${x + 8} ${540 - h}Q${x + 5} ${540 - h * .5} ${x + 6} 540Z`); }
    }
    if (has(hear, 'Rain or water')) spout(c, inside ? 1060 : 1040);
    if (has(hear, 'A machine or hum')) { if (inside) { ceilingFan(c, 560); if (!has(hear, 'Music')) fridge(c, 960, 512); } else fridge(c, 960, 512); }
  }

  /* ---------- smell, taste and touch ---------- */
  function curl(c, x, y, h, sway, width) {
    // A wisp of steam, thick at the bottom and fraying at the top.
    for (let k = 0; k < 3; k++) {
      const off = (k - 1) * 13;
      line(c, `M${x + off} ${y}C${x + off + sway} ${y - h * .3} ${x + off - sway} ${y - h * .6} ${x + off + sway * .4} ${y - h}`, width * (1 - k * .18));
    }
  }
  function smell(c, m, rand) {
    const s = m.a.smell || [];
    if (has(s, 'Food or cooking')) {
      // A steaming bowl on a stool, up where it can be seen.
      c.fillRect(70, 470, 110, 8); c.fillRect(80, 478, 8, 34); c.fillRect(162, 478, 8, 34);
      fillPath(c, 'M74 430Q80 466 125 468Q170 466 176 430Z'); c.fillRect(68, 425, 114, 7);
      curl(c, 125, 414, 92, 14, 2.6);
    }
    if (has(s, 'Flowers or plants')) {
      for (const [x, h] of [[1010, 140], [1046, 110], [978, 96]]) {
        line(c, `M${x} 600Q${x - 12} ${600 - h * .5} ${x + 4} ${600 - h}`, 2.2);
        for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.save(); c.translate(x + 4 + Math.cos(a) * 8, 600 - h + Math.sin(a) * 8); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 8, 4.5, 0, 0, TAU); c.fill(); c.restore(); }
      }
    }
    if (has(s, 'Perfume or soap')) {
      // A bottle on the side, its stopper and label cut out.
      c.save(); c.translate(70, 600);
      fillPath(c, 'M0 0V-58Q0 -70 12 -72H40Q52 -70 52 -58V0Z'); c.fillRect(18, -88, 16, 16); c.fillRect(14, -94, 24, 7);
      cut(c, () => c.fillRect(10, -46, 32, 20));
      c.restore();
    }
    if (has(s, 'Sea or water')) {
      fillPath(c, 'M760 630Q790 572 860 560Q930 552 960 586Q930 570 902 584Q930 590 940 610Q1010 590 1120 600V630Z');
    }
    if (has(s, 'Rain or earth')) {
      for (let i = 0; i < 9; i++) { const x = i < 5 ? 20 + i * 52 : 830 + (i - 5) * 66; line(c, `M${x} 610Q${x + 4} 590 ${x + 10} 584`, 2); c.save(); c.translate(x + 12, 582); c.rotate(-.6); c.beginPath(); c.ellipse(0, 0, 9, 4, 0, 0, TAU); c.fill(); c.restore(); }
    }
  }
  function taste(c, m, rand) {
    const t = m.a.taste, x = 268, y = 592;
    c.save(); c.translate(x, y);
    if (t === 'Sweet') { for (const [dx, a] of [[0, -.3], [34, .4]]) { c.save(); c.translate(dx, -4); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 11, 7, 0, 0, TAU); c.fill(); fillPath(c, 'M-10 0L-22 -8 -20 8Z M10 0L22 -8 20 8Z'); c.restore(); } }
    else if (t === 'Salty') { fillPath(c, 'M0 0V-36Q0 -46 10 -48H26Q36 -46 36 -36V0Z'); fillPath(c, 'M4 -48Q4 -58 18 -60Q32 -58 32 -48Z'); }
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
      // A railing of iron spikes along the front.
      c.fillRect(0, 588, W, 5); c.fillRect(0, 618, W, 5);
      for (let x = 8; x < W; x += 26) { if (x > 320 && x < 790) continue; c.fillRect(x, 572, 4, 58); fillPath(c, `M${x - 4} 574L${x + 2} 556L${x + 8} 574Z`); }
    } else if (t === 'Grainy') {
      fillPath(c, 'M0 630V604Q160 572 320 600Q460 618 600 602Q780 580 940 596Q1040 606 1120 590V630Z');
    } else if (t === 'Wet') {
      c.beginPath(); c.ellipse(900, 612, 150, 15, 0, 0, TAU); c.fill();
    }
  }
  return {TOUCH, MATERIAL_NAME, material, deckle, light, air, sound, smell, taste, touch, sun, moon, star, curl};
})();
