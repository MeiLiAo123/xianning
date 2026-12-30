/* =========================================================
   闲趣 13 · 赤壁箭雨（躲 30 秒）
   assets/js/game-arrowrain.js
   ---------------------------------------------------------
   · requestAnimationFrame 一个循环，dt 封顶，切后台不会被一帧打死
   · 箭用对象池：36 支箭的元素从头到尾复用，不新建、不回收
   · 键位 ←/→（A/D 也行），手机按住左右拖也能走
   删掉本文件 + games-batch2.css 一行引用 + tiles/stage 两段 HTML，这局就没了。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("arrowrainGame");
  if (!host) return;

  var POOL = 36;
  var SURVIVE = 30000; /* 撑过 30 秒算赢 */
  var KEY_BEST = "xn_arrow_best";

  host.innerHTML =
    '<div class="ar">' +
      '<div class="ar-hud">' +
        '<span>撑住 <b id="arLeft">30.0</b> 秒</span>' +
        '<span class="ar-lives" id="arLives" aria-label="剩余机会">❤❤❤</span>' +
        '<span>最好成绩 <b id="arBest">—</b></span>' +
      "</div>" +
      '<div class="ar-stage">' +
        '<canvas class="ar-canvas" id="arCanvas" aria-label="赤壁箭雨小游戏画面"></canvas>' +
        '<div class="ar-overlay" id="arOverlay">' +
          "<h4>赤壁箭雨</h4>" +
          "<p>箭从江北射来，你只有一条小船。左右挪，别让箭落在船身上——撑过 30 秒就赢了。</p>" +
          '<button type="button" class="ar-start" id="arStart">开始（空格也行）</button>' +
        "</div>" +
      "</div>" +
      '<p class="ar-tip"><kbd>←</kbd> <kbd>→</kbd> 或 <kbd>A</kbd> <kbd>D</kbd> 移动，手机直接在画面上按住拖动；' +
        "箭会越来越密，前期别贴边，留出逃跑的余地。</p>" +
    "</div>";

  var canvas = host.querySelector("#arCanvas");
  var ctx = canvas.getContext("2d");
  var overlay = host.querySelector("#arOverlay");
  var startBtn = host.querySelector("#arStart");
  var leftEl = host.querySelector("#arLeft");
  var livesEl = host.querySelector("#arLives");
  var bestEl = host.querySelector("#arBest");

  var W = 0;
  var H = 360;
  var dpr = 1;

  var state = "idle"; /* idle | running | over | win */
  var boat = { x: 0, w: 48, h: 16 };
  var arrows = [];
  var ripples = [];
  var lives = 3;
  var elapsed = 0;
  var spawnIn = 400;
  var raf = 0;
  var last = 0;
  var dirLeft = false;
  var dirRight = false;

  for (var i = 0; i < POOL; i++) {
    arrows.push({ on: false, x: 0, y: 0, vy: 0, len: 26, tilt: 0 });
  }

  function best() {
    try {
      return Number(localStorage.getItem(KEY_BEST) || 0) || 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(ms) {
    try {
      localStorage.setItem(KEY_BEST, String(Math.round(ms)));
    } catch (e) {}
  }

  function paintBest() {
    var ms = best();
    bestEl.textContent = ms ? (ms / 1000).toFixed(1) + " 秒" : "—";
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    W = Math.max(320, Math.round(rect.width || 720));
    H = Math.round(rect.height || 360);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!boat.x) boat.x = W / 2;
    boat.x = Math.max(boat.w / 2, Math.min(W - boat.w / 2, boat.x));
    draw();
  }

  /* ---------- 画 ---------- */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* 江面：几条缓慢横纹 */
    ctx.strokeStyle = "rgba(247, 241, 230, 0.06)";
    ctx.lineWidth = 1;
    for (var r = 0; r < ripples.length; r++) {
      var rp = ripples[r];
      ctx.globalAlpha = rp.a;
      ctx.beginPath();
      ctx.moveTo(rp.x, rp.y);
      ctx.lineTo(rp.x + rp.w, rp.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    /* 箭 */
    arrows.forEach(function (a) {
      if (!a.on) return;
      var tipX = a.x;
      var tipY = a.y + a.len;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.tilt);
      ctx.strokeStyle = "#e0b0a0";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, a.len);
      ctx.stroke();

      /* 箭头 */
      ctx.fillStyle = "#c8492f";
      ctx.beginPath();
      ctx.moveTo(0, a.len + 5);
      ctx.lineTo(-3.4, a.len - 2);
      ctx.lineTo(3.4, a.len - 2);
      ctx.closePath();
      ctx.fill();

      /* 尾羽 */
      ctx.strokeStyle = "rgba(247, 241, 230, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(3, 0);
      ctx.stroke();
      ctx.restore();

      /* 落水溅开的小圈 */
      if (a.y > H - 8 && a.y < H + 4 && Math.random() < 0.06) {
        ripples.push({ x: a.x - 8, y: H - 6, w: 16, a: 0.5 });
      }
      void tipX;
      void tipY;
    });

    /* 船 */
    var bx = boat.x - boat.w / 2;
    var by = H - 42;
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = "#e6b25f";
    ctx.beginPath();
    ctx.moveTo(0, boat.h);
    ctx.lineTo(8, 0);
    ctx.lineTo(boat.w - 8, 0);
    ctx.lineTo(boat.w, boat.h);
    ctx.closePath();
    ctx.fill();

    /* 船上的篷 */
    ctx.fillStyle = "rgba(12, 21, 18, 0.75)";
    ctx.fillRect(boat.w * 0.36, -6, boat.w * 0.28, 10);

    /* 船底的水线 */
    ctx.strokeStyle = "rgba(247, 241, 230, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, boat.h + 3);
    ctx.lineTo(boat.w + 6, boat.h + 3);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- 逻辑 ---------- */
  function spawn() {
    for (var i = 0; i < arrows.length; i++) {
      var a = arrows[i];
      if (a.on) continue;
      var late = Math.min(1, elapsed / SURVIVE);
      a.on = true;
      a.x = 12 + Math.random() * (W - 24);
      a.y = -30;
      a.vy = 130 + Math.random() * 90 + late * 160;
      a.len = 22 + Math.random() * 12;
      a.tilt = (Math.random() - 0.5) * 0.5;
      return;
    }
  }

  function hud() {
    leftEl.textContent = Math.max(0, (SURVIVE - elapsed) / 1000).toFixed(1);
    livesEl.textContent = "❤".repeat(Math.max(0, lives)) + "·".repeat(Math.max(0, 3 - lives));
  }

  function hit() {
    lives--;
    if (window.XNFX && window.XNFX.tone) window.XNFX.tone("bad");
    hud();
    if (lives <= 0) finish(false);
  }

  function finish(win) {
    state = win ? "win" : "over";
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;

    var ms = Math.min(SURVIVE, elapsed);
    if (ms > best()) saveBest(ms);
    paintBest();

    if (win && window.XNFX && window.XNFX.tone) window.XNFX.tone("win");

    overlay.classList.remove("is-hide");
    overlay.innerHTML =
      "<h4>" + (win ? "撑住了 · 火烧到了江北" : "船被射穿了") + "</h4>" +
      "<p>" + (win
        ? "30 秒里一箭没落在船上，这条船比你想的灵活。"
        : "这一趟撑了 " + (ms / 1000).toFixed(1) + " 秒，箭在最后十秒最密。") + "</p>" +
      '<button type="button" class="ar-start" id="arAgain">再来一局</button>';
    overlay.querySelector("#arAgain").addEventListener("click", start);
  }

  function loop(now) {
    if (state !== "running") return;
    if (!last) last = now;
    var dt = Math.min(48, now - last);
    last = now;
    elapsed += dt;

    /* 移动 */
    var speed = 0.42 * dt * 1.6;
    if (dirLeft) boat.x -= speed;
    if (dirRight) boat.x += speed;
    boat.x = Math.max(boat.w / 2 + 4, Math.min(W - boat.w / 2 - 4, boat.x));

    /* 生成：越到后面间隔越短 */
    spawnIn -= dt;
    if (spawnIn <= 0) {
      spawn();
      var late = Math.min(1, elapsed / SURVIVE);
      spawnIn = 330 - late * 190 + Math.random() * 120;
    }

    /* 箭下落 + 碰撞 */
    var boatY = H - 42;
    for (var i = 0; i < arrows.length; i++) {
      var a = arrows[i];
      if (!a.on) continue;
      a.y += (a.vy * dt) / 1000;
      if (a.y > H + 40) {
        a.on = false;
        continue;
      }
      /* 箭尖接近船身时判一次 */
      if (a.y + a.len + 5 >= boatY && a.y + a.len <= boatY + boat.h + 6) {
        if (Math.abs(a.x - boat.x) < boat.w / 2 + 2) {
          a.on = false;
          hit();
          if (state !== "running") return;
        }
      }
    }

    /* 水纹 */
    ripples.forEach(function (rp) {
      rp.a -= dt / 1800;
    });
    ripples = ripples.filter(function (rp) { return rp.a > 0.02; });
    if (ripples.length < 6 && Math.random() < 0.08) {
      ripples.push({ x: Math.random() * W, y: 60 + Math.random() * (H - 120), w: 20 + Math.random() * 50, a: 0.18 });
    }

    hud();
    draw();

    if (elapsed >= SURVIVE) {
      finish(true);
      return;
    }
    raf = window.requestAnimationFrame(loop);
  }

  function start() {
    state = "running";
    elapsed = 0;
    lives = 3;
    spawnIn = 500;
    last = 0;
    boat.x = W / 2;
    arrows.forEach(function (a) { a.on = false; });
    ripples = [];
    overlay.classList.add("is-hide");
    hud();
    paintBest();
    if (raf) window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(loop);
  }

  /* ---------- 输入 ---------- */
  /* 用捕获阶段：跑起来时先把左右键吃掉，别让大厅的「← → 换一局」跟着切走 */
  document.addEventListener("keydown", function (e) {
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    var k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") {
      dirLeft = true;
      if (state === "running") {
        e.preventDefault();
        e.stopPropagation();
      }
    } else if (k === "ArrowRight" || k === "d" || k === "D") {
      dirRight = true;
      if (state === "running") {
        e.preventDefault();
        e.stopPropagation();
      }
    } else if (k === " " || k === "Enter") {
      if (state === "running") return;
      /* 只有大厅切到这一局时才吃空格，免得平时按空格翻页被拦 */
      if (document.body.dataset.gxPlaying !== "arrowrain") return;
      e.preventDefault();
      start();
    }
  }, true);

  document.addEventListener("keyup", function (e) {
    var k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") dirLeft = false;
    if (k === "ArrowRight" || k === "d" || k === "D") dirRight = false;
  });

  /* 指针：按住往左右拖 */
  var dragging = false;
  function moveTo(clientX) {
    var rect = canvas.getBoundingClientRect();
    var x = clientX - rect.left;
    boat.x = Math.max(boat.w / 2 + 4, Math.min(W - boat.w / 2 - 4, x));
    if (state !== "running") draw();
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (state !== "running") return;
    dragging = true;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!dragging || state !== "running") return;
    moveTo(e.clientX);
  });
  canvas.addEventListener("pointerup", function () { dragging = false; });
  canvas.addEventListener("pointercancel", function () { dragging = false; });
  canvas.addEventListener("pointerleave", function () { dragging = false; });

  startBtn.addEventListener("click", start);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state === "running") {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      overlay.classList.remove("is-hide");
      overlay.innerHTML =
        "<h4>先歇一会儿</h4><p>离开页面时自动暂停了，回来接着躲。</p>" +
        '<button type="button" class="ar-start" id="arResume">继续</button>';
      overlay.querySelector("#arResume").addEventListener("click", function () {
        overlay.classList.add("is-hide");
        last = 0;
        raf = window.requestAnimationFrame(loop);
      });
    }
  });

  window.addEventListener("resize", resize);

  /* 大厅里点开这一局时才量尺寸 */
  window.setTimeout(resize, 80);
  window.addEventListener("load", resize);
  paintBest();
  hud();
})();
