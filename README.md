# Snake Garden

A small browser game where you guide a snake along garden paths, collect fruit, and complete three increasingly challenging levels.

## How to play

1. Open the game's published website URL in a modern web browser.
2. Select **Start Game**.
3. Use the **arrow keys** to guide the snake along the path.
4. Collect fruit to earn 10 points each. Fruit appears only on the unused part of the path ahead.
5. Reach the end of each path to advance. Complete all three levels to win.

Leaving the path or colliding with the snake, a house, a tree, a rock, or a bush ends the game. Use **Pause** to stop or resume play, **Restart Game** to begin again, and **Sound: On/Off** to control sound effects.

## Levels

Each level has a different route. The snake also moves faster as the difficulty increases.

| Level | Difficulty | Move interval |
| --- | --- | ---: |
| 1 | Easy | 240 ms |
| 2 | Medium | 170 ms |
| 3 | Hard | 110 ms |

Your score carries over between levels. The snake starts at the new path's beginning each time. Your high score is saved in the browser using `localStorage`.

## Project structure

```text
Snake-Game/
├── index.html       # Page structure and script loading order
├── README.md        # Project and gameplay guide
├── css/
│   └── style.css    # Layout, colors, and responsive screen sizing
└── js/
    ├── config.js    # Routes, settings, scenery locations, and game state
    ├── scenery.js   # Canvas drawing and scenery collision checks
    ├── audio.js     # Sound effects created with the Web Audio API
    └── game.js      # Controls, movement, scoring, and level progression
```

The JavaScript files are loaded in order in `index.html`: configuration, scenery, audio, then game logic.

## Deploy

This is a static site, so it can be hosted without a backend or build command.
Once deployed, share the website URL. The hosting service serves the home page automatically; players do not need to open a project file.

### GitHub Pages

1. Push this project to a GitHub repository, keeping the home page file and the `css/` and `js/` folders together in the repository root.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the `main` branch and the root folder, then save.
4. Open the published URL shown in the Pages settings.

### Netlify

Upload the project folder to [Netlify Drop](https://app.netlify.com/drop). Keep the home page file and the `css/` and `js/` folders together in the uploaded folder.
