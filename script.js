const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

canvas.width = innerWidth;
canvas.height = innerHeight;

window.onresize = () => {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  createStars();
};

let frame = 0;
let rockets = [];
let particles = [];
let stars = [];

// ================= STAR BACKGROUND =================
function createStars() {
  stars = [];
  const count = Math.floor(canvas.width * canvas.height / 8500);
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.4,
      a: Math.random(),
      s: Math.random() * 0.012 + 0.003
    });
  }
}
createStars();

function drawStars() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const s of stars) {
    s.a += s.s;
    const alpha = 0.35 + Math.sin(s.a) * 0.45;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  }
}

// ================= UTIL =================
function color() {
  return `hsl(${Math.random() * 360},100%,60%)`;
}

function randomPattern() {
  return ["circle", "ring", "spiral", "palm", "heart"]
    [Math.floor(Math.random() * 5)];
}

// ================= TEXT OPENING =================
function drawText(alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.shadowBlur = 25;
  ctx.shadowColor = "#fff";

  const x = canvas.width / 2;
  const y = canvas.height / 2;

  ctx.font = "bold 48px TimesNewRoman";
  ctx.fillText("Happy New Year", x, y - 120);

  ctx.font = "bold 36px TimesNewRoman";
  ctx.fillText("SAYANGGG 🩷", x, y - 70);

  ctx.font = "bold 110px Arial";
  ctx.fillText("2026", x, y + 65);

  ctx.restore();
}

// ================= ROCKET =================
function launchRocket(mult = 1) {
  for (let i = 0; i < mult; i++) {
    const startX = canvas.width / 2;
    const targetX =
      canvas.width * 0.18 + Math.random() * canvas.width * 0.64;
    const peakY =
      Math.random() * canvas.height * 0.28 + canvas.height * 0.14;

    rockets.push({
      x: startX,
      y: canvas.height + 10,
      vx: (targetX - startX) / 150,   // ⬅️ normal speed
      vy: -(Math.random() * 2 + 5.8),
      peakY,
      color: color(),
      pattern: randomPattern()
    });
  }
}

// ================= EXPLOSION =================
function explode(x, y, c, pattern) {
  const count = 90; // ⬅️ NORMAL (tidak kecil)

  for (let i = 0; i < count; i++) {
    let angle = 0;
    let speed = 0;

    switch (pattern) {
      case "circle":
        angle = (Math.PI * 2 * i) / count;
        speed = Math.random() * 3.5 + 2;
        break;

      case "ring":
        angle = (Math.PI * 2 * i) / count;
        speed = 3.8;
        break;

      case "spiral":
        angle = i * 0.28;
        speed = 0.6 + i * 0.02;
        break;

      case "palm":
        angle = Math.PI + (Math.random() - 0.5) * 1.2;
        speed = Math.random() * 3 + 1.8;
        break;

      case "heart":
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy =
          -(13 * Math.cos(t)
          - 5 * Math.cos(2*t)
          - 2 * Math.cos(3*t)
          - Math.cos(4*t));
        angle = Math.atan2(hy, hx);
        speed = Math.hypot(hx, hy) * 0.065;
        break;
    }

    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 120,
      baseLife: 120,
      size: Math.random() * 1.8 + 1.2, // ⬅️ NORMAL SIZE
      color: c
    });
  }
}

// ================= MAIN LOOP =================
function animate() {
  frame++;
  drawStars();

  // TEXT TIMELINE
  if (frame < 160) drawText(frame / 160);
  if (frame >= 160 && frame < 320) drawText(1);
  if (frame >= 320 && frame < 400)
    drawText(1 - (frame - 320) / 80);

  // 🎆 RAMAI TAPI SEIMBANG
  if (frame > 420) {
    if (frame % 75 === 0) launchRocket(1);
    if (frame % 120 === 0) launchRocket(2);
    if (frame % 190 === 0) launchRocket(3);
  }

  // ROCKET UPDATE
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.x += r.vx;
    r.y += r.vy;
    r.vy += 0.025;

    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = r.color;
    ctx.fill();

    if (r.y <= r.peakY) {
      explode(r.x, r.y, r.color, r.pattern);
      rockets.splice(i, 1);
    }
  }

  // PARTICLES
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += 0.02;
    p.vx *= 0.986;
    p.vy *= 0.986;

    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    const scale = p.life / p.baseLife;
    ctx.beginPath();
    ctx.arc(
      p.x,
      p.y,
      p.size * scale,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 20;
    ctx.shadowColor = p.color;
    ctx.fill();

    if (p.life <= 0) particles.splice(i, 1);
  }

  requestAnimationFrame(animate);
}

animate();
