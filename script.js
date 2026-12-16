// ========================================================
// 1. CẤU HÌNH CÁ NHÂN HÓA DÀNH CHO CRUSH (SỬA Ở ĐÂY)
// ========================================================
const CONFIG = {
  crushName: "Minh Anh", 
  letterTitle: "Gửi Minh Anh nhân dịp Giáng sinh 2026,",
  letterBody:
    "Giáng sinh lại về rồi! Trời dạo này trở lạnh hơn, cậu nhớ mặc ấm và giữ gìn sức khỏe nhé.\n\nNoel này nếu cậu chưa đi ngắm cây thông ở đâu thì tớ chuẩn bị tạm cho cậu một cây bằng code này nhé. Chúc cậu một mùa Noel thật bình an, vui vẻ và lúc nào cũng giữ được nụ cười rạng rỡ như bây giờ!\n\nMerry Christmas! 🎄",
  finaleSubText: "Dành riêng cho Minh Anh ✨"
};

document.getElementById("crush-name-top").textContent = CONFIG.crushName;
document.getElementById("finale-sub").textContent = CONFIG.finaleSubText;

// ========================================================
// 2. XỬ LÝ NHẠC NỀN TỰ ĐỘNG PHÁT KHI VÀO WEB
// ========================================================
const bgMusic = document.getElementById("bg-music");
const musicBtn = document.getElementById("music-btn");
const musicText = document.getElementById("music-text");
let isPlaying = false;

function toggleMusic(forcePlay = false) {
  if (forcePlay || !isPlaying) {
    bgMusic.play().then(() => {
      isPlaying = true;
      musicBtn.classList.add("playing");
      musicText.textContent = "Playing";
    }).catch(() => {});
  } else {
    bgMusic.pause();
    isPlaying = false;
    musicBtn.classList.remove("playing");
    musicText.textContent = "Play Music";
  }
}

// Tự động phát nhạc ngay khi trang web tải xong
window.addEventListener("load", () => {
  toggleMusic(true);
});

// Dự phòng nếu trình duyệt chặn autoplay: kích hoạt ngay ở tương tác đầu tiên bất kỳ
function unlockAudioOnFirstInteract() {
  if (!isPlaying) {
    toggleMusic(true);
  }
  if (isPlaying) {
    ["pointerdown", "touchstart", "mousemove", "keydown"].forEach((evt) => {
      window.removeEventListener(evt, unlockAudioOnFirstInteract);
    });
  }
}
["pointerdown", "touchstart", "mousemove", "keydown"].forEach((evt) => {
  window.addEventListener(evt, unlockAudioOnFirstInteract, { passive: true });
});

musicBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleMusic();
});

// ========================================================
// 3. KHỞI TẠO CANVAS & TRẠNG THÁI
// ========================================================
const canvas = document.getElementById("scene-canvas");
const ctx = canvas.getContext("2d");
let W = window.innerWidth;
let H = window.innerHeight;

function resizeCanvas() {
  W = window.visualViewport ? window.visualViewport.width : window.innerWidth;
  H = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  canvas.width = W;
  canvas.height = H;
}
resizeCanvas();

document.body.classList.add("interactive-canvas");

window.addEventListener("resize", () => {
  resizeCanvas();
  if (appState === "GOLD_TREE") initGoldTree();
  if (appState === "VIDEO_TREE") initVideoTree();
});
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    resizeCanvas();
    if (appState === "GOLD_TREE") initGoldTree();
    if (appState === "VIDEO_TREE") initVideoTree();
  });
}

// Trạng thái: CATCH_SNOW -> GOLD_TREE -> LETTER -> VIDEO_TREE
let appState = "CATCH_SNOW";

// Bầu trời sao & tuyết rơi lấp lánh xuyên suốt
const snowFlakes = Array.from({ length: 160 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  r: Math.random() * 2.4 + 0.5,
  vy: Math.random() * 0.8 + 0.25,
  vx: Math.random() * 0.4 - 0.2
}));

// ========================================================
// 4. BƯỚC 1: BẮT 5 BÔNG TUYẾT PHÉP THUẬT
// ========================================================
const catchGuideEl = document.getElementById("catch-guide");
const catchProgressEl = document.getElementById("catch-progress");
const tree1HintEl = document.getElementById("tree1-hint");

let caughtCount = 0;
let sparkTrails = [];

const magicFlakes = Array.from({ length: 5 }, (_, i) => ({
  id: i,
  x: W * (0.2 + i * 0.15),
  y: H * (0.35 + (i % 2) * 0.22),
  vx: (Math.random() - 0.5) * 2.2,
  vy: (Math.random() - 0.5) * 2.2,
  angle: Math.random() * Math.PI * 2,
  spin: (Math.random() - 0.5) * 0.04,
  size: 20,
  caught: false
}));

function spawnCatchSparks(x, y) {
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * 2 * i) / 24;
    const spd = Math.random() * 3.5 + 1;
    sparkTrails.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      alpha: 1,
      color: i % 2 === 0 ? "#fde047" : "#ffffff"
    });
  }
}

function checkCatchFlake(px, py) {
  if (appState !== "CATCH_SNOW") return;

  magicFlakes.forEach((mf) => {
    if (mf.caught) return;
    if (Math.hypot(px - mf.x, py - mf.y) < 46) {
      mf.caught = true;
      caughtCount++;
      toggleMusic(true);
      spawnCatchSparks(mf.x, mf.y);

      if (caughtCount < 5) {
        catchProgressEl.textContent = `Tuyệt vời! Cậu đã bắt được ${caughtCount}/5 bông tuyết ✨`;
      } else {
        catchProgressEl.textContent = "Đủ 5 bông tuyết phép thuật rồi! 🎄";
        setTimeout(transitionToGoldTree, 900);
      }
    }
  });
}

// ========================================================
// 5. BƯỚC 2: CÂY THÔNG ÁNH KIM VÀNG - ĐỎ - BÔNG TUYẾT
// ========================================================
let goldTreeParticles = [];
let goldTreeSpin = 0;
let goldTreeExploding = false;

function transitionToGoldTree() {
  appState = "GOLD_TREE";
  catchGuideEl.classList.remove("active");
  initGoldTree();
  setTimeout(() => tree1HintEl.classList.add("show"), 1300);
}

function initGoldTree() {
  goldTreeParticles = [];
  const treeH = Math.min(H * 0.56, 430);
  const maxR = Math.min(W * 0.42, treeH * 0.44);

  for (let i = 0; i < 1600; i++) {
    const p = Math.pow(Math.random(), 0.85);
    const y = (p - 0.46) * treeH;
    const r = p * maxR * (0.2 + 0.8 * Math.sqrt(Math.random()));
    const angle = Math.random() * Math.PI * 2;

    const cRand = Math.random();
    let color = "#fbbf24";
    let isSnowflake = false;

    if (cRand > 0.90) {
      color = "#fde68a";
      isSnowflake = true;
    } else if (cRand > 0.72) {
      color = "#ef4444";
    } else if (cRand > 0.55) {
      color = "#f97316";
    } else if (cRand > 0.45) {
      color = "#fef08a";
    }

    goldTreeParticles.push({
      x: (Math.random() - 0.5) * W * 1.4,
      y: (Math.random() - 0.5) * H * 1.4,
      z: (Math.random() - 0.5) * 300,
      targetY: y,
      r,
      angle,
      size: isSnowflake ? Math.random() * 3 + 3 : Math.random() * 2.1 + 0.8,
      color,
      isSnowflake,
      twinkleOffset: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.5) * 16
    });
  }
}

function triggerGoldTreeOpen() {
  if (goldTreeExploding) return;
  goldTreeExploding = true;
  tree1HintEl.classList.remove("show");

  setTimeout(() => {
    appState = "LETTER";
    document.body.classList.remove("interactive-canvas");
    openLetterScreen();
  }, 850);
}

// ========================================================
// 6. BƯỚC 4 (MÀN KẾT): CÂY THÔNG XANH + GIA ĐÌNH NGƯỜI TUYẾT + ÔNG GIÀ NOEL XUẤT HIỆN NGAY
// ========================================================
let videoTreeParticles = [];
let videoTreeSpin = 0;
let videoTreeBurst = false;

let santaX = -140;
let santaMagicDust = [];

function initVideoTree() {
  videoTreeParticles = [];
  // Đặt vị trí sát mép trái để đàn tuần lộc & Ông già Noel lao vào khung hình ngay lập tức
  const isMobile = W < 520;
  santaX = isMobile ? -110 : -240;
  santaMagicDust = [];

  const groundTopY = H - (isMobile ? 62 : 68);
  const topStarY = isMobile ? Math.max(110, H * 0.21) : Math.max(115, H * 0.19);
  const treeH = groundTopY - topStarY;
  const maxR = Math.min(W * 0.34, treeH * 0.54);

  for (let i = 0; i < 3200; i++) {
    const progress = Math.pow(Math.random(), 0.82);
    const y = topStarY + progress * treeH;
    const tierWave = 0.78 + 0.28 * Math.sin(progress * Math.PI * 9);
    const radialSpread = 0.15 + 0.85 * Math.pow(Math.random(), 0.45);
    const r = progress * maxR * tierWave * radialSpread;
    const angle = Math.random() * Math.PI * 2;

    const cRand = Math.random();
    let color = "#10b981";
    let size = Math.random() * 2.1 + 0.9;

    if (cRand > 0.85) {
      color = "#ffffff";
      size = Math.random() * 2.3 + 1.0;
    } else if (cRand > 0.76) {
      color = "#f9a8d4";
      size = Math.random() * 2.5 + 1.2;
    } else if (cRand > 0.68) {
      color = "#fef08a";
      size = Math.random() * 2.5 + 1.2;
    } else if (cRand > 0.36) {
      color = "#34d399";
    } else if (cRand < 0.16) {
      color = "#047857";
    }

    videoTreeParticles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      z: (Math.random() - 0.5) * 350,
      targetY: y,
      r,
      angle,
      size,
      color,
      twinkleOffset: Math.random() * Math.PI * 2,
      burstVx: (Math.random() - 0.5) * 18,
      burstVy: (Math.random() - 0.5) * 18
    });
  }

  for (let i = 0; i < 450; i++) {
    const progress = i / 450;
    const y = topStarY + progress * treeH;
    const r = progress * maxR * 1.02;
    const spiralAngle = progress * Math.PI * 9;

    videoTreeParticles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      z: 0,
      targetY: y + (Math.random() - 0.5) * 5,
      r: r + (Math.random() - 0.5) * 6,
      angle: spiralAngle,
      size: Math.random() * 2.2 + 1.3,
      color: i % 3 === 0 ? "#fef08a" : "#ffffff",
      twinkleOffset: progress * 10,
      burstVx: (Math.random() - 0.5) * 18,
      burstVy: (Math.random() - 0.5) * 18
    });
  }
}

// Đàn bướm chấm bi phát sáng
const butterflies = Array.from({ length: 6 }, (_, i) => ({
  angle: (i / 6) * Math.PI * 2 + 0.4,
  radiusX: 110 + (i % 3) * 55,
  radiusY: 60 + (i % 2) * 45,
  offsetY: -20 + (i - 2.5) * 35,
  speed: (i % 2 === 0 ? 1 : -1) * (0.009 + Math.random() * 0.005),
  wingPhase: Math.random() * 10,
  scale: 0.85 + (i % 3) * 0.22,
  color: ["#f472b6", "#fde047", "#38bdf8", "#e879f9", "#fb923c", "#67e8f9"][i]
}));

function drawDottedButterfly(b, centerX, centerY) {
  b.angle += b.speed;
  b.wingPhase += 0.2;
  const mobileSpread = W < 520 ? Math.min(1, W / 440) : 1;
  const bx = centerX + Math.cos(b.angle) * b.radiusX * mobileSpread;
  const by = centerY + Math.sin(b.angle * 1.15) * b.radiusY + b.offsetY;
  const flap = 0.38 + Math.abs(Math.sin(b.wingPhase)) * 0.72;

  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(b.scale, b.scale);
  ctx.rotate(Math.sin(b.angle) * 0.32);
  ctx.fillStyle = b.color;
  ctx.shadowColor = b.color;
  ctx.shadowBlur = 12;

  for (let y = -9; y <= 9; y += 3) {
    ctx.beginPath();
    ctx.arc(0, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(-3, -12, 1, 0, Math.PI * 2);
  ctx.arc(3, -12, 1, 0, Math.PI * 2);
  ctx.fill();

  for (let side of [-1, 1]) {
    const upperDots = 16;
    for (let i = 0; i < upperDots; i++) {
      const t = (i / upperDots) * Math.PI * 2;
      const wx = side * (7 + Math.cos(t) * 11) * flap;
      const wy = -7 + Math.sin(t) * 9 - Math.cos(t) * 3;
      ctx.beginPath();
      ctx.arc(wx, wy, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(side * 8 * flap, -7, 1.4, 0, Math.PI * 2);
    ctx.arc(side * 12 * flap, -9, 1.1, 0, Math.PI * 2);
    ctx.fill();

    const lowerDots = 12;
    for (let i = 0; i < lowerDots; i++) {
      const t = (i / lowerDots) * Math.PI * 2;
      const wx = side * (6 + Math.cos(t) * 8) * flap;
      const wy = 7 + Math.sin(t) * 7;
      ctx.beginPath();
      ctx.arc(wx, wy, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ========================================================
// GIA ĐÌNH NGƯỜI TUYẾT (CON TO ĐỨNG CẠNH CON NHỎ, XOAY 3D)
// ========================================================
function drawSingleSpinningSnowman(x, groundY, time, scale, scarfColor, hatColor, hatType, phaseOffset) {
  const spinAngle = Math.sin(time * 2.1 + phaseOffset) * 0.55;
  const bounce = Math.abs(Math.sin(time * 3.4 + phaseOffset)) * (5 * scale);
  const lookShiftX = Math.sin(spinAngle) * 7.5;

  ctx.save();
  ctx.translate(x, groundY - bounce);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(time * 2.4 + phaseOffset) * 0.07);

  ctx.fillStyle = "rgba(100, 116, 139, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, (bounce / scale) + 2, 20, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  const waveL = Math.sin(time * 4.8 + phaseOffset) * 6;
  const waveR = -Math.sin(time * 4.8 + phaseOffset) * 6;
  ctx.beginPath();
  ctx.moveTo(-14, -34);
  ctx.lineTo(-28, -44 + waveL);
  ctx.moveTo(-23, -41 + waveL * 0.7);
  ctx.lineTo(-26, -48 + waveL);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(14, -34);
  ctx.lineTo(28, -44 + waveR);
  ctx.moveTo(23, -41 + waveR * 0.7);
  ctx.lineTo(26, -48 + waveR);
  ctx.stroke();

  const bodyGrad = ctx.createRadialGradient(-6, -22, 3, 0, -18, 21);
  bodyGrad.addColorStop(0, "#ffffff");
  bodyGrad.addColorStop(0.75, "#f1f5f9");
  bodyGrad.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, -18, 19.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(lookShiftX * 0.9, -23, 2.1, 0, Math.PI * 2);
  ctx.arc(lookShiftX * 0.9, -14, 2.1, 0, Math.PI * 2);
  ctx.fill();

  const headGrad = ctx.createRadialGradient(-4, -47, 2, 0, -44, 14.5);
  headGrad.addColorStop(0, "#ffffff");
  headGrad.addColorStop(0.8, "#f8fafc");
  headGrad.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, -44, 13.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = scarfColor;
  ctx.beginPath();
  ctx.roundRect(-12.5, -34.5, 25, 6, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(lookShiftX * 0.65 + 3, -31, 6, 14, 2.5);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(lookShiftX * 0.65 + 3, -18, 6, 2.5);

  ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
  ctx.beginPath();
  ctx.arc(lookShiftX - 7.5, -43.5, 2.4, 0, Math.PI * 2);
  ctx.arc(lookShiftX + 7.5, -43.5, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(lookShiftX - 4.5, -47, 1.8, 0, Math.PI * 2);
  ctx.arc(lookShiftX + 4.5, -47, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.moveTo(lookShiftX, -44.8);
  ctx.lineTo(lookShiftX + Math.sin(spinAngle) * 11, -43.2);
  ctx.lineTo(lookShiftX, -41.5);
  ctx.closePath();
  ctx.fill();

  if (hatType === "tophat") {
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(-14, -57, 28, 3.5, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-9, -71, 18, 15, 2);
    ctx.fill();
    ctx.fillStyle = scarfColor;
    ctx.fillRect(-9, -60, 18, 3);
  } else {
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.moveTo(-11.5, -54);
    ctx.lineTo(11.5, -54);
    ctx.lineTo(lookShiftX * 0.5 + 2, -69);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(-12.5, -56.5, 25, 4.2, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lookShiftX * 0.5 + 2, -70, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawDancingSnowmen(cx, groundTopY) {
  const time = Date.now() * 0.001;
  const isMobile = W < 520;
  const spread = isMobile ? Math.min(W * 0.35, 126) : Math.min(W * 0.36, 175);
  const babyOffset = isMobile ? 27 : 42;
  const sizeFactor = isMobile ? 0.76 : 1.0;

  drawSingleSpinningSnowman(cx - spread, groundTopY + 3, time, 1.15 * sizeFactor, "#ef4444", "#dc2626", "tophat", 0);
  drawSingleSpinningSnowman(cx - spread + babyOffset, groundTopY + 4, time, 0.72 * sizeFactor, "#f59e0b", "#d97706", "santa", 1.2);

  drawSingleSpinningSnowman(cx + spread, groundTopY + 3, time, 1.12 * sizeFactor, "#0ea5e9", "#0284c7", "tophat", 2.1);
  drawSingleSpinningSnowman(cx + spread - babyOffset, groundTopY + 4, time, 0.70 * sizeFactor, "#ec4899", "#db2777", "santa", 3.3);
}

// ========================================================
// ÔNG GIÀ NOEL & ĐÀN TUẦN LỘC GIẢI PHẪU CHÂN THỰC
// ========================================================
function drawRealisticReindeer(x, y, phase, isRudolph, scale = 1, isFar = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bodyPitch = Math.sin(phase) * 0.14;
  ctx.rotate(bodyPitch);
  if (isFar) ctx.globalAlpha = 0.82;

  const f1 = Math.sin(phase);
  const f2 = Math.sin(phase + 0.85);
  const b1 = Math.sin(phase + Math.PI * 0.85);
  const b2 = Math.sin(phase + Math.PI * 1.15);

  function drawLeg(hipX, hipY, swing, color, isHind) {
    const thighLen = 11;
    const shinLen = 11;
    const a1 = isHind ? -0.35 + swing * 0.75 : 0.35 + swing * 0.85;
    const kneeX = hipX + Math.sin(a1) * thighLen;
    const kneeY = hipY + Math.cos(a1) * thighLen;

    const a2 = isHind ? a1 + 0.55 - Math.max(0, swing) * 0.6 : a1 - 0.45 - Math.max(0, -swing) * 0.8;
    const hoofX = kneeX + Math.sin(a2) * shinLen;
    const hoofY = kneeY + Math.cos(a2) * shinLen;

    ctx.strokeStyle = color;
    ctx.lineWidth = isHind ? 3.4 : 2.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(hoofX, hoofY);
    ctx.stroke();

    ctx.fillStyle = "#1c1917";
    ctx.beginPath();
    ctx.ellipse(hoofX + 0.8, hoofY + 0.5, 2.2, 1.5, a2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawLeg(-14, 3, b2, "#451a03", true);
  drawLeg(12, 2, f2, "#451a03", false);

  const coatGrad = ctx.createLinearGradient(0, -12, 0, 10);
  coatGrad.addColorStop(0, "#451a03");
  coatGrad.addColorStop(0.45, "#92400e");
  coatGrad.addColorStop(0.82, "#b45309");
  coatGrad.addColorStop(1, "#fef3c7");
  ctx.fillStyle = coatGrad;

  ctx.beginPath();
  ctx.moveTo(-18, -3);
  ctx.bezierCurveTo(-12, -10, -2, -8, 6, -7);
  ctx.bezierCurveTo(13, -7, 18, -3, 17, 4);
  ctx.bezierCurveTo(14, 9, 5, 9, -2, 7);
  ctx.bezierCurveTo(-9, 6, -15, 8, -19, 3);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(254, 249, 195, 0.45)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.bezierCurveTo(-10, -9.5, 0, -8, 9, -6.5);
  ctx.stroke();

  ctx.fillStyle = "#fef9c3";
  ctx.beginPath();
  ctx.moveTo(-18, -3);
  ctx.quadraticCurveTo(-24, -7, -21, -1);
  ctx.quadraticCurveTo(-19, 1, -18, -3);
  ctx.fill();

  drawLeg(-13, 3, b1, "#92400e", true);
  drawLeg(12, 2, f1, "#92400e", false);

  const neckGrad = ctx.createLinearGradient(8, -18, 20, 4);
  neckGrad.addColorStop(0, "#78350f");
  neckGrad.addColorStop(1, "#b45309");
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(8, -5);
  ctx.quadraticCurveTo(12, -14, 17, -20);
  ctx.lineTo(23, -16);
  ctx.quadraticCurveTo(21, -6, 17, 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.moveTo(17, -12);
  ctx.quadraticCurveTo(22, -5, 17, 4);
  ctx.quadraticCurveTo(14, -3, 17, -12);
  ctx.fill();

  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(10, -7);
  ctx.quadraticCurveTo(15, -3, 18, 1);
  ctx.stroke();

  ctx.fillStyle = "#facc15";
  ctx.shadowColor = "#fde047";
  ctx.shadowBlur = 6;
  [
    [12, -5.5],
    [15, -2.8],
    [17.5, 0]
  ].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#92400e";
  ctx.beginPath();
  ctx.moveTo(16, -20);
  ctx.quadraticCurveTo(22, -22, 31, -17);
  ctx.quadraticCurveTo(32, -13, 27, -12);
  ctx.quadraticCurveTo(21, -11, 17, -15);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.ellipse(27.5, -14.5, 3.8, 2.3, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(25, -18.5);
  ctx.lineTo(24, -12.5);
  ctx.stroke();

  ctx.fillStyle = "#78350f";
  ctx.beginPath();
  ctx.ellipse(14.5, -20.5, 4.5, 2, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fda4af";
  ctx.beginPath();
  ctx.ellipse(14.5, -20.5, 2.8, 0.9, -0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#fef3c7";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(17, -21);
  ctx.bezierCurveTo(15, -28, 11, -33, 8, -37);
  ctx.moveTo(15.5, -25);
  ctx.quadraticCurveTo(19, -27, 21, -30);
  ctx.moveTo(13.5, -29);
  ctx.quadraticCurveTo(17, -31, 18.5, -35);
  ctx.moveTo(11.5, -33);
  ctx.lineTo(14, -37);
  ctx.moveTo(12, -31);
  ctx.lineTo(7, -33);
  ctx.stroke();

  ctx.fillStyle = "#090d16";
  ctx.beginPath();
  ctx.arc(21.5, -17.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(22, -18, 0.55, 0, Math.PI * 2);
  ctx.fill();

  if (isRudolph) {
    const noseGlow = ctx.createRadialGradient(31.5, -15.5, 1, 31.5, -15.5, 14);
    noseGlow.addColorStop(0, "rgba(239, 68, 68, 0.9)");
    noseGlow.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = noseGlow;
    ctx.beginPath();
    ctx.arc(31.5, -15.5, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(31.5, -15.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(30.8, -16.3, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#1c1917";
    ctx.beginPath();
    ctx.arc(31, -15.5, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSantaSleigh() {
  const time = Date.now() * 0.003;
  const isMobile = W < 520;
  const overallScale = isMobile ? Math.max(0.76, W / 450) : 1.65;

  santaX += isMobile ? 1.35 : 1.75;
  if (santaX > W + 340 * overallScale) {
    santaX = -240 * overallScale;
  }

  const baseY = isMobile ? Math.max(105, H * 0.16) : Math.max(115, H * 0.17);
  const santaY = baseY + Math.sin(santaX * 0.006) * (isMobile ? 10 : 18);
  const tilt = Math.cos(santaX * 0.006) * 0.09;

  if (Math.random() < 0.92) {
    santaMagicDust.push({
      x: santaX - 80 * overallScale + (Math.random() - 0.5) * 20,
      y: santaY + 12 * overallScale + (Math.random() - 0.5) * 14,
      vx: -Math.random() * 1.4 - 0.4,
      vy: (Math.random() - 0.5) * 0.8,
      size: Math.random() * 2.8 + 1.0,
      alpha: 1,
      color: Math.random() > 0.35 ? "#fde047" : "#ffffff"
    });
  }

  for (let i = santaMagicDust.length - 1; i >= 0; i--) {
    const d = santaMagicDust[i];
    d.x += d.vx;
    d.y += d.vy;
    d.alpha -= 0.015;
    if (d.alpha <= 0) {
      santaMagicDust.splice(i, 1);
    } else {
      ctx.save();
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = d.color;
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(santaX, santaY);
  ctx.scale(overallScale, overallScale);
  ctx.rotate(tilt);

  ctx.strokeStyle = "rgba(253, 224, 71, 0.78)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-14, -15);
  ctx.quadraticCurveTo(30, -3, 74, -12);
  ctx.quadraticCurveTo(125, -16, 186, -15);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-14, -15);
  ctx.quadraticCurveTo(32, -1, 78, -6);
  ctx.quadraticCurveTo(130, -10, 192, -9);
  ctx.stroke();

  const p1 = time * 3.8;
  const p2 = time * 3.8 + 1.1;
  const p3 = time * 3.8 + 2.2;

  drawRealisticReindeer(54, -13 + Math.sin(p3) * 3, p3, false, 0.86, true);
  drawRealisticReindeer(68, -6 + Math.sin(p1) * 3.5, p1, false, 0.96, false);

  drawRealisticReindeer(112, -15 + Math.sin(p1) * 3.5, p1, false, 0.88, true);
  drawRealisticReindeer(128, -8 + Math.sin(p2) * 4, p2, false, 0.98, false);

  drawRealisticReindeer(170, -17 + Math.sin(p2) * 3.5, p2, false, 0.90, true);
  drawRealisticReindeer(188, -9 + Math.sin(p3) * 4, p3, true, 1.04, false);

  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-80, 20);
  ctx.lineTo(-4, 20);
  ctx.quadraticCurveTo(15, 20, 20, 4);
  ctx.quadraticCurveTo(21, -4, 13, -4);
  ctx.stroke();

  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-79, 19);
  ctx.lineTo(-4, 19);
  ctx.quadraticCurveTo(14, 19, 19, 4);
  ctx.stroke();

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-64, 11);
  ctx.quadraticCurveTo(-68, 15, -66, 20);
  ctx.moveTo(-38, 11);
  ctx.lineTo(-38, 20);
  ctx.moveTo(-12, 11);
  ctx.quadraticCurveTo(-8, 15, -10, 20);
  ctx.stroke();

  const sackGrad = ctx.createRadialGradient(-60, -14, 4, -56, -9, 20);
  sackGrad.addColorStop(0, "#15803d");
  sackGrad.addColorStop(0.7, "#166534");
  sackGrad.addColorStop(1, "#052e16");
  ctx.fillStyle = sackGrad;
  ctx.beginPath();
  ctx.ellipse(-56, -9, 18, 15, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#facc15";
  ctx.fillRect(-68, -26, 12, 12);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(-63, -26, 2.5, 12);
  ctx.fillRect(-68, -21, 12, 2.5);

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-50, -20);
  ctx.lineTo(-47, -28);
  ctx.arc(-44, -28, 3, Math.PI, 0, false);
  ctx.stroke();

  ctx.fillStyle = "#450a0a";
  ctx.beginPath();
  ctx.moveTo(-74, -16);
  ctx.lineTo(-32, -5);
  ctx.lineTo(-12, -5);
  ctx.lineTo(10, -7);
  ctx.lineTo(4, 10);
  ctx.lineTo(-65, 10);
  ctx.closePath();
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(-42, -24, -14, 6);
  bodyGrad.addColorStop(0, "#7f1d1d");
  bodyGrad.addColorStop(0.45, "#dc2626");
  bodyGrad.addColorStop(1, "#ef4444");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-40, -6);
  ctx.quadraticCurveTo(-41, -21, -29, -24);
  ctx.quadraticCurveTo(-19, -24, -17, -14);
  ctx.lineTo(-15, -3);
  ctx.lineTo(-40, -3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.roundRect(-22, -23, 4.5, 19, 2.2);
  ctx.fill();

  ctx.fillStyle = "#18181b";
  ctx.fillRect(-40, -11, 24, 4.2);
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-24.5, -11.6, 5.5, 5.4);

  const faceGrad = ctx.createRadialGradient(-22, -28, 1.5, -24, -27, 8);
  faceGrad.addColorStop(0, "#ffedd5");
  faceGrad.addColorStop(0.7, "#fed7aa");
  faceGrad.addColorStop(1, "#fdba74");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.arc(-24.5, -27.5, 6.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(244, 63, 94, 0.38)";
  ctx.beginPath();
  ctx.arc(-21.5, -26.5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.arc(-18.2, -27.2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(-20.8, -29.2, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22.8, -31.2);
  ctx.quadraticCurveTo(-21, -32, -19.2, -30.8);
  ctx.stroke();

  const beardWave = Math.sin(time * 5) * 1.2;
  ctx.fillStyle = "#f1f5f9";
  ctx.beginPath();
  ctx.moveTo(-29, -27);
  ctx.quadraticCurveTo(-31, -18, -26, -14 + beardWave);
  ctx.quadraticCurveTo(-22, -12, -18, -15 + beardWave);
  ctx.quadraticCurveTo(-16, -21, -18.5, -25.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-21.5, -22, 5.2, 0, Math.PI * 0.9);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-19.5, -25, 4.2, 1.7, 0.18, 0, Math.PI * 2);
  ctx.fill();

  const hatGrad = ctx.createLinearGradient(-32, -32, -20, -40);
  hatGrad.addColorStop(0, "#991b1b");
  hatGrad.addColorStop(1, "#ef4444");
  ctx.fillStyle = hatGrad;
  ctx.beginPath();
  ctx.moveTo(-32, -31);
  ctx.lineTo(-18, -31);
  ctx.bezierCurveTo(-21, -39, -31, -43, -42, -37 + beardWave);
  ctx.quadraticCurveTo(-37, -33, -32, -31);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(-33, -33, 16, 4.6, 2.3);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-43, -36.5 + beardWave, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 6.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-29, -19);
  ctx.quadraticCurveTo(-22, -14, -15, -15);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-16.5, -15, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.arc(-13.8, -15, 2.9, 0, Math.PI * 2);
  ctx.fill();

  const outerSleighGrad = ctx.createLinearGradient(-74, -16, 10, 13);
  outerSleighGrad.addColorStop(0, "#7f1d1d");
  outerSleighGrad.addColorStop(0.5, "#dc2626");
  outerSleighGrad.addColorStop(1, "#991b1b");
  ctx.fillStyle = outerSleighGrad;
  ctx.beginPath();
  ctx.moveTo(-74, -16);
  ctx.quadraticCurveTo(-74, 12, -50, 12);
  ctx.lineTo(-5, 12);
  ctx.quadraticCurveTo(11, 12, 11, -7);
  ctx.quadraticCurveTo(-2, -4, -12, -4);
  ctx.lineTo(-32, -4);
  ctx.quadraticCurveTo(-46, -18, -74, -16);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = "rgba(254, 240, 138, 0.75)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-60, 4);
  ctx.bezierCurveTo(-45, -1, -28, 8, -10, 3);
  ctx.stroke();

  const lanternGlow = ctx.createRadialGradient(11, -3, 1, 11, -3, 24);
  lanternGlow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
  lanternGlow.addColorStop(0.4, "rgba(253, 224, 71, 0.35)");
  lanternGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = lanternGlow;
  ctx.beginPath();
  ctx.arc(11, -3, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#451a03";
  ctx.fillRect(8.5, -8.5, 5, 2.2);
  ctx.fillStyle = "#fef9c3";
  ctx.beginPath();
  ctx.roundRect(9, -6.5, 4, 6, 1.5);
  ctx.fill();

  ctx.restore();
}

// Vẽ đồi tuyết gợn sóng 2 lớp dưới đáy
function drawSnowHills() {
  const baseH = 68;
  const topY = H - baseH;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, topY - 4);
  for (let x = 0; x <= W; x += 20) {
    const wave = Math.sin(x * 0.008) * 6 + Math.cos(x * 0.015) * 3;
    ctx.lineTo(x, topY - 4 + wave);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, topY);
  for (let x = 0; x <= W; x += 20) {
    const wave = Math.sin(x * 0.008 + 0.5) * 6 + Math.cos(x * 0.014) * 3;
    ctx.lineTo(x, topY + wave);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, topY, 0, H);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(1, "#e2e8f0");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

// Vẽ cụm hộp quà 3D dưới chân cây thông
function drawVideoGiftBoxes(cx, groundY) {
  ctx.save();

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.roundRect(cx - 56, groundY - 22, 26, 24, 3);
  ctx.fill();
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(cx - 45, groundY - 22, 4, 24);
  ctx.fillRect(cx - 56, groundY - 12, 26, 4);

  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.roundRect(cx - 32, groundY - 30, 34, 32, 4);
  ctx.fill();
  ctx.fillStyle = "#fde047";
  ctx.fillRect(cx - 17, groundY - 30, 5, 32);
  ctx.fillRect(cx - 32, groundY - 16, 34, 5);
  ctx.beginPath();
  ctx.arc(cx - 18, groundY - 32, 4, 0, Math.PI * 2);
  ctx.arc(cx - 11, groundY - 32, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.roundRect(cx + 2, groundY - 26, 30, 28, 3);
  ctx.fill();
  ctx.fillStyle = "#e11d48";
  ctx.fillRect(cx + 15, groundY - 26, 4, 28);
  ctx.fillRect(cx + 2, groundY - 14, 30, 4);

  ctx.fillStyle = "#f472b6";
  ctx.beginPath();
  ctx.roundRect(cx + 34, groundY - 18, 22, 20, 3);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(cx + 43, groundY - 18, 4, 20);
  ctx.fillRect(cx + 34, groundY - 10, 22, 4);

  ctx.restore();
}

// Vẽ ngôi sao 5 cánh xoay 3D trên đỉnh cây
function drawRotating3DStar(cx, cy, outerR, innerR, spinAngle) {
  const scaleX = 0.35 + 0.65 * Math.abs(Math.cos(spinAngle));
  let rot = (Math.PI / 2) * 3;
  const spikes = 5;
  const step = Math.PI / spikes;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, 1);
  ctx.beginPath();
  ctx.moveTo(0, -outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(Math.cos(rot) * innerR, Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = "#fef9c3";
  ctx.shadowColor = "#fde047";
  ctx.shadowBlur = 24;
  ctx.fill();
  ctx.restore();
}

// ========================================================
// 7. HÀM VẼ HỖ TRỢ CHO BƯỚC 1 & BƯỚC 2
// ========================================================
function drawSnowflakeShape(x, y, radius, angle, color, glow = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = glow ? 2 : 1;
  if (glow) {
    ctx.shadowColor = "#fde047";
    ctx.shadowBlur = 18;
  }
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.lineTo(-Math.cos(a) * radius, -Math.sin(a) * radius);
  }
  ctx.stroke();

  if (glow) {
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTopStar(cx, cy, outerR, innerR, fillColor = "#fef08a") {
  let rot = (Math.PI / 2) * 3;
  const spikes = 5;
  const step = Math.PI / spikes;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.shadowColor = "#fde047";
  ctx.shadowBlur = 22;
  ctx.fill();
  ctx.restore();
}

// ========================================================
// 8. SỰ KIỆN TƯƠNG TÁC CHUỘT / CẢM ỨNG
// ========================================================
canvas.addEventListener("pointerdown", (e) => {
  checkCatchFlake(e.clientX, e.clientY);
  if (appState === "GOLD_TREE") triggerGoldTreeOpen();
  if (appState === "VIDEO_TREE") {
    videoTreeBurst = true;
    setTimeout(() => {
      videoTreeBurst = false;
    }, 650);
  }
});

canvas.addEventListener("pointermove", (e) => {
  if (appState === "CATCH_SNOW") {
    checkCatchFlake(e.clientX, e.clientY);
  }
});

// ========================================================
// 9. VÒNG LẶP VẼ HIỆU ỨNG CANVAS
// ========================================================
function animateScene() {
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.beginPath();
  for (const f of snowFlakes) {
    f.y += f.vy;
    f.x += f.vx;
    if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
    ctx.moveTo(f.x, f.y);
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
  }
  ctx.fill();

  if (appState === "CATCH_SNOW") {
    const cx = W / 2;
    const cy = H * 0.48;

    magicFlakes.forEach((mf) => {
      mf.angle += mf.spin;
      if (!mf.caught) {
        mf.x += mf.vx;
        mf.y += mf.vy;
        if (mf.x < 50 || mf.x > W - 50) mf.vx *= -1;
        if (mf.y < 120 || mf.y > H - 90) mf.vy *= -1;

        const pulse = Math.sin(Date.now() * 0.005 + mf.id) * 4;
        ctx.save();
        ctx.beginPath();
        ctx.arc(mf.x, mf.y, 26 + pulse, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(253, 224, 71, 0.12)";
        ctx.fill();
        ctx.restore();

        drawSnowflakeShape(mf.x, mf.y, mf.size, mf.angle, "#fde047", true);
      } else {
        mf.x += (cx - mf.x) * 0.08;
        mf.y += (cy - mf.y) * 0.08;
        drawSnowflakeShape(mf.x, mf.y, mf.size * 0.8, mf.angle * 2, "#fef08a", true);
      }
    });

    for (let i = sparkTrails.length - 1; i >= 0; i--) {
      const s = sparkTrails[i];
      s.x += s.vx;
      s.y += s.vy;
      s.alpha -= 0.025;
      if (s.alpha <= 0) {
        sparkTrails.splice(i, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  if (appState === "GOLD_TREE") {
    const cx = W / 2;
    const cy = H * 0.50;
    goldTreeSpin += 0.012;
    const treeH = Math.min(H * 0.58, 430);
    const now = Date.now() * 0.004;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const p of goldTreeParticles) {
      if (!goldTreeExploding) {
        const a = p.angle + goldTreeSpin;
        const tx = Math.cos(a) * p.r;
        const tz = Math.sin(a) * p.r;
        p.x += (tx - p.x) * 0.075;
        p.y += (p.targetY - p.y) * 0.075;
        p.z += (tz - p.z) * 0.075;
      } else {
        p.x += p.vx;
        p.y += p.vy;
      }

      const scale = 420 / (420 + p.z);
      if (scale > 0) {
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        const twinkle = 0.55 + 0.45 * Math.sin(now + p.twinkleOffset);

        ctx.globalAlpha = twinkle;
        if (p.isSnowflake) {
          drawSnowflakeShape(sx, sy, p.size * scale, p.angle, p.color, false);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(sx, sy, p.size * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();

    if (!goldTreeExploding) {
      drawTopStar(cx, cy - treeH * 0.48, 17, 7.5, "#eab308");
    }
  }

  if (appState === "VIDEO_TREE") {
    const isMobile = W < 520;
    const cx = W / 2;
    const groundTopY = H - (isMobile ? 62 : 68);
    const topStarY = isMobile ? Math.max(110, H * 0.21) : Math.max(115, H * 0.19);
    const midY = (topStarY + groundTopY) / 2;
    videoTreeSpin += 0.013;
    const now = Date.now() * 0.005;

    // 1. Ông già Noel xuất hiện ngay lập tức khi chuyển sang màn kết
    drawSantaSleigh();

    // 2. Quầng sáng xanh ngọc dịu phía sau cây
    const glow = ctx.createRadialGradient(cx, midY, 15, cx, midY, (groundTopY - topStarY) * 0.62);
    glow.addColorStop(0, "rgba(16, 185, 129, 0.28)");
    glow.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 3. Đồi tuyết gợn sóng dưới đáy
    drawSnowHills();

    // 4. Gia đình người tuyết
    drawDancingSnowmen(cx, groundTopY);

    // 5. Cụm hộp quà 3D nằm trên mặt tuyết ngay chân cây
    if (!videoTreeBurst) {
      drawVideoGiftBoxes(cx, groundTopY + 4);
    }

    
    for (const p of videoTreeParticles) {
      if (!videoTreeBurst) {
        const a = p.angle + videoTreeSpin;
        const tx = cx + Math.cos(a) * p.r;
        const ty = p.targetY;
        const tz = Math.sin(a) * p.r;
        p.x += (tx - p.x) * 0.075;
        p.y += (ty - p.y) * 0.075;
        p.z += (tz - p.z) * 0.075;
      } else {
        p.x += p.burstVx;
        p.y += p.burstVy;
      }

      const scale = 420 / (420 + p.z);
      if (scale > 0) {
        const twinkle = 0.6 + 0.4 * Math.sin(now + p.twinkleOffset);
        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

  
    if (!videoTreeBurst) {
      drawRotating3DStar(cx, topStarY - 6, 17, 7.5, videoTreeSpin * 1.8);
    }

   
    butterflies.forEach((b) => drawDottedButterfly(b, cx, midY));
  }

  requestAnimationFrame(animateScene);
}
animateScene();

const letterScreen = document.getElementById("letter-screen");
const letterTitle = document.getElementById("letter-title");
const letterBody = document.getElementById("letter-body");
const openFinaleBtn = document.getElementById("open-finale-btn");
const finaleScreen = document.getElementById("finale-screen");

function openLetterScreen() {
  letterTitle.textContent = CONFIG.letterTitle;
  letterScreen.classList.add("active");
  let i = 0;
  letterBody.textContent = "";
  function typeStep() {
    if (i < CONFIG.letterBody.length) {
      letterBody.textContent += CONFIG.letterBody.charAt(i);
      i++;
      setTimeout(typeStep, 40);
    } else {
      openFinaleBtn.classList.add("show");
    }
  }
  typeStep();
}

openFinaleBtn.addEventListener("click", () => {
  letterScreen.classList.remove("active");
  appState = "VIDEO_TREE";
  document.body.classList.add("interactive-canvas");
  initVideoTree();
  finaleScreen.classList.add("active");
});