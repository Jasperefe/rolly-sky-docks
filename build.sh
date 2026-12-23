#!/bin/sh
# Joins the source pieces into the one file that is the game.
cd "$(dirname "$0")" && cat src/01-page.html src/02-core.js src/02b-graphics.js src/03-languages.js src/03b-ads.js src/03c-pictures.js src/04-levels.js src/05-lands.js src/06-world.js src/07-game.js > index.html && echo "built index.html"
