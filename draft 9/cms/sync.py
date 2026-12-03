#!/usr/bin/env python3
"""The Shape of Memory · CMS sync (draft 9, the sinkhole)

Turns the form's responses, exported from the Google Sheet as CSV or Excel, into data/cms.js.

    python3 "draft 9/cms/sync.py" ~/Downloads/responses.csv

In the sheet: File > Download > Comma-separated values (.csv) or Microsoft Excel (.xlsx).

What gets written:
  - only people who agreed to the gallery ("No, keep it just for me" never leaves the sheet)
  - the title only if they said "Yes, with my title"; otherwise "Untitled"
  - only the answers people picked from a list: they build the panes (place, hour, weather,
    people, sound, senses, feeling, second). What people wrote in their own words never
    leaves the sheet, and neither does an "Other" answer unless FIX reads it into a listed one.

Your own columns in the sheet:
  show    "no" / "false" hides a response from the grid
  An answer the form didn't list ("Other") is read through FIX below, or left neutral.
"""
import csv, datetime, json, re, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

QUESTIONS = {
    "Give your core memory a title": "title",
    "Which colors do you see? (pick up to three)": "colors",
    "Which line best describes how this memory moves?": "line",
    "How did time move?": "flow",
    "Which feeling is closest?": "feeling",
    "If Mixed, which two feelings? (optional)": "mixed",
    "How strong was the feeling?": "strength",
    "Did the feeling change while it was happening?": "change",
    "When in the memory does it happen?": "when",
    "What kind of detail sticks from that second?": "detail",
    "Is that second the most intense part?": "intense",
    "Pick up to three words for how it felt": "words",
    "Season or weather? (pick any)": "weather",
    "What do you hear? (pick any)": "hear",
    "How loud is it?": "loud",
    "If you could touch the memory, what would it feel like?": "touch",
    "How clear is it today?": "clarity",
    "Can your shape appear in the public gallery?": "consent",
    # draft 9: the scene panes
    "How long ago was it?": "ago",
    "How often do you think about it?": "often",
    "Who was there?": "who",
    "Where were you?": "where",
    "Inside or outside?": "inout",
    "What time of day was it?": "time",
    "What was the light like?": "light",
    "What do you smell? (pick any)": "smell",
    "What did the air feel like?": "air",
    "Is there a taste? (optional)": "taste",
}
FEELINGS = ["Calm", "Joy", "Excitement", "Love", "Awe", "Nostalgia", "Fear", "Grief", "Loneliness"]
OPTIONS = {
    "colors": ["Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Pink", "Brown", "Grey", "Black", "White", "Gold"],
    "line": ["A loop", "A spike", "A slow drift", "A scribble", "A straight line"],
    "flow": ["Frozen", "Slow", "Steady", "Rushing", "Chaotic"],
    "feeling": FEELINGS + ["Mixed"],
    "mixed": FEELINGS,
    "strength": ["Barely there", "Gentle", "Clear", "Strong", "Overwhelming"],
    "change": ["Stayed the same", "Built up", "Faded out", "Turned into something else"],
    "when": ["Right at the start", "In the middle", "At the very end", "I'm not sure"],
    "detail": ["An object", "A gesture", "Something someone said", "A sound", "A smell", "A light or color"],
    "intense": ["Yes, it's the peak", "No, it's quiet but it stuck", "It's the moment everything changed"],
    "words": ["Warm", "Heavy", "Light", "Fast", "Slow", "Tender", "Tense", "Safe", "Strange", "Bright", "Quiet", "Chaotic"],
    "weather": ["Hot", "Humid", "Cold", "Raining", "Snowing", "Windy", "Clear", "Monsoon", "Indoors, no idea"],
    "hear": ["Silence", "Voices or laughter", "Music", "Traffic or city noise", "Wind or nature", "Rain or water", "A machine or hum"],
    "loud": ["Silent", "Quiet", "Moderate", "Loud", "Overwhelming"],
    "touch": ["Smooth", "Soft", "Rough", "Sharp", "Grainy", "Sticky", "Wet"],
    "clarity": ["Mostly gone", "Hazy", "Patchy", "Clear", "Sharp, like it just happened"],
    "ago": ["Less than a year", "1 to 5 years", "5 to 15 years", "More than 15 years"],
    "often": ["Almost never", "Every few months", "Often", "It finds me without trying"],
    "who": ["Just me", "One other person", "A few people", "A crowd"],
    "where": ["Home", "Someone else's home", "School or campus", "On the street or in the city",
              "Outdoors in nature", "Hospital", "At an event or venue", "A shop"],
    "inout": ["Inside", "Outside"],
    "time": ["Morning", "Midday", "Afternoon", "Golden hour", "Dusk", "Night", "Late night"],
    "light": ["Bright", "Soft", "Dim", "Artificial", "Almost dark"],
    "smell": ["Nothing", "Sea or water", "Rain or earth", "Flowers or plants", "Perfume or soap", "Food or cooking"],
    "air": ["Freezing", "Cool", "Neutral", "Warm", "Hot"],
    "taste": ["Sweet", "Salty", "Sour", "Bitter", "Spicy", "No taste"],
}
MULTI = {"colors": 3, "words": 3, "mixed": 2, "weather": 0, "hear": 0, "smell": 0}   # 0 = keep all
# "Other" answers, read by hand into a listed one. Anything not here is left out.
FIX = {
    "detail": {"First sight and touch": "A gesture"},
    "ago": {"21": "More than 15 years"},
    "often": {"when with the person": "Every few months"},
    "who": {"Me and the team of doctors": "A few people"},
    "where": {"Party City": "A shop", "Hospit": "Hospital"},
    "smell": {"The smell of wet concrete": "Rain or earth"},
    "touch": {"Wholesome": "Soft"},
}
SHAPE = list(OPTIONS)


def read_csv(path):
    with open(path, newline="", encoding="utf-8-sig") as f:
        return list(csv.reader(f))


def read_xlsx(path):
    ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    with zipfile.ZipFile(path) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", ns):
                shared.append("".join(t.text or "" for t in si.iter("{%s}t" % ns["m"])))
        sheet = sorted(n for n in z.namelist() if re.match(r"xl/worksheets/sheet\d+\.xml$", n))[0]
        rows = []
        for row in ET.fromstring(z.read(sheet)).iter("{%s}row" % ns["m"]):
            cells = {}
            for c in row.findall("m:c", ns):
                col = 0
                for ch in re.match(r"[A-Z]+", c.get("r")).group():
                    col = col * 26 + ord(ch) - 64
                v, kind = c.find("m:v", ns), c.get("t")
                if kind == "s" and v is not None:
                    text = shared[int(v.text)]
                elif kind == "inlineStr":
                    text = "".join(t.text or "" for t in c.iter("{%s}t" % ns["m"]))
                else:
                    text = v.text if v is not None else ""
                cells[col - 1] = text or ""
            rows.append([cells.get(i, "") for i in range(max(cells) + 1)] if cells else [])
        return rows


def when(stamp):
    """A timestamp as the sheet gives it: Excel serial number, or text such as 11/16/2026 14:39:47."""
    s = str(stamp).strip()
    try:
        return datetime.datetime(1899, 12, 30) + datetime.timedelta(days=float(s))
    except ValueError:
        pass
    for fmt in ("%m/%d/%Y %H:%M:%S", "%m/%d/%Y %H:%M", "%Y-%m-%d %H:%M:%S", "%d/%m/%Y %H:%M:%S"):
        try:
            return datetime.datetime.strptime(s, fmt)
        except ValueError:
            continue
    return None


def split_multi(text, options):
    rest, found = ", " + str(text) + ", ", []
    for o in sorted(options, key=len, reverse=True):
        if ", " + o + ", " in rest:
            found.append(o)
            rest = rest.replace(", " + o + ", ", ", ")
    return sorted(found, key=options.index)


def main(src, out):
    rows = read_xlsx(src) if str(src).lower().endswith((".xlsx", ".xlsm")) else read_csv(src)
    head = [h.strip() for h in rows[0]]
    col = {}
    for i, h in enumerate(head):
        if h in QUESTIONS:
            col[QUESTIONS[h]] = i
        elif h.lower() in ("show", "timestamp"):
            col[h.lower()] = i
    missing = [q for q, k in QUESTIONS.items() if k not in col]
    if missing:
        sys.exit("Missing columns: " + "; ".join(missing))
    memories, hidden = [], 0
    for r in rows[1:]:
        r = r + [""] * (len(head) - len(r))
        get = lambda k: str(r[col[k]]).strip() if k in col else ""
        stamp = when(r[col.get("timestamp", 0)])
        if not stamp:
            continue
        consent = get("consent")
        if consent.startswith("No") or get("show").lower() in ("no", "false", "0", "hide"):
            hidden += 1
            continue
        m = {"id": "r-" + stamp.strftime("%Y%m%d-%H%M%S"), "received": stamp.strftime("%Y-%m-%dT%H:%M:%S"),
             "title": get("title") if consent == "Yes, with my title" else ""}
        for k in SHAPE:
            v = get(k)
            if k in MULTI:
                v = FIX.get(k, {}).get(v, v)
                picked = split_multi(v, OPTIONS[k])
                if k == "mixed" and get("feeling") != "Mixed":
                    picked = []
                m[k] = picked[:MULTI[k]] if MULTI[k] else picked
            else:
                v = FIX.get(k, {}).get(v, v)
                m[k] = v if v in OPTIONS[k] else ""
        memories.append(m)
    memories.sort(key=lambda m: m["received"])
    body = {"source": "The Shape of Memory (Responses)", "synced": datetime.date.today().isoformat(), "memories": memories}
    Path(out).write_text("/* Written by cms/sync.py. Listed answers and consented titles only: nothing people wrote. */\n"
                         "window.SOM_CMS = " + json.dumps(body, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print(f"{len(memories)} memories written to {out} ({hidden} kept private)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / "data" / "cms.js")
