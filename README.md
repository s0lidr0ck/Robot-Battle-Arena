# Robot Battle Arena

Build your own robot, dinosaur, tank or animal, then battle in the arena or explore the open world adventure.

## Play

Open `index.html` in a web browser, or play the live version on Vercel.

## Asking Claude for changes (and saving your usage)

Your game is now split into small files (see the map in `CLAUDE.md`). Claude only needs to look at the file you're changing, so each question costs much less.

Tips:
- **Say which part you want to change.** "Make the T. rex roar bigger" is better than "improve the game".
- **Name the file if you know it.** Parts and weapon numbers are in `js/02-parts.js`, the shop is in `js/06-adventure.js`, the story is in `js/07-story.js`.
- **Ask for one thing at a time.** Small requests are cheaper and break less.
- **Don't ask Claude to send back the whole game.** Ask it to change only what's needed.
- **Start a new chat for each new feature.** Long chats get more expensive with every message.
- If you only share one file with Claude, also share `CLAUDE.md` so it knows the rules.

## Controls

P1: WASD or joystick to move, Space fires, E = ability, Q = form power, V = change view.
P2: arrow keys move, Enter fires, / = ability, . = form power.
Adventure: T = trade, I = inventory, J = journal, Z/X/C = ally orders.
