const board = document.querySelector('.board');
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");
const highScoreElement = document.getElementById('high-score');
const scoreElement = document.getElementById('score');
const timeElement = document.getElementById('time');

const blockheight = 50;
const blockwidth = 50;

const cols = Math.floor(board.clientWidth / blockwidth);
const rows = Math.floor(board.clientHeight / blockheight);

// Game variables
let food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
const blocks = {};
let snake = [{ x: 1, y: 3 }];
let direction = 'right';
let gameInterval;
let score = 0;
let highScore = 0;
let gameTime = 0;
let timeInterval;
let level = 1;
let gameSpeed = 300; 
let foodsEaten = 0; 

// Create grid
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement('div');
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

// Render function
function render() {
  // Clear all blocks
  Object.values(blocks).forEach(b => {
    b.classList.remove('fill', 'food');
  });
  
  // Draw snake
  snake.forEach(seg => {
    const el = blocks[`${seg.y}-${seg.x}`];
    if (el) el.classList.add('fill');
  });
  
  // Draw food
  const foodEl = blocks[`${food.y}-${food.x}`];
  if (foodEl) foodEl.classList.add('food');
  
  // Update score display
  scoreElement.textContent = score;
}

// Timer functions
function startTimer() {
  clearInterval(timeInterval);
  gameTime = 0;
  updateTimeDisplay();
  timeInterval = setInterval(() => {
    gameTime++;
    updateTimeDisplay();
  }, 1000);
}

function updateTimeDisplay() {
  const minutes = Math.floor(gameTime / 60).toString().padStart(2, '0');
  const seconds = (gameTime % 60).toString().padStart(2, '0');
  timeElement.textContent = `${minutes}:${seconds}`;
}

function stopTimer() {
  clearInterval(timeInterval);
}

// Level progression logic
function checkLevelUp() {
  // Level up every 5 foods eaten
  if (foodsEaten >= 5) {
    level++;
    foodsEaten = 0; // Reset counter
    
    // Increase speed (but not too fast)
    if (gameSpeed > 100) {
      gameSpeed -= 50; 
    } else if (gameSpeed > 50) {
      gameSpeed -= 10; 
    }
    
    // Restart game loop with new speed
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, gameSpeed);
    
    // Visual feedback for level up (optional)
    alert(`Level Up! Now at Level ${level}`);
  }
}

// Game over function
function gameOver() {
  clearInterval(gameInterval);
  stopTimer();
  modal.style.display = "flex";
  startGameModal.style.display = "none";
  gameOverModal.style.display = "flex";
}

// Game loop function
function gameLoop() {
  // Clone current head
  let head = { ...snake[0] };
  
  // Move head based on direction
  if (direction === "left") head.x--;
  else if (direction === "right") head.x++;
  else if (direction === "up") head.y--;
  else if (direction === "down") head.y++;
  
  // Check boundaries
  if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows) {
    gameOver();
    return;
  }
  
  // Check collision with self
  if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
    gameOver();
    return;
  }
  
  // Check food collision
  if (head.x === food.x && head.y === food.y) {
    // Increase score (more points at higher levels)
    const pointsEarned = 10 * level;
    score += pointsEarned;
    foodsEaten++;
    
    // Update high score if needed
    if (score > highScore) {
      highScore = score;
      highScoreElement.textContent = highScore;
    }
    
    // Generate new food
    food = {
      x: Math.floor(Math.random() * cols),
      y: Math.floor(Math.random() * rows)
    };
    
    // Check if snake grows into new food position
    let newFoodPositionValid = false;
    while (!newFoodPositionValid) {
      newFoodPositionValid = true;
      // Make sure food doesn't spawn on snake
      for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
          food = {
            x: Math.floor(Math.random() * cols),
            y: Math.floor(Math.random() * rows)
          };
          newFoodPositionValid = false;
          break;
        }
      }
    }
    
    // Grow snake
    snake.unshift(head);
    
    // Check for level up
    checkLevelUp();
    
  } else {
    // Move snake normally
    snake.unshift(head);
    snake.pop();
  }
  
  render();
}

// Start button event listener
startButton.addEventListener("click", () => {
  clearInterval(gameInterval);
  modal.style.display = "none";
  snake = [{ x: 1, y: 3 }];
  direction = 'right';
  score = 0;
  foodsEaten = 0;
  level = 1;
  gameSpeed = 300; // Reset to initial speed
  scoreElement.textContent = score;
  food = { 
    x: Math.floor(Math.random() * cols), 
    y: Math.floor(Math.random() * rows) 
  };
  gameInterval = setInterval(gameLoop, gameSpeed);
  startTimer();
  render();
});

// Restart button event listener
restartButton.addEventListener("click", () => {
  clearInterval(gameInterval);
  modal.style.display = "none";
  snake = [{ x: 1, y: 3 }];
  direction = 'right';
  score = 0;
  foodsEaten = 0;
  level = 1;
  gameSpeed = 300; // Reset to initial speed
  scoreElement.textContent = score;
  food = { 
    x: Math.floor(Math.random() * cols), 
    y: Math.floor(Math.random() * rows) 
  };
  gameInterval = setInterval(gameLoop, gameSpeed);
  startTimer();
  render();
});

// Keyboard controls
document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" && direction !== "right") {
    direction = "left";
  }
  if (event.key === "ArrowRight" && direction !== "left") {
    direction = "right";
  }
  if (event.key === "ArrowUp" && direction !== "down") {
    direction = "up";
  }
  if (event.key === "ArrowDown" && direction !== "up") {
    direction = "down";
  }
});

// Initial render
render();