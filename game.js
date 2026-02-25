// Game configuration
const DIFFICULTIES = {
    beginner: { rows: 9, cols: 9, mines: 10 },
    intermediate: { rows: 16, cols: 16, mines: 40 },
    expert: { rows: 16, cols: 30, mines: 99 }
};

// Game state
let gameState = {
    difficulty: 'beginner',
    board: [],
    revealed: new Set(),
    flagged: new Set(),
    mineLocations: new Set(),
    isFirstClick: true,
    gameOver: false,
    gameWon: false,
    timer: 0,
    timerInterval: null,
    rows: 9,
    cols: 9,
    totalMines: 10
};

// DOM elements
const gameBoard = document.getElementById('game-board');
const minesCount = document.getElementById('mines-count');
const timerDisplay = document.getElementById('timer');
const bestTimeDisplay = document.getElementById('best-time');
const newGameBtn = document.getElementById('new-game');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalBtn = document.getElementById('modal-btn');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const helpBtn = document.getElementById('help-btn');
const helpModal = document.getElementById('help-modal');
const closeHelpBtn = document.getElementById('close-help-btn');
const closeHelp = document.getElementById('close-help');

// Initialize game
function init() {
    difficultyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            difficultyBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.difficulty = btn.dataset.difficulty;
            startNewGame();
        });
    });

    newGameBtn.addEventListener('click', startNewGame);
    modalBtn.addEventListener('click', () => {
        modal.classList.remove('show');
        startNewGame();
    });

    // Help modal
    helpBtn.addEventListener('click', () => {
        helpModal.classList.add('show');
    });

    closeHelpBtn.addEventListener('click', () => {
        helpModal.classList.remove('show');
    });

    closeHelp.addEventListener('click', () => {
        helpModal.classList.remove('show');
    });

    // Close help modal on backdrop click
    helpModal.addEventListener('click', (e) => {
        if (e.target === helpModal) {
            helpModal.classList.remove('show');
        }
    });

    updateBestTime();
    startNewGame();
}

// Start new game
function startNewGame() {
    // Stop existing timer
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }

    // Reset state
    const config = DIFFICULTIES[gameState.difficulty];
    gameState = {
        ...gameState,
        board: [],
        revealed: new Set(),
        flagged: new Set(),
        mineLocations: new Set(),
        isFirstClick: true,
        gameOver: false,
        gameWon: false,
        timer: 0,
        timerInterval: null,
        rows: config.rows,
        cols: config.cols,
        totalMines: config.mines
    };

    // Update UI
    minesCount.textContent = config.mines;
    timerDisplay.textContent = '000';
    updateBestTime();
    
    // Create board
    createBoard();
}

// Create board
function createBoard() {
    gameBoard.innerHTML = '';
    gameBoard.style.gridTemplateColumns = `repeat(${gameState.cols}, 1fr)`;
    gameBoard.style.gridTemplateRows = `repeat(${gameState.rows}, 1fr)`;

    // Create cells
    for (let row = 0; row < gameState.rows; row++) {
        for (let col = 0; col < gameState.cols; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;

            // Left click / tap
            cell.addEventListener('click', (e) => {
                e.preventDefault();
                handleCellClick(row, col);
            });

            // Right click
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                handleFlag(row, col);
            });

            // Long press for mobile
            let pressTimer;
            cell.addEventListener('touchstart', (e) => {
                pressTimer = setTimeout(() => {
                    e.preventDefault();
                    handleFlag(row, col);
                }, 500);
            });

            cell.addEventListener('touchend', () => {
                clearTimeout(pressTimer);
            });

            cell.addEventListener('touchmove', () => {
                clearTimeout(pressTimer);
            });

            gameBoard.appendChild(cell);
        }
    }
}

// Place mines (after first click)
function placeMines(firstClickRow, firstClickCol) {
    const safeCells = new Set();
    
    // Mark first click and neighbors as safe
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const r = firstClickRow + dr;
            const c = firstClickCol + dc;
            if (r >= 0 && r < gameState.rows && c >= 0 && c < gameState.cols) {
                safeCells.add(`${r},${c}`);
            }
        }
    }

    // Place mines randomly
    let minesPlaced = 0;
    while (minesPlaced < gameState.totalMines) {
        const row = Math.floor(Math.random() * gameState.rows);
        const col = Math.floor(Math.random() * gameState.cols);
        const key = `${row},${col}`;

        if (!gameState.mineLocations.has(key) && !safeCells.has(key)) {
            gameState.mineLocations.add(key);
            minesPlaced++;
        }
    }

    // Initialize board with mine counts
    gameState.board = Array(gameState.rows).fill(null).map(() => Array(gameState.cols).fill(0));
    
    for (const key of gameState.mineLocations) {
        const [row, col] = key.split(',').map(Number);
        gameState.board[row][col] = -1; // -1 indicates mine

        // Increment adjacent cells
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const r = row + dr;
                const c = col + dc;
                if (r >= 0 && r < gameState.rows && c >= 0 && c < gameState.cols && gameState.board[r][c] !== -1) {
                    gameState.board[r][c]++;
                }
            }
        }
    }
}

// Handle cell click
function handleCellClick(row, col) {
    if (gameState.gameOver || gameState.gameWon) return;

    const key = `${row},${col}`;
    if (gameState.revealed.has(key) || gameState.flagged.has(key)) return;

    // First click - place mines and start timer
    if (gameState.isFirstClick) {
        gameState.isFirstClick = false;
        placeMines(row, col);
        startTimer();
    }

    // Check if mine
    if (gameState.mineLocations.has(key)) {
        revealMine(row, col);
        gameOver(false);
        return;
    }

    // Reveal cell
    revealCell(row, col);
    checkWin();
}

// Reveal cell
function revealCell(row, col) {
    const key = `${row},${col}`;
    
    if (gameState.revealed.has(key) || gameState.flagged.has(key)) return;
    if (row < 0 || row >= gameState.rows || col < 0 || col >= gameState.cols) return;

    gameState.revealed.add(key);
    const cell = getCellElement(row, col);
    cell.classList.add('revealed');

    const count = gameState.board[row][col];
    
    if (count > 0) {
        cell.textContent = count;
        cell.dataset.count = count;
    } else if (count === 0) {
        // Reveal adjacent cells (flood fill)
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr !== 0 || dc !== 0) {
                    revealCell(row + dr, col + dc);
                }
            }
        }
    }
}

// Handle flag
function handleFlag(row, col) {
    if (gameState.gameOver || gameState.gameWon) return;

    const key = `${row},${col}`;
    if (gameState.revealed.has(key)) return;

    const cell = getCellElement(row, col);

    if (gameState.flagged.has(key)) {
        gameState.flagged.delete(key);
        cell.classList.remove('flagged');
    } else {
        gameState.flagged.add(key);
        cell.classList.add('flagged');
    }

    updateMinesCount();
}

// Reveal mine (clicked)
function revealMine(row, col) {
    const cell = getCellElement(row, col);
    cell.classList.add('mine', 'revealed');
}

// Game over
function gameOver(won) {
    gameState.gameOver = true;
    gameState.gameWon = won;
    
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }

    // Reveal all mines
    for (const key of gameState.mineLocations) {
        const [row, col] = key.split(',').map(Number);
        const cell = getCellElement(row, col);
        cell.classList.add('mine', 'revealed');
    }

    // Show modal
    setTimeout(() => {
        if (won) {
            modalTitle.textContent = '🎉 You Won!';
            modalMessage.textContent = `Time: ${formatTime(gameState.timer)}`;
            saveBestTime();
        } else {
            modalTitle.textContent = '💥 Game Over';
            modalMessage.textContent = 'You hit a mine!';
        }
        modal.classList.add('show');
    }, 500);
}

// Check win
function checkWin() {
    const totalCells = gameState.rows * gameState.cols;
    const requiredRevealed = totalCells - gameState.totalMines;

    if (gameState.revealed.size === requiredRevealed) {
        gameOver(true);
    }
}

// Start timer
function startTimer() {
    gameState.timerInterval = setInterval(() => {
        gameState.timer++;
        timerDisplay.textContent = String(gameState.timer).padStart(3, '0');
    }, 1000);
}

// Update mines count
function updateMinesCount() {
    const remaining = gameState.totalMines - gameState.flagged.size;
    minesCount.textContent = Math.max(0, remaining);
}

// Get cell element
function getCellElement(row, col) {
    return document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
}

// Format time
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
}

// Save best time
function saveBestTime() {
    const key = `bestTime_${gameState.difficulty}`;
    const currentBest = localStorage.getItem(key);

    if (!currentBest || gameState.timer < parseInt(currentBest)) {
        localStorage.setItem(key, gameState.timer);
        updateBestTime();
    }
}

// Update best time display
function updateBestTime() {
    const key = `bestTime_${gameState.difficulty}`;
    const bestTime = localStorage.getItem(key);

    if (bestTime) {
        bestTimeDisplay.textContent = formatTime(parseInt(bestTime));
    } else {
        bestTimeDisplay.textContent = '--';
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);
