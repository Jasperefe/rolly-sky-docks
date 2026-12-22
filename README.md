# rolly-sky-docks

A 3D rolling platformer for the browser. A little mouse postman rides a wheel through 100 levels in 10 worlds to deliver its parcel. Playable on phones and computers, in 14 languages.

## Play

Open `index.html` in a browser. It needs an internet connection, because the 3D engine (three.js 0.147) and the fonts load from the web.

- **Phone:** drag anywhere to roll, tap the round button to jump, hold it in the air to glide.
- **Keyboard:** WASD or arrow keys to roll, space to jump and glide, P to pause, R to restart.

## Change the game

`index.html` is put together from the pieces in `src`. Edit those, then run `./build.sh`.

| File | What it holds |
|---|---|
| `01-page.html` | Page, styles, menus and loading screen |
| `02-core.js` | World colours, saving, textures, docks and forest pieces |
| `03-languages.js` | All texts in 14 languages |
| `04-levels.js` | The 100 levels |
| `05-lands.js` | Candy, snow, garden, cloud and cave worlds |
| `06-world.js` | Weather, the mouse, shop items and the level builder |
| `07-game.js` | Sound, physics, rules, menus and drawing |

`node tools/make-levels.js` writes `src/04-levels.js` again, so it replaces any changes made there by hand.
