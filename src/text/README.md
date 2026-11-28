# The game's words

Everything the player reads lives in content files, apart from the gameplay code, so it can be
rewritten without touching how the game plays. All of it is **provisional**: written to make the game
work, waiting for the editorial pass.

| file | what |
|---|---|
| `src/towns/lowmarsh/text.mjs` | Lowmarsh: the flower, the magpie, the Kite Club… |
| `src/towns/tanglewake/text.mjs` | Tanglewake: the heron, the cormorants, the gull… |
| `src/towns/tinspar/text.mjs` | Tinspar: the mole and the Works |
| `src/towns/pearlwick/text.mjs` | Pearlwick: the tortoise and the shop |
| `src/towns/cove/text.mjs` | Wrack Cove: the crab and the reef |
| `src/text/letters.mjs` | the letters between towns |
| `src/text/interface.mjs` | the game around the towns: the road, travel, the post, saving, sound, about |
| `src/text/community.mjs` | what finished businesses build for their towns (placeholder projects; their letters are in `letters.mjs`) |

To read a town's text as a script (by chapter, or one character's lines in order), open the game with
`?playtest` and choose **Script**.

## How a town's file is laid out

Each town's `text.mjs` exports two things:

- **`CAST`**: who speaks in this town, in a sentence each. `narrator` is the plain voice that
  describes what happens (log lines, the ending's prose); `ui` is labels, buttons and tooltips.
- **`TEXT`**: the town's words, in **chapters in the order a player meets them**:

| chapter | what's in it |
|---|---|
| `arrival` | the first minutes: the first lines, the hints that teach the hands-on part |
| `playing` | lines that come up again and again while working, grouped by what just happened |
| `growing` | as the business grows: each new level, tier or helper, in order |
| `catalogue` | everything for sale, in the order it appears: its name, its description, what's said when it's bought |
| `market` | selling: the market's name, notes when things sell, the broker |
| `events` | weather, rumours, gluts and visitors: each one's announcement and what it does |
| `finale` | the run-up to the town's big moment, and the moment itself |
| `ending` | the ending page |
| `after` | play after the ending |
| `away` | what's said when the player comes back |
| `interface` | the town's labels, meter, status line, tooltips, buttons and screen-reader labels |

A town uses the chapters it needs, and may add one where nothing fits. Inside a chapter, groups and
lines also go in the order they turn up.

## A line

Every line is a **beat**:

```js
firstKite: {
  who: 'flower',                       // who says it (a CAST id), or 'narrator' or 'ui'
  when: 'the first kite comes clean',  // when it appears, in plain words
  text: 'Out of the mud and onto the market…',
},
```

`text` can be:

- **one line**: `'Wind light. Salvage: plenty.'`
- **alternatives**, one chosen at random: `['…', '…', '…']` (the `when` says so: "any one of
  these"). Some lists are used **in order** instead, one per level (the `when` says that too):
  editing a line is safe; adding or removing one changes which level gets which.
- **a line with numbers or names in it**, written as a small function:
  `(n, item) => \`${n} ${item}s fished out while you were away.\``. Keep the words; leave the
  `${…}` parts as they are (they're filled in by the game).

A group can give `who` and `when` once for all the lines in it.

Some long passages (the endings) use a little markup: `<i>…</i>`, `<b>…</b>`, and a few
`<span id="…"></span>` slots the game fills in. Keep the slots.

## Rules for code

- Gameplay code gets its words from these files (`line`, `nth`, `all` in `src/text/line.mjs`) and
  writes no player-facing words of its own. Numbers, units from the market tables, and punctuation
  such as ` · ` between parts are fine.
- A content file doesn't import gameplay code. Values come in as function arguments.
- Upgrade names and descriptions live here too; the economy reads them from here.

## Things to know before rewriting

- **Signs drawn in the scenes** use small pixel fonts with only some letters. Wrack Cove's SOLD and
  SALE signs can use only A, D, E, L, O and S. The file says so where it matters.
- **Pearlwick's rarities** ("rare", "a reproduction"…) are also how the game tells them apart. Renaming
  one is fine for new play; a piece already in an old save keeps the old name.
- **Lists used in order** (one per level, one per pier, the bottles in Tanglewake) say so in their
  `when`. Changing a line is safe; adding or removing one shifts which level gets which.
- **Some events have two names:** a short one that only the pacing sims print, and the title the
  player sees.
- **Kept exactly as they were, for the editorial pass:** the speech habits (the heron's forecasts, the
  mole's numbered steps, the tortoise's lots, the crab's listings), and small slips such as "Harvest
  Dinghys" in Wrack Cove.
- **Small grammar choices** (a/an, thing/things) sit inside a few line functions, next to the words.
