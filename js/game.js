const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const statusElement = document.getElementById('game-status');
const overlay = document.getElementById('game-overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayCopy = document.getElementById('overlay-copy');
const restartButton = document.getElementById('restart-btn');
const overlayRestart = document.getElementById('overlay-restart');
const pauseButton = document.getElementById('pause-btn');
const soundButton = document.getElementById('sound-btn');

const CELL = 24;
const SIZE = canvas.width / CELL;
const SPEED = 210;
let snake;
let direction;
let queuedDirection;
let food;
let score = 0;
let best = Number(localStorage.getItem('snakeHighScore')) || 0;
let timer;
let playing = true;
let paused = false;

highScoreElement.textContent = best;

function resetGame() {
    clearInterval(timer);
    snake = [{ x: 12, y: 15 }, { x: 11, y: 15 }, { x: 10, y: 15 }];
    direction = { x: 1, y: 0 };
    queuedDirection = { ...direction };
    score = 0;
    playing = true;
    paused = false;
    scoreElement.textContent = score;
    statusElement.textContent = 'LIVE';
    pauseButton.innerHTML = '<span class="pause-glyph">Ⅱ</span> Pause game <kbd>SPACE</kbd>';
    overlay.hidden = true;
    placeFood();
    draw();
    timer = setInterval(tick, SPEED);
}

function placeFood() {
    do {
        food = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) };
    } while (snake.some(part => part.x === food.x && part.y === food.y));
}

function tick() {
    if (!playing || paused) return;
    direction = queuedDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const eating = head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);

    if (head.x < 0 || head.x >= SIZE || head.y < 0 || head.y >= SIZE || body.some(part => part.x === head.x && part.y === head.y)) {
        endGame();
        return;
    }

    snake.unshift(head);
    if (eating) {
        score += 10;
        scoreElement.textContent = score;
        playEatSound();
        if (score > best) {
            best = score;
            highScoreElement.textContent = best;
            localStorage.setItem('snakeHighScore', best);
        }
        placeFood();
    } else {
        snake.pop();
    }
    draw();
}

function draw() {
    ctx.fillStyle = '#18251e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(215, 233, 207, .045)';
    ctx.lineWidth = 1;
    for (let i = 1; i < SIZE; i++) {
        const position = i * CELL + .5;
        ctx.beginPath(); ctx.moveTo(position, 0); ctx.lineTo(position, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, position); ctx.lineTo(canvas.width, position); ctx.stroke();
    }

    // Fruit gets a soft glow and a crisp leaf so it reads clearly against the field.
    const fx = food.x * CELL + CELL / 2;
    const fy = food.y * CELL + CELL / 2;
    ctx.save();
    ctx.shadowColor = '#ff8168'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#ff8168'; ctx.beginPath(); ctx.arc(fx, fy + 1, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#c9ee85'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(fx, fy - 6); ctx.quadraticCurveTo(fx + 2, fy - 12, fx + 7, fy - 10); ctx.stroke();
    ctx.restore();

    snake.forEach((part, index) => {
        const inset = index === 0 ? 2 : 3;
        const x = part.x * CELL + inset;
        const y = part.y * CELL + inset;
        const size = CELL - inset * 2;
        ctx.fillStyle = index === 0 ? '#c9ee85' : `rgba(164, 207, 106, ${Math.max(.54, .95 - index * .012)})`;
        roundedRect(ctx, x, y, size, size, index === 0 ? 7 : 6);
        if (index === 0) drawEyes(x, y, size);
    });
}

function roundedRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
}

function drawEyes(x, y, size) {
    ctx.fillStyle = '#24331e';
    const eyes = direction.x !== 0
        ? [{ x: x + size / 2 + direction.x * 3, y: y + 6 }, { x: x + size / 2 + direction.x * 3, y: y + size - 6 }]
        : [{ x: x + 6, y: y + size / 2 + direction.y * 3 }, { x: x + size - 6, y: y + size / 2 + direction.y * 3 }];
    eyes.forEach(eye => { ctx.beginPath(); ctx.arc(eye.x, eye.y, 1.4, 0, Math.PI * 2); ctx.fill(); });
}

function endGame() {
    playing = false;
    clearInterval(timer);
    statusElement.textContent = 'ROUND OVER';
    overlayKicker.textContent = 'GAME OVER';
    overlayTitle.textContent = score > 0 ? 'Nice run.' : 'One more try?';
    overlayCopy.textContent = `Your score: ${score}`;
    overlay.hidden = false;
    playCollisionSound();
}

function setDirection(next) {
    if ((next.x === -direction.x && next.y === -direction.y)
        || (next.x === -queuedDirection.x && next.y === -queuedDirection.y)) return;
    queuedDirection = next;
}

function togglePause() {
    if (!playing) return;
    paused = !paused;
    statusElement.textContent = paused ? 'PAUSED' : 'LIVE';
    pauseButton.innerHTML = paused
        ? '<span class="pause-glyph">▶</span> Resume game <kbd>SPACE</kbd>'
        : '<span class="pause-glyph">Ⅱ</span> Pause game <kbd>SPACE</kbd>';
    draw();
}

document.addEventListener('keydown', event => {
    const keys = {
        ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 }
    };
    if (keys[event.key]) {
        event.preventDefault();
        setDirection(keys[event.key]);
    } else if (event.code === 'Space') {
        event.preventDefault();
        togglePause();
    }
});

document.querySelectorAll('[data-dir]').forEach(button => button.addEventListener('click', () => {
    const dirs = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
    setDirection(dirs[button.dataset.dir]);
}));

let touchStart = null;
canvas.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });
canvas.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    setDirection(Math.abs(dx) > Math.abs(dy)
        ? { x: Math.sign(dx), y: 0 }
        : { x: 0, y: Math.sign(dy) });
    event.preventDefault();
}, { passive: false });

restartButton.addEventListener('click', resetGame);
overlayRestart.addEventListener('click', resetGame);
pauseButton.addEventListener('click', togglePause);
soundButton.addEventListener('click', () => {
    toggleSound();
    soundButton.innerHTML = `<span class="sound-glyph">♫</span> Sound ${soundEnabled ? 'on' : 'off'}`;
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
});

resetGame();
