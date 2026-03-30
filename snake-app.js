import {
  DIRECTIONS,
  createInitialState,
  queueDirection,
  tick,
  togglePause
} from "./snake-logic.js";

const GRID_SIZE = 20;
const TICK_MS = 140;

const boardElement = document.getElementById("game-board");
const scoreElement = document.getElementById("score");
const statusElement = document.getElementById("status");
const pauseButton = document.getElementById("pause-btn");
const restartButton = document.getElementById("restart-btn");
const directionButtons = Array.from(document.querySelectorAll("[data-dir]"));

const cells = [];
for (let y = 0; y < GRID_SIZE; y += 1) {
  for (let x = 0; x < GRID_SIZE; x += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.x = String(x);
    cell.dataset.y = String(y);
    boardElement.appendChild(cell);
    cells.push(cell);
  }
}

let state = createInitialState(GRID_SIZE);

function directionFromInput(value) {
  if (!value) {
    return null;
  }

  const normalized = value.toLowerCase();
  if (normalized === "arrowup" || normalized === "w" || normalized === "up") {
    return DIRECTIONS.up;
  }
  if (
    normalized === "arrowdown" ||
    normalized === "s" ||
    normalized === "down"
  ) {
    return DIRECTIONS.down;
  }
  if (
    normalized === "arrowleft" ||
    normalized === "a" ||
    normalized === "left"
  ) {
    return DIRECTIONS.left;
  }
  if (
    normalized === "arrowright" ||
    normalized === "d" ||
    normalized === "right"
  ) {
    return DIRECTIONS.right;
  }
  return null;
}

function restartGame() {
  state = createInitialState(GRID_SIZE);
  render();
}

function setPauseButtonLabel() {
  pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";
}

function render() {
  for (const cell of cells) {
    cell.classList.remove("snake", "head", "food");
  }

  for (let index = 0; index < state.snake.length; index += 1) {
    const segment = state.snake[index];
    const cellIndex = segment.y * GRID_SIZE + segment.x;
    const cell = cells[cellIndex];
    if (cell) {
      cell.classList.add("snake");
      if (index === 0) {
        cell.classList.add("head");
      }
    }
  }

  if (state.food) {
    const foodIndex = state.food.y * GRID_SIZE + state.food.x;
    const foodCell = cells[foodIndex];
    if (foodCell) {
      foodCell.classList.add("food");
    }
  }

  scoreElement.textContent = String(state.score);
  if (state.status === "over") {
    statusElement.textContent = state.won ? "You win! Restart to play again." : "Game over";
  } else if (state.status === "paused") {
    statusElement.textContent = "Paused";
  } else {
    statusElement.textContent = "Running";
  }

  setPauseButtonLabel();
}

function handleDirectionInput(value) {
  const nextDirection = directionFromInput(value);
  if (!nextDirection) {
    return;
  }

  state = queueDirection(state, nextDirection);
}

document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) {
    event.preventDefault();
  }

  if (key === " " || key.toLowerCase() === "p") {
    state = togglePause(state);
    render();
    return;
  }

  if (key.toLowerCase() === "r" || key === "Enter") {
    restartGame();
    return;
  }

  handleDirectionInput(key);
});

for (const button of directionButtons) {
  button.addEventListener("pointerdown", () => {
    handleDirectionInput(button.dataset.dir);
  });
}

pauseButton.addEventListener("click", () => {
  state = togglePause(state);
  render();
});

restartButton.addEventListener("click", () => {
  restartGame();
});

setInterval(() => {
  state = tick(state);
  render();
}, TICK_MS);

render();
