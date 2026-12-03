/* Draft 9 · the sound of each pane, made in the browser (Web Audio), so it needs no files.
   Every pane has its own sound and its own emotion:
     the place    room tone, sea, traffic, rails …       the hour     birds, crickets, a lamp's hum
     the weather  rain, monsoon, wind, cicadas, hush      the people   breathing, or voices and laughter
     the sound    what they heard: music, traffic, water, a hum, silence
     the senses   the touch: brushing, drips, crackle, glass, sand   the feeling   a motif in that emotion
     the second   a bell, and the words if something was said
   Under each one runs a quiet drone in that pane's emotion. A pane with its own recording
   (audio/<id>/<pane>.mp3, listed in data/media.js) plays that instead. */
"use strict";
SOM.Sound = (function () {
  let ac = null, input, blur, buffers = {}, timer = null;
  const voices = new Set();

  function init() {
    if (ac) return ac;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    input = ac.createGain();
    blur = ac.createBiquadFilter(); blur.type = "lowpass"; blur.frequency.value = 16000; blur.Q.value = .4;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    const out = ac.createGain(); out.gain.value = .9;
    const verb = ac.createConvolver(), send = ac.createGain(); send.gain.value = .32;
    const len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir;
    input.connect(blur); blur.connect(comp); blur.connect(send); send.connect(verb); verb.connect(comp); comp.connect(out); out.connect(ac.destination);
    const sr = ac.sampleRate, mk = (sec, fn) => { const b = ac.createBuffer(1, sr * sec, sr), d = b.getChannelData(0); fn(d); return b; };
    buffers.white = mk(2, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    buffers.brown = mk(4, d => { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } });
    buffers.pink = mk(4, d => { let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .2; } });
    timer = setInterval(pump, 60);
    return ac;
  }

  /* the scheduler: every voice keeps a few loops of events, scheduled a little ahead */
  function pump() {
    if (!ac) return;
    const horizon = ac.currentTime + .3;
    voices.forEach(v => v.loops.forEach(l => { while (l.next < horizon) { try { l.play(l.next); } catch (e) {} l.next += Math.max(.02, l.every()); } }));
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- building blocks ---------- */
  function noise(v, kind, ftype, freq, q, gain) {
    const s = ac.createBufferSource(); s.buffer = buffers[kind]; s.loop = true; s.loopStart = Math.random();
    const f = ac.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(v.bus); s.start(ac.currentTime, Math.random() * 1.5); v.nodes.push(s);
    return {s, f, g};
  }
  function lfo(v, param, rate, depth) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); v.nodes.push(o); return o;
  }
  function tone(dest, t, f, dur, type = "sine", gain = .1, attack = .01, f2 = 0) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
  }
  function burst(dest, t, dur, freq, q, gain, kind = "white") {
    const s = ac.createBufferSource(); s.buffer = buffers[kind];
    const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(.02, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function bell(dest, t, f, gain = .12, dur = 3.2) {
    const c = ac.createOscillator(), mo = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
    c.frequency.value = f; mo.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(1, t + dur);
    mo.connect(mg); mg.connect(c.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    c.connect(g); g.connect(dest); c.start(t); mo.start(t); c.stop(t + dur); mo.stop(t + dur);
  }
  const loop = (v, every, play, delay = 0) => v.loops.push({next: ac.currentTime + delay + Math.random() * .3, every, play});
  const note = (E, step, oct = 1) => E.root * oct * Math.pow(2, E.scale[((step % E.scale.length) + E.scale.length) % E.scale.length] / 12) * Math.pow(2, Math.floor(step / E.scale.length));

  /* ---------- pieces of sound ---------- */
  function drone(v, mood, level = .03) { // the emotion under every pane
    const E = SOM.EMOTIONS[mood];
    [0, 2].forEach((st, j) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = j ? "triangle" : "sine"; o.frequency.value = note(E, st, .5); g.gain.value = level / (j + 1);
      o.connect(g); g.connect(v.bus); o.start(); v.nodes.push(o); lfo(v, g.gain, .08 + j * .05, level * .4); });
  }
  function birds(v, rate) { loop(v, () => rnd(1.2, 4) / rate, t => { const n = 2 + (Math.random() * 3 | 0), f = rnd(2400, 3600); for (let i = 0; i < n; i++) tone(v.bus, t + i * .11, f * rnd(.9, 1.15), .09, "sine", .03, .005, f * rnd(1.2, 1.5)); }); }
  function crickets(v, level) { loop(v, () => .9, t => { for (let i = 0; i < 3; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 4400; g.gain.setValueAtTime(0, t + i * .06); g.gain.linearRampToValueAtTime(level, t + i * .06 + .01); g.gain.linearRampToValueAtTime(0, t + i * .06 + .04); o.connect(g); g.connect(v.bus); o.start(t + i * .06); o.stop(t + i * .06 + .05); } }); }
  function hum(v, level) { [50, 100, 150].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = level / (i + 1); o.connect(g); g.connect(v.bus); o.start(); v.nodes.push(o); }); }
  function rain(v, level, heavy) {
    noise(v, "white", "highpass", heavy ? 600 : 1100, .5, level * .5); noise(v, "pink", "bandpass", 2600, .6, level * .6);
    loop(v, () => rnd(.03, .2) / (heavy ? 2 : 1), t => tone(v.bus, t, rnd(1200, 2400), .04, "sine", level * .25, .002, rnd(500, 900)));
    if (heavy) loop(v, () => rnd(9, 18), t => burst(v.bus, t, 3.5, 70, .7, level * 1.6, "brown"), 3);
  }
  function wind(v, level) { const n = noise(v, "white", "bandpass", 500, 1.1, level * .55); lfo(v, n.f.frequency, .09, 320); lfo(v, n.g.gain, .13, level * .3); }
  function babble(v, count, level, laugh) {
    for (let i = 0; i < count; i++) {
      const n = noise(v, "white", "bandpass", 600, 5, 0), base = rnd(.7, 1.3);
      loop(v, () => rnd(.12, .3) + (Math.random() < .15 ? rnd(.4, 1.2) : 0), t => {
        n.f.frequency.setValueAtTime(rnd(320, 1150) * base, t); const d = rnd(.08, .2);
        n.g.gain.setValueAtTime(0, t); n.g.gain.linearRampToValueAtTime(level * rnd(.4, 1) / Math.sqrt(count) * 1.4, t + .03); n.g.gain.linearRampToValueAtTime(0, t + d);
      }, i * .13);
    }
    if (laugh) loop(v, () => rnd(3, 7), t => { const f = rnd(650, 900); for (let i = 0; i < 5; i++) burst(v.bus, t + i * .13, .09, f * (1 - i * .03), 6, level * .9); }, 1);
  }
  function traffic(v, level) { noise(v, "brown", "lowpass", 150, .7, level * .9); loop(v, () => rnd(4, 10), t => { const f = pick([330, 392, 415]); tone(v.bus, t, f, .32, "square", level * .05, .01); tone(v.bus, t, f * 1.26, .32, "square", level * .04, .01); }, 2); }
  function water(v, level) { noise(v, "pink", "bandpass", 1400, .8, level * .25); loop(v, () => rnd(.05, .25), t => tone(v.bus, t, rnd(600, 1500), .06, "sine", level * .2, .003, rnd(1600, 2600))); }
  function breath(v, level) { const n = noise(v, "pink", "lowpass", 800, .6, 0); lfo(v, n.g.gain, .2, level * .5); }

  function music(v, mood, level, radio) {
    const E = SOM.EMOTIONS[mood], beat = 60 / E.tempo;
    let dest = v.bus;
    if (radio) { const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1300; f.Q.value = .8; f.connect(v.bus); dest = f; }
    let i = 0;
    switch (E.pattern) {
      case "pad": loop(v, () => beat * 4, t => [0, 2, 3].forEach(s => tone(dest, t, note(E, s), beat * 6, "sine", level * .35, beat * 1.5))); loop(v, () => beat * rnd(2, 5), t => tone(dest, t, note(E, (Math.random() * 5) | 0, 2), 2.5, "sine", level * .2, .05)); break;
      case "arp": loop(v, () => beat / 2, t => tone(dest, t, note(E, i++ % 8, 2), .4, "triangle", level * .35, .005)); break;
      case "pulse": loop(v, () => beat / 2, t => { tone(dest, t, note(E, (i++ % 4) * 2 % 5, 1), .12, "square", level * .12, .004); }); loop(v, () => beat * 8, t => tone(dest, t, note(E, 0, 2), beat * 4, "sawtooth", level * .05, beat * 3, note(E, 4, 2))); break;
      case "heart": loop(v, () => beat, t => { tone(dest, t, 58, .16, "sine", level * .9, .005, 40); tone(dest, t + .24, 52, .14, "sine", level * .6, .005, 38); }); loop(v, () => beat * 4, t => [0, 1, 2, 3].forEach(s => tone(dest, t, note(E, s), beat * 5, "sine", level * .14, beat))); break;
      case "swell": loop(v, () => beat * 6, t => { [0, 1, 2].forEach(s => tone(dest, t, note(E, s), beat * 9, "sine", level * .3, beat * 3)); tone(dest, t + beat, note(E, 3, 2), beat * 7, "sine", level * .1, beat * 3); }); break;
      case "musicbox": loop(v, () => beat * pick([1, 1, 1, 2]), t => { const o = ac.createOscillator(), g = ac.createGain(), w = ac.createOscillator(), wg = ac.createGain(); o.type = "triangle"; o.frequency.value = note(E, pick([0, 1, 2, 3, 4, 5, 7]), 4); w.frequency.value = 5; wg.gain.value = 6; w.connect(wg); wg.connect(o.detune); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level * .3, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4); o.connect(g); g.connect(dest); o.start(t); w.start(t); o.stop(t + 1.5); w.stop(t + 1.5); }); break;
      case "tremolo": { const g = ac.createGain(); g.gain.value = level * .12; g.connect(dest); [0, 1].forEach(s => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = note(E, s, .5); const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700; o.connect(f); f.connect(g); o.start(); v.nodes.push(o); }); lfo(v, g.gain, 9, level * .1);
        loop(v, () => beat * rnd(3, 7), t => tone(dest, t, note(E, pick([2, 4]), 4), .6, "sine", level * .15, .002)); break; }
      case "descend": loop(v, () => beat * 2, t => tone(dest, t, note(E, 4 - (i++ % 5), 1), beat * 3.5, "triangle", level * .3, .03)); break;
      case "sparse": { const d = ac.createDelay(1.5), fb = ac.createGain(); d.delayTime.value = beat * 1.5; fb.gain.value = .5; d.connect(fb); fb.connect(d); d.connect(dest);
        loop(v, () => beat * rnd(3, 6), t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = note(E, (Math.random() * 5) | 0, 2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level * .3, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 2.5); o.connect(g); g.connect(dest); g.connect(d); o.start(t); o.stop(t + 2.6); }); break; }
      case "resolve": loop(v, () => beat * 4, t => { [0, 1, 2].forEach(s => tone(dest, t, note(E, s), beat * 2, "sine", level * .25, .2)); [0, 3, 2].forEach(s => tone(dest, t + beat * 2, note(E, s), beat * 2.5, "sine", level * .28, .2)); }); break;
      case "rise": { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1500; f.connect(dest); loop(v, () => beat, t => tone(f, t, note(E, i++ % 5, 1), beat * .9, "sawtooth", level * .12, .03)); break; }
      case "drone": [0, 1].forEach(s => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = note(E, s, .5); g.gain.value = level * .2; o.connect(g); g.connect(dest); o.start(); v.nodes.push(o); lfo(v, g.gain, .07 + s * .04, level * .1); }); break;
    }
  }

  /* ---------- the eight panes ---------- */
  function build(v, m, i) {
    const a = m.a, key = SOM.KEYS[i], mood = m.moods[i];
    const loud = {Silent: .15, Quiet: .45, Moderate: .7, Loud: .9, Overwhelming: 1}[a.loud] ?? .7;
    const w = a.weather || [], hear = a.hear || [];
    const count = {"Just me": 1, "One other person": 2, "A few people": 4, "A crowd": 12}[a.who] || 2;
    if (key !== "feeling" && key !== "second") drone(v, mood, .022);
    switch (key) {
      case "place": {
        const s = m.scene;
        if (s === "sea") { const n = noise(v, "pink", "lowpass", 700, .5, .25); lfo(v, n.g.gain, .1, .2); }
        else if (/street|market|compound|scooter/.test(s)) traffic(v, .35);
        else if (s === "train") { noise(v, "brown", "lowpass", 160, .6, .5); loop(v, () => 1.15, t => { burst(v.bus, t, .06, 1800, 3, .25); burst(v.bus, t + .16, .06, 1600, 3, .22); }); }
        else if (s === "car") { noise(v, "brown", "lowpass", 90, .6, .7); noise(v, "pink", "bandpass", 420, .8, .08); }
        else if (a.inout === "Outside") { const n = noise(v, "pink", "lowpass", 900, .5, .12); lfo(v, n.g.gain, .07, .06); }
        else noise(v, "brown", "lowpass", 220, .6, .35);
        break;
      }
      case "hour": {
        const t = a.time || "", night = /Night/.test(t);
        if (a.inout !== "Inside" && /Morning|Midday|Afternoon/.test(t)) birds(v, t === "Morning" ? 1.6 : .8);
        if (/Golden|Dusk/.test(t)) { crickets(v, .02); birds(v, .4); }
        if (night) crickets(v, .03);
        if (a.light === "Artificial" || (a.inout === "Inside" && night)) hum(v, .03);
        if (a.light === "Bright") { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 1760; g.gain.value = .006; o.connect(g); g.connect(v.bus); o.start(); v.nodes.push(o); lfo(v, g.gain, 4, .004); }
        break;
      }
      case "air": {
        if (w.includes("Monsoon")) rain(v, .55, true); else if (w.includes("Raining")) rain(v, .4, false);
        if (w.includes("Windy")) wind(v, .35);
        if (w.includes("Snowing")) { noise(v, "pink", "lowpass", 2200, .5, .05); loop(v, () => rnd(2, 5), t => bell(v.bus, t, rnd(2200, 3200), .015, 1.5)); }
        if (w.includes("Hot")) { const n = noise(v, "white", "bandpass", 5200, 8, .22); lfo(v, n.g.gain, 42, .2); }
        if (w.includes("Humid")) noise(v, "brown", "lowpass", 300, .5, .18);
        if (w.includes("Cold") || a.air === "Freezing") { const n = noise(v, "white", "bandpass", 1400, 16, .14); lfo(v, n.f.frequency, .05, 300); }
        if (!w.length || w.every(x => x === "Indoors, no idea" || x === "Clear")) noise(v, "pink", "lowpass", 1200, .5, .05);
        break;
      }
      case "people":
        if (count === 1) breath(v, .25);
        else babble(v, count === 12 ? 10 : count, .5, /Joy|Excitement|Love/.test(mood));
        break;
      case "sound":
        if (hear.includes("Music")) music(v, mood, .7 * loud, true);
        if (hear.includes("Voices or laughter")) babble(v, 3, .45 * loud, true);
        if (hear.includes("Traffic or city noise")) traffic(v, .45 * loud);
        if (hear.includes("Wind or nature")) { wind(v, .25 * loud); birds(v, 1); }
        if (hear.includes("Rain or water")) water(v, .6 * loud);
        if (hear.includes("A machine or hum")) hum(v, .05 * loud);
        if (hear.includes("Silence") || !hear.length) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 6800; g.gain.value = .004; o.connect(g); g.connect(v.bus); o.start(); v.nodes.push(o); }
        break;
      case "senses": {
        const t = a.touch;
        if (t === "Soft") { const n = noise(v, "pink", "lowpass", 1100, .5, 0); lfo(v, n.g.gain, .28, .12); }
        if (t === "Smooth") { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = note(SOM.EMOTIONS[mood], 0, 4); g.gain.value = .03; o.connect(g); g.connect(v.bus); o.start(); v.nodes.push(o); lfo(v, o.frequency, .3, 4); }
        if (t === "Rough") loop(v, () => rnd(.04, .18), t0 => burst(v.bus, t0, .015, rnd(1500, 3000), 2, .18));
        if (t === "Sharp") loop(v, () => rnd(.6, 2), t0 => tone(v.bus, t0, rnd(3000, 5200), .25, "sine", .04, .001));
        if (t === "Grainy") { const n = noise(v, "white", "highpass", 4500, .5, .03); lfo(v, n.g.gain, 3.3, .025); }
        if (t === "Sticky") loop(v, () => rnd(.8, 2.2), t0 => tone(v.bus, t0, 190, .08, "sine", .12, .003, 80));
        if (t === "Wet") loop(v, () => rnd(.2, .9), t0 => tone(v.bus, t0, rnd(800, 1300), .07, "sine", .1, .002, rnd(300, 500)));
        if ((a.smell || []).includes("Food or cooking")) loop(v, () => rnd(.03, .12), t0 => burst(v.bus, t0, .02, rnd(3500, 6000), 1, .05));
        break;
      }
      case "feeling": music(v, mood, .8, false); break;
      case "second": { const E = SOM.EMOTIONS[mood]; loop(v, () => 3.4, t => { bell(v.bus, t, note(E, 0, 2), .1, 3.5); bell(v.bus, t + .02, note(E, 2, 4), .03, 2.2); }); break; }
    }
  }

  function media(m, i) { const md = (window.SOM_MEDIA || {})[m.id]; return md && md.audio && md.audio[SOM.KEYS[i]]; }

  /* A voice is one pane's sound. start() fades it in; level() sets how loud; stop() fades it out and frees it. */
  function voice(m, i) {
    init();
    const v = {m, i, bus: ac.createGain(), out: ac.createGain(), nodes: [], loops: [], live: true};
    v.out.gain.value = 0; v.bus.connect(v.out); v.out.connect(input);
    const file = media(m, i);
    if (file) { const el = new Audio(file); el.loop = true; el.crossOrigin = "anonymous"; const src = ac.createMediaElementSource(el); src.connect(v.bus); el.play().catch(() => {}); v.el = el; }
    else build(v, m, i);
    voices.add(v);
    v.level = (x, sec = .6) => { const t = ac.currentTime; v.out.gain.cancelScheduledValues(t); v.out.gain.setValueAtTime(v.out.gain.value, t); v.out.gain.linearRampToValueAtTime(x, t + sec); };
    v.stop = (sec = 1.2) => { if (!v.live) return; v.live = false; v.level(0, sec); setTimeout(() => { voices.delete(v); v.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); if (v.el) v.el.pause(); v.out.disconnect(); }, sec * 1000 + 200); };
    return v;
  }

  let on = false;
  return {
    get on() { return on; },
    enable() { init(); ac.resume(); on = true; },
    disable() { on = false; voices.forEach(v => v.stop(.4)); },
    voice: (m, i) => voice(m, i),
    /* how muffled the whole memory sounds, 0 clear … 1 gone */
    haze(x) { if (!ac) return; blur.frequency.setTargetAtTime(16000 * Math.pow(1 - x * .94, 2.2) + 280, ac.currentTime, .25); },
    speak(text) {
      if (!on || !text || !window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices();
      u.voice = vs.find(x => /en-IN/.test(x.lang)) || vs.find(x => /en-GB/.test(x.lang)) || null;
      u.rate = .86; u.pitch = 1; u.volume = .75; speechSynthesis.speak(u);
    }
  };
})();
