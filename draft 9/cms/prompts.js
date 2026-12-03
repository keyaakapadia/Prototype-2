#!/usr/bin/env node
/* The Shape of Memory · Draft 9 · writes prompts.md: the ChatGPT prompt that splits any memory into panes,
   and one image prompt per pane for every memory in the archive.
       node "draft 9/cms/prompts.js"
   The page writes the same prompts (the copy buttons in each memory); this is the whole set on one page. */
const path = require("path"), fs = require("fs"), vm = require("vm");
const root = path.resolve(__dirname, "..");
const ctx = {window: {}, console};
ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ["model.js", "data/memories.js", "data/cms.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8").replace(/^"use strict";/m, ""), ctx, {filename: f});
const SOM = ctx.window.SOM, mems = SOM.all();
let out = `# The Shape of Memory · Draft 9 · ChatGPT prompts

Written by \`cms/prompts.js\`. Every memory is eight panes of glass, back to front. Make one image per pane, on pure black, all with the same framing, and save each as \`draft 9/img/<memory id>/<pane>.png\`. Then run \`python3 "draft 9/cms/media.py"\` and reload the page. Black turns to glass when the panes are stacked, so anything that isn't the pane's subject should be black.

Panes: ${SOM.LAYERS.map((L, i) => `${i + 1} \`${L.key}\` (${L.name.toLowerCase()})`).join(" · ")}

## For any new memory: the prompt that splits it into panes

\`\`\`
${SOM.MASTER_PROMPT}
\`\`\`

`;
for (const src of ["written", "form"]) {
  out += src === "written" ? "## Written for the archive\n\n" : "## From the form\n\nBuilt only from the answers people picked from lists, and titles where they allowed them.\n\n";
  mems.filter(m => m.source === src).forEach(m => {
    out += `### ${m.title}\n\n\`${m.id}\` · ${[m.whereText, m.year].filter(Boolean).join(" · ")} · panes: ${m.moods.join(", ")}\n\n`;
    SOM.LAYERS.forEach((L, i) => { out += `**${i + 1} · ${L.name}** → \`img/${m.id}/${L.key}.png\`\n\n\`\`\`\n${SOM.prompt(m, i)}\n\`\`\`\n\n`; });
  });
}
fs.writeFileSync(path.join(root, "prompts.md"), out);
console.log(`${mems.length} memories, ${mems.length * 8} prompts written to prompts.md`);
