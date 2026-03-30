const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

function isSamePosition(a, b) {
  return a.x === b.x && a.y === b.y;
}

function isOppositeDirection(a, b) {
  return a.x + b.x === 0 && a.y + b.y === 0;
}

function cellKey(position) {
  return `${position.x},${position.y}`;
}

function randomFoodPosition(snake, gridSize, random = Math.random) {
  const occupied = new Set(snake.map(cellKey));
  const available = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  const index = Math.floor(random() * available.length);
  return available[index];
}

function createInitialState(gridSize = 20, random = Math.random) {
  const middle = Math.floor(gridSize / 2);
  const snake = [
    { x: middle, y: middle },
    { x: middle - 1, y: middle },
    { x: middle - 2, y: middle }
  ];
  const direction = DIRECTIONS.right;

  return {
    gridSize,
    snake,
    direction,
    nextDirection: direction,
    food: randomFoodPosition(snake, gridSize, random),
    score: 0,
    status: "running",
    won: false
  };
}

function queueDirection(state, nextDirection) {
  if (!nextDirection || state.status === "over") {
    return state;
  }

  if (
    state.snake.length > 1 &&
    isOppositeDirection(state.direction, nextDirection)
  ) {
    return state;
  }

  return {
    ...state,
    nextDirection
  };
}

function togglePause(state) {
  if (state.status === "over") {
    return state;
  }

  return {
    ...state,
    status: state.status === "paused" ? "running" : "paused"
  };
}

function tick(state, random = Math.random) {
  if (state.status !== "running") {
    return state;
  }

  const direction = state.nextDirection || state.direction;
  const currentHead = state.snake[0];
  const nextHead = {
    x: currentHead.x + direction.x,
    y: currentHead.y + direction.y
  };

  const hitWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y >= state.gridSize;

  if (hitWall) {
    return {
      ...state,
      status: "over"
    };
  }

  const willEatFood = state.food && isSamePosition(nextHead, state.food);
  const bodyToCheck = willEatFood ? state.snake : state.snake.slice(0, -1);
  const hitSelf = bodyToCheck.some((segment) => isSamePosition(segment, nextHead));

  if (hitSelf) {
    return {
      ...state,
      status: "over"
    };
  }

  let nextSnake = [nextHead, ...state.snake];
  let nextScore = state.score;
  let nextFood = state.food;
  let won = state.won;
  let status = state.status;

  if (willEatFood) {
    nextScore += 1;
    nextFood = randomFoodPosition(nextSnake, state.gridSize, random);
    if (!nextFood) {
      won = true;
      status = "over";
    }
  } else {
    nextSnake = nextSnake.slice(0, -1);
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    nextDirection: direction,
    food: nextFood,
    score: nextScore,
    status,
    won
  };
}

export {
  DIRECTIONS,
  createInitialState,
  queueDirection,
  tick,
  togglePause,
  randomFoodPosition
};
