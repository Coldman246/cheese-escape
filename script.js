// Game State
const game = {
    running: true,
    gameOver: false,
    paused: false,
    score: 0,
    time: 0,
    cheeseX: 0,
    cheeseY: 0,
    mouseX: 0,
    mouseY: 0,
    mouseSpeed: 2,
    maxMouseSpeed: 6,
    speedIncreaseInterval: 5000, // Increase speed every 5 seconds
    lastSpeedIncrease: 0,
    difficulty: 1,
};

// DOM Elements
const gameContainer = document.getElementById('gameContainer');
const cheeseEl = document.getElementById('cheese');
const mouseEl = document.getElementById('mouse');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const gameOverMessage = document.getElementById('gameOverMessage');
const finalScoreEl = document.getElementById('finalScore');
const finalTimeEl = document.getElementById('finalTime');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');

// Keyboard Input
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Sound Effects using Web Audio API
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(frequency, duration, type = 'sine') {
    try {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {
        // Fallback if audio fails
    }
}

function playCollisionSound() {
    playSound(200, 0.1);
    playSound(150, 0.1);
}

function playScoreSound() {
    playSound(800, 0.05);
    playSound(1000, 0.05);
}

function playSpeedUpSound() {
    playSound(600, 0.1);
    playSound(800, 0.1);
}

// Initialize game positions
function initGame() {
    game.cheeseX = gameContainer.clientWidth / 2;
    game.cheeseY = gameContainer.clientHeight / 2;
    game.mouseX = Math.random() * gameContainer.clientWidth;
    game.mouseY = Math.random() * gameContainer.clientHeight;
    updatePositions();
}

// Update visual positions
function updatePositions() {
    cheeseEl.style.left = game.cheeseX + 'px';
    cheeseEl.style.top = game.cheeseY + 'px';
    mouseEl.style.left = game.mouseX + 'px';
    mouseEl.style.top = game.mouseY + 'px';
}

// Move cheese based on keyboard input
function moveCheese() {
    if (!game.running) return;

    const speed = 4;
    const containerRect = gameContainer.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;

    if (keys['arrowup'] || keys['w']) {
        game.cheeseY = Math.max(0, game.cheeseY - speed);
    }
    if (keys['arrowdown'] || keys['s']) {
        game.cheeseY = Math.min(containerHeight - 40, game.cheeseY + speed);
    }
    if (keys['arrowleft'] || keys['a']) {
        game.cheeseX = Math.max(0, game.cheeseX - speed);
    }
    if (keys['arrowright'] || keys['d']) {
        game.cheeseX = Math.min(containerWidth - 40, game.cheeseX + speed);
    }
}

// AI: Move mouse towards cheese
function moveMouse() {
    if (!game.running) return;

    const containerRect = gameContainer.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;

    const dx = game.cheeseX - game.mouseX;
    const dy = game.cheeseY - game.mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
        const moveX = (dx / distance) * game.mouseSpeed;
        const moveY = (dy / distance) * game.mouseSpeed;

        game.mouseX = Math.max(0, Math.min(containerWidth - 40, game.mouseX + moveX));
        game.mouseY = Math.max(0, Math.min(containerHeight - 40, game.mouseY + moveY));
    }
}

// Check collision between cheese and mouse
function checkCollision() {
    const dx = game.cheeseX - game.mouseX;
    const dy = game.cheeseY - game.mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 40) {
        endGame();
    }
}

// Increase difficulty over time
function increaseDifficulty() {
    const currentTime = Date.now();
    if (currentTime - game.lastSpeedIncrease > game.speedIncreaseInterval) {
        game.difficulty++;
        if (game.mouseSpeed < game.maxMouseSpeed) {
            game.mouseSpeed += 0.3;
            playSpeedUpSound();
        }
        game.lastSpeedIncrease = currentTime;
    }
}

// Update score and timer
function updateStats() {
    scoreEl.textContent = game.score;
    timerEl.textContent = game.time + 's';
}

// Game over logic
function endGame() {
    game.running = false;
    game.gameOver = true;
    playCollisionSound();
    
    finalScoreEl.textContent = `Final Score: ${game.score}`;
    finalTimeEl.textContent = `Survival Time: ${game.time} seconds`;
    gameOverMessage.classList.remove('hidden');
}

// Restart game
function restartGame() {
    game.running = true;
    game.gameOver = false;
    game.paused = false;
    game.score = 0;
    game.time = 0;
    game.mouseSpeed = 2;
    game.difficulty = 1;
    game.lastSpeedIncrease = Date.now();
    
    gameOverMessage.classList.add('hidden');
    pauseBtn.classList.remove('paused');
    pauseBtn.textContent = 'Pause';
    
    initGame();
}

// Pause/Resume game
function togglePause() {
    if (game.gameOver) return;
    
    game.paused = !game.paused;
    pauseBtn.classList.toggle('paused');
    pauseBtn.textContent = game.paused ? 'Resume' : 'Pause';
}

// Main game loop
let lastTime = Date.now();
function gameLoop() {
    const currentTime = Date.now();
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (!game.paused && !game.gameOver) {
        moveCheese();
        moveMouse();
        checkCollision();
        increaseDifficulty();
        
        game.time = Math.floor(currentTime / 1000);
        game.score = Math.floor(currentTime / 100);
    }

    updatePositions();
    updateStats();
    requestAnimationFrame(gameLoop);
}

// Event Listeners
restartBtn.addEventListener('click', restartGame);
pauseBtn.addEventListener('click', togglePause);

// Mobile touch support for better UX (visual feedback)
document.addEventListener('touchmove', (e) => {
    if (e.target === gameContainer) {
        e.preventDefault();
    }
}, { passive: false });

// Initialize and start game
initGame();
gameLoop();
