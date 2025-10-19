document.addEventListener("DOMContentLoaded", () => {
  const mainContent = document.getElementById("main-content");

  // Khởi tạo các biến cho Canvas và hiệu ứng
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  let isFireworksRunning = false;
  let fireworks = [];
  let particles = [];
  let audio;

  // Khởi tạo audio
  audio = new Audio("snaptt.me-96063696.mp3");
  audio.loop = true;

  // Hàm khởi động pháo hoa (chỉ chạy một lần)
  function startFireworks() {
    if (!isFireworksRunning) {
      isFireworksRunning = true;
      draw();
      setInterval(createFirework, 1500);
    }
  }

  // Hàm xử lý phát nhạc khi người dùng tương tác
  function handleUserInteraction() {
    // Cố gắng phát nhạc
    audio.play().catch((e) => console.error("Lỗi phát nhạc:", e));

    // Khởi động các hiệu ứng, nếu chưa chạy
    startFireworks();

    // Gỡ bỏ trình lắng nghe sự kiện để tránh lặp lại
    document.body.removeEventListener("click", handleUserInteraction);
    document.body.removeEventListener("touchend", handleUserInteraction);

    // Xóa thông báo nếu có
    const clickPrompt = document.getElementById("click-prompt");
    if (clickPrompt) {
      clickPrompt.remove();
    }
  }

  // Ẩn nội dung chính ban đầu
  mainContent.style.opacity = "0";

  // Hiển thị nội dung chính và khởi động pháo hoa sau 2 giây
  setTimeout(() => {
    // Hiển thị nội dung
    mainContent.style.opacity = "1";

    // BẮT ĐẦU PHÁO HOA NGAY SAU DELAY 2S
    startFireworks();

    // Thử phát nhạc lần đầu tiên (có thể bị chặn)
    audio.play().catch((e) => {
      // Nếu bị chặn, hiển thị thông báo và lắng nghe tương tác người dùng
      const clickPrompt = document.createElement("div");
      clickPrompt.id = "click-prompt";
      clickPrompt.innerHTML = "👉 Nhấn vào bất kỳ đâu để bật nhạc! 🎶";
      clickPrompt.style.cssText =
        "position: fixed; top: 10px; left: 50%; transform: translateX(-50%); color: #fff; background: rgba(0, 0, 0, 0.7); padding: 10px 20px; border-radius: 10px; cursor: pointer; z-index: 1000; font-family: Arial; user-select: none;";
      document.body.appendChild(clickPrompt);

      // Gắn sự kiện lắng nghe cho cả click chuột và chạm màn hình (di động)
      document.body.addEventListener("click", handleUserInteraction);
      document.body.addEventListener("touchend", handleUserInteraction);
    });
  }, 2000); // 2000ms = 2 giây

  // -------------------------------------
  // FIREWORKS LOGIC (GIỮ NGUYÊN)
  // -------------------------------------

  // Particle class
  class Particle {
    constructor(x, y, hue) {
      this.x = x;
      this.y = y;
      this.hue = hue;
      this.size = Math.random() * 4 + 1;
      this.speed = Math.random() * 10 + 2;
      this.angle = Math.random() * Math.PI * 2;
      this.vx = Math.cos(this.angle) * this.speed;
      this.vy = Math.sin(this.angle) * this.speed;
      this.alpha = 1;
      this.friction = 0.98;
      this.gravity = 0.1;
    }

    update() {
      this.vx *= this.friction;
      this.vy *= this.friction;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= 0.02;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${this.hue}, 100%, 50%)`;
      ctx.fill();
      ctx.restore();
    }
  }

  // Firework class
  class Firework {
    constructor(x, y) {
      this.x = x;
      this.y = canvas.height;
      this.targetX = x;
      this.targetY = y;
      this.speed = 5;
      this.angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
      this.vx = Math.cos(this.angle) * this.speed;
      this.vy = Math.sin(this.angle) * this.speed;
      this.exploded = false;
      this.hue = Math.random() * 360;
    }

    update() {
      if (!this.exploded) {
        this.x += this.vx;
        this.y += this.vy;

        // Kiểm tra xem đã đến đích chưa
        if (this.y < this.targetY || (this.vy > 0 && this.y > this.targetY)) {
          this.exploded = true;
          this.explode();
        }
      }
    }

    draw() {
      if (!this.exploded) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${this.hue}, 100%, 50%)`;
        ctx.fill();
      }
    }

    explode() {
      const particleCount = 100;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(this.x, this.y, this.hue));
      }
    }
  }

  // Hàm tạo pháo hoa ngẫu nhiên
  function createFirework() {
    const x = Math.random() * canvas.width;
    const y = Math.random() * (canvas.height / 2) + 50;
    fireworks.push(new Firework(x, y));
  }

  // Hàm vẽ chính (Vòng lặp animation)
  function draw() {
    // Tạo hiệu ứng vệt sáng (trail) cho pháo hoa
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Cập nhật và vẽ pháo hoa
    for (let i = fireworks.length - 1; i >= 0; i--) {
      fireworks[i].update();
      fireworks[i].draw();
      if (fireworks[i].exploded) {
        fireworks.splice(i, 1);
      }
    }

    // Cập nhật và vẽ hạt pháo hoa
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].alpha <= 0.05) {
        particles.splice(i, 1);
      }
    }

    // Lặp lại vòng lặp
    requestAnimationFrame(draw);
  }
});
