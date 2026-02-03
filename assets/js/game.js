const size = 4;

function createEmptyBoard() {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

function addRandomTile(board) {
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

function canMove(board) {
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

export function createGame() {
  let board = createEmptyBoard();
  let score = 0;
  let isGameOver = false;

  function reset() {
    board = createEmptyBoard();
    score = 0;
    isGameOver = false;
    addRandomTile(board);
    addRandomTile(board);
  }

  function getState() {
    return { board, score, isGameOver };
  }

  function move(direction) {
    if (isGameOver) {
      return { moved: false };
    }

    let moved = false;
    let gainedTotal = 0;

    if (direction === "left" || direction === "right") {
      for (let r = 0; r < size; r += 1) {
        const original = board[r].slice();
        const line =
          direction === "right" ? original.slice().reverse() : original;
        const result = slideLine(line);
        const updated =
          direction === "right" ? result.line.slice().reverse() : result.line;

        if (!arraysEqual(original, updated)) {
          moved = true;
        }

        board[r] = updated;
        gainedTotal += result.gained;
      }
    } else if (direction === "up" || direction === "down") {
      for (let c = 0; c < size; c += 1) {
        const original = [];
        for (let r = 0; r < size; r += 1) {
          original.push(board[r][c]);
        }

        const line =
          direction === "down" ? original.slice().reverse() : original;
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
    } else {
      return { moved: false };
    }

    if (moved) {
      score += gainedTotal;
      addRandomTile(board);
    }

    if (!canMove(board)) {
      isGameOver = true;
    }

    return { moved, gained: gainedTotal, score, isGameOver };
  }

  return {
    size,
    reset,
    move,
    getState,
  };
}
