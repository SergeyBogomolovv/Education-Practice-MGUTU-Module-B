// Получение элементов
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const timeDisplay = document.getElementById("time");
const scoreDisplay = document.getElementById("score");
const gameOverDiv = document.getElementById("gameOver");
const finalTimeDisplay = document.getElementById("finalTime");
const finalScoreDisplay = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

// Настройка canvas
canvas.width = 800;
canvas.height = 600;

// Игровые переменные
let gameRunning = false;
let gameStartTime = 0;
let score = 0;
let keys = {};

// Игрок
const player = {
  x: 50,
  y: canvas.height / 2,
  width: 60,
  height: 40,
  speed: 5,
  color: "#4CAF50",
};

// Массивы для врагов и пуль
let enemies = [];
let bullets = [];

// Настройки игры
const enemySpawnRate = 2000; // миллисекунды
let lastEnemySpawn = 0;
const enemySpeed = 3;
const bulletSpeed = 8;

// Обработка нажатий клавиш
document.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "Space" && gameRunning) {
    e.preventDefault();
    shoot();
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

// Функция стрельбы
function shoot() {
  bullets.push({
    x: player.x + player.width,
    y: player.y + player.height / 2,
    width: 10,
    height: 5,
    speed: bulletSpeed,
  });
}

// Создание врага
function spawnEnemy() {
  enemies.push({
    x: canvas.width,
    y: Math.random() * (canvas.height - 50) + 25,
    width: 50,
    height: 35,
    speed: enemySpeed + Math.random() * 2,
  });
}

// Отрисовка самолёта игрока
function drawPlayer() {
  ctx.fillStyle = player.color;
  // Корпус
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Крылья
  ctx.beginPath();
  ctx.moveTo(player.x + 20, player.y);
  ctx.lineTo(player.x + 10, player.y - 15);
  ctx.lineTo(player.x + 30, player.y - 15);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(player.x + 20, player.y + player.height);
  ctx.lineTo(player.x + 10, player.y + player.height + 15);
  ctx.lineTo(player.x + 30, player.y + player.height + 15);
  ctx.closePath();
  ctx.fill();

  // Кабина
  ctx.fillStyle = "#2E7D32";
  ctx.fillRect(player.x + 40, player.y + 10, 15, 20);
}

// Отрисовка врага
function drawEnemy(enemy) {
  ctx.fillStyle = "#d32f2f";
  // Корпус
  ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

  // Крылья
  ctx.beginPath();
  ctx.moveTo(enemy.x + 30, enemy.y);
  ctx.lineTo(enemy.x + 20, enemy.y - 12);
  ctx.lineTo(enemy.x + 40, enemy.y - 12);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(enemy.x + 30, enemy.y + enemy.height);
  ctx.lineTo(enemy.x + 20, enemy.y + enemy.height + 12);
  ctx.lineTo(enemy.x + 40, enemy.y + enemy.height + 12);
  ctx.closePath();
  ctx.fill();

  // Кабина
  ctx.fillStyle = "#B71C1C";
  ctx.fillRect(enemy.x + 5, enemy.y + 8, 12, 18);
}

// Отрисовка пули
function drawBullet(bullet) {
  ctx.fillStyle = "#FFD700";
  ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  // Эффект пламени
  ctx.fillStyle = "#FF6B00";
  ctx.fillRect(bullet.x - 3, bullet.y + 1, 5, 3);
}

// Проверка коллизии
function checkCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

// Обновление игры
function update() {
  if (!gameRunning) return;

  // Обновление времени
  const currentTime = Date.now();
  const elapsedTime = Math.floor((currentTime - gameStartTime) / 1000);
  timeDisplay.textContent = elapsedTime;

  // Управление игроком
  if (keys["ArrowUp"] && player.y > 0) {
    player.y -= player.speed;
  }
  if (keys["ArrowDown"] && player.y < canvas.height - player.height) {
    player.y += player.speed;
  }

  // Создание врагов
  if (currentTime - lastEnemySpawn > enemySpawnRate) {
    spawnEnemy();
    lastEnemySpawn = currentTime;
  }

  // Обновление врагов
  for (let i = enemies.length - 1; i >= 0; i--) {
    enemies[i].x -= enemies[i].speed;

    // Проверка коллизии с игроком
    if (checkCollision(player, enemies[i])) {
      gameOver();
      return;
    }

    // Удаление врагов за экраном
    if (enemies[i].x + enemies[i].width < 0) {
      enemies.splice(i, 1);
    }
  }

  // Обновление пуль
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].x += bullets[i].speed;

    // Проверка попадания во врагов
    let hit = false;
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (checkCollision(bullets[i], enemies[j])) {
        enemies.splice(j, 1);
        bullets.splice(i, 1);
        score++;
        scoreDisplay.textContent = score;
        hit = true;
        break;
      }
    }

    // Удаление пуль за экраном
    if (!hit && bullets[i].x > canvas.width) {
      bullets.splice(i, 1);
    }
  }
}

// Отрисовка игры
function draw() {
  // Очистка canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Облака (фон)
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  for (let i = 0; i < 5; i++) {
    const cloudX = ((Date.now() / 50 + i * 200) % (canvas.width + 100)) - 50;
    const cloudY = 50 + i * 120;
    ctx.beginPath();
    ctx.arc(cloudX, cloudY, 30, 0, Math.PI * 2);
    ctx.arc(cloudX + 25, cloudY, 35, 0, Math.PI * 2);
    ctx.arc(cloudX + 50, cloudY, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Отрисовка пуль
  bullets.forEach(drawBullet);

  // Отрисовка врагов
  enemies.forEach(drawEnemy);

  // Отрисовка игрока
  drawPlayer();
}

// Игровой цикл
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Начало игры
function startGame() {
  gameRunning = true;
  gameStartTime = Date.now();
  score = 0;
  enemies = [];
  bullets = [];
  player.y = canvas.height / 2;
  lastEnemySpawn = Date.now();
  gameOverDiv.classList.add("hidden");
  scoreDisplay.textContent = score;
  timeDisplay.textContent = 0;
}

// Конец игры
function gameOver() {
  gameRunning = false;
  const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
  finalTimeDisplay.textContent = finalTime;
  finalScoreDisplay.textContent = score;
  gameOverDiv.classList.remove("hidden");
}

// Обработчик кнопки перезапуска
restartBtn.addEventListener("click", startGame);

// Запуск игры
startGame();
gameLoop();
