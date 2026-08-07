(function () {
  if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;
  var dot = document.getElementById("cursor-dot");
  if (!dot) return;
  document.body.classList.add("custom-cursor");

  var cv = document.createElement("canvas");
  cv.id = "cursor-trail";
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  var cctx = cv.getContext("2d");

  var W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener("resize", size);

  var mx = W / 2, my = H / 2;
  var lastX = mx, lastY = my;
  var INTERACTIVE = "a, button, [role=button], .btn, .card-hover, input, textarea, select, label, .project-thumb, .tech-chip";
  var ps = [];

  var TEAL = "45, 212, 191", EMERALD = "52, 211, 153";
  var RED = "255, 45, 85", BLUE = "76, 201, 240";

  window.addEventListener("mousemove", function (e) {
    mx = e.clientX;
    my = e.clientY;
    var dist = Math.sqrt((mx - lastX) * (mx - lastX) + (my - lastY) * (my - lastY));
    var n = Math.max(1, Math.min(5, Math.round(dist / 8)));
    for (var i = 0; i < n; i++) spawn(mx, my);
    lastX = mx;
    lastY = my;
  });

  function spawn(x, y) {
    var col = Math.random() < 0.55 ? TEAL : Math.random() < 0.5 ? RED : BLUE;
    var ang = Math.random() * Math.PI * 2;
    var sp = 12 + Math.random() * 46;
    ps.push({
      x: x + (Math.random() - 0.5) * 3,
      y: y + (Math.random() - 0.5) * 3,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp - 24,
      life: 0,
      max: 0.45 + Math.random() * 0.4,
      size: 1.1 + Math.random() * 1.8,
      col: col,
      glow: Math.random() < 0.35,
    });
    if (ps.length > 240) ps.splice(0, ps.length - 240);
  }

  document.addEventListener("mouseover", function (e) {
    if (e.target && e.target.closest && e.target.closest(INTERACTIVE)) {
      document.body.classList.add("cursor-hover");
      for (var i = 0; i < 10; i++) spawn(mx, my);
    }
  });
  document.addEventListener("mouseout", function (e) {
    var to = e.relatedTarget;
    var stillInside = to && to.closest && to.closest(INTERACTIVE);
    if (!stillInside) document.body.classList.remove("cursor-hover");
  });

  window.addEventListener("mousedown", function () {
    document.body.classList.add("cursor-click");
    for (var i = 0; i < 16; i++) spawn(mx, my);
  });
  window.addEventListener("mouseup", function () {
    document.body.classList.remove("cursor-click");
  });

  var hoverScale = 1;
  function drawGlitch() {
    var hov = document.body.classList.contains("cursor-hover") ? 1.5 : 1;
    hoverScale += (hov - hoverScale) * 0.2;
    var gx = mx, gy = my;
    var half = 4 * hoverScale;
    var jx = (Math.random() - 0.5) * 3;
    var jy = (Math.random() - 0.5) * 3;

    cctx.save();
    cctx.globalCompositeOperation = "lighter";
    var copies = [
      [TEAL, -2, 1],
      [RED, 2, -1],
      [BLUE, 0, 0],
    ];
    for (var i = 0; i < copies.length; i++) {
      var c = copies[i];
      cctx.fillStyle = "rgba(" + c[0] + ",0.9)";
      cctx.fillRect(gx + c[1] + jx - half, gy + c[2] + jy - half, half * 2, half * 2);
    }
    if (Math.random() < 0.55) {
      var off = (Math.random() - 0.5) * 14 * hoverScale;
      cctx.fillStyle = "rgba(45, 212, 191," + (0.12 + Math.random() * 0.2).toFixed(3) + ")";
      cctx.fillRect(gx - 20 * hoverScale, gy + off - 1, 40 * hoverScale, 2);
    }
    if (Math.random() < 0.06) {
      cctx.fillStyle = "rgba(255, 45, 85,0.28)";
      cctx.fillRect(gx + (Math.random() - 0.5) * 22 - 14, gy - 6, 28, 12);
    }
    if (Math.random() < 0.04) {
      cctx.fillStyle = "rgba(76, 201, 240,0.3)";
      cctx.fillRect(gx - 16, gy + (Math.random() - 0.5) * 24 - 1, 32, 2);
    }
    cctx.restore();
  }

  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    cctx.clearRect(0, 0, W, H);
    for (var i = ps.length - 1; i >= 0; i--) {
      var p = ps[i];
      p.life += dt;
      if (p.life >= p.max) { ps.splice(i, 1); continue; }
      p.vx *= 1 - 1.8 * dt;
      p.vy = p.vy * (1 - 1.8 * dt) - 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      var a = Math.max(0, 1 - p.life / p.max);
      var s = p.size * (0.5 + a * 0.5);
      if (p.glow) {
        var g = cctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 5);
        g.addColorStop(0, "rgba(" + p.col + "," + (a * 0.6).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + p.col + ",0)");
        cctx.fillStyle = g;
        cctx.fillRect(p.x - s * 5, p.y - s * 5, s * 10, s * 10);
      }
      cctx.fillStyle = "rgba(" + p.col + "," + a.toFixed(3) + ")";
      cctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
    drawGlitch();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
