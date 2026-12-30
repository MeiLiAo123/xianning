/* =========================================================
   闲趣 · 桂花收集
   assets/js/game-catch.js
   ---------------------------------------------------------
   45 秒内用竹篮接落下的桂花（+10）、金桂（+30），躲开雨点（-5）。
   连捡不断会升倍率，最高 3 倍。
   逻辑坐标固定 880×520，画布按容器宽度等比缩放。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("catchGame");
  if (!host) return;

  var W = 880;
  var H = 520;
  var DURATION = 45;

  host.innerHTML =
    '<div class="g-hud">' +
    '  <span>时间 <b class="g-hud-time" data-ref="time">45</b>s</span>' +
    '  <span>桂花 <b data-ref="score">0</b></span>' +
    '  <span>倍率 <b data-ref="combo">×1</b></span>' +
    '  <span class="g-hud-right">' +
    '    <span>最佳 <b data-ref="best">0</b></span>' +
    '    <button type="button" class="g-btn g-btn-ghost" data-ref="restart">重开</button>' +
    "  </span>" +
    "</div>" +
    '<div class="game-canvas-wrap">' +
    '  <canvas class="g-canvas" data-ref="canvas" width="' + W + '" height="' + H + '" aria-label="桂花收集小游戏画布"></canvas>' +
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

  var BEST_KEY = "xn_game_catch_best";

  function getBest() {
    try {
      return parseInt(window.localStorage.getItem(BEST_KEY) || "0", 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function setBest(v) {
    try {
      var old = getBest();
      if (v > old) window.localStorage.setItem(BEST_KEY, String(v));
      return Math.max(old, v);
    } catch (e) {
      return v;
    }
  }

  /* ---------- 状态 ---------- */
  var state = {
    running: false,
    over: false,
    time: DURATION,
    score: 0,
    combo: 0,
    mult: 1,
    spawnIn: 380,
    items: [],
    basketX: W / 2,
    targetX: W / 2,
    last: 0,
    flash: 0,
    flashColor: "rgba(230,178,95,0.5)",
    petals: []
  };

  ref.best.textContent = getBest();

  /* 背景飘落的静态花瓣，纯装饰 */
  for (var i = 0; i < 26; i++) {
    state.petals.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.2 + Math.random() * 2.2,
      v: 8 + Math.random() * 18,
      a: 0.1 + Math.random() * 0.22
    });
  }

  /* ---------- 交互 ---------- */
  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    return Math.max(60, Math.min(W - 60, (cx / rect.width) * W));
  }

  canvas.addEventListener("pointermove", function (e) {
    e.preventDefault();
    state.targetX = pointerX(e);
  });
  canvas.addEventListener("touchmove", function (e) {
    if (state.running) e.preventDefault();
  }, { passive: false });
  canvas.addEventListener("pointerdown", function (e) {
    state.targetX = pointerX(e);
    if (state.over) return;
  });

  window.addEventListener("keydown", function (e) {
    if (!state.running) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      state.targetX = Math.max(60, state.targetX - 42);
      e.preventDefault();
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      state.targetX = Math.min(W - 60, state.targetX + 42);
      e.preventDefault();
    }
  });

  ref.restart.addEventListener("click", function () {
    reset();
  });

  /* ---------- 遮罩 ---------- */
  function showStart() {
    ref.overlay.hidden = false;
    ref.overlayInner.innerHTML =
      "<h4>一篮桂花，四十五秒</h4>" +
      "<p>移动鼠标或手指控制竹篮，接住落下的桂花。<br />金桂更值钱，雨点会扣分。</p>" +
      '<div class="g-overlay-actions"><button type="button" class="g-btn g-btn-solid" data-act="go">开始</button></div>';
    ref.overlayInner.querySelector('[data-act="go"]').addEventListener("click", function () {
      begin();
    });
  }

  function showEnd() {
    state.over = true;
    state.running = false;
    var best = setBest(state.score);
    ref.best.textContent = best;
    ref.overlay.hidden = false;

    var judge =
      state.score >= 700 ? "满城桂花都是你的" : state.score >= 420 ? "一篮秋色" : state.score >= 200 ? "手还挺稳" : "桂花落了一地";

    ref.overlayInner.innerHTML =
      "<h4>" + state.score + " 分</h4>" +
      "<p>判定 <strong>" + judge + "</strong><br />历史最佳 " + best + " 分</p>" +
      '<div class="g-overlay-actions">' +
      '<button type="button" class="g-btn g-btn-solid" data-act="again">再玩一次</button>' +
      '<a class="g-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="index.html#about">看看桂花城</a>' +
      "</div>";

    ref.overlayInner.querySelector('[data-act="again"]').addEventListener("click", function () {
      reset();
    });
  }

  function reset() {
    state.running = false;
    state.over = false;
    state.time = DURATION;
    state.score = 0;
    state.combo = 0;
    state.mult = 1;
    state.spawnIn = 380;
    state.items = [];
    state.basketX = W / 2;
    state.targetX = W / 2;
    ref.time.textContent = DURATION;
    ref.score.textContent = "0";
    ref.combo.textContent = "×1";
    ref.time.className = "g-hud-time";
    draw();
    showStart();
  }

  function begin() {
    if (state.running) return;
    state.over = false;
    state.time = DURATION;
    state.score = 0;
    state.combo = 0;
    state.mult = 1;
    state.items = [];
    state.spawnIn = 300;
    state.running = true;
    ref.overlay.hidden = true;
    ref.score.textContent = "0";
    ref.combo.textContent = "×1";
    state.last = 0;
    window.requestAnimationFrame(loop);
  }

  /* ---------- 生成 ---------- */
  function spawn() {
    var r = Math.random();
    var type = r < 0.72 ? "flower" : r < 0.86 ? "gold" : "rain";
    state.items.push({
      x: 50 + Math.random() * (W - 100),
      y: -20,
      vy: 90 + Math.random() * 90 + (DURATION - state.time) * 2.4,
      swing: Math.random() * Math.PI * 2,
      swingSpeed: 1.2 + Math.random() * 1.4,
      amp: type === "rain" ? 0 : 10 + Math.random() * 16,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 2.6,
      type: type,
      dead: false
    });
  }

  /* ---------- 主循环 ---------- */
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
      showEnd();
      draw();
      return;
    }
    ref.time.textContent = String(Math.ceil(state.time));

    /* 篮子缓动 */
    state.basketX += (state.targetX - state.basketX) * Math.min(1, dt * 14);

    /* 生成 */
    state.spawnIn -= dt * 1000;
    if (state.spawnIn <= 0) {
      spawn();
      var pressure = 1 - state.time / DURATION;
      state.spawnIn = 420 - pressure * 190 + Math.random() * 120;
    }

    var basketY = H - 74;
    var halfW = 62;

    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      it.y += it.vy * dt;
      it.swing += it.swingSpeed * dt;
      it.rot += it.rotSpeed * dt;

      /* 接住判定 */
      if (!it.dead && it.y > basketY - 12 && it.y < basketY + 34) {
        var ix = it.x + Math.sin(it.swing) * it.amp;
        if (Math.abs(ix - state.basketX) < halfW) {
          it.dead = true;
          if (it.type === "rain") {
            state.combo = 0;
            state.mult = 1;
            state.score = Math.max(0, state.score - 5);
            state.flash = 0.5;
            state.flashColor = "rgba(120,170,200,0.55)";
          } else {
            state.combo += 1;
            state.mult = state.combo >= 15 ? 3 : state.combo >= 6 ? 2 : 1;
            state.score += (it.type === "gold" ? 30 : 10) * state.mult;
            state.flash = 0.4;
            state.flashColor = "rgba(230,178,95,0.55)";
          }
          ref.score.textContent = state.score;
          ref.combo.textContent = "×" + state.mult;
        }
      }

      if (it.y > H + 40) it.dead = true;
    }

    /* 漏接清连击 */
    state.items = state.items.filter(function (it) {
      return !it.dead;
    });

    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.8);

    /* 背景花瓣 */
    for (var p = 0; p < state.petals.length; p++) {
      var pe = state.petals[p];
      pe.y += pe.v * dt;
      pe.x += Math.sin((pe.y + pe.r * 30) / 60) * 6 * dt;
      if (pe.y > H + 6) {
        pe.y = -6;
        pe.x = Math.random() * W;
      }
    }
  }

  /* ---------- 绘制 ---------- */
  function drawFlower(x, y, r, rot, gold) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = gold ? "#f8dc9e" : "#e6b25f";
    for (var i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.62, r * 0.46, r * 0.74, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.fillStyle = gold ? "#fff4d2" : "#f3d9a4";
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    /* 背景 */
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#122a20");
    g.addColorStop(0.42, "#122e23");
    g.addColorStop(0.78, "#0d2119");
    g.addColorStop(1, "#08140e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* 天边一点暖光（桂花的秋色） */
    var warm = ctx.createRadialGradient(W * 0.2, H * 0.62, 10, W * 0.2, H * 0.62, 380);
    warm.addColorStop(0, "rgba(230,178,95,0.20)");
    warm.addColorStop(1, "rgba(230,178,95,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, W, H);

    /* 月 */
    var moonX = W * 0.8;
    var moonY = H * 0.16;
    var halo = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 92);
    halo.addColorStop(0, "rgba(247,241,230,0.5)");
    halo.addColorStop(0.35, "rgba(247,241,230,0.12)");
    halo.addColorStop(1, "rgba(247,241,230,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(247,241,230,0.72)";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
    ctx.fill();

    /* 远山 */
    ctx.fillStyle = "rgba(79,138,114,0.26)";
    ctx.beginPath();
    ctx.moveTo(0, H - 150);
    ctx.quadraticCurveTo(W * 0.22, H - 250, W * 0.46, H - 160);
    ctx.quadraticCurveTo(W * 0.7, H - 80, W, H - 190);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(10,24,18,0.9)";
    ctx.beginPath();
    ctx.moveTo(0, H - 96);
    ctx.quadraticCurveTo(W * 0.3, H - 150, W * 0.62, H - 104);
    ctx.quadraticCurveTo(W * 0.86, H - 70, W, H - 110);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    /* 装饰花瓣 */
    for (var p = 0; p < state.petals.length; p++) {
      var pe = state.petals[p];
      ctx.globalAlpha = pe.a;
      ctx.fillStyle = "#e6b25f";
      ctx.beginPath();
      ctx.arc(pe.x, pe.y, pe.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* 落下的物件 */
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var x = it.x + Math.sin(it.swing) * it.amp;
      if (it.type === "rain") {
        ctx.strokeStyle = "rgba(150,190,215,0.75)";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, it.y - 9);
        ctx.lineTo(x + 2, it.y + 9);
        ctx.stroke();
      } else {
        drawFlower(x, it.y, it.type === "gold" ? 13 : 9, it.rot, it.type === "gold");
        if (it.type === "gold") {
          ctx.save();
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = "#ffdf9e";
          ctx.beginPath();
          ctx.arc(x, it.y, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    /* 竹篮 */
    var bx = state.basketX;
    var by = H - 74;
    ctx.save();
    ctx.strokeStyle = "rgba(214,183,120,0.92)";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 62, by - 6);
    ctx.lineTo(bx + 62, by - 6);
    ctx.lineTo(bx + 44, by + 30);
    ctx.lineTo(bx - 44, by + 30);
    ctx.closePath();
    ctx.fillStyle = "rgba(30,45,34,0.9)";
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(214,183,120,0.42)";
    ctx.lineWidth = 1.2;
    for (var k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(bx + k * 16, by - 4);
      ctx.lineTo(bx + k * 11, by + 28);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(bx - 58, by + 12);
    ctx.lineTo(bx + 58, by + 12);
    ctx.stroke();
    ctx.restore();

    /* 命中闪光 */
    if (state.flash > 0) {
      ctx.fillStyle = state.flashColor.replace(/[\d.]+\)$/, state.flash.toFixed(2) + ")");
      ctx.fillRect(0, 0, W, H);
    }

    /* 末段计时变红 */
    if (state.running && state.time <= 10) {
      ctx.fillStyle = "rgba(200,73,47," + (0.08 + 0.06 * Math.sin(Date.now() / 180)).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  reset();
})();
