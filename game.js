// 貪吃蛇 v0.1: a 20×20 grid, arrow keys / WASD, eat to grow, hit a wall or yourself and it is over.
const SIZE = 20;            // cells per side
const CELL = 20;            // pixels per cell
const TICK = 120;           // milliseconds per step

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreText = document.getElementById('score');
const message = document.getElementById('message');

const DIRECTIONS = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0]
};

let snake, direction, food, score, timer, running;

function reset() {
  snake = [[10, 10], [9, 10], [8, 10]];
  direction = [1, 0];
  score = 0;
  scoreText.textContent = '0';
  food = placeFood();
  running = false;
  draw();
}

function placeFood() {
  const free = [];
  for (let x = 0; x < SIZE; x++) {
    for (let y = 0; y < SIZE; y++) {
      if (!snake.some(([sx, sy]) => sx === x && sy === y)) free.push([x, y]);
    }
  }
  return free[Math.floor(Math.random() * free.length)];
}

function step() {
  const [hx, hy] = snake[0];
  const head = [hx + direction[0], hy + direction[1]];
  const hitWall = head[0] < 0 || head[1] < 0 || head[0] >= SIZE || head[1] >= SIZE;
  const hitSelf = snake.some(([x, y]) => x === head[0] && y === head[1]);
  if (hitWall || hitSelf) return gameOver();
  snake.unshift(head);
  if (head[0] === food[0] && head[1] === food[1]) {
    score++;
    scoreText.textContent = String(score);
    food = placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function draw() {
  ctx.fillStyle = '#1b1e27';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ef5b5b';
  ctx.fillRect(food[0] * CELL + 3, food[1] * CELL + 3, CELL - 6, CELL - 6);
  snake.forEach(([x, y], index) => {
    ctx.fillStyle = index === 0 ? '#8ef07a' : '#4fc25a';
    ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
  });
}

function start() {
  running = true;
  message.textContent = '';
  timer = setInterval(step, TICK);
}

function gameOver() {
  clearInterval(timer);
  running = false;
  message.textContent = `遊戲結束！分數 ${score}。按空白鍵重來`;
}

document.addEventListener('keydown', event => {
  if (event.code === 'Space' && !running) {
    event.preventDefault();
    reset();
    start();
    return;
  }
  const next = DIRECTIONS[event.code];
  if (!next) return;
  event.preventDefault();
  // No turning straight back into the body.
  if (next[0] === -direction[0] && next[1] === -direction[1]) return;
  direction = next;
  if (!running) start();
});

reset();
