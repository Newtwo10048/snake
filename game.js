// 貪吃蛇: a 20×20 grid, arrow keys / WASD or swipes, eat to grow, hit a wall or yourself and it is over.
// Turns wait in a short queue and are checked against the last queued direction, so two quick keys
// inside one step can no longer turn the snake back into its own neck.
const SIZE = 20;            // cells per side
const CELL = 20;            // pixels per cell
const TICK = 120;           // milliseconds per step at the start
const FASTEST = 60;         // the speed-up stops here
const BEST_KEY = 'snake-best';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreText = document.getElementById('score');
const bestText = document.getElementById('best');
const message = document.getElementById('message');

const DIRECTIONS = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0]
};

let snake, direction, food, score, timer, running, paused;
let turns = [];             // directions pressed but not yet taken, at most two
let best = readBest();

// The best score stays in this browser; a blocked storage just means it is not kept.
function readBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}

function saveBest() {
  if (score <= best) return false;
  best = score;
  bestText.textContent = String(best);
  try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* not kept */ }
  return true;
}

// Every 5 foods the snake gets 10 ms faster per step, down to FASTEST.
const speed = () => Math.max(FASTEST, TICK - Math.floor(score / 5) * 10);

function reset() {
  snake = [[10, 10], [9, 10], [8, 10]];
  direction = [1, 0];
  turns = [];
  paused = false;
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
  if (turns.length) direction = turns.shift();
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
    if (score % 5 === 0 && speed() < TICK - Math.floor((score - 1) / 5) * 10) {   // faster from the next step
      clearInterval(timer);
      timer = setInterval(step, speed());
      flash('加速！');
    }
  } else {
    snake.pop();
  }
  draw();
}

// A short note under the board (「加速！」); it does not cover a pause or game-over message.
let flashTimer = 0;
function flash(text) {
  message.textContent = text;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { if (running && !paused && message.textContent === text) message.textContent = ''; }, 1000);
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
  paused = false;
  message.textContent = '';
  timer = setInterval(step, speed());
}

function gameOver() {
  clearInterval(timer);
  running = false;
  const record = saveBest();
  message.textContent = `${record ? '新紀錄！' : '遊戲結束！'}分數 ${score}。按空白鍵或點畫面重來`;
}

function turn(next) {
  if (!running) start();      // any direction key starts the game, even the way the snake already faces
  // Compare with the last direction that will be taken, not the one on screen now.
  const last = turns.length ? turns[turns.length - 1] : direction;
  if ((next[0] === -last[0] && next[1] === -last[1]) || (next[0] === last[0] && next[1] === last[1])) return;
  if (turns.length < 2) turns.push(next);
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  if (paused) {
    clearInterval(timer);
    message.textContent = '暫停中，按 P 或 Esc 繼續';
  } else {
    message.textContent = '';
    timer = setInterval(step, speed());
  }
}

function restart() {
  clearInterval(timer);
  reset();
  start();
}

document.addEventListener('keydown', event => {
  if (event.code === 'Space' && !running) {
    event.preventDefault();
    restart();
    return;
  }
  if (event.code === 'KeyP' || event.code === 'Escape') {
    event.preventDefault();
    togglePause();
    return;
  }
  const next = DIRECTIONS[event.code];
  if (!next || paused) return;
  event.preventDefault();
  turn(next);
});

// Phones: swipe on the board to turn; tap it to start again after a game ends.
let touchStart = null;
canvas.addEventListener('touchstart', event => {
  const touch = event.touches[0];
  touchStart = [touch.clientX, touch.clientY];
  event.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', event => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart[0];
  const dy = touch.clientY - touchStart[1];
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) {
    if (!running) restart();
    return;
  }
  if (paused) return;
  turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
});

bestText.textContent = String(best);
reset();
