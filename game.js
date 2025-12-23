let game;

function init() {
    game = new Game(DIFFICULTIES.EASY); // Khởi tạo game ở đây
    createBoard();
    updateUI();
    
    document.getElementById('restart-btn').addEventListener('click', () => {
        game.restart();
        createBoard();
        updateUI();
        document.getElementById('result-modal').style.display = 'none';
    });
    
    document.getElementById('difficulty').addEventListener('change', (e) => {
        const difficulty = e.target.value.toUpperCase();
        game.setDifficulty(DIFFICULTIES[difficulty]);
        createBoard();
        updateUI();
        document.getElementById('result-modal').style.display = 'none';
    });
    
    document.getElementById('play-again-btn').addEventListener('click', () => {
        document.getElementById('result-modal').style.display = 'none';
        game.restart();
        createBoard();
        updateUI();
    });
}
const DIFFICULTIES = {
    EASY: { rows: 9, cols: 9, mines: 10, name: "Dễ" },
    MEDIUM: { rows: 16, cols: 16, mines: 40, name: "Trung bình" },
    HARD: { rows: 16, cols: 30, mines: 99, name: "Khó" }
};

class Game {
    constructor(difficulty) {
        this.difficulty = difficulty;
        this.rows = difficulty.rows;
        this.cols = difficulty.cols;
        this.mineCount = difficulty.mines;
        this.resetGame();
    }
    
    resetGame() {
        this.board = [];
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.startTime = null;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.flagCount = 0;
        
        this.createEmptyBoard();
    }
    
    createEmptyBoard() {
        this.board = [];
        for (let r = 0; r < this.rows; r++) {
            this.board[r] = [];
            for (let c = 0; c < this.cols; c++) {
                this.board[r][c] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0
                };
            }
        }
    }
    
    initializeMines(firstRow, firstCol) {
        const forbiddenCells = new Set();
        forbiddenCells.add(`${firstRow},${firstCol}`);
        
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        for (const [dr, dc] of directions) {
            const newRow = firstRow + dr;
            const newCol = firstCol + dc;
            if (this.isValidCell(newRow, newCol)) {
                forbiddenCells.add(`${newRow},${newCol}`);
            }
        }
        
        let minesPlaced = 0;
        while (minesPlaced < this.mineCount) {
            const r = Math.floor(Math.random() * this.rows);
            const c = Math.floor(Math.random() * this.cols);
            
            if (!forbiddenCells.has(`${r},${c}`) && !this.board[r][c].isMine) {
                this.board[r][c].isMine = true;
                minesPlaced++;
                this.updateNeighborMines(r, c);
            }
        }
        
        this.startTimer();
    }
    
    updateNeighborMines(row, col) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidCell(newRow, newCol)) {
                this.board[newRow][newCol].neighborMines++;
            }
        }
    }
    
    isValidCell(row, col) {
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }
    
    revealCell(row, col) {
        if (this.firstClick) {
            this.firstClick = false;
            this.initializeMines(row, col);
        }
        
        const cell = this.board[row][col];
        
        if (cell.isRevealed || cell.isFlagged) {
            return;
        }
        
        cell.isRevealed = true;
        
        if (cell.isMine) {
            this.gameOver = true;
            this.gameWon = false;
            this.stopTimer();
            return;
        }
        
        if (cell.neighborMines === 0) {
            this.revealNeighbors(row, col);
        }
        
        this.checkWin();
    }
    
    revealNeighbors(row, col) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidCell(newRow, newCol)) {
                const neighbor = this.board[newRow][newCol];
                
                if (!neighbor.isRevealed && !neighbor.isFlagged) {
                    this.revealCell(newRow, newCol);
                }
            }
        }
    }
    
    toggleFlag(row, col) {
        const cell = this.board[row][col];
        
        if (cell.isRevealed) {
            return;
        }
        
        if (cell.isFlagged) {
            cell.isFlagged = false;
            this.flagCount--;
        } else {
            cell.isFlagged = true;
            this.flagCount++;
        }
        
        this.checkWin();
    }
    
    checkWin() {
        let safeCellsOpened = 0;
        let allMinesFlagged = true;
        
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const cell = this.board[r][c];
                
                if (!cell.isMine && cell.isRevealed) {
                    safeCellsOpened++;
                }
                
                if (cell.isMine && !cell.isFlagged) {
                    allMinesFlagged = false;
                }
            }
        }
        
        const totalSafeCells = this.rows * this.cols - this.mineCount;
        if (safeCellsOpened === totalSafeCells || allMinesFlagged) {
            this.gameWon = true;
            this.gameOver = true;
            this.stopTimer();
        }
    }
    
    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
            document.getElementById('timer').textContent = this.elapsedTime.toString().padStart(3, '0');
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    getTime() {
        return this.elapsedTime;
    }
    
    getRemainingFlags() {
        return this.mineCount - this.flagCount;
    }
    
    restart() {
        this.stopTimer();
        this.resetGame();
    }
    
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        this.rows = difficulty.rows;
        this.cols = difficulty.cols;
        this.mineCount = difficulty.mines;
        this.restart();
    }
    
    revealAllMines() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const cell = this.board[r][c];
                if (cell.isMine && !cell.isFlagged) {
                    cell.isRevealed = true;
                }
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    game = new Game(DIFFICULTIES.EASY);
    createBoard();
    updateUI();
    
    document.getElementById('restart-btn').addEventListener('click', () => {
        game.restart();
        createBoard();
        updateUI();
        document.getElementById('result-modal').style.display = 'none';
    });
    
    document.getElementById('difficulty').addEventListener('change', (e) => {
        const difficulty = e.target.value.toUpperCase();
        game.setDifficulty(DIFFICULTIES[difficulty]);
        createBoard();
        updateUI();
        document.getElementById('result-modal').style.display = 'none';
    });
    
    document.getElementById('play-again-btn').addEventListener('click', () => {
        document.getElementById('result-modal').style.display = 'none';
        game.restart();
        createBoard();
        updateUI();
    });
});

function createBoard() {
    const boardElement = document.getElementById('game-board');
    boardElement.innerHTML = '';
    
    const gridContainer = document.createElement('div');
    gridContainer.className = 'cell-grid';
    gridContainer.style.gridTemplateColumns = `repeat(${game.cols}, 1fr)`;
    gridContainer.style.gridTemplateRows = `repeat(${game.rows}, 1fr)`;
    
    for (let r = 0; r < game.rows; r++) {
        for (let c = 0; c < game.cols; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            cell.addEventListener('click', (e) => handleCellClick(e, r, c));
            cell.addEventListener('contextmenu', (e) => handleCellRightClick(e, r, c));
            
            gridContainer.appendChild(cell);
        }
    }
    
    boardElement.appendChild(gridContainer);
}

function updateUI() {
    document.getElementById('timer').textContent = game.getTime().toString().padStart(3, '0');
    document.getElementById('flags-count').textContent = game.getRemainingFlags().toString().padStart(3, '0');
    
    const cells = document.querySelectorAll('.cell');
    
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const cellData = game.board[row][col];
        
        cell.className = 'cell';
        
        if (cellData.isRevealed) {
            cell.classList.add('opened');
            
            if (cellData.isMine) {
                cell.classList.add('mine');
                cell.textContent = '💣';
            } else if (cellData.neighborMines > 0) {
                cell.textContent = cellData.neighborMines;
                cell.classList.add(`number-${cellData.neighborMines}`);
            }
        } else if (cellData.isFlagged) {
            cell.classList.add('flagged');
            cell.textContent = '🚩';
        } else {
            cell.textContent = '';
        }
    });
    
    if (game.gameOver) {
        showGameResult();
    }
}

function handleCellClick(event, row, col) {
    if (game.gameOver) {
        return;
    }
    
    game.revealCell(row, col);
    updateUI();
}

function handleCellRightClick(event, row, col) {
    event.preventDefault();
    if (game.gameOver) {
        return;
    }
    
    game.toggleFlag(row, col);
    updateUI();
}

function showGameResult() {
    const modal = document.getElementById('result-modal');
    const resultTitle = document.getElementById('result-title');
    const resultTime = document.getElementById('result-time');
    const totalMines = document.getElementById('total-mines');
    
    if (game.gameWon) {
        resultTitle.textContent = "🎉 Chúc mừng! Bạn đã chiến thắng!";
    } else {
        resultTitle.textContent = "💥 Game Over! Bạn đã thua!";
        game.revealAllMines();
        updateUI();
    }
    
    resultTime.textContent = game.getTime().toString().padStart(3, '0');
    totalMines.textContent = game.mineCount;
    
    modal.style.display = 'flex';
}