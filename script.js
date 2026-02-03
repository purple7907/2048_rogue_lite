const size = 4;
const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const overlayElement = document.getElementById("overlay");
const newGameButton = document.getElementById("new-game");
const tryAgainButton = document.getElementById("try-again");

const board = [];
const cells = [];
let score = 0;
let isGameOver = false;

const keyMap = {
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

function buildBoard() {
  boardElement.innerHTML = "";
  cells.length = 0;

  for (let i = 0; i < size * size; i += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("data-value", "0");
    boardElement.appendChild(cell);
    cells.push(cell);
  }
}

function resetGame() {
  board.length = 0;
  for (let r = 0; r < size; r += 1) {
    board.push(Array(size).fill(0));
  }

  score = 0;
  isGameOver = false;
  updateScore();
  overlayElement.classList.add("hidden");
  overlayElement.setAttribute("aria-hidden", "true");

  addRandomTile();
  addRandomTile();
  renderBoard();
}

function updateScore() {
  scoreElement.textContent = String(score);
}

function renderBoard() {
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const value = board[r][c];
      const cell = cells[r * size + c];
      cell.textContent = value === 0 ? "" : String(value);
      cell.setAttribute("data-value", String(value));
    }
  }
}

function addRandomTile() {
  const emptySpaces = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (board[r][c] === 0) {
        emptySpaces.push({ r, c });
      }
    }
  }

  if (emptySpaces.length === 0) {
    return;
  }

  const choice = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
  board[choice.r][choice.c] = Math.random() < 0.9 ? 2 : 4;
}

function slideLine(line) {
  const filtered = line.filter((value) => value !== 0);
  let gained = 0;

  for (let i = 0; i < filtered.length - 1; i += 1) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      gained += filtered[i];
      filtered.splice(i + 1, 1);
      i += 1;
    }
  }

  while (filtered.length < size) {
    filtered.push(0);
  }

  return { line: filtered, gained };
}

function arraysEqual(left, right) {
  return left.every((value, index) => value === right[index]);
}

function canMove() {
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const value = board[r][c];
      if (value === 0) {
        return true;
      }
      if (r < size - 1 && value === board[r + 1][c]) {
        return true;
      }
      if (c < size - 1 && value === board[r][c + 1]) {
        return true;
      }
    }
  }
  return false;
}

function finishIfStuck() {
  if (!canMove()) {
    isGameOver = true;
    overlayElement.classList.remove("hidden");
    overlayElement.setAttribute("aria-hidden", "false");
  }
}

function move(direction) {
  if (isGameOver) {
    return;
  }

  let moved = false;
  let gainedTotal = 0;

  if (direction === "left" || direction === "right") {
    for (let r = 0; r < size; r += 1) {
      const original = board[r].slice();
      const line = direction === "right" ? original.slice().reverse() : original;
      const result = slideLine(line);
      const updated =
        direction === "right" ? result.line.slice().reverse() : result.line;

      if (!arraysEqual(original, updated)) {
        moved = true;
      }

      board[r] = updated;
      gainedTotal += result.gained;
    }
  } else {
    for (let c = 0; c < size; c += 1) {
      const original = [];
      for (let r = 0; r < size; r += 1) {
        original.push(board[r][c]);
      }

      const line = direction === "down" ? original.slice().reverse() : original;
      const result = slideLine(line);
      const updated =
        direction === "down" ? result.line.slice().reverse() : result.line;

      if (!arraysEqual(original, updated)) {
        moved = true;
      }

      for (let r = 0; r < size; r += 1) {
        board[r][c] = updated[r];
      }

      gainedTotal += result.gained;
    }
  }

  if (moved) {
    score += gainedTotal;
    updateScore();
    addRandomTile();
    renderBoard();
    finishIfStuck();
  }
}

function handleKey(event) {
  const direction = keyMap[event.key];
  if (!direction) {
    return;
  }
  event.preventDefault();
  move(direction);
}

newGameButton.addEventListener("click", resetGame);
tryAgainButton.addEventListener("click", resetGame);
window.addEventListener("keydown", handleKey);

buildBoard();
resetGame();
