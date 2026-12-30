/* =========================================================
   闲趣 · 草船借箭
   assets/js/game-arrows.js
   ---------------------------------------------------------
   雾锁长江。把草船挪到箭落处，借满 20 支算成事；
   被火矢命中 3 次，或 60 秒到期未借够，船就退回来。
   逻辑坐标 880×560。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("arrowsGame");
  if (!host) return;

  var W = 880;
  var H = 560;
  var LIMIT = 60;
  var NEED = 20;

  host.innerHTML =
    '<div class="g-hud">' +
    '  <span>借到 <b data-ref="got">0</b>/' + NEED + " 支</span>" +
    '  <span class="g-hud-right">' +
    '    <span>船损</span><span class="g-lives" data-ref="lives"></span>' +
    '    <span>时间 <b class="g-hud-time" data-ref="time">60</b>s</span>' +
    '    <button type="button" class="g-btn g-btn-ghost" data-ref="restart">重开</button>' +
    "  </span>" +
    "</div>" +
    '<div class="game-canvas-wrap">' +
    '  <canvas class="g-canvas" data-ref="canvas" width="' + W + '" height="' + H + '" aria-label="草船借箭小游戏画布"></canvas>' +
    '  <div class="g-overlay" data-ref="overlay">' +
    '    <div class="g-overlay-inner" data-ref="overlayInner"></div>' +
    "  </div>" +
    "</div>";

  var ref = {};
  Array.prototype.forEach.call(host.querySelectorAll("[data-ref]"), function (el) {
    ref[el.getAttribute("data-ref")] = el;
  });

  var canvas = ref.canvas;
  var ctx = canvas.getContext("2d");
  if (!ctx) {
    host.innerHTML = '<p class="passport-hint">当前浏览器不支持 canvas，这个小游戏跑不起来。</p>';
    return;
  }

  var state = {
    running: false,
    over: false,
    time: LIMIT,
    got: 0,
    lives: 3,
    arrows: [],
    boatX: W / 2,
    targetX: W / 2,
    spawnIn: 500,
    last: 0,
    wave: 0,
    flash: 0
  };

  var BOAT_Y = H - 96;

  function renderLives() {
    var html = "";
    for (var i = 0; i < 3; i++) {
      html += '<i class="' + (i < state.lives ? "is-on" : "") + '"></i>';
    }
    ref.lives.innerHTML = html;
  }

  /* ---------- 交互 ---------- */
  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    return Math.max(70, Math.min(W - 70, (cx / rect.width) * W));
  }

  canvas.addEventListener("pointermove", function (e) {
    e.preventDefault();
    state.targetX = pointerX(e);
  });
  canvas.addEventListener("pointerdown", function (e) {
    state.targetX = pointerX(e);
  });
  canvas.addEventListener("touchmove", function (e) {
    if (state.running) e.preventDefault();
  }, { passive: false });

  window.addEventListener("keydown", function (e) {
    if (!state.running) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      state.targetX = Math.max(70, state.targetX - 46);
      e.preventDefault();
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      state.targetX = Math.min(W - 70, state.targetX + 46);
      e.preventDefault();
    }
  });

  ref.restart.addEventListener("click", reset);

  /* ---------- 遮罩 ---------- */
  function showStart() {
    ref.overlay.hidden = false;
    ref.overlayInner.innerHTML =
      "<h4>雾里有箭</h4>" +
      "<p>移动草船，接住落下的箭。躲开带火的那种。<br />借满 " + NEED + " 支就算成事。</p>" +
      '<div class="g-overlay-actions"><button type="button" class="g-btn g-btn-solid" data-act="go">开船</button></div>';
    ref.overlayInner.querySelector('[data-act="go"]').addEventListener("click", begin);
  }

  function showEnd(win) {
    state.running = false;
    state.over = true;
    ref.overlay.hidden = false;
    ref.overlayInner.innerHTML =
      "<h4>" + (win ? "箭借到了" : "雾太大，先退回去") + "</h4>" +
      "<p>这一趟借到 <strong>" + state.got + "</strong> 支箭" +
      (win ? "，船身一支箭都没少。" : "，还差 " + Math.max(0, NEED - state.got) + " 支。") + "</p>" +
      '<div class="g-overlay-actions">' +
      '<button type="button" class="g-btn g-btn-solid" data-act="again">再来一趟</button>' +
      '<a class="g-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="spot.html?id=chibi">去赤壁看看</a>' +
      "</div>";
    ref.overlayInner.querySelector('[data-act="again"]').addEventListener("click", reset);
  }

  function reset() {
    state.running = false;
    state.over = false;
    state.time = LIMIT;
    state.got = 0;
    state.lives = 3;
    state.arrows = [];
    state.boatX = W / 2;
    state.targetX = W / 2;
    state.spawnIn = 520;
    state.flash = 0;
    ref.got.textContent = "0";
    ref.time.textContent = String(LIMIT);
    renderLives();
    draw();
    showStart();
  }

  function begin() {
    if (state.running) return;
    state.over = false;
    state.time = LIMIT;
    state.got = 0;
    state.lives = 3;
    state.arrows = [];
    state.spawnIn = 420;
    state.running = true;
    state.last = 0;
    ref.overlay.hidden = true;
    ref.got.textContent = "0";
    renderLives();
    window.requestAnimationFrame(loop);
  }

  /* ---------- 生成 ---------- */
  function spawn() {
    var fire = Math.random() < 0.2;
    state.arrows.push({
      x: 60 + Math.random() * (W - 120),
      y: -24,
      vy: 230 + Math.random() * 130 + (LIMIT - state.time) * 3.2,
      vx: (Math.random() - 0.5) * 46,
      ang: Math.PI / 2,
      fire: fire,
      dead: false
    });
  }

  /* ---------- 循环 ---------- */
  function loop(ts) {
    if (!state.running) return;
    if (!state.last) state.last = ts;
    var dt = Math.min(0.05, (ts - state.last) / 1000);
    state.last = ts;
    update(dt);
    draw();
    if (state.running) window.requestAnimationFrame(loop);
  }

  function update(dt) {
    state.time -= dt;
    if (state.time <= 0) {
      state.time = 0;
      ref.time.textContent = "0";
      showEnd(false);
      draw();
      return;
    }
    ref.time.textContent = String(Math.ceil(state.time));
    state.wave += dt;

    state.boatX += (state.targetX - state.boatX) * Math.min(1, dt * 15);

    state.spawnIn -= dt * 1000;
    if (state.spawnIn <= 0) {
      spawn();
      var p = 1 - state.time / LIMIT;
      state.spawnIn = 430 - p * 210 + Math.random() * 150;
    }

    var halfW = 74;

    for (var i = 0; i < state.arrows.length; i++) {
      var a = state.arrows[i];
      a.y += a.vy * dt;
      a.x += a.vx * dt;
      a.ang = Math.atan2(a.vy, a.vx) + Math.PI / 2;

      if (!a.dead && a.y > BOAT_Y - 34 && a.y < BOAT_Y + 18) {
        if (Math.abs(a.x - state.boatX) < halfW) {
          a.dead = true;
          if (a.fire) {
            state.lives -= 1;
            state.flash = 0.55;
            renderLives();
            if (state.lives <= 0) {
              showEnd(false);
              return;
            }
          } else {
            state.got += 1;
            ref.got.textContent = state.got;
            if (state.got >= NEED) {
              showEnd(true);
              return;
            }
          }
        }
      }

      if (a.y > H + 30) a.dead = true;
    }

    state.arrows = state.arrows.filter(function (a) {
      return !a.dead;
    });

    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.6);
  }

  /* ---------- 绘制 ---------- */
  function draw() {
    /* 天与水 */
    var sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    sky.addColorStop(0, "#243832");
    sky.addColorStop(1, "#152520");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    var water = ctx.createLinearGradient(0, H * 0.55, 0, H);
    water.addColorStop(0, "#12403c");
    water.addColorStop(0.5, "#0c2622");
    water.addColorStop(1, "#07130f");
    ctx.fillStyle = water;
    ctx.fillRect(0, H * 0.55, W, H * 0.45);

    /* 江面反射的一点天光 */
    var glow = ctx.createRadialGradient(W * 0.66, H * 0.5, 20, W * 0.66, H * 0.5, 420);
    glow.addColorStop(0, "rgba(230,178,95,0.16)");
    glow.addColorStop(0.5, "rgba(210,226,214,0.07)");
    glow.addColorStop(1, "rgba(210,226,214,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* 岸边远影 */
    ctx.fillStyle = "rgba(8,18,15,0.86)";
    ctx.beginPath();
    ctx.moveTo(0, H * 0.58);
    ctx.quadraticCurveTo(W * 0.16, H * 0.5, W * 0.34, H * 0.575);
    ctx.quadraticCurveTo(W * 0.5, H * 0.62, W * 0.62, H * 0.56);
    ctx.lineTo(W * 0.62, H * 0.62);
    ctx.lineTo(0, H * 0.62);
    ctx.closePath();
    ctx.fill();

    /* 水纹 */
    ctx.strokeStyle = "rgba(150,196,180,0.16)";
    ctx.lineWidth = 1;
    for (var r = 0; r < 9; r++) {
      var y = H * 0.62 + r * 22;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 16) {
        var yy = y + Math.sin(x / 70 + state.wave * (0.7 + r * 0.12) + r) * 2.4;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    /* 雾 */
    for (var m = 0; m < 3; m++) {
      var bandY = H * (0.3 + m * 0.13) + Math.sin(state.wave * 0.4 + m) * 12;
      var grad = ctx.createLinearGradient(0, bandY - 46, 0, bandY + 46);
      grad.addColorStop(0, "rgba(210,226,214,0)");
      grad.addColorStop(0.5, "rgba(210,226,214,0.09)");
      grad.addColorStop(1, "rgba(210,226,214,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, bandY - 46, W, 92);
    }

    /* 箭 */
    for (var i = 0; i < state.arrows.length; i++) {
      var a = state.arrows[i];
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.ang);
      if (a.fire) {
        ctx.shadowColor = "rgba(220,110,60,0.9)";
        ctx.shadowBlur = 16;
      }
      ctx.strokeStyle = a.fire ? "#f0a071" : "rgba(222,230,222,0.86)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 16);
      ctx.stroke();
      /* 箭头 */
      ctx.fillStyle = a.fire ? "#ffd9a8" : "#cfd8d2";
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-4.4, -15);
      ctx.lineTo(4.4, -15);
      ctx.closePath();
      ctx.fill();
      /* 羽尾 */
      ctx.strokeStyle = a.fire ? "rgba(240,140,90,0.8)" : "rgba(190,200,192,0.6)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5, 12);
      ctx.lineTo(0, 17);
      ctx.lineTo(5, 12);
      ctx.stroke();
      ctx.restore();
    }

    /* 草船 */
    drawBoat(state.boatX, BOAT_Y + Math.sin(state.wave * 1.6) * 2.6);

    /* 被火矢命中的闪光 */
    if (state.flash > 0) {
      ctx.fillStyle = "rgba(220,96,58," + (state.flash * 0.5).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    /* 时间告急 */
    if (state.running && state.time <= 10) {
      ctx.fillStyle = "rgba(200,73,47," + (0.06 + 0.05 * Math.sin(Date.now() / 200)).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawBoat(x, y) {
    ctx.save();
    ctx.translate(x, y);

    /* 船身 */
    ctx.beginPath();
    ctx.moveTo(-96, 0);
    ctx.quadraticCurveTo(-70, 34, 0, 36);
    ctx.quadraticCurveTo(70, 34, 96, 0);
    ctx.quadraticCurveTo(56, -10, 0, -12);
    ctx.quadraticCurveTo(-56, -10, -96, 0);
    ctx.closePath();
    ctx.fillStyle = "#2b2419";
    ctx.fill();
    ctx.strokeStyle = "rgba(201,166,102,0.55)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    /* 草束 */
    var bundles = [-58, -30, 0, 30, 58];
    for (var i = 0; i < bundles.length; i++) {
      var bx = bundles[i];
      var h = 26 + (Math.abs(i - 2) === 0 ? 12 : Math.abs(i - 2) === 1 ? 4 : -2);
      ctx.beginPath();
      ctx.moveTo(bx - 16, -10);
      ctx.quadraticCurveTo(bx - 13, -10 - h, bx, -12 - h);
      ctx.quadraticCurveTo(bx + 13, -10 - h, bx + 16, -10);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? "rgba(196,160,96,0.92)" : "rgba(176,140,80,0.92)";
      ctx.fill();
      /* 草纹 */
      ctx.strokeStyle = "rgba(120,92,48,0.5)";
      ctx.lineWidth = 1;
      for (var k = -8; k <= 8; k += 8) {
        ctx.beginPath();
        ctx.moveTo(bx + k, -12);
        ctx.lineTo(bx + k * 0.6, -12 - h + 4);
        ctx.stroke();
      }
    }

    /* 船头一盏灯 */
    var lamp = ctx.createRadialGradient(0, -46, 2, 0, -46, 96);
    lamp.addColorStop(0, "rgba(255,214,150,0.5)");
    lamp.addColorStop(0.4, "rgba(230,178,95,0.16)");
    lamp.addColorStop(1, "rgba(230,178,95,0)");
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.arc(0, -46, 96, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,226,170,0.9)";
    ctx.beginPath();
    ctx.arc(0, -46, 4.4, 0, Math.PI * 2);
    ctx.fill();

    /* 桅杆与小旗 */
    ctx.strokeStyle = "rgba(120,96,60,0.9)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -86);
    ctx.stroke();

    ctx.fillStyle = "rgba(200,73,47,0.8)";
    ctx.beginPath();
    ctx.moveTo(2, -84);
    ctx.lineTo(30, -76);
    ctx.lineTo(2, -66);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  reset();
})();
