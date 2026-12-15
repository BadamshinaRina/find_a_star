const totalBoxes = 9;
const maxAttempts = 3;

let starIndex = 0;
let attemptsLeft = maxAttempts;
let gameOver = false;

const gridEl = document.getElementById("gifts-grid");
const attemptsEl = document.getElementById("attempts-count");
const messageEl = document.getElementById("message-box");
const restartBtn = document.getElementById("restart-btn");

// Инициализация игры
function initGame() {
    starIndex = Math.floor(Math.random() * totalBoxes);
    attemptsLeft = maxAttempts;
    gameOver = false;

    attemptsEl.innerText = attemptsLeft;
    messageEl.className = "message-box";
    messageEl.innerText = "Выбери любую коробку!";
    restartBtn.classList.add("hidden");
    stopConfetti();

    gridEl.innerHTML = "";
    for (let i = 0; i < totalBoxes; i++) {
        const box = document.createElement("div");
        box.className = "gift-box";
        box.dataset.index = i;
        box.innerHTML = `<span>🎁</span><span class="gift-label">Подарок №${i + 1}</span>`;
        box.addEventListener("click", () => handleBoxClick(box, i));
        gridEl.appendChild(box);
    }
}

function handleBoxClick(box, index) {
    if (gameOver || box.classList.contains("opened")) return;

    box.classList.add("opened");

    if (index === starIndex) {
        // Победа: нашли звёздочку!
        gameOver = true;
        box.classList.add("star");
        box.innerHTML = `<span>🌟</span><span class="gift-label">Звёздочка!</span>`;
        
        messageEl.className = "message-box win";
        messageEl.innerText = "✨ Ура! Твоё желание сбудется в течение трёх дней! ✨";
        
        startConfetti();
        restartBtn.classList.remove("hidden");
    } else {
        // Пустая коробка
        attemptsLeft--;
        attemptsEl.innerText = attemptsLeft;
        box.classList.add("empty");
        box.innerHTML = `<span>💨</span><span class="gift-label">Пусто</span>`;

        if (attemptsLeft > 0) {
            messageEl.className = "message-box miss";
            messageEl.innerText = "Жалко, здесь пусто — попробуй ещё раз!";
        } else {
            // Попытки закончились
            gameOver = true;
            messageEl.className = "message-box miss";
            messageEl.innerText = `Попытки закончились! Звёздочка пряталась в подарке №${starIndex + 1}.`;
            revealStar();
            restartBtn.classList.remove("hidden");
        }
    }
}

function revealStar() {
    const starBox = document.querySelector(`.gift-box[data-index="${starIndex}"]`);
    if (starBox && !starBox.classList.contains("opened")) {
        starBox.classList.add("opened", "star");
        starBox.innerHTML = `<span>⭐</span><span class="gift-label">Была тут</span>`;
    }
}

restartBtn.addEventListener("click", initGame);

// --- Спецэффекты (салют из звёзд и конфетти) ---
const canvas = document.getElementById("effects-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
let animationId = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function startConfetti() {
    particles = [];
    const colors = ["#fde047", "#facc15", "#38bdf8", "#f43f5e", "#a855f7", "#4ade80"];
    
    for (let i = 0; i < 150; i++) {
        particles.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            vx: (Math.random() - 0.5) * 18,
            vy: (Math.random() - 0.7) * 18,
            size: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1,
            decay: Math.random() * 0.01 + 0.005
        });
    }
    animateConfetti();
}

function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.3; // гравитация
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
            particles.splice(idx, 1);
        } else {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    });

    if (particles.length > 0) {
        animationId = requestAnimationFrame(animateConfetti);
    }
}

function stopConfetti() {
    if (animationId) cancelAnimationFrame(animationId);
    particles = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Запуск при загрузке
initGame();
