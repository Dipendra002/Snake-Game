// Variables

const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");

const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

const blockHeight = 30;
const blockWidth = 30;

let highScore = localStorage.getItem("highScore") || 0;
let score = 0;
let time = `00-00`;

highScoreElement.innerText = highScore;

const cols = Math.floor(board.clientWidth / blockWidth);
// clientWidth : This gives you the inner width of the board in pixels
const rows = Math.floor(board.clientHeight / blockHeight);
// clientHeight : This gives you the inner height of the board in pixels.

let IntervalId = null;
let timerIntervalId = null;

let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

const blocks = [];
let snake = [{ x: 1, y: 3 }];

let direction = "right";

// Functions

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

function render() {
  let head = null;

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("head");
  });

  blocks[`${food.x}-${food.y}`].classList.add("food");

  if (direction === "left") {
    head = { x: snake[0].x, y: snake[0].y - 1 };
  } else if (direction === "right") {
    head = { x: snake[0].x, y: snake[0].y + 1 };
  } else if (direction === "down") {
    head = { x: snake[0].x + 1, y: snake[0].y };
  } else if (direction === "up") {
    head = { x: snake[0].x - 1, y: snake[0].y };
  }

  // Wall collision logic

  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    clearInterval(IntervalId);

    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
    return;
  }

  // Self Collision logic

  for (let segment of snake) {
    if (head.x === segment.x && head.y === segment.y) {
      clearInterval(IntervalId);
      clearInterval(timerIntervalId);

      modal.style.display = "flex";
      startGameModal.style.display = "none";
      gameOverModal.style.display = "flex";

      return;
    }
  }

  // Food consume logic

  let ateFood = false;

  if (head.x == food.x && head.y == food.y) {
    ateFood = true;

    blocks[`${food.x}-${food.y}`].classList.remove("food");

    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };

    blocks[`${food.x}-${food.y}`].classList.add("food");

    score += 10;
    scoreElement.innerText = score;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore.toString());
      highScoreElement.innerText = highScore;
    }
  }

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });

  snake.unshift(head);
  if (!ateFood) {
    snake.pop();
  }
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill");
  });
  blocks[`${snake[0].x}-${snake[0].y}`].classList.add("head");
  blocks[`${snake[0].x}-${snake[0].y}`].setAttribute(
    "data-direction",
    direction,
  );
}

function restartGame() {
  blocks[`${food.x}-${food.y}`].classList.remove("food");
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });
  score = 0;
  time = `00-00`;

  scoreElement.innerText = score;
  timeElement.innerText = time;
  highScoreElement.innerText = highScore;

  modal.style.display = "none";
  direction = "down";
  snake = [{ x: 1, y: 3 }];
  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };
  IntervalId = setInterval(() => {
    render();
  }, 150);
}

startButton.addEventListener("click", () => {
  modal.style.display = "none";
  IntervalId = setInterval(() => {
    render();
  }, 150);
  timerIntervalId = setInterval(() => {
    let [min, sec] = time.split("-").map(Number);

    if (sec == 59) {
      min += 1;
      sec = 0;
    } else {
      sec += 1;
    }

    time = `${min}-${sec}`;
    timeElement.innerText = time;
  }, 1000);
});

addEventListener("keydown", (event) => {
  if (event.key == "ArrowUp" || event.key.toLowerCase() == "w") {
    if (direction != "down") {
      direction = "up";
    }
  } else if (event.key == "ArrowRight" || event.key.toLowerCase() == "d") {
    if (direction != "left") {
      direction = "right";
    }
  } else if (event.key == "ArrowLeft" || event.key.toLowerCase() == "a") {
    if (direction != "right") {
      direction = "left";
    }
  } else if (event.key == "ArrowDown" || event.key.toLowerCase() == "s") {
    if (direction != "up") {
      direction = "down";
    }
  }
});

restartButton.addEventListener("click", restartGame);

// Touch Controls

let touchStartX = 0;
let touchStartY = 0;

board.addEventListener(
  "touchstart",
  (event) => {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  },
  { passive: true },
);

board.addEventListener(
  "touchmove",
  (event) => {
    let touchEndX = event.touches[0].clientX;
    let touchEndY = event.touches[0].clientY;

    let diffX = touchEndX - touchStartX;
    let diffY = touchEndY - touchStartY;

    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 20 && direction != "left") {
        direction = "right";
        touchStartX = touchEndX;
        touchStartY = touchEndY;
      } else if (diffX < -20 && direction != "right") {
        direction = "left";
        touchStartX = touchEndX;
        touchStartY = touchEndY;
      }
    } else {
      if (diffY > 20 && direction != "up") {
        direction = "down";
        touchStartX = touchEndX;
        touchStartY = touchEndY;
      } else if (diffY < -20 && direction != "down") {
        direction = "up";
        touchStartX = touchEndX;
        touchStartY = touchEndY;
      }
    }
  },
  { passive: true },
);
