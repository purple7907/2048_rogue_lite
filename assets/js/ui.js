export function createRenderer({ boardElement, scoreElement, overlayElement }) {
  let cells = [];

  function build(size) {
    boardElement.innerHTML = "";
    cells = [];

    for (let i = 0; i < size * size; i += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.setAttribute("data-value", "0");
      boardElement.appendChild(cell);
      cells.push(cell);
    }
  }

  function render(state) {
    const { board, score, isGameOver } = state;
    const size = board.length;

    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const value = board[r][c];
        const cell = cells[r * size + c];
        cell.textContent = value === 0 ? "" : String(value);
        cell.setAttribute("data-value", String(value));
      }
    }

    scoreElement.textContent = String(score);

    if (isGameOver) {
      overlayElement.classList.remove("hidden");
      overlayElement.setAttribute("aria-hidden", "false");
    } else {
      overlayElement.classList.add("hidden");
      overlayElement.setAttribute("aria-hidden", "true");
    }
  }

  return { build, render };
}
