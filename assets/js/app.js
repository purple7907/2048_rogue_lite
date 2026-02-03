import { createGame } from "./game.js";
import { bindInput } from "./input.js";
import { createRenderer } from "./ui.js";

const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const overlayElement = document.getElementById("overlay");
const newGameButton = document.getElementById("new-game");
const tryAgainButton = document.getElementById("try-again");
const directionButtons = Array.from(
  document.querySelectorAll("[data-direction]")
);

const game = createGame();
const renderer = createRenderer({
  boardElement,
  scoreElement,
  overlayElement,
});

renderer.build(game.size);

function render() {
  renderer.render(game.getState());
}

function startNewGame() {
  game.reset();
  render();
}

function handleMove(direction) {
  game.move(direction);
  render();
}

newGameButton.addEventListener("click", startNewGame);
tryAgainButton.addEventListener("click", startNewGame);

bindInput({
  boardElement,
  buttons: directionButtons,
  onMove: handleMove,
});

startNewGame();
