const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const titleEl = document.getElementById("title");

/* ---------- CANVAS ---------- */
resize();
window.addEventListener("resize", resize);

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight - 110;
}

/* ---------- DATA ---------- */
let stars = [];
const MAX_DISTANCE = 150;
const STAR_LIFETIME = 12000;
const MIN_ALPHA = 0.15;

let constellationName = "Unnamed Constellation";

/* ---------- LOAD SAVED DATA ---------- */
loadConstellation();

/* ---------- INPUT ---------- */
function addStar(x, y) {
  stars.push({
    x,
    y,
    radius: 1.5 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2,
    born: performance.now()
  });
  saveConstellation();
}

canvas.addEventListener("click", e => {
  addStar(e.clientX, e.clientY);
});

canvas.addEventListener("touchstart", e => {
  e.preventDefault();
  const t = e.touches[0];
  addStar(t.clientX, t.clientY);
}, { passive: false });

/* ---------- NAME CONSTELLATION ---------- */
window.addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "n") {
    const name = prompt("Name your constellation:");
    if (name && name.trim()) {
      constellationName = name.trim();
      titleEl.textContent = constellationName;
      saveConstellation();
    }
  }
});

/* ---------- DRAW ---------- */
function drawStars(time) {
  stars.forEach(star => {
    const age = time - star.born;
    const lifeRatio = Math.max(0, 1 - age / STAR_LIFETIME);
    const alpha = Math.max(MIN_ALPHA, lifeRatio);

    const twinkle =
      0.5 + Math.sin(time * 0.003 + star.phase) * 0.5;

    ctx.beginPath();
    ctx.arc(
      star.x,
      star.y,
      star.radius + twinkle,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.shadowBlur = 12 * alpha;
    ctx.shadowColor = "white";
    ctx.fill();
  });
}

function drawConnections(time) {
  for (let i = 0; i < stars.length; i++) {
    for (let j = i + 1; j < stars.length; j++) {
      const dx = stars[i].x - stars[j].x;
      const dy = stars[i].y - stars[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < MAX_DISTANCE) {
        const ageA = time - stars[i].born;
        const ageB = time - stars[j].born;

        const fadeA = Math.max(0, 1 - ageA / STAR_LIFETIME);
        const fadeB = Math.max(0, 1 - ageB / STAR_LIFETIME);

        const alpha =
          (1 - dist / MAX_DISTANCE) * Math.min(fadeA, fadeB);

        ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(stars[i].x, stars[i].y);
        ctx.lineTo(stars[j].x, stars[j].y);
        ctx.stroke();
      }
    }
  }
}

/* ---------- SAVE / LOAD ---------- */
function saveConstellation() {
  const data = {
    name: constellationName,
    stars
  };
  localStorage.setItem("constellation", JSON.stringify(data));
}

function loadConstellation() {
  const saved = localStorage.getItem("constellation");
  if (!saved) return;

  const data = JSON.parse(saved);
  constellationName = data.name || constellationName;
  stars = data.stars || [];

  titleEl.textContent = constellationName;
}

/* ---------- LOOP ---------- */
function animate(time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // remove expired stars
  stars = stars.filter(
    star => time - star.born < STAR_LIFETIME * 1.2
  );

  drawConnections(time);
  drawStars(time);

  requestAnimationFrame(animate);
}

animate();
