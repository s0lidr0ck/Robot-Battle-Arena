# Robot Battle Arena: how to work on this project

A 3D robot battle game in plain HTML + JavaScript + three.js (r128 from a CDN). No build step, no npm. Open `index.html` to play. It is hosted on Vercel as a static site.

## Stay inside this repo

Only work in this repository (s0lidr0ck/Robot-Battle-Arena). Do not read, create, change or delete anything outside it: no other GitHub repos, no other projects, files or folders, no connected apps (email, calendar, Drive and so on), and no account or Vercel settings. If a request needs anything outside this repo, say so and stop. That's a job for a grown-up.

## Rules for Claude (these save the builder's usage limit)

1. **Never rewrite a whole file.** Change only the lines that need to change. Use small find-and-replace edits.
2. **Only open the file you need.** Use the map below to pick it. Don't read every file "to get context".
3. **Never paste a whole file back in chat.** Show only the changed lines, or a short before/after.
4. **Keep answers short.** Say what you changed, in which file, in one or two sentences.
5. If a change needs more than about 3 files, explain the plan first and ask before doing it.
6. Keep the code style as it is (short names, compact lines). Don't reformat code you aren't changing.
7. New features go in the file that fits best. If nothing fits, make a new file in `js/` and add one `<script>` line to `index.html` **before** `11-main-loop.js`.

## File map

| File | What's in it |
|---|---|
| `index.html` | Page layout: buttons, HUD, menus, and the list of script files |
| `css/style.css` | All colors, sizes and layout |
| `js/01-helpers.js` | `$()` shortcut, shape/material caches |
| `js/02-parts.js` | **Parts table** `P`, weapon numbers `MZ`, legs/torso `LEG`/`TOR`, default robot `mk()`, game settings `S`, `stats()`. Balance changes go here |
| `js/03-forge.js` | Mech Forge screen, body kinds `KINDS`, match options `MATCH`, 3D preview, `refresh()` |
| `js/04-robot-builder.js` | `mech()` builds every 3D model (robot, human, dino, vehicles, animals, weapons) |
| `js/05-arena.js` | Renderer, camera, lights, sky, arena map `build()`, sounds `beep()` |
| `js/06-adventure.js` | Open world: terrain `H()`, chunks, villages, camps, chests, shop, inventory, upgrades, saving, `advTick()` |
| `js/07-story.js` | Story mode: scenes `SC`, memories `MEMS`, quest text, friends Bolt & Gear, boss |
| `js/08-game.js` | Random AI robots `rndCfg()`, `spawn()`, `start()`, `toForge()`, camera views |
| `js/09-input.js` | Keyboard, mouse, joystick, touch buttons |
| `js/10-combat.js` | `fire()`, `hurt()`, form powers `POW` (Q key), abilities `skill()` (E key), sword `melee()`, `end()` |
| `js/11-main-loop.js` | `loop()` runs every frame: movement, AI, shots, camera, HUD. Must load last |

## How the files fit together

These are plain `<script>` tags, not modules. Everything declared at the top of one file can be used by the others. Files load in the order listed in `index.html`. Code that **runs right away** (not inside a function) can only use things from files above it.

## Testing

After a change, say how to check it, e.g. "start a 1v1, press Q as a T. rex". The code lives on GitHub (s0lidr0ck/Robot-Battle-Arena); Vercel updates the live site by itself after each change is pushed to `main`.
