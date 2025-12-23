let game = new Game(DIFFICULTIES.EASY);

function init() {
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

document.addEventListener('DOMContentLoaded', init);