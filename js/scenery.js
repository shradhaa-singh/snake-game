
// 3. Fixed decorative details


// A seeded random number generator makes the garden texture stay in the same
// place each time it is drawn. This prevents the background from flickering.
function createSeededRandom(seed) {
    let value = seed;

    return function random() {
        value = (value * 16807) % 2147483647;
        return (value - 1) / 2147483646;
    };
}

const sceneryRandom = createSeededRandom(1847);

const grassDetails = Array.from({ length: 900 }, () => ({
    x: sceneryRandom() * canvas.width,
    y: sceneryRandom() * canvas.height,
    tone: sceneryRandom(),
    length: (2 + sceneryRandom() * 4) * (TILE_SIZE / 20)
}));

// Place dirt flecks along the path, with a small sideways offset from its center.
function makePathDetails() {
    return Array.from({ length: 220 }, () => {
        const segmentIndex = Math.floor(sceneryRandom() * (route.length - 1));
        const start = route[segmentIndex];
        const end = route[segmentIndex + 1];
        const progress = sceneryRandom();
        const offset = (sceneryRandom() - 0.5) * 18 * (TILE_SIZE / 20);
        const isHorizontal = start.y === end.y;

        return {
            x: (start.x + (end.x - start.x) * progress) * TILE_SIZE + TILE_SIZE / 2 + (isHorizontal ? 0 : offset),
            y: (start.y + (end.y - start.y) * progress) * TILE_SIZE + TILE_SIZE / 2 + (isHorizontal ? offset : 0),
            size: (0.7 + sceneryRandom() * 1.8) * (TILE_SIZE / 20),
            tone: sceneryRandom()
        };
    });
}

let pathDetails = makePathDetails();

// Make the dirt flecks follow the newly selected route after a level change.
function refreshPathDetails() {
    pathDetails = makePathDetails();
}

const flowerColors = ["#FF69B4", "#FFFF66", "#FFFFFF", "#C084FC"];
const flowers = Array.from({ length: 70 }, () => ({
    x: sceneryRandom() * canvas.width,
    y: sceneryRandom() * canvas.height,
    color: flowerColors[Math.floor(sceneryRandom() * flowerColors.length)]
}));


// 4. Drawing the garden background

function drawGrass() {
    // A gentle color gradient gives the ground more depth than one flat color.
    const grassGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grassGradient.addColorStop(0, "#91bd68");
    grassGradient.addColorStop(0.48, "#80ad58");
    grassGradient.addColorStop(1, "#6f9d4c");
    ctx.fillStyle = grassGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Soft patches imitate slight changes in the grass color.
    for (let i = 0; i < 26; i++) {
        const x = (i * 137) % canvas.width;
        const y = (i * 211) % canvas.height;
        const patch = ctx.createRadialGradient(x, y, 2, x, y, 48 + (i % 4) * 10);
        patch.addColorStop(0, i % 2 ? "rgba(185, 207, 119, 0.13)" : "rgba(48, 103, 43, 0.09)");
        patch.addColorStop(1, "rgba(48, 103, 43, 0)");
        ctx.fillStyle = patch;
        ctx.fillRect(x - 60, y - 60, 120, 120);
    }

    // Short strokes add blades of grass without redrawing random details each turn.
    grassDetails.forEach(detail => {
        ctx.strokeStyle = detail.tone > 0.55
            ? "rgba(49, 105, 43, 0.34)"
            : "rgba(207, 224, 143, 0.36)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(detail.x, detail.y + detail.length);
        ctx.lineTo(detail.x + (detail.tone - 0.5) * 2, detail.y);
        ctx.stroke();
    });
}

function drawPath() {
    // Make one continuous line through all route points.
    ctx.beginPath();
    route.forEach((point, index) => {
        const x = point.x * TILE_SIZE + TILE_SIZE / 2;
        const y = point.y * TILE_SIZE + TILE_SIZE / 2;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    // Three strokes create a shaded edge and a lighter dirt surface.
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 35 * (TILE_SIZE / 20);
    ctx.strokeStyle = "rgba(75, 74, 43, 0.34)";
    ctx.stroke();

    ctx.lineWidth = 27 * (TILE_SIZE / 20);
    ctx.strokeStyle = "#b99569";
    ctx.stroke();

    ctx.lineWidth = 22 * (TILE_SIZE / 20);
    ctx.strokeStyle = "#c9a77a";
    ctx.stroke();

    // Small flecks give the path a compacted-earth texture.
    pathDetails.forEach(detail => {
        ctx.fillStyle = detail.tone > 0.5
            ? "rgba(111, 77, 48, 0.28)"
            : "rgba(238, 210, 164, 0.36)";
        ctx.beginPath();
        ctx.arc(detail.x, detail.y, detail.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawAtmosphere() {
    // Warm, soft light falls across the upper-left side of the garden.
    const sunlight = ctx.createRadialGradient(
        canvas.width * 0.2, canvas.height * 0.12, 10,
        canvas.width * 0.2, canvas.height * 0.12, canvas.width * 0.78
    );
    sunlight.addColorStop(0, "rgba(255, 238, 175, 0.17)");
    sunlight.addColorStop(1, "rgba(255, 238, 175, 0)");
    ctx.fillStyle = sunlight;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // A subtle vignette darkens the corners and keeps attention on the path.
    const vignette = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, canvas.width * 0.28,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.72
    );
    vignette.addColorStop(0, "rgba(22, 34, 18, 0)");
    vignette.addColorStop(1, "rgba(22, 34, 18, 0.2)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawGardenDetails() {
    // A few small leaves break up the open patches of lawn.
    for (let i = 0; i < 35; i++) {
        const x = (i * 137 + 31) % canvas.width;
        const y = (i * 83 + 17) % canvas.height;
        ctx.fillStyle = "#527F3E";
        ctx.beginPath();
        ctx.ellipse(x, y, 3 * (TILE_SIZE / 20), 1.5 * (TILE_SIZE / 20), Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawFlowers() {
    flowers.forEach(flower => {
        ctx.fillStyle = flower.color;
        ctx.beginPath();
        ctx.arc(flower.x, flower.y, TILE_SIZE * 0.125, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawHouses() {
    houses.forEach(house => {
        const x = house.x * TILE_SIZE;
        const y = house.y * TILE_SIZE;

        // A soft oval shadow makes the house sit on the ground.
        ctx.save();
        ctx.fillStyle = "rgba(20, 28, 16, 0.25)";
        ctx.shadowColor = "rgba(20, 28, 16, 0.35)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(x + TILE_SIZE, y + TILE_SIZE * 2.05, TILE_SIZE * 1.2, TILE_SIZE * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // House walls.
        ctx.fillStyle = house.color;
        ctx.fillRect(x, y + TILE_SIZE * 0.6, TILE_SIZE * 2, TILE_SIZE * 1.5);

        // Triangular roof.
        ctx.fillStyle = "#8B4513";
        ctx.beginPath();
        ctx.moveTo(x - TILE_SIZE * 0.25, y + TILE_SIZE * 0.7);
        ctx.lineTo(x + TILE_SIZE, y - TILE_SIZE * 0.4);
        ctx.lineTo(x + TILE_SIZE * 2.25, y + TILE_SIZE * 0.7);
        ctx.closePath();
        ctx.fill();

        // Door and windows.
        ctx.fillStyle = "#654321";
        ctx.fillRect(x + TILE_SIZE * 0.8, y + TILE_SIZE * 1.25, TILE_SIZE * 0.45, TILE_SIZE * 0.85);
        ctx.fillStyle = "#DDF4FF";
        ctx.fillRect(x + TILE_SIZE * 0.2, y + TILE_SIZE * 0.95, TILE_SIZE * 0.45, TILE_SIZE * 0.4);
        ctx.fillRect(x + TILE_SIZE * 1.35, y + TILE_SIZE * 0.95, TILE_SIZE * 0.45, TILE_SIZE * 0.4);
    });
}

function drawTrees() {
    trees.forEach(tree => {
        const x = tree.x * TILE_SIZE + TILE_SIZE / 2;
        const y = tree.y * TILE_SIZE + TILE_SIZE / 2;

        // The shadow anchors the tree to the ground.
        ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
        ctx.beginPath();
        ctx.ellipse(x + 3 * (TILE_SIZE / 20), y + 12 * (TILE_SIZE / 20), 17 * (TILE_SIZE / 20), 9 * (TILE_SIZE / 20), 0, 0, Math.PI * 2);
        ctx.fill();

        // Trunk and two overlapping circles for the leafy canopy.
        ctx.fillStyle = "#79502D";
        ctx.fillRect(x - TILE_SIZE * 0.25, y, TILE_SIZE * 0.5, TILE_SIZE * 1.1);
        ctx.fillStyle = "#276B35";
        ctx.beginPath();
        ctx.arc(x, y - TILE_SIZE * 0.25, TILE_SIZE * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#438F45";
        ctx.beginPath();
        ctx.arc(x - TILE_SIZE * 0.25, y - TILE_SIZE * 0.5, TILE_SIZE * 0.5, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        const x = obstacle.x * TILE_SIZE + TILE_SIZE / 2;
        const y = obstacle.y * TILE_SIZE + TILE_SIZE / 2;

        // Add a small ground shadow before drawing the rock or bush.
        ctx.fillStyle = "rgba(20, 28, 16, 0.24)";
        ctx.beginPath();
        ctx.ellipse(x + 2, y + TILE_SIZE * 0.32, TILE_SIZE * 0.48, TILE_SIZE * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        if (obstacle.type === "rock") {
            ctx.fillStyle = "#777777";
            ctx.beginPath();
            ctx.arc(x, y, TILE_SIZE * 0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#AAAAAA";
            ctx.beginPath();
            ctx.arc(x - TILE_SIZE * 0.15, y - TILE_SIZE * 0.15, TILE_SIZE * 0.15, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = "#246B35";
            ctx.beginPath();
            ctx.arc(x, y, TILE_SIZE * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#398B42";
            ctx.beginPath();
            ctx.arc(x - TILE_SIZE * 0.2, y - TILE_SIZE * 0.2, TILE_SIZE * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

function drawEnvironment() {
    // Draw from the ground up so each foreground object appears on top.
    drawGrass();
    drawGardenDetails();
    drawPath();
    drawFlowers();
    drawHouses();
    drawTrees();
    drawObstacles();
    drawAtmosphere();
}


// 5. Drawing the moving game objects


function drawSnake() {
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? "#ff4d6d" : "#00cc7a";
        ctx.fillRect(segment.x + 1, segment.y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    });
}

function drawFood() {
    if (!food) return;

    // Draw food as a small round fruit rather than a square tile.
    const centerX = food.x + TILE_SIZE / 2;
    const centerY = food.y + TILE_SIZE / 2;
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.arc(centerX, centerY, TILE_SIZE * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4f8f3a";
    ctx.fillRect(centerX - 1, centerY - 11, 3, 6);
}

function drawGame() {
    // Repaint in layers: background first, then food and snake on top.
    drawEnvironment();
    drawFood();
    drawSnake();
}

// Check whether a grid square overlaps one of the solid garden objects.
// Flowers and grass details are decorative, so they do not count as collisions.
function hitsScenery(gridX, gridY) {
    const centerX = gridX * TILE_SIZE + TILE_SIZE / 2;
    const centerY = gridY * TILE_SIZE + TILE_SIZE / 2;

    const hitsHouse = houses.some(house => {
        const left = house.x * TILE_SIZE - TILE_SIZE * 0.25;
        const top = house.y * TILE_SIZE - TILE_SIZE * 0.4;
        return centerX >= left && centerX <= left + TILE_SIZE * 2.5
            && centerY >= top && centerY <= top + TILE_SIZE * 2.5;
    });
    if (hitsHouse) return true;

    const hitsTree = trees.some(tree => {
        const treeX = tree.x * TILE_SIZE + TILE_SIZE / 2;
        const treeY = tree.y * TILE_SIZE + TILE_SIZE / 2;
        const canopyDistance = Math.hypot(centerX - treeX, centerY - (treeY - TILE_SIZE * 0.25));
        const hitsTrunk = Math.abs(centerX - treeX) <= TILE_SIZE * 0.35
            && centerY >= treeY && centerY <= treeY + TILE_SIZE * 1.1;
        return canopyDistance <= TILE_SIZE * 0.85 || hitsTrunk;
    });
    if (hitsTree) return true;

    return obstacles.some(obstacle => {
        const obstacleX = obstacle.x * TILE_SIZE + TILE_SIZE / 2;
        const obstacleY = obstacle.y * TILE_SIZE + TILE_SIZE / 2;
        const radius = obstacle.type === "rock" ? TILE_SIZE * 0.45 : TILE_SIZE * 0.55;
        return Math.hypot(centerX - obstacleX, centerY - obstacleY) <= radius + TILE_SIZE * 0.25;
    });
}

