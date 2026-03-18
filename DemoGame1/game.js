// 제비우스 스타일 종스크롤 게임
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// 배경 스크롤
let bgY = 0;
const bgSpeed = 2;

// 플레이어
const player = {
    x: WIDTH / 2,
    y: HEIGHT - 60,
    width: 32,
    height: 32,
    speed: 5,
    img: null,
    bulletLevel: 1 // 총알 업그레이드 단계
};

// 적
const bullets = [];
const bulletSpeed = 8;

// 아이템
const items = [];
const enemies = [];
const enemyImg = null;

// 키 입력
document.addEventListener('keydown', e => keys[e.key] = true);
document.addEventListener('keyup', e => keys[e.key] = false);
const keys = {};
let canShoot = true;
document.addEventListener('keydown', e => {
    keys[e.key] = true;
    if (e.key === ' ' && canShoot) {
        shootBullet();
        canShoot = false;
    }
});
document.addEventListener('keyup', e => {
    keys[e.key] = false;
    if (e.key === ' ') canShoot = true;
});

// 플레이어 이미지 로드
player.img = new Image();
player.img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><polygon points="16,0 32,32 16,24 0,32" fill="lime" stroke="black"/></svg>';

// 적 이미지 로드
function createEnemy(x, y) {
    return {
        x,
        y,
        width: 24,
        height: 24,
        speed: 2 + Math.random() * 2,
        img: (() => {
            const img = new Image();
            img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="red" stroke="black"/></svg>';
            return img;
        })()
    };
}

// 적 생성
function spawnEnemies() {
    if (Math.random() < 0.03) {
        const x = Math.random() * (WIDTH - 24);
        enemies.push(createEnemy(x, -24));
    }
    // 아이템 생성
    if (Math.random() < 0.01) {
        const x = Math.random() * (WIDTH - 20);
        items.push(createItem(x, -20));
    }
}

// 아이템 생성
function createItem(x, y) {
    return {
        x,
        y,
        width: 20,
        height: 20,
        speed: 2,
        img: (() => {
            const img = new Image();
            img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect x="2" y="2" width="16" height="16" fill="yellow" stroke="orange"/></svg>';
            return img;
        })()
    };
}
// 배경 그리기
function drawBackground() {
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    // 스크롤 효과
    for (let i = 0; i < HEIGHT / 40 + 2; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#444' : '#555';
        ctx.fillRect(0, (bgY + i * 40) % HEIGHT, WIDTH, 40);
    }
}

// 플레이어 그리기
function drawPlayer() {
    ctx.drawImage(player.img, player.x - player.width / 2, player.y, player.width, player.height);
}

// 적 그리기
function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.drawImage(enemy.img, enemy.x, enemy.y, enemy.width, enemy.height);
    });
}

// 아이템 그리기
function drawItems() {
    items.forEach(item => {
        ctx.drawImage(item.img, item.x, item.y, item.width, item.height);
    });
}

// 플레이어 이동
function movePlayer() {
    if (keys['ArrowLeft'] && player.x > player.width / 2) player.x -= player.speed;
    if (keys['ArrowRight'] && player.x < WIDTH - player.width / 2) player.x += player.speed;
    if (keys['ArrowUp'] && player.y > 0) player.y -= player.speed;
    if (keys['ArrowDown'] && player.y < HEIGHT - player.height) player.y += player.speed;
}

// 적 이동
function moveEnemies() {
    enemies.forEach(enemy => {
        enemy.y += enemy.speed;
    });
    // 화면 밖 적 제거
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].y > HEIGHT) enemies.splice(i, 1);
    }
}

// 아이템 이동
function moveItems() {
    items.forEach(item => {
        item.y += item.speed;
    });
    // 화면 밖 아이템 제거
    for (let i = items.length - 1; i >= 0; i--) {
        if (items[i].y > HEIGHT) items.splice(i, 1);
    }
}

// 게임 루프
function shootBullet() {
    let angles = [];
    if (player.bulletLevel === 1) angles = [0];
    else if (player.bulletLevel === 2) angles = [-0.1, 0.1];
    else if (player.bulletLevel === 4) angles = [-0.2, -0.07, 0.07, 0.2];
    else if (player.bulletLevel === 8) angles = [-0.3, -0.2, -0.1, -0.05, 0.05, 0.1, 0.2, 0.3];
    angles.forEach(angle => {
        bullets.push({
            x: player.x,
            y: player.y,
            dx: Math.sin(angle) * bulletSpeed,
            dy: -Math.cos(angle) * bulletSpeed,
            width: 6,
            height: 12
        });
    });
    if (typeof playShoot === 'function') playShoot();
}

function moveBullets() {
    bullets.forEach(bullet => {
        bullet.x += bullet.dx;
        bullet.y += bullet.dy;
    });
    for (let i = bullets.length - 1; i >= 0; i--) {
        if (bullets[i].y < -bullets[i].height || bullets[i].x < 0 || bullets[i].x > WIDTH) bullets.splice(i, 1);
    }
}

function drawBullets() {
    ctx.fillStyle = 'cyan';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x - bullet.width / 2, bullet.y, bullet.width, bullet.height);
    });
}

function checkCollisions() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        for (let j = bullets.length - 1; j >= 0; j--) {
            if (isCollide(enemies[i], bullets[j])) {
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                break;
            }
        }
    }
    for (let i = items.length - 1; i >= 0; i--) {
        if (isCollide(player, items[i])) {
            items.splice(i, 1);
            upgradeBullet();
            if (typeof playItem === 'function') playItem();
        }
    }
}

function isCollide(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function upgradeBullet() {
    if (player.bulletLevel === 1) player.bulletLevel = 2;
    else if (player.bulletLevel === 2) player.bulletLevel = 4;
    else if (player.bulletLevel === 4) player.bulletLevel = 8;
    if (typeof playUpgrade === 'function') playUpgrade();
}

function gameLoop() {
    bgY += bgSpeed;
    if (bgY > HEIGHT) bgY = 0;

    drawBackground();
    movePlayer();
    drawPlayer();
    spawnEnemies();
    moveEnemies();
    moveItems();
    moveBullets();
    drawEnemies();
    drawItems();
    drawBullets();
    checkCollisions();

    requestAnimationFrame(gameLoop);
}

