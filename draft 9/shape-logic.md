# The Shape of Memory · Draft 9 · Sinkhole

Locked in on 3 Dec 2026, from these references: exploded layer diagrams (turned on their side), Xia Xiaowan-style paintings spread across many sheets of glass, cut-paper and magazine stacks, string-suspended layers, and the particle percolation simulation.

A memory is **eight panes of glass**. The back pane is the place, and it's the vaguest. Each pane in front adds one thing that was kept, until the second that stayed sharp. Each pane holds its own emotion. Seen from the side, the panes recede like a sinkhole. Seen from the front and lined up, they make one picture. Sinking in, you pass through them one by one as each comes apart into dust.

## The page

1. **The archive.** Each memory is a row with its stack seen from the side: the second at the front left, the place receding to the right. Hover a row and the stack opens a little. Tap a pane, or its label, and it lifts out, its words appear and its sound plays. The emotion filter lights only the panes that hold that emotion, across the whole archive.
2. **The sinkhole.** "Sink into it" opens one memory, and scrolling runs it through these stages:
   - *Side*: the stack, receding.
   - *Turn*: you face it, and it becomes a tunnel of frames.
   - *Line up*: every pane is scaled so it registers from the front, and the panes make one picture.
   - *Sink*: the stack opens into a deep tunnel and you stop in front of each pane in turn, the second first and the place last. The pane you pass breaks into dust. The sound follows where you are: the pane ahead is loudest and the ones you've passed go quiet. The deeper you go, the more muffled it gets, and more so the less clearly it's remembered.

## The eight panes

| | Pane | Drawn from | What it draws (until it has an image) | What it sounds like |
|---|---|---|---|---|
| 1 | The place | where, inside or outside (written: the scene) | a vague line drawing of the place, glowing and blurred | room tone, sea, traffic, rails, road |
| 2 | The hour | time of day, light | sky and sun or moon; window light; lamps; a vignette when dim | birds, crickets, a lamp's hum |
| 3 | The weather | weather, how the air felt | rain, monsoon, snow, wind, heat shimmer, haze, frost, dust in the light | rain, thunder, wind, cicadas, hush |
| 4 | The people | who was there (written: each person, posed and named) | figures standing where they stood | breathing alone, or voices and laughter |
| 5 | The sound | what they heard, how loud | ripples from people, a stave, light trails, ripples on water, hum lines, one flat line for silence | music in the pane's emotion, traffic, water, a hum, a ringing silence |
| 6 | The senses | smell, touch, taste | steam and smoke, petals, mist; the touch as texture; flecks of taste | brushing, drips, crackle, glass, sand, sizzling |
| 7 | The feeling | feeling, how strong, the three words | coloured light that moves the way the feeling does, with the three words written across it | a motif in that emotion |
| 8 | The second | the detail, when it happens, what was said | the one sharp thing, where it happened (left = the start, right = the end), with the words if any | a bell; the words are spoken |

## Each pane's emotion

Every pane holds its own emotion, from twelve: the form's nine (calm, joy, excitement, love, awe, nostalgia, fear, grief, loneliness) plus relief, pride and guilt. Each emotion has a colour and a sound: a key, a mode, a tempo and a pattern (a pad for calm, an arpeggio for joy, pulses for excitement, a heartbeat for love, swells for awe, a music box for nostalgia, tremolo for fear, a slow descent for grief, sparse echoes for loneliness, a resolving chord for relief, rising fourths for pride, a drone for guilt). Every pane plays a quiet drone in its emotion under its own sound.

- **Written memories** give each pane its emotion by hand.
- **Form memories** read it from the answers. The feeling (or the first of the two mixed feelings) holds the people and feeling panes, and the second mixed feeling holds the second. The three words lean the other panes: warm and tender toward love, safe and quiet toward calm, light and bright toward joy, fast and chaotic toward excitement, tense toward fear, strange toward awe, heavy toward grief, slow toward nostalgia. A memory from more than five years ago starts in nostalgia.

## Fading

How clearly it's remembered decides how much of each pane survives. The further a pane sits from the second, the more of it has gone to dust, plus a little more the longer ago it was. The second is always whole. A faded pane is blurrier and sparser, and more of its particles drift off it.

## Real images and recordings

The panes draw themselves until they have their own pictures. Every pane has a ChatGPT prompt: copy it from inside a memory, or find them all in `prompts.md`. There is also one prompt that splits any new memory into eight panes. Make each image on pure black (black becomes glass when the panes stack), with the same framing for all eight, and save it as `img/<memory id>/<pane>.png`. Then run:

    python3 "draft 9/cms/media.py"

Recordings work the same way in `audio/<memory id>/<pane>.mp3`. A pane with a recording plays it instead of its made sound.

## Data

- `data/cms.js` comes from the Google Sheet "The Shape of Memory (Responses)": download it as CSV and run `python3 "draft 9/cms/sync.py" ~/Downloads/<file>.csv`. It keeps only people who agreed to the gallery, titles only where they allowed them, and only the answers picked from lists. "Other" answers are mapped by hand in `FIX` or left out. Nothing anyone wrote in their own words is written out.
- `data/memories.js` holds the thirty-six written memories, made up from many places and lives and labelled as written on the page.
- `prompts.md` is regenerated by `node "draft 9/cms/prompts.js"` after either changes.
