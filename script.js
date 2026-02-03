const size = 4;
const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const newGameBtn = document.getElementById("new-game");
const tryAgainBtn = document.getElementById("try-again");
const messageEl = document.getElementById("message");
const messageTitleEl = document.getElementById("message-title");

let board = [];
let score = 0;
let bestScore = 0;
let isGameOver = false;
let touchStartX = 0;
let touchStartY = 0;

function createEmptyBoard() {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

function addRandomTile() {
  const empties = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (board[r][c] === 0) {
        empties.push({ r, c });
      }
    }
  }

  if (empties.length === 0) {
    return;
  }

  const choice = empties[Math.floor(Math.random() * empties.length)];
  board[choice.r][choice.c] = Math.random() < 0.9 ? 2 : 4;
}

function updateScore() {
  scoreEl.textContent = score;
  if (score > bestScore) {
    bestScore = score;
    bestEl.textContent = bestScore;
    localStorage.setItem("bestScore", String(bestScore));
  }
}

function render() {
  boardEl.innerHTML = "";
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const value = board[r][c];
      const tile = document.createElement("div");
      tile.className = "tile";
      if (value > 0) {
        tile.dataset.value = String(value);
        tile.textContent = String(value);
        if (value >= 4096) {
          tile.classList.add("tile-huge");
        } else if (value >= 1024) {
          tile.classList.add("tile-big");
        }
      }
      boardEl.appendChild(tile);
    }
  }
}

function hideMessage() {
  messageEl.classList.add("hidden");
}

function showMessage(text) {
  messageTitleEl.textContent = text;
  messageEl.classList.remove("hidden");
}

function arraysEqual(a, b) {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

function slideAndMerge(row) {
  const tiles = row.filter((value) => value !== 0);
  const result = [];
  for (let i = 0; i < tiles.length; i += 1) {
    if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      result.push(merged);
      score += merged;
      i += 1;
    } else {
      result.push(tiles[i]);
    }
  }
  while (result.length < size) {
    result.push(0);
  }
  return result;
}

function moveLeft() {
  let changed = false;
  for (let r = 0; r < size; r += 1) {
    const newRow = slideAndMerge(board[r]);
    if (!arraysEqual(board[r], newRow)) {
      changed = true;
      board[r] = newRow;
    }
  }
  return changed;
}

function moveRight() {
  let changed = false;
  for (let r = 0; r < size; r += 1) {
    const reversed = [...board[r]].reverse();
    const newRow = slideAndMerge(reversed).reverse();
    if (!arraysEqual(board[r], newRow)) {
      changed = true;
      board[r] = newRow;
    }
  }
  return changed;
}

function moveUp() {
  let changed = false;
  for (let c = 0; c < size; c += 1) {
    const column = [];
    for (let r = 0; r < size; r += 1) {
      column.push(board[r][c]);
    }
    const newColumn = slideAndMerge(column);
    for (let r = 0; r < size; r += 1) {
      if (board[r][c] !== newColumn[r]) {
        changed = true;
        board[r][c] = newColumn[r];
      }
    }
  }
  return changed;
}

function moveDown() {
  let changed = false;
  for (let c = 0; c < size; c += 1) {
    const column = [];
    for (let r = 0; r < size; r += 1) {
      column.push(board[r][c]);
    }
    const newColumn = slideAndMerge(column.reverse()).reverse();
    for (let r = 0; r < size; r += 1) {
      if (board[r][c] !== newColumn[r]) {
        changed = true;
        board[r][c] = newColumn[r];
      }
    }
  }
  return changed;
}

function canMove() {
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const value = board[r][c];
      if (value === 0) {
        return true;
      }
      if (c + 1 < size && value === board[r][c + 1]) {
        return true;
      }
      if (r + 1 < size && value === board[r + 1][c]) {
        return true;
      }
    }
  }
  return false;
}

function handleMove(direction) {
  if (isGameOver) {
    return;
  }

  let moved = false;
  switch (direction) {
    case "left":
      moved = moveLeft();
      break;
    case "right":
      moved = moveRight();
      break;
    case "up":
      moved = moveUp();
      break;
    case "down":
      moved = moveDown();
      break;
    default:
      return;
  }

  if (moved) {
    addRandomTile();
    render();
    updateScore();
  }

  if (!canMove()) {
    isGameOver = true;
    showMessage("Game Over");
  }
}

function startNewGame() {
  board = createEmptyBoard();
  score = 0;
  isGameOver = false;
  hideMessage();
  addRandomTile();
  addRandomTile();
  updateScore();
  render();
}

function onKeyDown(event) {
  const key = event.key;
  const map = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    a: "left",
    A: "left",
    d: "right",
    D: "right",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
  };
  const direction = map[key];
  if (direction) {
    event.preventDefault();
    handleMove(direction);
  }
}

function onTouchStart(event) {
  if (event.touches.length !== 1) {
    return;
  }
  const touch = event.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}

function onTouchEnd(event) {
  if (event.changedTouches.length !== 1) {
    return;
  }
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStartX;
  const dy = touch.clientY - touchStartY;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const threshold = 30;
  if (Math.max(absX, absY) < threshold) {
    return;
  }
  if (absX > absY) {
    handleMove(dx > 0 ? "right" : "left");
  } else {
    handleMove(dy > 0 ? "down" : "up");
  }
}

function init() {
  const storedBest = Number.parseInt(
    localStorage.getItem("bestScore") || "0",
    10
  );
  bestScore = Number.isNaN(storedBest) ? 0 : storedBest;
  bestEl.textContent = String(bestScore);
  startNewGame();
  document.addEventListener("keydown", onKeyDown);
  boardEl.addEventListener("touchstart", onTouchStart, { passive: true });
  boardEl.addEventListener("touchend", onTouchEnd);
  newGameBtn.addEventListener("click", startNewGame);
  tryAgainBtn.addEventListener("click", startNewGame);
}

init();
