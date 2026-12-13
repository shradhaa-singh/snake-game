
// 1. Canvas, page elements, and game settings

const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-btn");
const restartButton = document.getElementById("restart-btn");
const pauseButton = document.getElementById("pause-btn");
const soundButton = document.getElementById("sound-btn");
const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const levelElement = document.getElementById("level");
const gameMessage = document.getElementById("game-message");
const gameHud = document.getElementById("game-hud");
const gameControls = document.getElementById("game-controls");
const boardFrame = document.getElementById("board-frame");

// The larger 720px canvas uses 24px grid squares to keep the whole route in view.
const TILE_SIZE = 24;
const COLUMNS = canvas.width / TILE_SIZE;
const ROWS = canvas.height / TILE_SIZE;
// Each level gets faster, so the route becomes harder to finish.
const LEVELS = [
    { name: "Easy", moveDelay: 240 },
    { name: "Medium", moveDelay: 170 },
    { name: "Hard", moveDelay: 110 }
];

// Each route is a list of grid points. The lines between them form that level's path.
const LEVEL_ROUTES = [
    // Level 1: Easy. A few broad turns across the garden.
    [
        { x: 1, y: 1 }, { x: 1, y: 8 }, { x: 7, y: 8 },
        { x: 7, y: 4 }, { x: 15, y: 4 }, { x: 15, y: 12 },
        { x: 22, y: 12 }, { x: 22, y: 20 }, { x: 28, y: 20 },
        { x: 28, y: 28 }
    ],
    // Level 2: Medium. Starts at the bottom and uses more frequent turns.
    [
        { x: 1, y: 28 }, { x: 1, y: 22 }, { x: 8, y: 22 },
        { x: 8, y: 27 }, { x: 15, y: 27 }, { x: 15, y: 15 },
        { x: 22, y: 15 }, { x: 22, y: 22 }, { x: 28, y: 22 },
        { x: 28, y: 1 }
    ],
    // Level 3: Hard. A longer, tighter route that winds through the garden.
    [
        { x: 29, y: 28 }, { x: 29, y: 21 }, { x: 20, y: 21 },
        { x: 20, y: 19 }, { x: 16, y: 19 }, { x: 16, y: 11 },
        { x: 6, y: 11 }, { x: 6, y: 6 }, { x: 10, y: 6 },
        { x: 10, y: 3 }, { x: 18, y: 3 }, { x: 18, y: 10 },
        { x: 29, y: 10 }, { x: 29, y: 1 }
    ]
];

let currentLevelIndex = 0;
let route = LEVEL_ROUTES[currentLevelIndex];

// Store every grid square along the route so movement and food use the same path.
function getCellKey(x, y) {
    return `${x},${y}`;
}

function makeOrderedPath(routePoints) {
    const cells = [];

    for (let i = 0; i < routePoints.length - 1; i++) {
        const start = routePoints[i];
        const end = routePoints[i + 1];
        const stepX = Math.sign(end.x - start.x);
        const stepY = Math.sign(end.y - start.y);
        const steps = Math.max(Math.abs(end.x - start.x), Math.abs(end.y - start.y));

        // Skip the first point on later segments because it was added already.
        const firstStep = i === 0 ? 0 : 1;
        for (let step = firstStep; step <= steps; step++) {
            const x = start.x + stepX * step;
            const y = start.y + stepY * step;
            cells.push({ x, y, key: getCellKey(x, y) });
        }
    }

    return cells;
}

let orderedPath = makeOrderedPath(route);
let pathCells = new Set(orderedPath.map(cell => cell.key));
let startPoint = route[0];
let finishPoint = route[route.length - 1];
let finishCell = getCellKey(finishPoint.x, finishPoint.y);
let startingDirection = {
    x: Math.sign(route[1].x - startPoint.x),
    y: Math.sign(route[1].y - startPoint.y)
};

// Switch all route data together when the player starts a new level.
function setActiveRoute(levelIndex) {
    route = LEVEL_ROUTES[levelIndex];
    orderedPath = makeOrderedPath(route);
    pathCells = new Set(orderedPath.map(cell => cell.key));
    startPoint = route[0];
    finishPoint = route[route.length - 1];
    finishCell = getCellKey(finishPoint.x, finishPoint.y);
    startingDirection = {
        x: Math.sign(route[1].x - startPoint.x),
        y: Math.sign(route[1].y - startPoint.y)
    };
}

// Decorative objects are part of the scenery; they do not block the snake.
const houses = [
    { x: 5, y: 1, color: "#E8A87C" },
    { x: 20, y: 2, color: "#D98B8B" },
    { x: 3, y: 14, color: "#E6C27A" },
    { x: 12, y: 16, color: "#A5B8D0" },
    { x: 25, y: 7, color: "#D8A0C8" }
];

const trees = [
    { x: 10, y: 1 }, { x: 25, y: 2 }, { x: 3, y: 11 },
    { x: 11, y: 10 }, { x: 18, y: 17 }, { x: 25, y: 24 },
    { x: 5, y: 25 }, { x: 17, y: 7 }
];

const obstacles = [
    { x: 13, y: 2, type: "rock" },
    { x: 2, y: 19, type: "bush" },
    { x: 10, y: 24, type: "rock" },
    { x: 19, y: 2, type: "bush" },
    { x: 26, y: 15, type: "rock" },
    { x: 4, y: 5, type: "bush" }
];


// 2. Game state

// Start with one segment at the first endpoint, facing along the route.
function makeStartingSnake() {
    return [{
        x: startPoint.x * TILE_SIZE,
        y: startPoint.y * TILE_SIZE
    }];
}

let snake = makeStartingSnake();
let food = { x: startPoint.x * TILE_SIZE, y: startPoint.y * TILE_SIZE };
let direction = { ...startingDirection };
let nextDirection = { ...direction };
let score = 0;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
let gameTimer = null;
let gameStarted = false;
let gameRunning = false;
let isPaused = false;


