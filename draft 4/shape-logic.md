# The Shape of Memory · Draft 4 · From description to form

Draft 4 answers Friday's critique. Nothing is uploaded. A memory is described in the Google Form, and each answer changes one part of one form. The page is built from real responses, read through a CMS sheet. Six sample memories and one shared night stay as the test set.

## Where the data comes from

**Form → Responses sheet → CMS sheet → page.**

- **The Shape of Memory (Responses)** is the raw sheet the form writes to. Nothing edits it.
- **The Shape of Memory CMS** is one cleaned row per memory, with short column names (`ago`, `where`, `line`…). The page reads only this.
  - `show`: untick to hide a memory.
  - `show_text`: tick to let the page show what the person wrote. Off by default, because gallery consent covers the shape and the title, not their words.
  - Multiple answers are separated by `; `.
  - An answer the form didn't list is written `their words → the option to read it as`, for example `Party City → On the street or in the city`. Blank after the arrow means neutral.
  - `flags` records every decision the cleaning made. `note` is yours.
- **`cms/Code.gs`** goes in the CMS sheet (Extensions → Apps Script). It pulls new responses into the CMS without touching rows already there, and serves the CMS to the page as JSON. Setup steps are at the top of the file.
- **`data/cms.js`** is a snapshot of the CMS, so the page works before the script is deployed. It holds shape answers and consented titles only.
- **`data/captions.private.js`** holds what people wrote, for viewing locally. It is gitignored and should never be published.
- Anyone who answers "No, keep it just for me" never leaves the sheet.

To go live, deploy the script as a web app and paste its URL into `DATA.endpoint` in `index.html`.

## The grid (current page)

The page is now only the real responses, as a grid of posters. Everyone who agreed to the gallery is in it; anyone who said "No, keep it just for me" is not. Titles appear only with "Yes, with my title".

**Only these answers build a shape**, and they are printed on its poster:

| Answer | What it does |
|---|---|
| Colors | what it is made of |
| Line, and how time moved | the path, and how it is cut |
| Feeling, how strong, did it change | how it moves and swells |
| The second: when, what kind of detail, how intense | the one solid thing |
| Three words | its posture |
| Weather and sound | the air around it |
| Touch | its surface |
| Clarity | how much has turned to dust |

Everything else (when it happened, how often, who, where, light, smell, taste, the record) is held neutral, so the forms differ only where these answers do. Each memory also gets its own version of its line, so seven "slow drifts" don't come out identical.

**Size is how strong the feeling was.** Overwhelming takes a 2×2 block. Each big poster is paired with four small ones, alternating sides, so the grid has no holes in four columns or two. A key fills the last cell.

**The CMS is the Excel sheet.** Export the responses (.xlsx or .csv) and run `python3 "draft 4/cms/sync.py" path/to/file`. It writes `data/cms.js` with consented rows only, the answers above only, and nothing anyone wrote. A `show` column set to "no" hides a row. Answers the form didn't list are read through `FIX` in the script.

## The look

Taken from the reference board (*Being Time*, Refik Anadol's *Renaissance Dreams*, *Evolutionary Medicine*, and seven Pinterest pins of line and particle forms). Four details, pushed hard:

- **Lines and points, never surfaces.** Every reference builds volume from thousands of fine strands or dots that glow where they crowd. The body is now 34 spiralling strands with faint rings across them, added together on black. What has dissolved is dust. **Only the kept second is solid**, so the rule "only the second stays whole" is visible in the material itself.
- **A black void.** No floor, walls or 3D lighting. The ground, the room and the doorway are dotted, like the *Being Time* cover. Light answers are baked into the lines: the lit side glows, the far side falls off.
- **Information-board posters**, after Anadol: tick rulers top and bottom, a vertical edge label, the title top right, readouts bottom left, live turn and tilt bottom right. The responses and the test set are poster series.
- **Scanlines, the yellow block and terminal mono**, after *Being Time*: Barlow Condensed for titles, Share Tech Mono for labels, Instrument Serif italic for the memories themselves.

Left out on purpose: kaleidoscope symmetry (it would overrule the shapes the answers make) and barcode stripes (better kept for a print version).

## What carried over from draft 3

- **Only the kept second stays whole.** The body opens around it, and everything else fades by distance from it.
- **One rule per input.** In draft 3 it was one verb of forgetting per shape. Here it is one change per answer.
- **The camera's version** is now the **Recorded** end of a slider. It keeps only what a camera could capture: place, light, weather, who was there, sound. The form question "If photos or videos exist, do they match?" decides what the record looks like. "There's no record" leaves nothing but the ground.

## The anatomy, inside out

Each of the 29 shaping answers belongs to one layer. The other 5 (title, what happened, the one second, the word for the line, gallery consent) are the caption and never shape the form.

| Layer | Question | What it changes | Answers |
|---|---|---|---|
| **The second** (Part 5) | When in the memory does it happen? | Where the body opens | start / halfway / end / not sure: halfway with faint copies either side |
| | What kind of detail sticks? | What sits in the opening | object: faceted solid · gesture: open arc · said: one ring · sound: three rings · smell: cloud of points · light/color: glowing sphere |
| | Is that second the most intense part? | How the body meets it | peak: swells widest · quiet but stuck: pinches to a waist · everything changed: breaks, after knocked out of line |
| **The line** (Part 7) | Which line best describes how it moves? | The path time runs along | loop · spike (peaks at the second) · slow drift · scribble · straight bar |
| **The body** (Part 4) | Did the feeling change? | Thickness, start to end | even · built up · faded out · turned into something else (step at the second, colors switch) |
| | How strong was the feeling? | How far it swells and how much it moves | barely → overwhelming |
| | How did time move? | How it's cut into moments | frozen: 1 piece · slow: 7 · steady: 14, like a clock · rushing: 30 slices · chaotic: uneven |
| | Which feeling is closest? | How it moves | calm breathes · joy bounces · excitement pulses · love beats · awe swells · nostalgia sways · fear trembles · grief sinks · loneliness stays still and small · mixed: one motion before the second, another after |
| | Three words | Posture, one change per word | warm fuller · heavy sags · light lifts, see-through · fast stretched · slow compressed · tender ends curl · tense wound tight · safe clear shell · strange one piece out of line · bright glows · quiet sound reaches half as far · chaotic jitters |
| **The skin** (Parts 1, 3) | Colors (up to three) | Color along the body | most vivid at the second, others outward, everything fades toward their mix |
| | If you could touch it | Texture | smooth · soft lumps · rough grain · sharp facets and spikes · grainy stipple · sticky drips · wet droplets |
| | How often do you think about it? | Polish: recall wears it smooth | almost never: matte, dusty · every few months: satin · often: polished · finds me: shine |
| | Taste (optional) | Glow from inside, at the second | sweet pink · salty pale blue · sour acid green · bitter amber · spicy red |
| **The air** (Parts 2, 3) | What do you hear? | Rings sent into the air | voices: broken rings · music: rings on a beat · traffic: many small · wind: long arcs · rain: tiny surface rings · hum: one steady source |
| | How loud? | How far the rings reach | silent → overwhelming |
| | What do you smell? | What rises off it | food: steam · rain/earth: low mist · perfume: sparkles circling · smoke: grey wisps · flowers: flecks in its colors · sea: spray |
| | Season or weather | The weather in the space | hot shimmer · humid haze · cold frost · rain · snow · wind · monsoon: heavy rain and haze |
| **The light** (Parts 2, 3) | Time of day | Light direction and color | dawn low pink · morning white · midday overhead · afternoon warm · golden hour low amber · dusk violet · night blue · late night one lamp · not sure flat |
| | What was the light like? | Contrast | bright hard · soft diffuse · dim · flickering · artificial fluorescent · almost dark: the second is the only light |
| | What did the air feel like? | White balance | freezing blue → hot amber |
| **The ground** (Parts 1, 2) | Where were you? | Pattern on the ground | home boards · someone else's home boards at an angle · school grid · city blocks · nature contours · transit lanes · event rings |
| | Inside or outside? | What surrounds it | inside: wire room, weather stays out · outside: horizon · moving between: doorway at the second · don't remember: no ground, it floats |
| | How long ago? | How deep it has sunk | < 1 year on the surface → 15+ years almost halfway |
| **The others** (Parts 1, 6) | Who was there? | Threads around the body | one thread · three · a haze of fine threads |
| | Does anyone remember it differently? | How the threads hold on | yes: pull away, more the further from the second · no: tight · never asked: dashed |
| **The fade** (Part 6) | How clear is it today? | How fast it dissolves away from the second | sharp: almost all solid → mostly gone: only the second holds |
| | What faded first? | What goes first | faces: threads to dots · what people said: voice rings stop · colors: grey · order: pieces tilt and swap colors · where: ground pattern fades |
| | Has the feeling changed? | A coat on the second | softer: glaze · sharper: wire outline · different meaning: two colors · not sure: double image |
| | Do photos or videos match? | The Recorded version | match: keeps line and colors · somewhat: straight bar in its colors · not at all: straight grey bar · no record: nothing |

## The sample memories, and why each is in the set

| # | Memory | Why it's in the set |
|---|---|---|
| 01 | *The last chorus.* Concert, the power cut on the last song. | The critique's own example: phone video nobody rewatched. Record: "Not at all", so Recorded is a straight grey bar. Tests a crowd, overwhelming sound and a peak at the very end. |
| 02 | *Breakfast in the rains.* Grandmother's kitchen, monsoon. | Oldest and most often recalled. Age sinks it furthest; recall polishes it most. No record. Tests an Other answer ("She's gone now"). |
| 03 | *First night in New York.* An empty apartment, alone. | The only mixed feeling (excitement, then loneliness), split across the second. Recent, sharp, nothing faded: a form before forgetting starts. |
| 04 | *Learning to float.* A father letting go in the sea. | The father remembers it differently, so his thread pulls away. One photo "somewhat" matches. Tests frozen time with a break. |
| 05 | *The double doors.* A hospital corridor, a death. | Grief, which no one should be asked to film. Almost never recalled: matte and dusty. "A hospital" tests the Other fallback. |
| 06 | *Before I could talk.* Earliest memory, snow, red wool. | The limit: mostly gone, no idea where, not sure when. Only the red second survives, with faint copies. |
| A / B | *From the roof* / *Thirteen floors up.* One blackout, two neighbors. | The shared-event variant, kept secondary. 24 of 29 answers differ, so the forms differ almost entirely. |

## The first three responses

| # | Memory | What it showed |
|---|---|---|
| R1 | *The Plunge* | A mixed feeling (excitement, then fear) split across the second. The record matches, so Recorded keeps the loop and colors. |
| R2 | *Party City hats* | Broke two form limits: five words where three are allowed, and a place the form doesn't list. Both were settled in the CMS. No record, so Recorded is empty. |
| R3 | *Georgetown Snow Day* | Same line, cold and rushing time as R1, and still a different form: a quiet second, an object, snow. |

Two responses with the same line and nearly the same weather came out clearly different. That is the best evidence so far that the rule system separates memories and doesn't only separate lines.

## What running the samples showed

- **The line, the fade and the opening carry the most at a glance.** You can tell the six apart at thumbnail size from those three alone.
- **The air is second.** Rings, rain and the aura read once the form is open.
- **Skin details only read up close:** grain, droplets, polish. That's fine for a printed or held object, but weak on a screen.
- **The fade has to run along a piece, not per piece.** Otherwise a "frozen" memory (one unbroken piece) fades all at once. It's built that way now.
- **The opening around the second has to be sized in real length,** not in timeline units, or a short straight line loses a fifth of its body.

## Form changes to make

1. Enforce "pick up to three". One of three responses picked five feeling words. Add Response validation to each checkbox question. Until then the CMS keeps the first three and records what it dropped.
2. "If Mixed, which two feelings?" was answered by all three people; only one had picked Mixed, and one gave three feelings. Give it its own section that only Mixed leads to, or reword it.
3. Swap Fast, Slow, Warm, Bright and Quiet in the word list. Two of three responses picked Fast and also said time was Rushing.
4. "One word for that line" came back as a full sentence. Rename it "Why that line? (optional)".
5. "Other" answers are settled in the CMS, in the cell, as `their words → option`.
6. "How often do you think about it?" and "Does anyone remember it differently?" got the same answer from all three. Too few to judge; watch them.
7. Poetic, not practical. The form is an object to keep and turn. The rule table and the CMS are for building it; viewers never need them.

## Still open

- The page reads a snapshot until the CMS script is deployed as a web app.
- The hand-drawn sketch: Part 7's five lines stand in for it for now.
- Whether the Recorded slider belongs in the finished piece or only in critique.
- Making it physical: which layers survive as a print (line, body, opening, ground) and which stay on screen (air, light, motion).
