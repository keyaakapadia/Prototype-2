# The Shape of Memory · Draft 8 · The assay

A new direction, after the chromatography strips, the gel bands, the iridescent blob chains, the contour plots, the ring posters and the Whispers on the Horizon posters.

Every memory is a **sample**. Its answers run apart into bands, the way ink separates on wet paper. Then the bands close into a **form**, and the lane, laid on its side and blurred, leaves a **horizon**.

## The page

1. **The plate** (home). One lane per memory, printed three times: *as it happened*, *as they hold it now*, *as it will fade*. The middle sheet applies their clarity answer; the right sheet fades further, until only the second they kept is left. Hover a lane to isolate it on all three sheets; click to open it. On a phone it is one sheet with a three-way switch.
2. **How a memory takes shape.** A scroll section that runs one memory through five steps: the sample (a spot of their colours), the run (it separates into bands), the reading (pencil notes say what each band means), the form (the bands lift off and close into a shape), the horizon.
3. **The forms.** Every memory as a poster: its form over its horizon, with its name in its feeling's typeface and its three words.
4. **Opened.** The same five steps, playing on their own, with a scrubber, and every answer listed beside what it did.

## One answer, one change

| Answer | On the lane | In the form |
|---|---|---|
| Colours | the pigments, shading into each other down the lane | the colour of the ring and of its horizon |
| How time moved | how far it runs: frozen 3 wide bands, slow 6, steady 9, rushing 16 thin, chaotic 12 uneven | how many beads |
| The line | loop: the colours come back round · drift: the bands sway · spike: they crowd · scribble: they scatter · straight: a column | loop: a ring · drift: an open ring · spike: one part juts out · scribble: crumpled · straight: lies flat as a horizon |
| When | where the second sits: top, middle, bottom; three faint ghosts if they can't place it | its place on the ring |
| The detail | the second's shape: object squared, gesture a tilted petal, something said has a hole, sound doubled, smell a cloud, light a flare | the same |
| The most intense part? | peak bleeds past the lane · quiet but stuck is small and dense · everything changed breaks the lane and shifts it | the same |
| Did it change? | built up: bands grow toward the second · faded out: they shrink after it · turned into something else: the colour turns after it | the beads follow |
| How clear today | how much survives away from the second (the middle and right sheets) | gaps in the ring |
| Touch | smooth: fine rims · soft: blurred · rough: torn · sharp: pixels · grainy: dots · sticky: drips · wet: bleeds | the same |
| Feeling | how it moves (calm breathes, joy bounces, excitement shimmers, love beats, awe opens out, nostalgia sways, fear trembles, grief sinks, loneliness drifts) and the typeface of its name; mixed feelings split the lane in half | the same |
| How strong | how much pigment | how big the form is |
| Weather | rain streaks, snow flecks, heat and cold tint the bleed, wind leans the lane, humidity widens the haze | held still |
| Sound | hairlines between the bands, one pattern per kind of sound; louder is darker | thin arcs around the ring |

Held still: the three words (printed on each poster) and everything people wrote. Titles only where people allowed it.

## How it is drawn

Each band is a soft blob. A single WebGL 2 shader adds the blobs into one field and prints it in contour steps, with iridescent rims and a neon bleed. Because it is one field, bands merge and split like ink as they travel from lane to ring. One shared context paints every canvas on the page.

## Data

    python3 "draft 8/cms/sync.py" ~/Downloads/your-file.xlsx
