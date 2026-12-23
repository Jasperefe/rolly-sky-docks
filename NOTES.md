# Notes

The game needs an internet connection when opened from `index.html`, because three.js and the fonts load from the web.

## Change the game

`index.html` is put together from the pieces in `src`. Edit those, then run `./build.sh`.

| File | What it holds |
|---|---|
| `01-page.html` | Page, styles, menus and loading screen |
| `02-core.js` | World colours, saving, textures, docks and forest pieces |
| `02b-graphics.js` | Light, reflections, glow, blur and the Low / Medium / Max switch |
| `03-languages.js` | All texts in 14 languages |
| `03b-ads.js` | Ads, daily gifts, lucky wheel and treasure chest |
| `03c-pictures.js` | Pictures of the worlds and shop items |
| `04-levels.js` | The 100 levels |
| `05-lands.js` | Candy, snow, garden, cloud and cave worlds |
| `06-world.js` | Weather, the mouse, shop items and the level builder |
| `07-game.js` | Sound, physics, rules, menus and drawing |

`node tools/make-levels.js` writes `src/04-levels.js` again, so it replaces any changes made there by hand.

## GameDistribution

`index.html` shows test cards where ads would be. The `gamedistribution` folder holds the version with the real GameDistribution ads, with three.js and the fonts included.

After a change, run `./build.sh` and then `python3 tools/make-gamedistribution.py`. Zip what is inside `gamedistribution` (so `index.html` is at the top of the zip) and upload that.

- **Interstitials:** on the first Play, then after every level, won or lost. Never during play or in the pause menu.
- **Rewarded ads:** only when the player taps one.

## Checkpoints

A fall puts the player back at the last checkpoint. When the time runs out, "Continue from checkpoint" does the same with enough time to finish. Leaving to the menu starts the level again.

The store pictures are in `thumbnails`.
