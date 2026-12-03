/* The Shape of Memory · Draft 9 · Sinkhole
   The model: every memory is eight panes of glass, back to front.
   The back pane is the place, vague. Each pane in front adds one thing that was kept,
   until the second that stayed sharp. Each pane carries its own emotion. */
"use strict";

const SOM = window.SOM = {};

SOM.LAYERS = [
  {key: "place",   name: "The place",   only: "the place itself, empty, with no people in it",
   style: "Very soft focus, low contrast and dim, like the back of a memory you can barely see."},
  {key: "hour",    name: "The hour",    only: "only the light: the sky, the sun or the lamps, and the light they throw",
   style: "Light only, glowing out of the black. No objects, no people, no buildings."},
  {key: "air",     name: "The weather", only: "only the weather in the air",
   style: "Just the particles of the weather (drops, flakes, haze, mist, wind-blown dust), floating on black. No ground, no buildings, no people."},
  {key: "people",  name: "The people",  only: "only the people, standing where they stood",
   style: "Real people, softly lit from the front, faces gentle and not too detailed, edges dissolving into the black. No background, no furniture."},
  {key: "sound",   name: "The sound",   only: "the sound made visible, as faint glowing ripples, waves and streaks coming from where it came from",
   style: "Sparse traces of light, like a long-exposure photograph of sound. Nothing solid."},
  {key: "senses",  name: "The senses",  only: "only the smells, textures and tastes, as close-up fragments floating in the dark",
   style: "Close details floating in black (steam, smoke, fabric, skin, food), sparse and drifting."},
  {key: "feeling", name: "The feeling", only: "only the feeling, as coloured light washing across the frame",
   style: "No objects at all. A glow, light leaks and haze in the feeling's colour, like light spilling onto film."},
  {key: "second",  name: "The second",  only: "only the one detail that stayed sharp",
   style: "This one is crisp, fully in focus and clear, small in the frame where it happened, with everything around it black."}
];
SOM.KEYS = SOM.LAYERS.map(l => l.key);

/* Twelve emotions: the nine the form offers, plus relief, pride and guilt for the written memories.
   Each has a colour, and a key and mode for its sound (see sound.js). */
SOM.EMOTIONS = {
  Calm:       {hex: "#7fd6c8", root: 146.83, scale: [0, 2, 4, 7, 9],     tempo: 52,  pattern: "pad"},
  Joy:        {hex: "#ffd84d", root: 261.63, scale: [0, 4, 7, 12, 16],   tempo: 112, pattern: "arp"},
  Excitement: {hex: "#ff8a3d", root: 329.63, scale: [0, 2, 4, 7, 9, 12], tempo: 144, pattern: "pulse"},
  Love:       {hex: "#ff6f91", root: 174.61, scale: [0, 4, 7, 11, 14],   tempo: 66,  pattern: "heart"},
  Awe:        {hex: "#a99bff", root: 110.00, scale: [0, 7, 14, 19, 26],  tempo: 40,  pattern: "swell"},
  Nostalgia:  {hex: "#e7ac6b", root: 155.56, scale: [0, 4, 7, 9, 12],    tempo: 76,  pattern: "musicbox"},
  Fear:       {hex: "#c6e65a", root: 98.00,  scale: [0, 1, 6, 7, 13],    tempo: 96,  pattern: "tremolo"},
  Grief:      {hex: "#5b7fe0", root: 146.83, scale: [0, 3, 7, 10, 12],   tempo: 46,  pattern: "descend"},
  Loneliness: {hex: "#9cc3d8", root: 220.00, scale: [0, 3, 7, 10, 14],   tempo: 40,  pattern: "sparse"},
  Relief:     {hex: "#9fe39a", root: 196.00, scale: [0, 5, 7, 4, 12],    tempo: 60,  pattern: "resolve"},
  Pride:      {hex: "#f0b84a", root: 233.08, scale: [0, 5, 10, 12, 17],  tempo: 88,  pattern: "rise"},
  Guilt:      {hex: "#a283c2", root: 116.54, scale: [0, 6, 1, 7],        tempo: 38,  pattern: "drone"}
};
SOM.EMOTION_NAMES = Object.keys(SOM.EMOTIONS);

/* The form's colours, as light on black. */
SOM.COLORS = {Red: "#ff4d4d", Orange: "#ff8f3f", Yellow: "#ffd64a", Green: "#5fd38a", Blue: "#4f8dff", Purple: "#a774ff",
  Pink: "#ff7ab8", Brown: "#b97a4e", Grey: "#9aa3ad", Black: "#3b3f4a", White: "#f2f4f8", Gold: "#e9b949"};

SOM.rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
SOM.rgba = (hex, a) => { const [r, g, b] = SOM.rgb(hex); return `rgba(${r},${g},${b},${a})`; };
SOM.hash = s => [...String(s)].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
SOM.rand = seed => { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };

/* How clear it is today: how much of each pane survives. The second always stays whole. */
SOM.CLARITY = {"Sharp, like it just happened": 1, "Clear": .82, "Patchy": .6, "Hazy": .42, "Mostly gone": .22};
SOM.AGO = {"Less than a year": 0, "1 to 5 years": .08, "5 to 15 years": .16, "More than 15 years": .24};
SOM.WHEN_X = {"Right at the start": .26, "In the middle": .5, "At the very end": .74};

/* The words people pick, read as a leaning toward an emotion. */
const WORD_MOOD = {Warm: "Love", Tender: "Love", Safe: "Calm", Quiet: "Calm", Light: "Joy", Bright: "Joy", Fast: "Excitement",
  Chaotic: "Excitement", Tense: "Fear", Strange: "Awe", Heavy: "Grief", Slow: "Nostalgia"};

const WHERE_PHRASE = {"Home": "At home", "Someone else's home": "At someone else's home", "School or campus": "On campus",
  "On the street or in the city": "Out in the city", "Outdoors in nature": "Outdoors, in nature", "Hospital": "In a hospital",
  "At an event or venue": "At an event", "A shop": "In a shop"};
const WHO_PHRASE = {"Just me": "Just me", "One other person": "The two of us", "A few people": "A few of us", "A crowd": "A crowd"};
const lower = s => (s || "").charAt(0).toLowerCase() + (s || "").slice(1);
const list = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

function sceneFor(a) {
  const sea = (a.smell || []).includes("Sea or water") || (a.hear || []).includes("Rain or water");
  switch (a.where) {
    case "Home": case "Someone else's home": return a.inout === "Outside" ? "courtyard" : "room";
    case "School or campus": return a.inout === "Outside" ? "campus" : "corridor";
    case "On the street or in the city": return a.inout === "Inside" ? "cafe" : "street";
    case "Outdoors in nature": return sea ? "sea" : "hills";
    case "Hospital": return "ward";
    case "At an event or venue": return "hall";
    case "A shop": return "shop";
  }
  return a.inout === "Outside" ? "hills" : "room";
}

function peopleFor(a) {
  switch (a.who) {
    case "Just me": return [["", "stand", .5, 1]];
    case "One other person": return [["", "stand", .44, 1], ["", "stand", .57, .96]];
    case "A few people": return [["", "stand", .3, .96], ["", "stand", .42, 1.02], ["", "stand", .56, 1], ["", "stand", .69, .94]];
    case "A crowd": return [["", "crowd", .3, .8, 9], ["", "crowd", .7, .8, 9], ["", "stand", .5, 1]];
  }
  return [["", "stand", .5, 1]];
}

/* A form response's panes, written only from the answers people picked from lists. */
function panesFor(a) {
  const ago = a.ago ? `, ${lower(a.ago)} ago` : "";
  const weather = (a.weather || []).filter(w => w !== "Indoors, no idea");
  const hear = (a.hear || []).map(h => h.replace(" or laughter", "").replace(" or city noise", "").replace(" or nature", "").replace(" or water", "").replace("A machine or hum", "a hum"));
  const smell = (a.smell || []).filter(s => s !== "Nothing").map(s => lower(s.replace(" or earth", "").replace(" or plants", "").replace(" or soap", "").replace(" or cooking", "").replace(" or water", "")));
  const feel = a.feeling === "Mixed" && a.mixed.length ? list(a.mixed) : a.feeling;
  return {
    place: (WHERE_PHRASE[a.where] || (a.inout === "Outside" ? "Outside" : "Inside")) + ago,
    hour: [a.time, a.light && lower(a.light) + " light"].filter(Boolean).join(", "),
    air: [weather.length ? list(weather.map(lower)) : "indoors, no weather", a.air && "the air " + lower(a.air)].filter(Boolean).join(" · "),
    people: WHO_PHRASE[a.who] || "",
    sound: [hear.length ? list(hear.map(lower)) : "", a.loud && lower(a.loud)].filter(Boolean).join(" · "),
    senses: [smell.length ? "smells of " + list(smell) : "no smell", a.touch && lower(a.touch) + " to the touch", a.taste && a.taste !== "No taste" ? lower(a.taste) : ""].filter(Boolean).join(" · "),
    feeling: [feel, a.strength && lower(a.strength), (a.words || []).map(lower).join(", ")].filter(Boolean).join(" · "),
    second: [a.detail, a.when && a.when !== "I'm not sure" ? lower(a.when) : "somewhere in it", a.intense && lower(a.intense.replace("Yes, it's", "it's").replace("No, it's", "it's"))].filter(Boolean).join(" · ")
  };
}

function moodsFor(a) {
  const main = a.feeling === "Mixed" ? (a.mixed[0] || "Nostalgia") : (a.feeling || "Nostalgia");
  const end = a.feeling === "Mixed" ? (a.mixed[1] || main) : main;
  const w = (a.words || []).map(x => WORD_MOOD[x]).filter(Boolean);
  const old = a.ago === "More than 15 years" || a.ago === "5 to 15 years";
  const start = a.change === "Turned into something else" ? main : (w[0] || main);
  return [old ? "Nostalgia" : start, w[1] || start, w[2] || w[0] || main, main, w[0] || main, w[1] || end,
          a.change === "Turned into something else" ? end : main, end];
}

let formNo = 0;
SOM.normalize = function (raw, source) {
  const a = source === "written" ? raw.a : raw;
  const m = {
    id: raw.id, source, a,
    title: raw.title || "",
    year: raw.year || (a.ago ? lower(a.ago) + " ago" : ""),
    whereText: raw.where_text || WHERE_PHRASE[a.where] || "",
    scene: raw.scene || sceneFor(a),
    moods: raw.moods || moodsFor(a),
    people: raw.people || peopleFor(a),
    panes: raw.panes || panesFor(a),
    said: raw.said || "",
    object: raw.object || ""
  };
  if (source === "form") {
    formNo += 1;
    m.no = String(formNo).padStart(2, "0");
    if (!m.title) m.title = "Untitled, no. " + m.no;
  }
  m.palette = (a.colors || []).map(c => SOM.COLORS[c]).filter(Boolean);
  if (!m.palette.length) m.palette = ["#9aa3ad"];
  m.feeling = a.feeling === "Mixed" && a.mixed.length ? a.mixed[0] : (a.feeling || m.moods[6]);
  m.feelingLabel = a.feeling === "Mixed" && a.mixed.length ? a.mixed.join(" + ") : a.feeling;
  m.clarity = SOM.CLARITY[a.clarity] ?? .7;
  m.age = SOM.AGO[a.ago] ?? .1;
  m.seed = SOM.hash(m.id);
  /* How far each pane has faded: the further back from the second, the more of it is gone. */
  m.fade = SOM.KEYS.map((k, i) => i === 7 ? 0 : Math.min(.92, (1 - m.clarity) * (7 - i) / 7 * 1.15 + m.age * (7 - i) / 7 + (i === 0 ? .18 : 0)));
  return m;
};

SOM.all = function () {
  const written = (window.SOM_WRITTEN || []).map(r => SOM.normalize(r, "written"));
  formNo = 0;
  const form = ((window.SOM_CMS || {}).memories || []).map(r => SOM.normalize(r, "form"));
  return written.concat(form);
};

/* ---------- ChatGPT prompts ---------- */

const POS = x => x < .38 ? "on the left of the frame" : x > .62 ? "on the right of the frame" : "in the middle of the frame";

SOM.prompt = function (m, i) {
  const L = SOM.LAYERS[i], mood = m.moods[i], colours = (m.a.colors || []).map(lower);
  const scene = [m.whereText, m.year].filter(Boolean).join(", ");
  let holds = m.panes[L.key];
  if (L.key === "second" && m.said) holds += `: the words "${m.said}"`;
  if (L.key === "second") holds += ", " + POS(SOM.WHEN_X[m.a.when] ?? .5);
  if (L.key === "people" && m.source === "form") holds = WHO_PHRASE[m.a.who] ? (WHO_PHRASE[m.a.who] + ", seen from a little distance") : holds;
  return [
    `Make one image. It is layer ${i + 1} of 8 of a memory called "${m.title}"${scene ? ` (${scene})` : ""}.`,
    `Show ${L.only}: ${holds}.`,
    `Pure black background (#000000). Nothing else in the frame: the other layers will be stacked in front of and behind this one.`,
    `Use the same framing for all 8 layers: landscape 16:10, eye level, as if seen through one window, so the layers line up when stacked.`,
    `Look: a real photograph that feels half-remembered, with soft focus, film grain, light glowing out of the black and edges slowly dissolving into fine dust. ${L.style}`,
    `Colour: ${colours.length ? list(colours) : "muted"}, with a ${lower(mood)} tone (${SOM.EMOTIONS[mood].hex}).`,
    `No text, no borders, no frame.`
  ].join("\n");
};

SOM.MASTER_PROMPT = `I'm building "The Shape of Memory": every memory is a stack of eight glass panes. The back pane is the place, vague; each pane in front adds one thing that was kept, until the one second that stayed sharp. Looked at together, the panes make the whole picture.

Read the memory below and split it into these eight layers, from the back to the front:
1 The place (where it was, empty, vague)
2 The hour (the time of day and the light)
3 The weather (what was in the air)
4 The people (who was there and where they stood)
5 The sound (what you could hear)
6 The senses (smell, touch, taste)
7 The feeling (as coloured light)
8 The second (the one detail that stayed sharp)

For each layer, write:
- one sentence of what it holds, in the first person, specific and plain
- one emotion for that layer (Calm, Joy, Excitement, Love, Awe, Nostalgia, Fear, Grief, Loneliness, Relief, Pride or Guilt)
- an image prompt that shows ONLY that layer on a pure black background, with the same 16:10 eye-level framing for all eight so they line up when stacked, in the style of a soft, grainy, half-remembered photograph whose edges dissolve into dust. Only layer 8 is crisp.

Then make the eight images one at a time, in order, keeping the framing identical.

The memory:
[paste the memory here]`;
