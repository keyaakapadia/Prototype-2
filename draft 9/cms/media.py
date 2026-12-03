#!/usr/bin/env python3
"""The Shape of Memory · Draft 9 · media list

Looks in draft 9/img/ and draft 9/audio/ for pictures and recordings, and writes data/media.js
so the page knows which panes have their own.

    python3 "draft 9/cms/media.py"

Name them by memory id and pane, for example:
    img/w-raksha/place.png     img/w-raksha/people.jpg     audio/w-raksha/sound.mp3
Panes: place, hour, air, people, sound, senses, feeling, second.
Memory ids are in the page's address when you open one (…index.html#w-raksha).
Pictures should be on a pure black background: black turns to glass when the panes are stacked.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PANES = ["place", "hour", "air", "people", "sound", "senses", "feeling", "second"]
KINDS = {"img": (".png", ".jpg", ".jpeg", ".webp"), "audio": (".mp3", ".m4a", ".wav", ".ogg")}

media = {}
for kind, exts in KINDS.items():
    base = ROOT / kind
    if not base.is_dir():
        continue
    for folder in sorted(p for p in base.iterdir() if p.is_dir()):
        for f in sorted(folder.iterdir()):
            if f.suffix.lower() in exts and f.stem in PANES:
                media.setdefault(folder.name, {}).setdefault(kind, {})[f.stem] = f"{kind}/{folder.name}/{f.name}"

out = ROOT / "data" / "media.js"
out.write_text("/* Written by cms/media.py: which panes have their own picture or recording. */\n"
               "window.SOM_MEDIA = " + json.dumps(media, indent=1) + ";\n", encoding="utf-8")
n = sum(len(v.get("img", {})) for v in media.values()), sum(len(v.get("audio", {})) for v in media.values())
print(f"{n[0]} pictures and {n[1]} recordings across {len(media)} memories written to {out}")
