const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const slowButton = document.getElementById('slowButton');
const mediumButton = document.getElementById('mediumButton');
const fastButton = document.getElementById('fastButton');
const playerNameInput = document.getElementById('playerName');
const leaderboardList = document.getElementById('leaderboard');
const currentScoreDisplay = document.getElementById('currentScore');
const highScoreDisplay = document.getElementById('highScore');
const gameOverlay = document.getElementById('gameOverlay');
const livesDisplay = document.getElementById('lives');

const gridSize = 20;
let snake = [{ x: 10, y: 10 }];
let food = {};
let direction = 'right';
let gameStarted = false;
let score = 0;
let speed = 150;
let gameInterval;
let playerName = '';
let leaderboard = [];
let lives = 3;
let specialFood = null;
let specialFoodTimeout;


function generateFood() {
    food = {
        x: Math.floor(Math.random() * (canvas.width / gridSize)),
        y: Math.floor(Math.random() * (canvas.height / gridSize))
    };
}

function generateSpecialFood() {
    if (specialFood) return;

    specialFood = {
        x: Math.floor(Math.random() * (canvas.width / gridSize)),
        y: Math.floor(Math.random() * (canvas.height / gridSize)),
        value: Math.floor(Math.random() * 5) + 1, // 1 to 5 points
        timeLeft: 5 // 5 seconds
    };

    // Clear any existing timeout
    if (specialFoodTimeout) {
        clearTimeout(specialFoodTimeout);
    }

    // Set a timeout to clear the special food
    specialFoodTimeout = setTimeout(() => {
        specialFood = null;
        draw(); // Redraw to remove the special food
    }, specialFood.timeLeft * 1000);
}


function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw snake body parts
    for (let i = 0; i < snake.length; i++) {
        ctx.fillStyle = (i === 0) ? '#FF0000' : '#c00000'; // Head is bright red, body is darker red
        ctx.beginPath();
        ctx.arc(snake[i].x * gridSize + gridSize / 2, snake[i].y * gridSize + gridSize / 2, gridSize / 2, 0, 2 * Math.PI);
        ctx.fill();
    }

    // Draw eyes on the head
    const head = snake[0];
    const headCenterX = head.x * gridSize + gridSize / 2;
    const headCenterY = head.y * gridSize + gridSize / 2;

    // Eye positions (static for simplicity)
    const eyeOffsetX = gridSize / 4;
    const eyeOffsetY = gridSize / 4;
    const eyeRadius = gridSize / 6;
    const pupilRadius = gridSize / 12;

    // White of the eyes
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(headCenterX - eyeOffsetX, headCenterY - eyeOffsetY, eyeRadius, 0, 2 * Math.PI);
    ctx.arc(headCenterX + eyeOffsetX, headCenterY - eyeOffsetY, eyeRadius, 0, 2 * Math.PI);
    ctx.fill();

    // Pupils
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(headCenterX - eyeOffsetX, headCenterY - eyeOffsetY, pupilRadius, 0, 2 * Math.PI);
    ctx.arc(headCenterX + eyeOffsetX, headCenterY - eyeOffsetY, pupilRadius, 0, 2 * Math.PI);
    ctx.fill();

    // Draw food
    ctx.fillStyle = 'blue'; // Food is a blue circle
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 2, 0, 2 * Math.PI);
    ctx.fill();

    // Draw special food
    if (specialFood) {
        ctx.fillStyle = 'gold';
        ctx.beginPath();
        ctx.arc(specialFood.x * gridSize + gridSize / 2, specialFood.y * gridSize + gridSize / 2, gridSize / 2, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = 'black';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(specialFood.timeLeft, specialFood.x * gridSize + gridSize / 2, specialFood.y * gridSize + gridSize / 2 + 4);
    }
}

function update() {
    if (!gameStarted) return;

    const head = { x: snake[0].x, y: snake[0].y };

    if (direction === 'right') head.x++;
    if (direction === 'left') head.x--;
    if (direction === 'up') head.y--;
    if (direction === 'down') head.y++;

    if (head.x < 0 || head.x >= canvas.width / gridSize || head.y < 0 || head.y >= canvas.height / gridSize) {
        lives--;
        updateLivesDisplay();
        if (lives === 0) {
            gameOver();
        } else {
            snake = [{ x: 10, y: 10 }];
            direction = 'right';
        }
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        updateScoreDisplay();
        generateFood();
    } else if (specialFood && head.x === specialFood.x && head.y === specialFood.y) {
        score += specialFood.value;
        specialFood = null;
        clearTimeout(specialFoodTimeout);
        updateScoreDisplay();
    } else {
        snake.pop();
    }

    draw();
}

function gameOver() {
    alert('游戏结束！');
    gameStarted = false;
    clearInterval(gameInterval);
    saveScore(playerName, score);
    updateLeaderboard();
    updateScoreDisplay();
    gameOverlay.classList.remove('hidden');
}

function saveScore(name, score) {
    leaderboard.push({ name, score });
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 5);
    localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
}

function updateLeaderboard() {
    leaderboardList.innerHTML = '';
    leaderboard.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = `${entry.name}: ${entry.score}`;
        leaderboardList.appendChild(li);
    });
}

function loadLeaderboard() {
    const storedLeaderboard = localStorage.getItem('leaderboard');
    if (storedLeaderboard) {
        leaderboard = JSON.parse(storedLeaderboard);
        updateLeaderboard();
    }
    updateScoreDisplay();
}

function updateScoreDisplay() {
    currentScoreDisplay.textContent = score;
    const highScore = leaderboard.length > 0 ? leaderboard[0].score : 0;
    highScoreDisplay.textContent = highScore;
}

function updateLivesDisplay() {
    livesDisplay.textContent = '❤️'.repeat(lives);
}

function startGame() {
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(update, speed);
}

startButton.addEventListener('click', () => {
    playerName = playerNameInput.value;
    if (!playerName) {
        alert('请输入玩家姓名！');
        return;
    }
    if (!gameStarted) {
        gameStarted = true;
        snake = [{ x: 10, y: 10 }];
        direction = 'right';
        score = 0;
        lives = 3;
        updateScoreDisplay();
        updateLivesDisplay();
        generateFood();
        startGame();
        gameOverlay.classList.add('hidden');
        setInterval(generateSpecialFood, 10000); // Generate special food every 10 seconds
    }
});

slowButton.addEventListener('click', () => {
    speed = 150;
    if (gameStarted) startGame();
});

mediumButton.addEventListener('click', () => {
    speed = 100;
    if (gameStarted) startGame();
});

fastButton.addEventListener('click', () => {
    speed = 50;
    if (gameStarted) startGame();
});

document.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && direction !== 'down') {
        direction = 'up';
    } else if (e.key === 'ArrowDown' && direction !== 'up') {
        direction = 'down';
    } else if (e.key === 'ArrowLeft' && direction !== 'right') {
        direction = 'left';
    } else if (e.key === 'ArrowRight' && direction !== 'left') {
        direction = 'right';
    }
});

loadLeaderboard();
updateLivesDisplay();
generateFood();
draw();