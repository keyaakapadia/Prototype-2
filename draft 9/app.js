/* Draft 9 · the archive and the sinkhole. */
"use strict";
(function () {
const {Stack, LAYERS, EMOTIONS, ease, mix, clamp} = SOM;
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const MEMS = SOM.all();
const state = {emotion: "", source: "all"};
const sound = SOM.Sound;

/* ---------- the sound switch ---------- */
const soundBtn = $("#sound");
function setSound(on) { if (on) sound.enable(); else sound.disable(); soundBtn.setAttribute("aria-pressed", on); soundBtn.querySelector("span").textContent = on ? "Sound on" : "Sound off"; }
soundBtn.addEventListener("click", () => setSound(!sound.on));

/* ---------- filters ---------- */
const chips = $("#emotions");
["", ...SOM.EMOTION_NAMES].forEach(name => {
  const b = el("button", "chip", name ? `<i style="--c:${EMOTIONS[name].hex}"></i>${name}` : "Every emotion");
  b.type = "button"; b.dataset.e = name; b.setAttribute("aria-pressed", name === "");
  b.addEventListener("click", () => { state.emotion = name; chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.e === name)); filter(); });
  chips.appendChild(b);
});
document.querySelectorAll("#source button").forEach(b => b.addEventListener("click", () => {
  state.source = b.dataset.s; document.querySelectorAll("#source button").forEach(x => x.setAttribute("aria-pressed", x === b)); filter();
}));

/* ---------- the archive: one row per memory, its panes receding to the right ---------- */
const rows = [];
const list = $("#archive");
const sections = {written: el("section", "group"), form: el("section", "group")};
sections.written.innerHTML = `<h2><span>Written for the archive</span><em>${MEMS.filter(m => m.source === "written").length} memories</em></h2>`;
sections.form.innerHTML = `<h2><span>From the form</span><em>${MEMS.filter(m => m.source === "form").length} people · their answers only</em></h2>`;
list.append(sections.written, sections.form);

MEMS.forEach((m, n) => {
  const row = el("article", "mem");
  row.dataset.id = m.id;
  const moods = m.moods.map((md, i) => `<li style="--c:${EMOTIONS[md].hex}" title="${LAYERS[i].name}: ${md}"></li>`).join("");
  row.innerHTML = `
    <div class="meta">
      <p class="no">${m.source === "form" ? "Form no. " + m.no : String(n + 1).padStart(2, "0")}</p>
      <h3><button type="button" class="enter-title">${esc(m.title)}</button></h3>
      <p class="where">${esc([m.whereText, m.year].filter(Boolean).join(" · "))}</p>
      <p class="feel"><i style="--c:${EMOTIONS[m.feeling] ? EMOTIONS[m.feeling].hex : "#fff"}"></i>${esc(m.feelingLabel || "")}${m.a.strength ? " · " + esc(m.a.strength.toLowerCase()) : ""}</p>
      <ol class="moods" aria-label="The emotion of each pane, back to front">${moods}</ol>
      <p class="caption" aria-live="polite"><span class="hint">Tap a pane to hear it</span></p>
      <button type="button" class="enter">Sink into it <span aria-hidden="true">→</span></button>
    </div>
    <div class="stage-row"><div class="host"></div><div class="labels"></div></div>`;
  sections[m.source].appendChild(row);
  const r = {m, row, host: row.querySelector(".host"), labels: row.querySelector(".labels"), caption: row.querySelector(".caption"), stack: null, active: false, hover: 0, hoverT: 0, voice: null, idx: n};
  rows.push(r);
  row.querySelector(".enter").addEventListener("click", () => openStage(m));
  row.querySelector(".enter-title").addEventListener("click", () => openStage(m));
});

function build(r) {
  if (r.stack) return;
  const s = r.stack = new Stack(r.host, r.m, {res: [400, 250], css: [400, 250], dust: 150, dustSize: 1.3});
  s.cam.yaw = .95; s.cam.pitch = .14; s.cam.fov = .4; s.cam.spread = 1;
  s.fit(s.cam, .96, .8); r.base = {...s.cam};
  s.paint(() => r.row.classList.add("painted"));
  SOM.LAYERS.forEach((L, i) => {
    const b = el("button", "pl", `<b>${String(i + 1).padStart(2, "0")}</b>${L.name.replace("The ", "")}`);
    b.type = "button"; b.style.setProperty("--c", EMOTIONS[r.m.moods[i]].hex);
    b.addEventListener("click", () => tap(r, i)); b.addEventListener("mouseenter", () => peek(r, i)); b.addEventListener("mouseleave", () => peek(r, -1));
    b.setAttribute("aria-label", `${L.name}: ${r.m.panes[L.key]}. ${r.m.moods[i]}.`);
    r.labels.appendChild(b);
  });
  r.host.addEventListener("pointermove", e => { const b = r.host.getBoundingClientRect(); peek(r, s.hit(e.clientX - b.left, e.clientY - b.top)); });
  r.host.addEventListener("pointerleave", () => peek(r, -1));
  r.host.addEventListener("click", e => { const b = r.host.getBoundingClientRect(), i = s.hit(e.clientX - b.left, e.clientY - b.top); if (i >= 0) tap(r, i); });
  r.row.addEventListener("pointerenter", () => r.hover = 1);
  r.row.addEventListener("pointerleave", () => { r.hover = 0; });
  placeRow(r, 0);
}
function captionHTML(m, i) {
  const L = LAYERS[i], md = m.moods[i];
  return `<b>${L.name}</b> <i style="--c:${EMOTIONS[md].hex}">${md}</i><br>${esc(m.panes[L.key])}${i === 7 && m.said ? ` <q>${esc(m.said)}</q>` : ""}`;
}
function peek(r, i) {
  if (r.focus >= 0 && i < 0) i = r.focus;
  r.peek = i;
  r.caption.innerHTML = i >= 0 ? captionHTML(r.m, i) : `<span class="hint">Tap a pane to hear it</span>`;
}
function tap(r, i) {
  if (!sound.on) setSound(true);
  rows.forEach(o => { if (o !== r && o.voice) { o.voice.stop(.6); o.voice = null; o.focus = -1; } });
  if (r.voice) { r.voice.stop(.5); r.voice = null; }
  if (r.focus === i) { r.focus = -1; peek(r, -1); return; }
  r.focus = i; peek(r, i);
  r.voice = sound.voice(r.m, i); r.voice.level(.95, .5);
  if (i === 7 && r.m.said) setTimeout(() => sound.speak(r.m.said), 500);
  clearTimeout(r.stopT); r.stopT = setTimeout(() => { if (r.voice) { r.voice.stop(1.5); r.voice = null; } }, 12000);
}
function placeRow(r, t) {
  const s = r.stack, b = r.base; if (!s) return;
  r.hoverT += ((r.hover ? 1 : 0) - r.hoverT) * .08;
  const h = ease(r.hoverT);
  s.cam.yaw = b.yaw + Math.sin(t * .35 + r.idx) * .025 - h * .12;
  s.cam.spread = 1 + h * .22;
  s.cam.dist = b.dist * (1 + h * .12);
  for (let i = 0; i < 8; i++) {
    const want = r.focus === i ? 1 : r.peek === i ? .45 : 0;
    s.lift[i] += (want - s.lift[i]) * .15;
    const emo = state.emotion && r.m.moods[i] !== state.emotion ? 1 : 0;
    const dimWant = Math.max(emo, (r.focus >= 0 && r.focus !== i) ? .7 : 0);
    s.dim[i] += (dimWant - s.dim[i]) * .12;
  }
  const vp = s.viewProj(); s.place(vp);
  const btns = r.labels.children;
  for (let i = 0; i < btns.length; i++) {
    const p = s.project(i, 0, -Stack.PH / 2 - .06, vp);
    if (p) { btns[i].style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`; }
    btns[i].classList.toggle("on", r.focus === i); btns[i].classList.toggle("dim", s.dim[i] > .5);
  }
}

/* only the rows on screen are built and animated */
const io = new IntersectionObserver(es => es.forEach(e => { const r = rows.find(x => x.row === e.target); r.active = e.isIntersecting; if (r.active) build(r); }), {rootMargin: "300px 0px"});
rows.forEach(r => io.observe(r.row));

function filter() {
  let shown = 0;
  rows.forEach(r => {
    const ok = (state.source === "all" || r.m.source === state.source) && (!state.emotion || r.m.moods.includes(state.emotion));
    r.row.hidden = !ok; if (ok) shown++;
  });
  Object.values(sections).forEach(s => s.hidden = !s.querySelector(".mem:not([hidden])"));
  $("#count").textContent = `${shown} of ${rows.length} memories${state.emotion ? ` hold ${state.emotion.toLowerCase()}` : ""}`;
}
filter();

/* ---------- the sinkhole: one memory, entered ---------- */
const stage = $("#stage"), view = $("#view"), cue = $("#cue"), cap = $("#stage-caption"), rail = $("#rail");
let S = null, cur = null, voices = [], spoke = false;
const SEG = {side: .06, turn: .15, reg: .22, end: .95};
LAYERS.forEach((L, i) => {
  const b = el("button", "rl", `<b>${String(i + 1).padStart(2, "0")}</b><span>${L.name}</span><i></i>`); b.type = "button";
  b.addEventListener("click", () => goPane(i)); rail.appendChild(b);
});
function goPane(i) { // scroll to where the eye stops in front of that pane
  const p = SEG.reg + (1 - SEG.reg) * (uOfPane(i) / STOPS);
  stage.scrollTo({top: p * (stage.scrollHeight - stage.clientHeight), behavior: "smooth"});
}
function openStage(m) {
  if (!sound.on) setSound(true);
  cur = m; spoke = false;
  rows.forEach(o => { if (o.voice) { o.voice.stop(.4); o.voice = null; o.focus = -1; } });
  stage.hidden = false; document.body.classList.add("in-stage"); stage.scrollTop = 0;
  $("#st-title").textContent = m.title; $("#st-where").textContent = [m.whereText, m.year].filter(Boolean).join(" · ");
  $("#st-src").textContent = m.source === "form" ? "From the form: built only from the answers picked from lists" : "Written for the archive";
  [...rail.children].forEach((b, i) => b.style.setProperty("--c", EMOTIONS[m.moods[i]].hex));
  if (S) S.destroy();
  view.innerHTML = "";
  S = new Stack(view, m, {res: [1440, 900], css: [960, 600], dust: 520, dustSize: 1.7});
  S.paint();
  layoutStage();
  voices.forEach(v => v.stop(.3)); voices = sound.on ? LAYERS.map((L, i) => sound.voice(m, i)) : [];
  stage.focus();
  history.replaceState(null, "", "#" + m.id);
}
function closeStage() {
  stage.hidden = true; document.body.classList.remove("in-stage");
  voices.forEach(v => v.stop(.6)); voices = []; sound.haze(0);
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (S) { S.destroy(); S = null; } cur = null;
  history.replaceState(null, "", location.pathname);
}
function step(d) { const i = MEMS.indexOf(cur); openStage(MEMS[(i + d + MEMS.length) % MEMS.length]); }
$("#st-close").addEventListener("click", closeStage);
$("#st-prev").addEventListener("click", () => step(-1));
$("#st-next").addEventListener("click", () => step(1));
stage.addEventListener("keydown", e => { if (e.key === "Escape") closeStage(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });

function layoutStage() {
  if (!S) return;
  S.resize();
  const side = {...S.cam, yaw: .98, pitch: .12, fov: .62, reg: 0, spread: 1.15, tz: -3.5 * Stack.GAP * 1.15};
  S.fit(side, .86, .62); side.oy -= S.VH * .04;
  const front = {...S.cam, yaw: 0, pitch: 0, fov: .62, reg: 0, spread: 1.15, tx: 0, ty: 0, ox: 0, oy: -S.VH * .04};
  front.eyeRef = (Stack.PH / 2) / Math.tan(front.fov / 2) / .78;  // the front pane fills most of the height
  front.tz = 0; front.dist = front.eyeRef;
  side.eyeRef = front.eyeRef;
  S.keys = {side, front};
}
window.addEventListener("resize", () => { rows.forEach(r => { if (r.stack) { r.stack.resize(); r.stack.fit(r.stack.cam, .96, .8); r.base = {...r.stack.cam}; } }); layoutStage(); });

/* The dive. Lined up, the panes make one picture. Then the stack opens into a deep tunnel and the eye falls through it:
   it stops in front of each pane in turn (the second first, the place last), with the panes still to come shrinking
   into the hole behind it, and the pane it passes breaks into dust. */
const STOPS = 8.7, DIVE_SPREAD = 3.6;
function focusDist(c) { return (Stack.PH / 2) / Math.tan(c.fov / 2) / .9; }
function stageCam(p) {
  const {side, front} = S.keys, c = S.cam;
  const lerpCam = (a, b, t) => { for (const k of ["tx", "ty", "tz", "yaw", "pitch", "dist", "fov", "reg", "spread", "ox", "oy", "eyeRef"]) c[k] = mix(a[k], b[k], t); };
  if (p < SEG.side) { lerpCam(side, side, 0); return 0; }
  if (p < SEG.turn) { lerpCam(side, front, ease((p - SEG.side) / (SEG.turn - SEG.side))); return 0; }
  if (p < SEG.reg) { lerpCam(front, front, 0); c.reg = ease((p - SEG.turn) / (SEG.reg - SEG.turn)); return 0; }
  lerpCam(front, front, 0);
  const u = clamp((p - SEG.reg) / (1 - SEG.reg)) * STOPS, k = Math.floor(u), f = u - k, sm = f * f * (3 - 2 * f);
  c.reg = 1 - ease(clamp(u));
  c.spread = mix(front.spread, DIVE_SPREAD, ease(clamp(u)));
  const D = focusDist(c);
  const stop = j => j <= 0 ? front.eyeRef : j <= 8 ? S.z(8 - j, c) + D : S.z(0, c) + D - (j - 8) * D * 1.2;
  const eyeZ = mix(stop(k), stop(k + 1), k >= 8 ? f : sm);
  c.tz = eyeZ - c.dist;
  return Math.max(.001, u / STOPS);
}
function uOfPane(i) { return 8 - i; }
const CUES = [
  [0, "Eight panes of glass. The place is at the back; the second it all comes down to is at the front."],
  [SEG.side, "Turn to face it."],
  [SEG.turn, "Line them up, and the panes make one picture: the memory."],
  [SEG.reg + .01, "Now sink in. Every pane you pass comes apart."],
  [SEG.end, "At the bottom there's only the place, and barely that."]
];

let lastSound = 0;
function stageFrame(t) {
  if (!S || !S.keys) return;
  const max = stage.scrollHeight - stage.clientHeight, p = max > 0 ? stage.scrollTop / max : 0;
  const dive = stageCam(p);
  const vp = S.viewProj(); S.place(vp);
  // the pane you're closest to, and how close
  let near = -1, nearD = 1e9;
  for (let i = 0; i < 8; i++) { const d = S.depth(i, vp); S.burst[i] = dive > 0 ? clamp(1 - (d - .15) / 1.1) * (d > .1 ? 1 : 0) : 0; if (d > .12 && d < nearD) { nearD = d; near = i; } }
  S.drawDust(t, dive > 0 ? 1.2 : 1);
  const focus = dive > 0 ? near : -1;
  let c = CUES[0][1]; CUES.forEach(([q, s]) => { if (p >= q) c = s; });
  if (cue.dataset.t !== c) { cue.dataset.t = c; cue.textContent = c; cue.classList.remove("in"); void cue.offsetWidth; cue.classList.add("in"); }
  const shown = focus >= 0 ? focus : -1;
  if (cap.dataset.i !== String(shown) || cap.dataset.m !== cur.id) {
    cap.dataset.i = shown; cap.dataset.m = cur.id;
    if (shown >= 0) {
      const L = LAYERS[shown], md = cur.moods[shown];
      cap.innerHTML = `<p class="k"><b>${String(shown + 1).padStart(2, "0")} · ${L.name}</b> <i style="--c:${EMOTIONS[md].hex}">${md}</i></p>
        <p class="s">${esc(cur.panes[L.key])}${shown === 7 && cur.said ? ` <q>${esc(cur.said)}</q>` : ""}</p>
        <p class="tools"><button type="button" data-copy="${shown}">Copy this pane's ChatGPT prompt</button><span>save the image as <code>img/${cur.id}/${L.key}.png</code></span></p>`;
    } else cap.innerHTML = "";
  }
  [...rail.children].forEach((b, i) => { b.classList.toggle("on", i === focus); b.classList.toggle("gone", dive > 0 && S.depth(i, vp) < .14); });
  // the sound follows where you are: everything softly at the start, then the pane ahead of you
  if (voices.length && t - lastSound > .1) {
    lastSound = t;
    voices.forEach((v, i) => {
      let lv;
      if (dive <= 0) lv = i === 6 ? .34 : i === 7 ? .26 : .17;
      else { const d = S.depth(i, vp), D = focusDist(S.cam); lv = d < .1 ? 0 : .04 + .92 * Math.exp(-Math.pow((d - D * .85) / (D * .6), 2)); }
      v.level(lv, .35);
    });
    sound.haze(dive * (.35 + .6 * (1 - cur.clarity)));
    if (cur.said && near === 7 && dive > 0 && nearD < 1.2 && !spoke) { spoke = true; sound.speak(cur.said); }
    if (dive <= 0) spoke = false;
  }
}
cap.addEventListener("click", e => { const b = e.target.closest("[data-copy]"); if (!b || !cur) return; copy(SOM.prompt(cur, +b.dataset.copy), b, "Copied: paste it into ChatGPT"); });
$("#st-copy-all").addEventListener("click", e => copy(LAYERS.map((L, i) => `— ${i + 1} · ${L.name} —\n` + SOM.prompt(cur, i)).join("\n\n"), e.currentTarget, "All eight copied"));
$("#copy-master").addEventListener("click", e => copy(SOM.MASTER_PROMPT, e.currentTarget, "Copied"));
function copy(text, btn, msg) {
  const done = () => { const o = btn.textContent; btn.textContent = msg; setTimeout(() => btn.textContent = o, 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => fallback()); else fallback();
  function fallback() { const ta = el("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); done(); }
}

/* ---------- one clock for everything ---------- */
function frame(ms) {
  const t = ms / 1000;
  if (S && !stage.hidden) stageFrame(t);
  else rows.forEach(r => { if (r.active && r.stack && !r.row.hidden) { placeRow(r, t); if (r.stack.ready || r.stack.points.length) r.stack.drawDust(t); } });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const start = MEMS.find(m => "#" + m.id === location.hash);
if (start) openStage(start);
})();
