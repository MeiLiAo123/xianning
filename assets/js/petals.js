/* =========================================================
   咸宁 · 桂花飘落氛围层
   assets/js/petals.js —— 功能 1
   ---------------------------------------------------------
   · 全屏 canvas 画几十片桂花，缓慢飘落、随风轻摆
   · 左下角一枚开关，选择记在本地，下次进来还是上次的状态
   · 系统开启「减少动态效果」时默认关闭，用户仍可手动打开
   · 独立文件，删掉本文件与 petals.css 不影响任何页面
   ========================================================= */
(function () {
  "use strict";

  var KEY = "xn_petals_v1";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var canvas = null;
  var ctx = null;
  var petals = [];
  var width = 0;
  var height = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var raf = null;
  var running = false;

  var COLORS = [
    "rgba(242, 213, 154, ",
    "rgba(230, 178, 95, ",
    "rgba(255, 246, 226, ",
    "rgba(226, 168, 96, "
  ];

  function readPref() {
    try {
      var saved = window.localStorage.getItem(KEY);
      if (saved === "on") return true;
      if (saved === "off") return false;
    } catch (e) {}
    return !reduced;
  }

  function writePref(on) {
    try {
      window.localStorage.setItem(KEY, on ? "on" : "off");
    } catch (e) {}
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function makePetal(randomY) {
    var r = 2.2 + Math.random() * 3.4;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -12,
      r: r,
      speed: 0.2 + Math.random() * 0.5,
      sway: 12 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      swaySpeed: 0.007 + Math.random() * 0.011,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.016,
      alpha: 0.2 + Math.random() * 0.34,
      squash: 0.5 + Math.random() * 0.32,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    };
  }

  function seed() {
    if (!width) return;
    var count = width < 620 ? 16 : Math.min(42, Math.round(width / 34));
    petals = [];
    for (var i = 0; i < count; i++) petals.push(makePetal(true));
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x + Math.sin(p.phase) * p.sway, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color + p.alpha + ")";
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * p.squash, 0, 0, Math.PI * 2);
    ctx.fill();
    /* 瓣尖一点更亮，像被光透出来 */
    ctx.fillStyle = "rgba(255, 250, 238, " + (p.alpha * 0.5).toFixed(3) + ")";
    ctx.beginPath();
    ctx.ellipse(-p.r * 0.24, -p.r * 0.16, p.r * 0.36, p.r * p.squash * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      p.y += p.speed;
      p.phase += p.swaySpeed;
      p.rot += p.rotSpeed;
      if (p.y > height + 14 || p.x < -40 || p.x > width + 40) {
        petals[i] = makePetal(false);
        petals[i].x = Math.random() * width;
        continue;
      }
      drawPetal(p);
    }
    raf = window.requestAnimationFrame(tick);
  }

  function start() {
    if (!canvas || running) return;
    running = true;
    canvas.classList.add("is-on");
    raf = window.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (canvas) canvas.classList.remove("is-on");
    if (raf) window.cancelAnimationFrame(raf);
    raf = null;
    if (ctx) ctx.clearRect(0, 0, width, height);
  }

  function build() {
    /* 若四季实景层（season-scene.js）在，飘落效果交给它，按季节换粒子，
       这里就不再叠一层桂花，避免两种花瓣同时飘 */
    if (window.XNScene) return;

    canvas = document.createElement("canvas");
    canvas.className = "xn-petals";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      canvas = null;
      return;
    }
    resize();

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "xn-petals-toggle";
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor">' +
      '<ellipse cx="12" cy="5.7" rx="2.9" ry="4.1"/>' +
      '<ellipse cx="12" cy="18.3" rx="2.9" ry="4.1"/>' +
      '<ellipse cx="5.7" cy="12" rx="4.1" ry="2.9"/>' +
      '<ellipse cx="18.3" cy="12" rx="4.1" ry="2.9"/>' +
      '</g></svg><span>桂花飘落</span><i class="xn-petals-state" aria-hidden="true"></i>';

    var label = btn.querySelector("span");

    function sync(on) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      label.textContent = "桂花飘落";
      btn.setAttribute("aria-label", on ? "关闭桂花飘落氛围（当前已开启）" : "开启桂花飘落氛围（当前已关闭）");
      btn.setAttribute("title", on ? "点此关闭桂花飘落" : "点此开启桂花飘落");
      if (on) start();
      else stop();
    }

    btn.addEventListener("click", function () {
      var next = btn.getAttribute("aria-pressed") !== "true";
      writePref(next);
      sync(next);
    });

    document.body.appendChild(btn);

    sync(readPref());

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
      }, 200);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = null;
      } else if (running && !raf) {
        raf = window.requestAnimationFrame(tick);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
