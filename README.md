# Glimkeeper

An original creature-collecting RPG for the browser. You are a lampkeeper's apprentice on a coast that has gone dark. Befriend Glims (creatures made of old lamplight), relight three beacons and climb the lighthouse. Then sail to the mainland: six towns and cities, seven wild areas, a rival group, and four fables to finish.

## Download

**[Glimkeeper.exe for Windows 10 and 11](https://github.com/arcanejustbetter/glimkeeper/releases/latest/download/Glimkeeper.exe)**. Nothing to install, and it keeps itself up to date. To play with friends, open the menu, pick Friends, then host a game and give them the code.

**On a phone or tablet:** open **[the phone version](https://arcanejustbetter.github.io/glimkeeper/)**, hold it sideways, and add it to your Home Screen for full screen (iPhone: Share, Add to Home Screen; Android: Install). It works without a connection and plays online with the Windows version.

Windows may say it does not know the program: choose More info, then Run anyway.

No build step and no image or sound files: all art and music is drawn and played by code.

## Run it

    python3 -m http.server 8000     # then open http://localhost:8000

## The Windows program

`desktop/` wraps the game in one `Glimkeeper.exe` for 64-bit Windows 10 and 11. The game and fonts are packed inside. It uses the internet only for updates and for playing with friends. Friends' games talk straight to each other when their networks allow it, and otherwise through free public MQTT servers (`js/relay.js`), scrambled so that nobody there can read along. It opens a window using WebView2, the web engine that comes with Windows; if that is missing it uses Edge, Chrome or Brave in app mode, then the default browser. Saves go to `%APPDATA%\Glimkeeper\save.json`, with the previous one beside it.

Build: `sh desktop/libs.sh <folder>`, then `python3 desktop/build.py <that folder> <output folder>` (needs Go, gcc and `x86_64-w64-mingw32-windres`). Add `test` at the end to build a copy for this machine, then run `python3 tests/desktop.py <output folder>/glimkeeper-test`.

## Test it

    node tests/check.mjs            # is every map whole and everybody in it reachable
    node tests/road.cjs             # how hard it is: win rates at every warden (also: roads, streak, rares, levels)
    node art/lands.cjs              # rebuild the big maps after changing art/places.cjs
    python3 tests/tale.py           # plays the whole story, joining it from every point an old save could be at (a number: from there; new: a new game)
    python3 tests/hands.py          # the parts of the story that happen in real time: guards, lightning, held breath, the bell tunes, losing
    python3 tests/play.py           # a bot plays start to credits with each starter (needs Playwright and Chrome)
    SKIP=far python3 tests/play.py   # the same bot, act three only (also SKIP=1 from Brasswick, SKIP=mile)
    python3 tests/shots.py out/     # screenshots of the main screens
    python3 tests/lantern.py out/   # every Blanktern form, and how they fare against each other
    python3 tests/showcase.py out/  # picture sheets of places and battles
    python3 tests/motion.py out/    # animated sheet of idle loops
    python3 tests/moves.py out/     # every move drawn in a battle, plus an animated sheet
    python3 tests/phone.py out/     # pixel crispness and frame cost, also with the processor slowed down
    python3 tests/menu.py out/      # the pop-up menu, every page behind it, and the start screen
    python3 tests/fit.py            # every control stays on screen at 17 window sizes
    python3 tests/pc.py out/        # every screen of the computer version, driven by keyboard only
    python3 tests/speed.py          # milliseconds a frame on computer-sized windows
    node tests/scores.cjs           # proofreads every score: bars that do not add up, notes that grind
    node tests/tuning.cjs           # is every instrument in tune
    python3 tests/balance.py        # how far each tune stands above its band
    python3 tests/band.py out/      # every score as a sound file, measured against the title theme
    python3 tests/jukebox.py        # the music as the game plays it, live
    python3 tests/tour.py out/      # mainland screenshots, rare-spawn odds, loading an old save

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | Elements, moves, species, items, experience |
| `js/data2.js` | Mainland creatures and moves, lumen element, move choice |
| `js/suits.js` | Moves that come from a body rather than a type (breath, fists, wings, horns), who can heal, and who can carry you through the air |
| `js/gifts.js` | Passives: one line per family, with a name, a few words and its rules. The rules are listed at the top, and the description a player reads is written from them. `node tests/passives.cjs` tries every kind |
| `js/passives.js` | The four fables: what each of them is always doing, and their own moves |
| `js/shiny.js` | Shiny Glims: 24 coats, who wears which, and how likely one is |
| `js/late.js` | What there is to learn after level 40: three moves for every type, and the new things moves can do (recoil, spending every glow, landing later, handing over) |
| `js/radiant.js`, `js/beasts_radiant1.js` to `js/beasts_radiant4.js`, `js/dance5.js` | Radiant forms: 40 of them, one line each (types, added strength, what it is always doing, its move), then drawn, then animated. `python3 tests/radiant.py` tries them |
| `js/minimap.js` | The map in the corner, the map of where you are, and the flying scene |
| `js/world.js` | Mainland maps, built with drawing commands; roads and interiors |
| `js/story2.js` | Act two, residents, road keepers, fable quests |
| `js/ink.js` | The drawing kit: flat shapes on joints, hand-placed shade, coloured lines on the lit side, flames, eyes, and the view from behind. Each animation frame is drawn fresh from its pose |
| `js/theme.js` | The title theme, written out bar by bar. `python3 tests/music.py out/` renders it to a sound file and checks every note |
| `js/me.js` | You: every choice and slider in the character maker, and the two painters that draw you from them, large for battles and small for walking. `python3 tests/me.py out/` tests it, `python3 art/people.py out.png "[{}]"` draws a sheet |
| `js/opening.js` | How a battle begins: the wipes, the keepers drawn large, and the lantern light creatures step out of |
| `js/beasts1.js` to `js/beasts5.js` | The first 71 creatures: starters, first coast and Tollroad, Hollowwood and mountains, saltpans to the Drowned Mile, then Blankterns, boss, old lights and fables |
| `js/moments.js` | How a Glim performs: the choreographer (gestures laid end to end on smooth curves) and the pixel painter (breath, sparks, swipes, petals, set into the drawing itself) |
| `js/dance.js` | One line per Glim: its idle show, its strike and its cast. No two are alike, and `tests/poses.cjs` checks that |
| `js/kit.js` | The second wave's drawing kit: sculpted shading, scales, fur, horns, dragon wings, claws, flowers, lips |
| `js/beasts_<place>.js` | The second wave, 100 more, one file to a place, drawn one unit to one pixel |
| `js/data4.js`, `js/dance2.js` | The third wave, 50 more, on the far side of the dark: ten to a place, the last of each an old light |
| `js/far.js`, `js/farart.js` | Act three's places: names and behaviour, then palettes, trees, houses, landmarks, skies and battle backdrops |
| `js/tale.js` | The story engine: chapters, steps, scenes, who walks behind you, guards, storms, held breath, the arrow and the card. Every kind of step is listed at the top |
| `js/tales1.js` to `tales4.js` | The story, *Back by breakfast*: 26 chapters, one for every place, and everything anybody says in them |
| `js/taleart.js`, `js/pics.js` | Things the story leaves lying about, the doodles in the notebook, and the full-screen pictures |
| `js/story3.js` | Act three: the ferry, wardens, townspeople, forty-nine keepers, the Night Porter and the ending |
| `js/data3.js` | Everything else about the second wave, one line each: element, build, where it lives, attack and idle, description, own move. Add a creature by drawing `B.name` and adding a line here |
| `js/data5.js`, `js/data6.js` | The second and third stages, one line each: who grows into whom, looks, own move. Level and strength are set per area at the head of each list |
| `js/types.js` | What beats what, every Glim's one or two types, the moves of the newer types, and who learns what from where |
| `js/grow.js` | Turns those lines into species: element, build, rarity and old moves come from the smaller form |
| `js/beasts_evo_*.js`, `js/kit2.js`, `js/dance3.js` | The grown forms drawn, the extra drawing tools they use, and their animations |
| `js/title.js` | Logo, Vanehart the mascot, and the 5 x 7 pixel typeface |
| `js/interiors.js` | Rooms, drawn whole by region and by trade |
| `js/ui.js` | Pixel frames for panels and buttons, item pictures, the map |
| `js/signature.js` | One signature move per creature, and the effect script for every move |
| `js/fx.js` | Effect steps, small pictures and props, attack stances, open-mouth frames |
| `js/battle.js` | Battle rules, with no drawing code |
| `art/places.cjs` | The plan of every town and wild place: rooms, trails, islands, houses, hiding places |
| `art/lands.cjs` | Turns the plans into maps, stands keepers where the road is narrow, writes `js/lands.js` |
| `js/roads.js` | Lays the big maps over the old ones; wild levels, level limits, how wary wardens are |
| `js/keepers.js` | Seventy keepers, every team in the game, thirty-four residents, hidden items. One line each |
| `js/maps.js` | Maps as text grids, exits, wild Glims |
| `js/story.js` | People, dialogue, signs, pickups, objectives |
| `js/sprites.js` | Creatures, people and tiles, drawn in code |
| `js/band.js` | The band: 35 instruments and a drum kit worked out in code, the score reader, the room they play in |
| `js/scores.js` to `js/scores4.js` | The scores, written out by hand: towns and shops, wild places, battles, the far side |
| `js/mix.js` | The mixing desk, written by `tests/balance.py write` and `tests/band.py out/ write` |
| `js/audio.js` | Which music plays when, and sound effects |
| `js/game.js` | Walking, lighting, battle screen, menus, saving, input |

## Rules in brief

- Nineteen types, in `js/types.js`: plain, ember, tide, moss, bolt, frost, gale, earth, stone, iron, brawl, venom, swarm, dream, spirit, gloam, lumen, fey and drake. The matchups are the ones Pokémon has used since its sixth generation, type for type; lumen is this game's own. Strong is x1.6, weak is x0.6, and a few do nothing at all. A Glim can have two types, and both count. Its own types' moves, and its own move, hit 25% harder than moves from elsewhere.
- Moves cost glow. You gain 1 a turn, up to 5. Guarding takes 60% off damage and gains 1 more.
- A Glim carries four moves, never more. When it could learn a fifth it asks which one makes room; nothing is forgotten, and the four can be changed in the menu. Guard is not a move: everybody can always do it.
- You can always run from a wild Glim, old lights, fables and Gloamaw included, even while choosing who goes next. Only other keepers hold you to a fight. `python3 tests/run.py` checks it.
- The foe always shows its next action. Heavy hits are meant to be guarded or dazed.

- A Glim cannot outgrow the coast: each beacon or lamp raises the level limit (`G.CAPS` in `js/roads.js`). At the limit it earns no experience.
- Three items a battle against a keeper, four against Gloamaw. Wild battles have no limit. Wardens carry salves, swap out of a bad match and go for the finish.
- Bring two or more rare Glims to a warden and the warden's team is a level higher.
- Every creature learns one move nothing else can learn, at the level set in `js/signature.js`. Forms it grows into keep it.
- No Glim grows past level 80 (`G.TOP`). From about 43 on each type has three big late moves; at level 60 a Glim knows its own move by heart, and it hits a fifth harder.
- Every Glim has a passive, shared by its family and like nobody else's. It is shown as a banner when a Glim comes out and whenever it does something. Mister Hush, in the trees at the bottom left corner of Mothlight, sells a Legendary charm and a Shiny charm for 1000 shells each: each doubles that chance for wild Glims (`G.CHARMS` in `js/roost.js`).
- Radiant: once a fight, one of 40 kinds (every legendary and fable among them) can take its Radiant form until the fight ends, from level 45 and with the stone cut for it. Garnet sells all the stones in Mothlight (2,000 shells, 3,000 for the rare ones, 5,000 for legendaries and fables), eight are lost along the coast and five wardens give theirs away when beaten (`js/roost.js`). A form is a species called `r_<name>` that is kept out of every list; `G.kindle` and `G.unkindle` turn a Glim into it and back. Wardens do it too.
- Extra move effects: `hits` (several blows), `first` (always goes first), `pierce` (ignores guard), `drain` (heals a share of the damage).
- Lumen and gloam are strong against each other.
- Old lights: each wild Glim that appears has a 0.1% chance to be the region's old light, 0.3% once every ordinary kind there is befriended. Big places show more Glims at once, so the chance is spread over them (about 1% a visit). Once found it stays until befriended, and it cannot be knocked out.
- Catching: wear a wild Glim down and throw a Glimlamp. The lamp list shows the real chance. Plain lamps (x1) are sold from the start; Brass (x1.5) after sailing, Silver (x2) once Lanternfold is lit, Star (x3) once Dunmarrow is. Old lights and fables run from about 1.5% with a plain lamp to 4.5% with a Star when nearly out, and never above 5%. `node tests/odds.cjs` and `node tests/hunt.cjs` measure it.
- Roosts heal for free, swap Glims and sell lamps, health and cures. There is one in every town and on ten of the roads between (`js/roost.js`, which also holds every item and price).
- Blanktern is the one creature with a choice: at level 22 or above, hold it to a lit lamp and it takes that flame for good. Kiln Hollow ember, Brasswick tide, Wexmoor moss, Highcairn stone, Galehead gale, Dunmarrow lumen, Lanternfold gloam. Set in `G.FLAMES`.
- Everything grows up except the old lights, the fables and Gloamaw. A Glim that is already past its level grows up after the next battle you win. Grown forms are never found wild, and keepers' Glims grow up at the same levels as yours.
- Fables come only from their quests, and can be retried.

## Adding a chapter

Chapters are entries in `G.TALES`, in the order they are played. Give one an `id`, a `place`, a name `n`, the notebook `page` it ends with, a one-line `sum`, its `pay`, a `past` test (is a save that never saw this chapter already beyond it?), a `gate` (the warden who will not fight until it is done) and `then` (the warden and lamp that must follow before the next chapter opens). `cast` puts people down: `['marsh', 0.4, 2]` is four tenths of the way through the marsh, `['brass', 24, 27]` is as near there as there is room, `['@win', 3, 0]` is three to the right of somebody else in the chapter. Steps are played in order. `tests/check.mjs` checks that everybody can be reached, every fight can be fought and every picture exists.

A save from before the story has no `tale`. `G.tale.catchUp` finds the chapter it has got to, Jory runs up with the pages it missed, and the earlier chapters stay open as extras.

## Art rules

- The game is made for a computer. The picture fills the window, and one game pixel is always a whole number of screen pixels (`fit` in `js/game.js`), so a bigger window shows more of the world. Phones get a fallback with touch controls.
- 16 px tiles. Trees fill a 2 x 2 block, buildings are found in the text map and drawn whole in their region's style, people are 16 x 24. All of that is in `js/scenery.js`.
- `js/light.js` adds up coloured light per pixel, steps it into bands and multiplies it in. The lantern throws a beam and is blocked by trees, walls and buildings. Lit regions run through day, dusk and evening; unlit ones stay at night.
- The look is Glimkeeper's own. Keep it that way: no tiles, characters or screens taken from other games.

- Light comes from the upper left. Forms are shaded in flat steps with no dithering. Shadows drift violet, lights drift warm (`ramp` in `js/sprites.js`).
- Outlines are a dark version of the colour they touch, lighter on the lit side.
- Creatures look like classic handheld battle sprites, but every design is ours: curved anatomy in an action pose, a dark ink line round each form, three flat tones and a highlight, no texture noise. Pages are 96 x 96, or 128 x 128 for rare ones.
- The view from behind (`a.back`) comes from the same list of shapes, mirrored and stacked in reverse. Mark anything that belongs to the face with `f: 1` so it is left out.
- Battle backgrounds stay pale and quiet, so the creatures are the only things with dark lines and strong colour.
- Idle animation is worked out from each single drawing in `G.frame`: eight frames, with a way of moving set in `MOVE` (tail, flap, sway, hang, buzz, spin, or plain breathing). Fire uses four flame shapes plus climbing heat.
- Vanehart is the mascot. The start screen and battles share one plan (`plot` in `js/title.js`), plotted fresh at each size.
- Frames are painted in `js/ui.js` and handed to CSS as borders. `--u` is one game pixel. Red is only for things that destroy.
- Lighting drops to half detail by itself when frames run long. Options can force either.
- Terrain edges are drawn by `G.edge` wherever two kinds of ground meet.

## How creatures are painted

`js/ink.js` lights every shape from the upper left as if it were solid, softens the seams inside a creature, drops a little shadow where one part lies over another, and keeps the dark tinted line for the outside edge. `G.coat('#f08a42')` makes a whole coat from one colour. Draw with `tube` (limbs, necks, tails), `oval`, `petal` (leaves, feathers), `ear` and `fur`; add markings with `p.c`, eyes with `p.eye`. `node art/look.cjs kilnub && python3 art/look.py 4 1` renders one to `/tmp/one/look.png`.

The look: about sixty pixels across, three hard tones to a material (lit, body, shadow) and no soft gradients. A coat can be given a surface with `G.as(coat, 'fur')`: fur, pelt, plume, scale, hide, leaf, horn, gem, wet, gloss, wool, knit, hair, fin, soft or none; a creature's usual one is in `SKIN`. Every Glim gets its own pose, its own face and one thing you could recognise from the outline alone. Do not reuse a face: there are twenty kinds of eye in `EYES`. Mouths are shut at rest: `p.maw` opens one, with teeth placed one white pixel at a time, and it is kept for attacks (`p.open`) and for the creature's own moment; `p.nails` puts bright claws on a foot, `p.folded` and `p.wing` build wings from separate feathers, and `p.pack` keeps the pieces of a wing or shell in order when it is seen from behind.

## How creatures move

Every frame is drawn again from joints, never a turned or stretched picture. `rest` in `js/ink.js` is the idle (five body types, listed in `GAIT`); `bend` is the attack. Bodies are solid: in every pose the torso moves, tips and sinks in one piece and only the legs shorten or shear, so `k` in a pose means a crouch (under 1) or a stretch up on the legs (over 1), never a squashed body. `tests/poses.cjs` measures it. An attack is an entry in `G.ACT` (`js/fx.js`): a pose over q from 0 to 1 whose blow always lands at 0.5. `STANCE` says which one each creature uses. `node tests/poses.cjs` draws all of them and fails on crashes, clipping or bad timing; `tests/film.py` and `tests/clip.py` show them in a real battle.

Each creature also has a moment of its own, played every other idle loop: its body is a line in `OWN` (`js/fx.js`), and what its limbs do is written into its drawing with `p.k('0:0 .3:40 1:0')`, a value that changes over the moment. `p.whip` makes a tail or ear whose far end follows late. `node art/own.cjs ocarowl && python3 art/strip.py 3 8 out.png` lays one out in eight drawings.

## Adding a move effect

Effects are one-line scripts, for example `beam .2 .5 fire w9; burst .55 .4 fire n14 @v; hit .6`. Each step is a name, a start time, a length, a palette or picture, then options. `js/fx.js` lists them at the top. `tests/check.mjs` fails if a move has no script, uses an unknown step, or clashes with another move at the same level.

## Map legend

`.` grass, `:` path, `#` tree, `~` water, `b` planks, `s` sand, `f` flowers, `F` fence, `S` sign, `L` beacon, `G` thick dark (clears with the map's `gate` flag), `R` roof, `H` house wall, `D` door, `C` cave wall, `c` cave floor, `l` embers, `k` cliff, `x`/`X` lighthouse, `W` inner wall, `w` floor, `T` table, `B` bed, `V` shelf, `O` hearth. Wild Glims drift in `,` reeds, `g` glow-moss and `h` heather.

Mainland tiles: `y` tall grass (wild), `o` paving, `N` city wall, `P` lamp post, `M` fountain, `K` stall, `Q` crate, `A` fruit tree or cactus, `q` boulder, `J` bell, `U` fire ring, `Z` the door with no handle, `1`/`2` causeway that is dry at low/high tide.

## Next up

1. The Keepers' Circuit in Vesper: eight wardens with stronger teams, then a champion
2. Warden rematches and a hard mode
3. Held charms for team building

## The handheld look

Every creature is drawn in the handheld mode of the painter in `js/ink.js`: about 64 pixels to a creature, four flat tones to a coat plus a shine, near-black outlines on the shadow side, shadows that lean violet and lights that lean gold. `SKIN` gives each creature a material (fur and wool break the edge of a shadow, gems get facets, wet, glossy and horn parts get a glint). `p.still(…)` keeps ground and props level while the body moves. It also uses small hand-set faces (`SMALL`), mouths shut at rest. `G.GROWN` holds each one's size. The starters in `js/beasts1.js` are drawn at their real size with coats written out as six colours; the rest are drawn on a larger grid and scaled by `G.GROWN`, with faces, claws and teeth stamped at real size. People still use the painter's older mode.

In battle, `G.HOME` holds where the two sides stand. `js/game.js` sets it from the window's width, and moves the other side further up the field as far as its height allows (`G.tall`). Effects read it, so nothing about the distance is written into a move.

Rares: every wild place has four, a dragon and a ghost or spirit among them. `G.RARE` in `js/data3.js` is the chance (0.05) that a wild Glim is one particular rare, so one in five is some rare. They are not marked on the map. Old lights stay at 1 in 1,000.

## Updates

Every push to the main branch is sent out to everyone who has `Glimkeeper.exe` (`.github/workflows/update.yml`). GitHub checks the game, packs it and makes a release; if a check fails, nothing goes out. The program looks for a new release when it opens and every three minutes. When there is one the game counts down, saves, restarts and puts everybody back on the same spot and in the same online game; only a battle may finish first. People with different versions cannot be in one game: whoever is behind updates at once and then joins. Saves are not touched. An update that will not start is undone by itself.

- The repository has to be public, or the program cannot download from it. Its name is built into the program (`GLIM_REPO` or `desktop/repo.txt`).
- The newest program for new players is always at `releases/latest/download/Glimkeeper.exe`.
- To stop a bad release: delete it on GitHub before people open the game, or push a fix. The program never goes back to an older version by itself unless the new one will not start.
- If you change the program itself (the `.go` files) in a way new games depend on, raise `SHELL` in `desktop/update.go`: old programs then tell people to get the new exe.

## The phone version

The same game as a web page that installs (`web/`, built by `python3 desktop/build.py <libs> <out> web`). The workflow puts it on the `gh-pages` branch with the same version number as the Windows program, so both can be in one online game. `css/phone.css` is the sideways layout, `js/game.js` has the stick, and `tests/sideways.py` checks every screen with fingers only.

## Accounts

One save on every device, with an email and a password (`js/account.js`). They stay hidden until `js/account-where.js` names a Firebase project: see `account/README.md`. The save on the device is always the one being played; the account holds a copy, and a device that is behind can never write over newer progress. `tests/account.py` plays it all through against a stand-in.
