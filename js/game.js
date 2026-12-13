// 6. Starting, pausing, restarting, and ending the game


function startGame() {
    if (gameStarted) return;

    initializeAudio();
    gameStarted = true;
    gameRunning = true;
    isPaused = false;
    startScreen.hidden = true;
    gameHud.hidden = false;
    gameMessage.hidden = false;
    gameControls.hidden = false;
    boardFrame.hidden = false;
    canvas.hidden = false;
    pauseButton.textContent = "Pause";
    gameMessage.textContent = "Follow the path to its far endpoint.";
    generateFood();

    // Draw immediately so the player sees the full scene before the first move.
    drawGame();
    gameTimer = setInterval(moveSnake, LEVELS[currentLevelIndex].moveDelay);
}

function restartGame() {
    // Clear any old timer first so restarting never creates two game loops.
    clearInterval(gameTimer);
    gameTimer = null;

    initializeAudio();
    currentLevelIndex = 0;
    setActiveRoute(currentLevelIndex);
    refreshPathDetails();
    snake = makeStartingSnake();
    direction = { ...startingDirection };
    nextDirection = { ...direction };
    score = 0;
    scoreElement.textContent = score;
    updateLevelDisplay();
    gameMessage.textContent = "Follow the path to its far endpoint.";
    generateFood();

    gameStarted = true;
    gameRunning = true;
    isPaused = false;
    startScreen.hidden = true;
    gameHud.hidden = false;
    gameMessage.hidden = false;
    gameControls.hidden = false;
    boardFrame.hidden = false;
    canvas.hidden = false;
    pauseButton.textContent = "Pause";

    // Redraw immediately to remove the previous round from the canvas.
    drawGame();
    gameTimer = setInterval(moveSnake, LEVELS[currentLevelIndex].moveDelay);
}

function togglePause() {
    if (!gameStarted || !gameRunning) return;

    isPaused = !isPaused;
    pauseButton.textContent = isPaused ? "Resume" : "Pause";
}

function gameOver() {
    gameRunning = false;
    clearInterval(gameTimer);
    gameTimer = null;
    gameMessage.textContent = "Game over. Press Restart Game to try again.";
    playCollisionSound();
    alert(`Game over! Your score: ${score}`);
}

function playerWon() {
    gameRunning = false;
    clearInterval(gameTimer);
    gameTimer = null;
    gameMessage.textContent = `You beat all ${LEVELS.length} levels!`;
    playWinSound();
    alert(`You reached the end of the path! You won with ${score} points.`);
}

function updateLevelDisplay() {
    const levelNumber = currentLevelIndex + 1;
    const levelName = LEVELS[currentLevelIndex].name;
    levelElement.textContent = `${levelNumber} — ${levelName}`;
}

function completeLevel() {
    // Reaching the last endpoint finishes the whole game.
    if (currentLevelIndex === LEVELS.length - 1) {
        playerWon();
        return;
    }

    currentLevelIndex++;
    setActiveRoute(currentLevelIndex);
    refreshPathDetails();
    updateLevelDisplay();

    // Begin the next level at the first endpoint with fresh snake and food.
    clearInterval(gameTimer);
    snake = makeStartingSnake();
    direction = { ...startingDirection };
    nextDirection = { ...direction };
    playLevelSound();
    generateFood();
    gameMessage.textContent = `Level ${currentLevelIndex + 1}: ${LEVELS[currentLevelIndex].name}. Follow the path to the end.`;
    drawGame();
    gameTimer = setInterval(moveSnake, LEVELS[currentLevelIndex].moveDelay);
}


// 7. Moving, eating, and collision rules


function moveSnake() {
    if (!gameRunning || isPaused) return;

    // Apply the latest valid key direction at the start of the next move.
    direction = { ...nextDirection };
    const newHead = {
        x: snake[0].x + direction.x * TILE_SIZE,
        y: snake[0].y + direction.y * TILE_SIZE
    };
    const willEatFood = food !== null && newHead.x === food.x && newHead.y === food.y;

    // End the game if the new head leaves the canvas.
    const hitWall = newHead.x < 0 || newHead.x >= canvas.width
        || newHead.y < 0 || newHead.y >= canvas.height;
    if (hitWall) {
        gameOver();
        return;
    }

    const nextGridX = newHead.x / TILE_SIZE;
    const nextGridY = newHead.y / TILE_SIZE;
    const isOnPath = pathCells.has(getCellKey(nextGridX, nextGridY));
    if (!isOnPath || hitsScenery(nextGridX, nextGridY)) {
        gameOver();
        return;
    }

    // When not eating, the tail moves away on this turn, so it is safe to enter
    // the tail's current square. Otherwise every body segment blocks the head.
    const bodyToCheck = willEatFood ? snake : snake.slice(0, -1);
    const hitSelf = bodyToCheck.some(segment => segment.x === newHead.x && segment.y === newHead.y);
    if (hitSelf) {
        gameOver();
        return;
    }

    snake.unshift(newHead);

    if (willEatFood) {
        score += 10;
        scoreElement.textContent = score;
        updateHighScore();
        playEatSound();
        generateFood();
    } else {
        snake.pop();
    }

    drawGame();

    // Reaching the far endpoint advances to the next level or wins the game.
    if (getCellKey(newHead.x / TILE_SIZE, newHead.y / TILE_SIZE) === finishCell) {
        completeLevel();
    }
}

function changeDirection(event) {
    const keyDirections = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }
    };
    const requestedDirection = keyDirections[event.key];

    if (!requestedDirection || !gameRunning) return;
    event.preventDefault(); // Arrow keys should move the snake, not scroll the page.

    // Reject reversals against both the current and queued directions. Checking
    // both prevents a quick series of key presses from turning into the body.
    const reversesCurrentDirection = requestedDirection.x === -direction.x
        && requestedDirection.y === -direction.y;
    const reversesQueuedDirection = requestedDirection.x === -nextDirection.x
        && requestedDirection.y === -nextDirection.y;

    if (!reversesCurrentDirection && !reversesQueuedDirection) {
        nextDirection = requestedDirection;
    }
}

function generateFood() {
    // Only consider cells after the snake's head, so food never appears behind it.
    const headKey = getCellKey(snake[0].x / TILE_SIZE, snake[0].y / TILE_SIZE);
    const headPathIndex = orderedPath.findIndex(cell => cell.key === headKey);
    const cellsAhead = orderedPath.slice(headPathIndex + 1, -1); // Keep the finish tile clear.

    const availableCells = cellsAhead.filter(cell => {
        const x = cell.x * TILE_SIZE;
        const y = cell.y * TILE_SIZE;
        const occupiedBySnake = snake.some(segment => segment.x === x && segment.y === y);
        return !occupiedBySnake && !hitsScenery(cell.x, cell.y);
    });

    // There may be no free cell ahead near the endpoint; the snake can still finish.
    if (availableCells.length === 0) {
        food = null;
        return;
    }

    const cell = availableCells[Math.floor(Math.random() * availableCells.length)];
    food = { x: cell.x * TILE_SIZE, y: cell.y * TILE_SIZE };
}

function updateHighScore() {
    if (score <= highScore) return;

    highScore = score;
    highScoreElement.textContent = highScore;
    localStorage.setItem("snakeHighScore", highScore);
}

// 8. Connect the page controls to the game functions

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", restartGame);
pauseButton.addEventListener("click", togglePause);
soundButton.addEventListener("click", toggleSound);
document.addEventListener("keydown", changeDirection);


// Show saved score and the initial level when the page loads.
highScoreElement.textContent = highScore;
updateLevelDisplay();
