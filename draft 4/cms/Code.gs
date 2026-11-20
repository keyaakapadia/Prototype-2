/**
 * The Shape of Memory · CMS
 *
 * Form → "The Shape of Memory (Responses)" (raw) → "The Shape of Memory CMS" (cleaned, curated) → the page.
 *
 * This script lives in the CMS spreadsheet. It does two jobs:
 *   1. pullResponses()  copies each new form response into the CMS as one cleaned row.
 *                       It never touches a row that is already there, so your edits stay.
 *   2. doGet()          serves the CMS to the page as JSON: only rows with show = TRUE,
 *                       never anyone who answered "No, keep it just for me",
 *                       and what people wrote only where show_text = TRUE.
 *
 * Set up, once:
 *   a. Open the CMS sheet → Extensions → Apps Script. Paste this file over Code.gs. Save.
 *   b. Reload the sheet. A "Shape of Memory" menu appears.
 *      Run "Pull new responses" (approve the permission prompt the first time).
 *      Run "Pull automatically on each response" so new answers arrive on their own.
 *   c. To make the page live: Deploy → New deployment → Web app →
 *      Execute as: Me · Who has access: Anyone → Deploy. Copy the URL that ends in /exec
 *      and paste it into DATA.endpoint near the top of the script in draft 4/index.html.
 *
 * Editing the CMS:
 *   show        untick to hide a memory from the page.
 *   show_text   tick to let the page show what the person wrote. Off by default:
 *               gallery consent covers the shape and the title, not their words.
 *   Any answer  can be corrected in place. Multiple answers are separated by "; ".
 *   Other       an answer the form didn't list appears as  "what they wrote → ".
 *               Type the option to read it as after the arrow, e.g.
 *               "Party City → On the street or in the city". Left blank, it stays neutral.
 */

const RESPONSES_ID = "1bZnW9RSGxmK63_7pzYCku0BZgtEghy3OEJcTLnbezj0";
const RESPONSES_TAB = "Form Responses 1";

/* CMS columns, in order. The header row of the CMS must match these keys. */
const COLUMNS = ["id", "show", "show_text", "title", "what", "second", "lineword", "ago", "often", "who", "where", "inout", "tod", "light", "weather", "colors", "hear", "loud", "smell", "air", "touch", "taste", "words", "feeling", "mixed", "strength", "flow", "change", "when", "detail", "intense", "clarity", "faded", "feelnow", "differ", "record", "line", "consent", "flags", "note"];
const TEXT = ["what", "second", "lineword"];

/* Form question → CMS key. If you reword a question, the first 20 characters still have to match. */
const HEADERS = {
  "Give your core memory a title": "title",
  "In a sentence or two, what happened?": "what",
  "How long ago was it?": "ago",
  "How often do you think about it?": "often",
  "Who was there?": "who",
  "Where were you?": "where",
  "Inside or outside?": "inout",
  "What time of day was it?": "tod",
  "What was the light like?": "light",
  "Season or weather? (pick any)": "weather",
  "Which colors do you see? (pick up to three)": "colors",
  "What do you hear? (pick any)": "hear",
  "How loud is it?": "loud",
  "What do you smell? (pick any)": "smell",
  "What did the air feel like?": "air",
  "If you could touch the memory, what would it feel like?": "touch",
  "Is there a taste? (optional)": "taste",
  "Pick up to three words for how it felt": "words",
  "Which feeling is closest?": "feeling",
  "If Mixed, which two feelings? (optional)": "mixed",
  "How strong was the feeling?": "strength",
  "How did time move?": "flow",
  "Did the feeling change while it was happening?": "change",
  "Describe the one second you remember most clearly": "second",
  "When in the memory does it happen?": "when",
  "What kind of detail sticks from that second?": "detail",
  "Is that second the most intense part?": "intense",
  "How clear is it today?": "clarity",
  "What has faded first? (pick any)": "faded",
  "Has the way you feel about it changed?": "feelnow",
  "Does anyone who was there remember it differently?": "differ",
  "If photos or videos exist, do they match how you remember it?": "record",
  "Which line best describes how this memory moves?": "line",
  "One word for that line (optional)": "lineword",
  "Can your shape appear in the public gallery?": "consent"
};

/* Every option the form offers. Anything else is an "Other" answer. */
const FEELINGS = ["Calm", "Joy", "Excitement", "Love", "Awe", "Nostalgia", "Fear", "Grief", "Loneliness"];
const OPTIONS = {
  ago: ["Less than a year", "1 to 5 years", "5 to 15 years", "More than 15 years"],
  often: ["Almost never", "Every few months", "Often", "It finds me without trying"],
  who: ["Just me", "One other person", "A few people", "A crowd"],
  where: ["Home", "Someone else's home", "School or campus", "On the street or in the city", "Outdoors in nature", "In a car, train or plane", "At an event or venue"],
  inout: ["Inside", "Outside", "Moving between", "I don't remember"],
  tod: ["Dawn", "Morning", "Midday", "Afternoon", "Golden hour", "Dusk", "Night", "Late night", "Not sure"],
  light: ["Bright", "Soft", "Dim", "Flickering", "Artificial", "Almost dark"],
  weather: ["Hot", "Humid", "Cold", "Raining", "Snowing", "Windy", "Clear", "Monsoon", "Indoors, no idea"],
  colors: ["Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Pink", "Brown", "Grey", "Black", "White", "Gold"],
  hear: ["Silence", "Voices or laughter", "Music", "Traffic or city noise", "Wind or nature", "Rain or water", "A machine or hum"],
  loud: ["Silent", "Quiet", "Moderate", "Loud", "Overwhelming"],
  smell: ["Nothing", "Food or cooking", "Rain or earth", "Perfume or soap", "Smoke", "Flowers or plants", "Sea or water"],
  air: ["Freezing", "Cool", "Neutral", "Warm", "Hot"],
  touch: ["Smooth", "Soft", "Rough", "Sharp", "Grainy", "Sticky", "Wet"],
  taste: ["Sweet", "Salty", "Sour", "Bitter", "Spicy", "No taste"],
  words: ["Warm", "Heavy", "Light", "Fast", "Slow", "Tender", "Tense", "Safe", "Strange", "Bright", "Quiet", "Chaotic"],
  feeling: FEELINGS.concat(["Mixed"]),
  mixed: FEELINGS,
  strength: ["Barely there", "Gentle", "Clear", "Strong", "Overwhelming"],
  flow: ["Frozen", "Slow", "Steady", "Rushing", "Chaotic"],
  change: ["Stayed the same", "Built up", "Faded out", "Turned into something else"],
  when: ["Right at the start", "In the middle", "At the very end", "I'm not sure"],
  detail: ["An object", "A gesture", "Something someone said", "A sound", "A smell", "A light or color"],
  intense: ["Yes, it's the peak", "No, it's quiet but it stuck", "It's the moment everything changed"],
  clarity: ["Mostly gone", "Hazy", "Patchy", "Clear", "Sharp, like it just happened"],
  faded: ["Faces", "What people said", "The colors", "The order things happened", "Where exactly it was", "Nothing yet"],
  feelnow: ["No, it feels the same", "Softer now", "Sharper now", "It means something different now", "Not sure"],
  differ: ["Yes", "No", "Never asked", "I was alone"],
  record: ["They match", "Somewhat", "Not at all", "There's no record"],
  line: ["A loop", "A spike", "A slow drift", "A scribble", "A straight line"]
};
/* Checkbox questions, and the most answers each may keep (0 = no limit). */
const MULTI = { weather: 0, colors: 3, hear: 0, smell: 0, words: 3, mixed: 2, faded: 0 };
const PRIVATE = "No, keep it just for me";

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Shape of Memory")
    .addItem("Pull new responses", "pullResponsesFromMenu")
    .addItem("Pull automatically on each response", "installTrigger")
    .addToUi();
}

function cmsSheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function keyFor_(header) {
  const h = String(header).trim();
  if (HEADERS[h]) return HEADERS[h];
  const short = h.toLowerCase().slice(0, 20);
  const hit = Object.keys(HEADERS).filter(function (k) { return k.toLowerCase().slice(0, 20) === short; })[0];
  return hit ? HEADERS[hit] : null;
}

/* Checkbox answers arrive joined by ", ", and one option ("Indoors, no idea") has a comma in it,
   so match against the known options instead of splitting on commas. */
function splitMulti_(text, options) {
  let rest = ", " + String(text || "") + ", ";
  const known = [];
  options.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (o) {
    const needle = ", " + o + ", ";
    if (rest.indexOf(needle) >= 0) { known.push(o); rest = rest.replace(needle, ", "); }
  });
  known.sort(function (a, b) { return options.indexOf(a) - options.indexOf(b); });
  return { known: known, other: rest.replace(/^[,\s]+|[,\s]+$/g, "") };
}

/* One raw response → one cleaned CMS row. Every decision it makes is written to "flags". */
function clean_(id, raw) {
  const flags = [];
  const out = { id: id, show: raw.consent !== PRIVATE, show_text: false, note: "" };
  ["title", "what", "second", "lineword", "consent"].forEach(function (k) { out[k] = raw[k] || ""; });
  Object.keys(OPTIONS).forEach(function (k) {
    const v = raw[k] || "";
    if (MULTI[k] === undefined) {
      if (v && OPTIONS[k].indexOf(v) < 0) { out[k] = v + " → "; flags.push(k + ": Other “" + v + "”, choose what to read it as"); }
      else out[k] = v;
      return;
    }
    const picked = splitMulti_(v, OPTIONS[k]);
    let keep = picked.known;
    if (k === "mixed" && raw.feeling !== "Mixed") {
      if (keep.length) flags.push("mixed: answered but the feeling isn't Mixed (" + keep.join(", ") + " ignored)");
      keep = [];
    }
    if (MULTI[k] && keep.length > MULTI[k]) {
      flags.push(k + ": " + keep.length + " picked, kept the first " + MULTI[k] + " (dropped " + keep.slice(MULTI[k]).join(", ") + ")");
      keep = keep.slice(0, MULTI[k]);
    }
    if (picked.other) flags.push(k + ": Other “" + picked.other + "”, left out");
    out[k] = keep.join("; ");
  });
  out.flags = flags.join("; ");
  return out;
}

function pullResponses() {
  const cms = cmsSheet_();
  const have = {};
  if (cms.getLastRow() > 1) cms.getRange(2, 1, cms.getLastRow() - 1, 1).getValues().forEach(function (r) { have[String(r[0])] = true; });
  const book = SpreadsheetApp.openById(RESPONSES_ID);
  const rows = book.getSheetByName(RESPONSES_TAB).getDataRange().getValues();
  const keys = rows.shift().map(keyFor_);
  const tz = book.getSpreadsheetTimeZone();
  let added = 0;
  rows.forEach(function (r) {
    if (!r[0]) return;
    const id = "r-" + Utilities.formatDate(new Date(r[0]), tz, "yyyyMMdd-HHmmss");
    if (have[id]) return;
    const raw = {};
    keys.forEach(function (k, i) { if (k) raw[k] = String(r[i] === null || r[i] === undefined ? "" : r[i]).trim(); });
    const row = clean_(id, raw);
    cms.appendRow(COLUMNS.map(function (c) { return row[c] === undefined ? "" : row[c]; }));
    added++;
  });
  return added;
}

function pullResponsesFromMenu() {
  const n = pullResponses();
  SpreadsheetApp.getUi().alert(n ? n + " new response" + (n > 1 ? "s" : "") + " added to the CMS." : "No new responses.");
}

function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "pullResponses") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("pullResponses").forSpreadsheet(RESPONSES_ID).onFormSubmit().create();
  SpreadsheetApp.getUi().alert("New responses will now arrive in the CMS on their own.");
}

/* The page reads this. Only what the CMS allows leaves the sheet. */
function doGet() {
  const sheet = cmsSheet_();
  const rows = sheet.getDataRange().getValues();
  const head = rows.shift().map(function (h) { return String(h).trim(); });
  const yes = function (v) { return v === true || String(v).toUpperCase() === "TRUE"; };
  const memories = [];
  rows.forEach(function (r) {
    const o = {};
    head.forEach(function (h, i) { o[h] = r[i]; });
    if (!o.id || !yes(o.show) || o.consent === PRIVATE) return;
    const out = {};
    head.forEach(function (h) {
      if (h === "show" || h === "show_text") return;
      if (TEXT.indexOf(h) >= 0 && !yes(o.show_text)) return;
      out[h] = String(o[h]);
    });
    if (o.consent === "Yes, but untitled") out.title = "";
    memories.push(out);
  });
  const body = { source: "live", synced: new Date().toISOString(), sheet: SpreadsheetApp.getActiveSpreadsheet().getName(), memories: memories };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
