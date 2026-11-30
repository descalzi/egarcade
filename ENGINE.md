# EG Arcade engine

The Big Reveal runs on a small shared engine. Episode 2, The Dunnings Music Festival, can reuse it, along with Lizzy and George, by adding its own story, art, enemies, bosses and music next to it.

Everything is static files under `docs/`, served as they are. There is no build step.

## Layout

| Path | What it holds |
| --- | --- |
| `docs/engine/` | Shared by every episode: drawing, sound, input, the brawler rules, the HUD and the page around the canvas |
| `docs/engine/fx/` | Shared effects art: hit flash, crate burst, health bar |
| `docs/characters/heroes/` | Lizzy and George: sprite sheets and `drawHero` |
| `docs/play/` | The Big Reveal (its URL stays `/play/`) |
| `docs/play/js/` | The episode's code: story, street, enemies, bosses, finale, music |
| `docs/play/art/` | The episode's art: backgrounds, props, enemies, bosses, story panels |
| `tools/replay/` | A replay harness that proves a change leaves the game unchanged |

### Engine files

| File | Responsibility |
| --- | --- |
| `core.js` | Canvas helpers (`box`, `shape`, `label`, `sprite`, `groundShadow`), `clamp`, `close`, `loadImage`, `assetUrl`, the pixel font, run state (`mode`, `state`, `paused`, `clock`) and the cabinet's page elements |
| `audio.js` | Music and FX settings (saved as `egarcade-music` and `egarcade-fx`), synth voices, `soundCues` and `playSound`, and the music sequencer (`musicTracks`, `setMusicTrack`, `updateMusic`) |
| `input.js` | Key map, held and pressed actions, the touch joystick |
| `brawler.js` | Hero movement, jumping, punches and kicks, crates, presents and the health pickup, enemy waves, the boss rhythm (approach, wind-up, attack, recover), projectiles and moving between sections |
| `render.js` | Drawing a frame back to front, effects, score pop-ups, HUD, boss bar, exit arrow, pause box |
| `cabinet.js` | Character select, story panels, pause, game over and result cards, fullscreen on phones, keyboard and touch buttons, analytics, the frame loop. Loaded last; it starts the game |
| `cabinet.css` | Styles for the play page, including the footer |

## How the scripts fit together

The files are classic scripts that share one global scope, so a `const` or function in one file is visible to all the files after it. The order matters, and the play page loads them in this order:

1. `engine/core.js`, `engine/audio.js`, `engine/input.js`
2. `characters/heroes/heroes.js`
3. `engine/brawler.js`, `engine/render.js`
4. The episode's own files, ending with the one that defines `sections` and `episode`
5. `engine/cabinet.js`

Every image goes through `loadImage`, and the game waits for all of them before the hero buttons turn on. Use `loadImage(assetUrl('file.png'))` at the top level of a script, so the path is relative to that script wherever the page lives.

The page's Content-Security-Policy allows scripts and styles from the site itself (`'self'`). There is no inline script or style, so no hash needs updating after an edit.

## What an episode provides

An episode is a play page with the same markup as `docs/play/index.html` (the cabinet, cards and footer) plus its own scripts.

### Globals

- `sections`: the screens of pavement, in order. Each has `stage`, `place`, `hint`, `art`, `waves`, and optionally `layout` (positions of the present, red crate, raised gold crate and health pickup) `scenery` (kickable props) and `goldGift: false` (the raised crate on a stage's first screen holds an ordinary present instead of the gold one). A wave is a list of entries: `[x, y, face, buried]` for the episode's street enemy, or the name of an enemy type or boss.
- `props`: a sheet of four 32x32 cells: crate, present, gold present, health pickup. The Big Reveal's are a crate, presents and a mince pie. Episode 2 could use a crate, chips, a full pint and a burger.
- `episode`: text, art and hooks (below).

### Registries to fill

| Registry | Entry |
| --- | --- |
| `soundCues[name]` | `(n, r, v) => …` schedules tones, noise and vocal sweeps |
| `musicTracks[name]` | `{bpm, noteLength, gain, group, echo, play(step, at, note)}` |
| `bosses[name]` | `{name, hp, tell, recover, range, speed, anyLane, tellSound, defeat, defeatSound, defeatCues, attack, …, drawPose, drawDefeat}` |
| `enemyTypes[kind]` | `{spawn, update, draw, points, defeatTime, dodges, onHit}` |
| `sceneryTypes[kind]` | `{hitSound, reward(prop, side), draw}` |
| `projectileTypes[kind]` | `{update(s, p, dt)` returning false to remove it`, draw}` |
| `rewards[kind]` | `{name, sound, draw}` for special pickups such as the Golden Post Horn |
| `storyPanels[key]` | `{description, line, art, next}`; `opening` is the briefing, and each boss has one named after it |

A boss only needs `attack(s, z)` to start its attack phase. The engine handles the approach, the wind-up, ending the attack and the recovery in which the hero can hit it. `updateAttack` takes over while an attack plays out, `whileTelling` runs during the wind-up and `endAttack` tidies up afterwards. `bosses` in `docs/play/js/bosses.js` shows three different patterns: a leap, a melee swing and a rolled projectile.

### The episode object

```js
const episode={
  detailsPage:'../the-big-reveal/',      // Back and Escape on the character screen
  selectBackground:background,           // image behind the character select
  streetEnemy:'zombie',                  // enemy type for [x, y, face, buried] wave entries
  text:{title, playingAt(place), moreEnemies, streetClear, stageClear},
  chooseMusic(state),                    // track name for this moment, or undefined
  drawBackground(g, s),
  // Optional hooks
  drawCutscene(g, s),                    // return true to replace the whole frame
  drawBackdrop(g, s), addDraws(g, s, draws), drawHeroAction(g, s, hero),
  updateScripted(s, dt),                 // return true to skip the fight this frame
  updateBonus(s, dt), onAirKick(s, reach), onWavesCleared(s, section),
  afterUpdate(s), storyAction(s), useStoryAction(), hidesControls(s)
};
```

When the story ends, the episode calls `finishStory(state, message)`. That shows the result card and records `play/finished`.

## Starting episode 2

1. Copy `docs/play/` to the new episode's folder, for example `docs/dunnings/play/`, and keep its `started/` and `finished/` analytics pages.
2. In the copied `index.html`, change the title, description, the result card text and the episode stylesheet. Leave the engine and heroes script paths pointing at the shared files (`../../engine/…` from the deeper folder).
3. Replace the files in `js/` and `art/` with the festival's: sections and story panels, the pub garden scenes, `props.png` (crate, chips, full pint, burger), the festival enemies, the four bosses, the instrument posters and the music.
4. Reuse `drawHero` and the hero sheets as they are. New hero poses, such as holding an instrument, go in `characters/heroes/` as new sheets with the same two rows.
5. To dress the heroes differently, put a full set of their sheets, with the same names, in a folder under `characters/heroes/` and name it on the script tag. The Dunnings Music Festival loads `characters/heroes/summer/` with `<script src="../../characters/heroes/heroes.js" data-outfit="summer"></script>`.

The Dunnings Music Festival lives in `docs/dunnings/play/`.

## Checking that The Big Reveal still plays the same

`tools/replay/` plays the whole episode with a scripted bot on a fixed clock. It records every frame, every Web Audio call, the analytics page views and the page state. Run it on a copy of `main` and on your branch, then compare the two recordings. See `tools/replay/README.md`. Pass a play page as the fourth argument, such as `dunnings/play/`, to play another episode with the same bot.

## Hosting

Cloudflare serves `docs/` as static assets for the `eg-arcade` Worker. `wrangler.jsonc` at the repo root holds the settings every build needs: the Worker name, the compatibility date and the `docs` assets folder. Keep its `name` as `eg-arcade`, the Worker's name in Cloudflare, or the build stops with a name mismatch.

`main` deploys with the deploy command set in the Worker's build settings.

Each pull request branch builds a preview version of `eg-arcade` without making it live. Because the compatibility date now comes from `wrangler.jsonc`, a branch build no longer fails with "A compatibility_date is required" when its deploy command leaves the flag out. The branch deploy command is set on the `eg-arcade` Worker's build settings, in the Previews tab (next to the Production tab), as the preview deploy command. Leave its build command empty. It is:

```
env -u WRANGLER_CI_MATCH_TAG npx wrangler versions upload
```

Clearing `WRANGLER_CI_MATCH_TAG` works around a Cloudflare bug where branch builds carry a tag that matches no Worker ([workers-sdk #15682](https://github.com/cloudflare/workers-sdk/issues/15682)). Editing the Worker's build settings can reset the branch command to Cloudflare's default, so if a branch build fails with "must match the name of your Worker", set the command above again. The build log prints the preview link, and the Cloudflare check on the pull request links it as `<branch>-eg-arcade.martin-descalzi.workers.dev`.
