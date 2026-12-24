# Glimkeeper

An original creature-collecting RPG for the browser. You are a lampkeeper's apprentice on a coast that has gone dark. Befriend Glims (creatures made of old lamplight), relight three beacons, then climb the lighthouse.

No build step and no image or sound files: all art and music is drawn and played by code.

## Run it

    python3 -m http.server 8000     # then open http://localhost:8000

## Test it

    node tests/check.mjs            # map integrity, data checks, battle win rates
    python3 tests/play.py           # a bot plays start to credits with each starter (needs Playwright and Chrome)
    python3 tests/shots.py out/     # screenshots of the main screens

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | Elements, moves, species, items, experience |
| `js/battle.js` | Battle rules, with no drawing code |
| `js/maps.js` | Maps as text grids, exits, wild Glims |
| `js/story.js` | People, dialogue, signs, pickups, objectives |
| `js/sprites.js` | Creatures, people and tiles, drawn in code |
| `js/audio.js` | Music generator and sound effects |
| `js/game.js` | Walking, lighting, battle screen, menus, saving, input |

## Rules in brief

- Elements: ember > moss > stone > gale > tide > ember. Strong is x1.6, weak is x0.6.
- Moves cost glow. You gain 1 a turn, up to 5. Guarding takes 60% off damage and gains 1 more.
- The foe always shows its next action. Heavy hits are meant to be guarded or dazed.
- Attuning: strike three notes on the ring. Notes you land are kept if you miss. Hurt or dazed Glims have a wider arc.

## Map legend

`.` grass, `:` path, `#` tree, `~` water, `b` planks, `s` sand, `f` flowers, `F` fence, `S` sign, `L` beacon, `G` thick dark (clears with the map's `gate` flag), `R` roof, `H` house wall, `D` door, `C` cave wall, `c` cave floor, `l` embers, `k` cliff, `x`/`X` lighthouse, `W` inner wall, `w` floor, `T` table, `B` bed, `V` shelf, `O` hearth. Wild Glims drift in `,` reeds, `g` glow-moss and `h` heather.

## Next up

1. More to do after the ending: rematches and rare Glims
2. A fourth region reached by boat from the Saltmere dock
3. Held charms, for more team-building choices
4. Walk cycles with more frames, and battle effects per element
5. Harder mode: wardens currently lean easy if you train
