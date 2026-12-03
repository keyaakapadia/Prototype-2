const TAU = Math.PI * 2;
const hash = (a, b = 0) => { const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); };
function rng(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const strSeed = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;" }[c]));
const two = n => String(n).padStart(2, "0");


const HEX = { Red:"#E2432F", Orange:"#F08A2A", Yellow:"#F4D21F", Green:"#4FC46A", Blue:"#3A8BFF", Purple:"#9A5CF0", Pink:"#F06AA8", Brown:"#A8683E", Grey:"#9A9A96", Black:"#3A3F55", White:"#EEF0F4", Gold:"#E3B23C" };
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;


const WHEN = { "Right at the start":.04, "In the middle":.5, "At the very end":.96 };
const SIGMA = { "Mostly gone":.08, "Hazy":.16, "Patchy":.26, "Clear":.4, "Sharp, like it just happened":.75 };
const AMP = { "Barely there":.3, "Gentle":.55, "Clear":.8, "Strong":1.05, "Overwhelming":1.35 };

const CENTER = { "An object":{ n:4, style:"crystal" }, "A gesture":{ n:5, style:"petal" }, "Something someone said":{ n:6, style:"ring" }, "A sound":{ n:8, style:"wave" }, "A smell":{ n:7, style:"cloud" }, "A light or color":{ n:12, style:"star" } };

function toHsl([r, g, b]){ r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, s = 0; if (mx !== mn){ const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6; } return [hh, s, l]; }
function toRgb([hh, s, l]){ const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; if (!s) return [l * 255, l * 255, l * 255]; const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, hh + 1 / 3) * 255, f(p, q, hh) * 255, f(p, q, hh - 1 / 3) * 255]; }
const sheen = (c, k, lift = .12) => { const [hh, s, l] = toHsl(c); return s < .15 ? toRgb([(k * 1.7 + .55 + 1) % 1, .4, Math.min(.9, l * .5 + .45)]) : toRgb([(hh + k + 1) % 1, Math.min(1, s * .9 + .1), Math.min(.9, l + lift)]); };


function linePath(m, tc, v){
  switch (m.line){
    case "A loop": return s => [Math.cos(TAU * s * .92 + v.ph) * .72, Math.sin(TAU * s * .92 + v.ph) * .62];
    case "A spike": return s => [-.82 + 1.64 * s, .6 - 1.15 * Math.exp(-(((s - tc) / .07) ** 2))];
    case "A scribble": return s => [-.75 + 1.5 * s + .13 * Math.sin(s * 29), .5 * Math.sin(s * 19 + 1.3) * Math.sin(s * 4.6 + v.ph)];
    case "A straight line": return s => [-.8 + 1.6 * s, (s - .5) * .55 * v.a];
    default: return s => [-.82 + 1.64 * s, .38 * v.a * Math.sin(Math.PI * 1.6 * s + v.ph)];
  }
}

const PIN = id => "https://pin.it/" + id, IMG = p => "https://i.pinimg.com/736x/" + p + ".jpg";
const REFS = [
  { id:"5wlkucgrS", name:"Vaporization", img:"6a/ef/26/6aef260ab757d6805310eecc6567a860", form:"ribbons", gave:"Folding ribbons built from fine striations. The rushing memories are drawn this way." },
  { id:"41p0WdT4Y", name:"Particle ribbon", img:"99/70/c7/9970c7f3c8881e40b96dc4c1d18a7697", form:"ribbons", gave:"A twisting band of streaks. The way the ribbons twist and turn back on themselves." },
  { id:"5VCzPWWfC", name:"Specimen spiral", img:"b5/d0/f9/b5d0f982327918f9e58475be3964a74f", form:"spiral", gave:"A spiral of bubbles, sparkles and labelled boxes. Rushing loops, and the labelled breakdown in every open view." },
  { id:"2hUgfIKDN", name:"Kaleidoscope", img:"a8/c2/90/a8c290c0efe24e45e1ac22f7a6ae8d52", form:"spiral", gave:"Mirrored, turned patterns. The kaleidoscope at the heart of the spiral, its symmetry set by the kind of detail." },
  { id:"7KBKIubYB", name:"Vibrations", img:"b2/f6/48/b2f6481f19833253e601990b938f0ac6", form:"spiral", gave:"Mirrored bursts of fine lines. Fine mirrored rays and a pulse that travels outward from the remembered second." },
  { id:"5OzH9rbTZ", name:"Pastel metaballs", img:"32/91/46/329146e2f64bc92d4470e8f59b8caefd", form:"blobs", gave:"Soft iridescent blobs that melt together. The slow memories are drawn this way." },
  { id:"DTtFOtWSO", name:"Spectrum 001", img:"f6/c7/e9/f6c7e926e78812edc1f74dda2592de2e", form:"smear", gave:"Columns of colour that drip. Steady memories that drift: one column per moment." },
  { id:"6AePKtJSS", name:"Glitch stripes", img:"6d/ee/30/6dee30a571f6b3bf1e845d8a22dd0ca5", form:"smear", gave:"A shape made of vertical stripes. The column structure of the smear." },
  { id:"3jkAL0bJI", name:"Strikt Variable", img:"5c/dd/77/5cdd7737effadef2428a8c728c2c1abe", form:"contour", gave:"A holographic contour on grey with a grid. Frozen memories, and steady ones on a straight line." },
  { id:"6NXBEg1j7", name:"Sacred geometry", img:"da/cf/ff/dacfff49013c4f7359eac52679f69814", form:"contour", gave:"Rainbow bands wrapped around a form. The banded iridescence in the contour." },
  { id:"7qhD4DS5Q", name:"Ocean’s Harmony", img:"af/bb/0b/afbb0b011db944e3a975adbcc32d9012", form:"constellation", gave:"A point cloud wired together, with framed close-ups. Steady loops and chaotic memories." },
  { id:"37MDzhnGT", name:"Dot clusters", img:"14/5d/f5/145df579f01b5a8efb525982571636a6", form:"constellation", gave:"Sparse clusters of coloured points with small data labels. Tight groups of pinpoint color with labels that locate them in the cycle." },
  { id:"1omr0Wqai", name:"Protobacillus", img:"e8/62/a9/e862a9b1f4c4024af1335921eff23c15", form:"ribbons", gave:"Stacked cross-sections inform the finer threads at each fold." }
];
/* which form a memory takes: how time moved, and for steady and rushing memories, the line too */
function formFor(m){
  if (m.flow === "Frozen") return "contour";
  if (m.flow === "Slow") return "blobs";
  if (m.flow === "Chaotic") return "constellation";
  if (m.flow === "Rushing") return m.line === "A loop" ? "spiral" : "ribbons";
  if (m.flow === "Steady") return m.line === "A loop" ? "constellation" : m.line === "A straight line" ? "contour" : "smear";
  return "ribbons";
}

function essential(row, i){
  const m = { id: String(row.id), no: two(i + 1), title: row.title || "", received: row.received || "" };
  ["line", "flow", "feeling", "strength", "change", "when", "detail", "intense", "loud", "touch", "clarity"].forEach(k => { m[k] = row[k] || ""; });
  ["colors", "words", "weather", "hear", "mixed"].forEach(k => { m[k] = Array.isArray(row[k]) ? row[k] : String(row[k] || "").split(/\s*;\s*/).filter(Boolean); });
  if (m.feeling !== "Mixed") m.mixed = [];
  return m;
}
