# Snake Garden

Open `index.html` in a browser to play. Use the arrow keys to stay on the garden path, collect food, and reach the far endpoint. Finish the path three times to beat Easy, Medium, and Hard.

## Project layout

- `index.html` contains the page structure and loads the project files.
- `css/style.css` contains the page layout, colors, and responsive styles.
- `js/config.js` contains game settings, all three routes, scenery positions, and shared game state.
- `js/scenery.js` draws the garden, path, food, and snake, and checks solid scenery collisions.
- `js/audio.js` creates the game's sound effects and sound toggle with the Web Audio API.
- `js/game.js` contains movement, controls, scoring, collisions, and level progression.

The scripts load in this order: configuration, scenery, audio, then game logic. Later files use values and functions defined by earlier files.
