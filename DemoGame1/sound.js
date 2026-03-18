// 사운드 효과 관리
const shootSound = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='); // 짧은 효과음
const itemSound = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
const upgradeSound = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');

function playShoot() { shootSound.currentTime = 0; shootSound.play(); }
function playItem() { itemSound.currentTime = 0; itemSound.play(); }
function playUpgrade() { upgradeSound.currentTime = 0; upgradeSound.play(); }
