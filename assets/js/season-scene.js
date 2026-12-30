/* =========================================================
   咸宁 · 四季实景氛围（第 24 波重做）
   assets/js/season-scene.js
   ---------------------------------------------------------
   换季 = 整页真的换一个季节，不是只挪一点底色：
   · 首屏背景：春·杜鹃山道 / 夏·竹海溪涧 / 秋·桂花老巷 / 冬·雪中温泉
   · 飘落物：  春·樱花瓣 + 嫩叶 ｜ 夏·流萤 ｜ 秋·桂花 ｜ 冬·雪
   · 首页文案、标题渐变、章节强调色、光线色温一起换
   · 左下角印章点一下换季；旁边开关控制飘落
   删掉本文件与 season-scene.css → 回到原来的「只换色调」。
   ========================================================= */
(function () {
  "use strict";

  var SEASONS = {
    spring: { glyph: "春", name: "春 · 新绿", poem: "山樱落进竹影里", scene: "樱瓣与新叶", bg: "assets/img/season-spring.jpg" },
    summer: { glyph: "夏", name: "夏 · 竹青", poem: "溪声盖过整座山", scene: "夏夜流萤", bg: "assets/img/season-summer.jpg" },
    autumn: { glyph: "秋", name: "秋 · 桂金", poem: "一城桂香，十里温泉", scene: "桂花飘落", bg: "assets/img/season-autumn.jpg" },
    winter: { glyph: "冬", name: "冬 · 雪蓝", poem: "雪落温泉，白气成云", scene: "落雪无声", bg: "assets/img/season-winter.jpg" }
  };
  var ORDER = ["spring", "summer", "autumn", "winter"];

  /* 首页文案随季节改写，让"换季"真的读得出差别 */
  var HERO = {
    spring: {
      l1: "竹影新绿",
      l2: "杜鹃满山",
      sub: "山樱落在竹叶上，杜鹃把整座山点亮。<br />春天来咸宁，就是来赴一场新绿。"
    },
    summer: {
      l1: "竹海生凉",
      l2: "溪涧成歌",
      sub: "九宫山的竹风穿林而过，陆水湖的水凉到心里。<br />夏天来咸宁，把暑气交给山水。"
    },
    autumn: {
      l1: "桂花香里",
      l2: "温泉城",
      sub: "群山叠翠，汤泉汩汩，桂香漫过街巷，赤壁的涛声仍在回响。<br />在这里，把日子过成一首慢诗。"
    },
    winter: {
      l1: "雪落温泉",
      l2: "汤烟成云",
      sub: "雪压竹梢，温泉的白气一缕缕浮起来。<br />冬天来咸宁，冷的是山，暖的是汤。"
    }
  };

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var KEY = "xn_scene_v1";

  var canvas = null;
  var ctx = null;
  var parts = [];
  var mode = "autumn";
  var w = 0;
  var h = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var raf = null;
  var running = false;

  function currentSeason() {
    var id = root.getAttribute("data-season");
    return SEASONS[id] ? id : "autumn";
  }

  function readPref() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === "on") return true;
      if (v === "off") return false;
    } catch (e) {}
    return !reduced;
  }

  function writePref(on) {
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch (e) {}
  }

  /* ---------------- 粒子 ---------------- */

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* 春 · 樱花瓣：粉色，五瓣花形，边转边落，被风带着往左飘 */
  function makePetal(anywhere) {
    return {
      kind: "petal",
      x: rand(-40, w + 80),
      y: anywhere ? rand(-h * 0.15, h) : rand(-70, -12),
      r: rand(4.2, 8.6),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-0.018, 0.018),
      vy: rand(0.32, 0.72),
      drift: rand(-0.42, -0.12),
      swing: rand(22, 52),
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(0.006, 0.013),
      alpha: rand(0.5, 0.88),
      color: pick(["250, 205, 216", "247, 183, 200", "255, 228, 234", "243, 170, 190"])
    };
  }

  /* 春 · 新叶：嫩绿，带一条叶脉 */
  function makeLeaf(anywhere) {
    return {
      kind: "leaf",
      x: rand(-40, w + 60),
      y: anywhere ? rand(-h * 0.15, h) : rand(-70, -12),
      r: rand(5.4, 10),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-0.014, 0.014),
      vy: rand(0.42, 0.9),
      drift: rand(-0.3, -0.05),
      swing: rand(18, 44),
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(0.006, 0.013),
      alpha: rand(0.44, 0.8),
      squash: rand(0.42, 0.6),
      color: pick(["150, 205, 156", "118, 182, 128", "186, 224, 170", "164, 210, 138"])
    };
  }

  /* 夏 · 流萤：一团会呼吸的光，慢慢往上浮 */
  function makeFirefly(anywhere) {
    return {
      kind: "firefly",
      x: rand(0, w),
      y: anywhere ? rand(0, h) : rand(h * 0.55, h + 30),
      r: rand(1.5, 3.0),
      vx: rand(-0.3, 0.3),
      vy: rand(-0.42, -0.1),
      phase: rand(0, Math.PI * 2),
      pulse: rand(0.012, 0.032),
      alpha: rand(0.55, 1),
      hue: pick(["214, 240, 150", "186, 232, 140", "246, 238, 168"])
    };
  }

  /* 秋 · 桂花：细小的金粒，落得慢、飘得轻 */
  function makeOsmanthus(anywhere) {
    return {
      kind: "osmanthus",
      x: rand(0, w + 40),
      y: anywhere ? rand(0, h) : rand(-44, -8),
      r: rand(2.6, 5.2),
      vy: rand(0.22, 0.56),
      drift: rand(-0.16, 0.06),
      swing: rand(14, 34),
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(0.006, 0.013),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-0.016, 0.016),
      alpha: rand(0.38, 0.8),
      color: pick(["242, 206, 130", "232, 176, 86", "255, 244, 214", "226, 162, 78"])
    };
  }

  /* 冬 · 雪：白色圆片，近大远小，远的带虚化 */
  function makeSnow(anywhere) {
    return {
      kind: "snow",
      x: rand(-20, w + 20),
      y: anywhere ? rand(-h * 0.2, h) : rand(-70, -6),
      r: rand(1.4, 3.8),
      vy: rand(0.36, 1.15),
      drift: rand(-0.2, 0.05),
      swing: rand(10, 40),
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(0.004, 0.011),
      alpha: rand(0.45, 0.95),
      blur: rand(0, 3.2)
    };
  }

  function make(kind, anywhere) {
    if (kind === "petal") return makePetal(anywhere);
    if (kind === "leaf") return makeLeaf(anywhere);
    if (kind === "firefly") return makeFirefly(anywhere);
    if (kind === "snow") return makeSnow(anywhere);
    return makeOsmanthus(anywhere);
  }

  /* 每个季节飘的东西、数量都不一样 */
  function seed() {
    if (!w) return;
    var base = w < 700 ? 12 : Math.min(36, Math.round(w / 46));
    parts = [];
    var i;
    if (mode === "spring") {
      var total = base + 6;
      for (i = 0; i < total; i++) parts.push(make(i % 2 ? "leaf" : "petal", true));
    } else if (mode === "summer") {
      for (i = 0; i < Math.round(base * 0.6); i++) parts.push(make("firefly", true));
    } else if (mode === "winter") {
      for (i = 0; i < Math.round(base * 1.5); i++) parts.push(make("snow", true));
    } else {
      for (i = 0; i < Math.round(base * 1.2); i++) parts.push(make("osmanthus", true));
    }
  }

  /* ---------------- 绘制 ---------------- */

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x + Math.sin(p.phase) * p.swing, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = "rgba(" + p.color + "," + p.alpha + ")";
    /* 一片花瓣：一头圆一头带小缺口 */
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.bezierCurveTo(p.r * 0.95, -p.r * 0.7, p.r * 0.85, p.r * 0.55, 0, p.r);
    ctx.bezierCurveTo(-p.r * 0.85, p.r * 0.55, -p.r * 0.95, -p.r * 0.7, 0, -p.r);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255," + (p.alpha * 0.28).toFixed(3) + ")";
    ctx.beginPath();
    ctx.ellipse(-p.r * 0.18, -p.r * 0.2, p.r * 0.3, p.r * 0.42, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLeaf(p) {
    ctx.save();
    ctx.translate(p.x + Math.sin(p.phase) * p.swing, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = "rgba(" + p.color + "," + p.alpha + ")";
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.bezierCurveTo(p.r * p.squash, -p.r * 0.52, p.r * p.squash, p.r * 0.52, 0, p.r);
    ctx.bezierCurveTo(-p.r * p.squash, p.r * 0.52, -p.r * p.squash, -p.r * 0.52, 0, -p.r);
    ctx.fill();
    ctx.strokeStyle = "rgba(247,255,232," + (p.alpha * 0.55).toFixed(3) + ")";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, -p.r * 0.72);
    ctx.lineTo(0, p.r * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  function drawFirefly(p) {
    var glow = p.alpha * (0.55 + 0.45 * Math.sin(p.phase));
    ctx.save();
    var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 8);
    g.addColorStop(0, "rgba(" + p.hue + "," + glow.toFixed(3) + ")");
    g.addColorStop(0.4, "rgba(" + p.hue + "," + (glow * 0.34).toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + p.hue + ",0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,236," + Math.min(1, glow * 1.15).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawOsmanthus(p) {
    ctx.save();
    ctx.translate(p.x + Math.sin(p.phase) * p.swing, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = "rgba(" + p.color + "," + p.alpha + ")";
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,250,238," + (p.alpha * 0.5).toFixed(3) + ")";
    ctx.beginPath();
    ctx.ellipse(-p.r * 0.22, -p.r * 0.14, p.r * 0.34, p.r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnow(p) {
    ctx.save();
    if (p.blur > 0.4) {
      ctx.shadowBlur = p.blur * 3;
      ctx.shadowColor = "rgba(226,238,248," + (p.alpha * 0.8).toFixed(3) + ")";
    }
    ctx.fillStyle = "rgba(242,249,255," + p.alpha + ")";
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(p.phase) * p.swing, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function step(p) {
    if (p.kind === "firefly") {
      p.x += p.vx + Math.sin(p.phase * 0.7) * 0.22;
      p.y += p.vy;
      p.phase += p.pulse;
      if (p.y < -24 || p.x < -30 || p.x > w + 30) return false;
      return true;
    }
    p.y += p.vy;
    p.x += p.drift;
    p.phase += p.swingSpeed;
    if (p.kind === "petal" || p.kind === "leaf" || p.kind === "osmanthus") p.rot += p.rotSpeed;
    if (p.y > h + 50) return false;
    return true;
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!step(p)) {
        parts[i] = make(p.kind, false);
        continue;
      }
      if (p.kind === "petal") drawPetal(p);
      else if (p.kind === "leaf") drawLeaf(p);
      else if (p.kind === "firefly") drawFirefly(p);
      else if (p.kind === "snow") drawSnow(p);
      else drawOsmanthus(p);
    }
    raf = window.requestAnimationFrame(tick);
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function start() {
    if (running || !canvas) return;
    running = true;
    canvas.classList.add("is-on");
    raf = window.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (canvas) canvas.classList.remove("is-on");
    if (raf) window.cancelAnimationFrame(raf);
    raf = null;
    if (ctx) ctx.clearRect(0, 0, w, h);
  }

  /* ---------------- 首屏背景：一季一张图 ---------------- */

  var bgLayers = {};

  function buildSeasonBg() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var box = document.createElement("div");
    box.className = "xn-season-bg";
    box.setAttribute("aria-hidden", "true");
    ORDER.forEach(function (id) {
      var s = document.createElement("span");
      s.className = "xn-season-bg-layer";
      s.setAttribute("data-bg", id);
      s.style.backgroundImage = "url('" + SEASONS[id].bg + "')";
      box.appendChild(s);
      bgLayers[id] = s;
    });
    hero.insertBefore(box, hero.firstChild);
    root.classList.add("xn-has-season-bg");
  }

  function syncBg() {
    ORDER.forEach(function (id) {
      if (bgLayers[id]) bgLayers[id].classList.toggle("is-on", id === mode);
    });
  }

  /* ---------------- 界面 ---------------- */

  var seal = null;
  var toggle = null;
  var toggleLabel = null;
  var flash = null;

  function syncUI() {
    var meta = SEASONS[mode];
    if (seal) {
      seal.querySelector(".xn-insignia-glyph").textContent = meta.glyph;
      seal.querySelector(".xn-insignia-name").textContent = meta.name;
      seal.querySelector(".xn-insignia-poem").textContent = meta.poem;
      seal.setAttribute("aria-label", "当前 " + meta.name + "，" + meta.poem + "。点此换成下一季");
    }
    if (toggleLabel) toggleLabel.textContent = meta.scene;
    if (toggle) toggle.setAttribute("aria-label", "关闭" + meta.scene + "氛围（当前已开启）");
    document.body.setAttribute("data-xn-scene", mode);
  }

  /* 首页文案随季节改写 */
  function swapHero(immediate) {
    var title = document.querySelector(".hero-title");
    var sub = document.querySelector(".hero-sub");
    if (!title || !sub) return;
    var lines = title.querySelectorAll(".line");
    if (lines.length < 2) return;

    var copy = HERO[mode];
    if (!copy) return;

    function apply() {
      lines[0].textContent = copy.l1;
      lines[1].textContent = copy.l2;
      sub.innerHTML = copy.sub;
    }

    if (immediate || reduced || lines[0].textContent === copy.l1) {
      apply();
      return;
    }

    title.classList.add("is-swapping");
    sub.classList.add("is-swapping");

    window.setTimeout(function () {
      apply();
      title.classList.remove("is-swapping");
      sub.classList.remove("is-swapping");
    }, 240);
  }

  function flashSeason() {
    if (!flash) return;
    flash.classList.remove("is-firing");
    void flash.offsetWidth; /* 强制重排，让动画能重播 */
    flash.classList.add("is-firing");
  }

  function applySeason(id, animate) {
    mode = SEASONS[id] ? id : "autumn";
    syncBg();
    if (animate && !reduced) {
      if (canvas) canvas.classList.add("is-fading");
      window.setTimeout(function () {
        if (ctx) ctx.clearRect(0, 0, w, h);
        seed();
        if (canvas) canvas.classList.remove("is-fading");
      }, 200);
    } else {
      seed();
    }
    syncUI();
    swapHero();
    if (animate && !reduced) flashSeason();
  }

  function cycleSeason() {
    var i = ORDER.indexOf(mode);
    var next = ORDER[(i + 1) % ORDER.length];
    if (window.XNSeason && typeof window.XNSeason.set === "function") {
      window.XNSeason.set(next); /* 会触发 xn:season，由监听器统一应用 */
    } else {
      root.setAttribute("data-season", next);
      applySeason(next, true);
    }
  }

  function build() {
    mode = currentSeason();
    root.classList.add("xn-scene-on");

    canvas = document.createElement("canvas");
    canvas.className = "xn-scene-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      canvas = null;
      return;
    }
    resize();

    buildSeasonBg();
    syncBg();

    var amb = document.createElement("div");
    amb.className = "xn-scene-amb";
    amb.setAttribute("aria-hidden", "true");
    document.body.appendChild(amb);

    flash = document.createElement("div");
    flash.className = "xn-scene-flash";
    flash.setAttribute("aria-hidden", "true");
    document.body.appendChild(flash);

    seal = document.createElement("button");
    seal.type = "button";
    seal.className = "xn-insignia";
    seal.innerHTML =
      '<span class="xn-insignia-glyph">' + SEASONS[mode].glyph + "</span>" +
      '<span class="xn-insignia-meta">' +
      '<b class="xn-insignia-name">' + SEASONS[mode].name + "</b>" +
      '<i class="xn-insignia-poem">' + SEASONS[mode].poem + "</i>" +
      "</span>";
    seal.addEventListener("click", cycleSeason);
    document.body.appendChild(seal);

    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "xn-scene-toggle";
    toggle.setAttribute("aria-pressed", "false");
    toggle.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor">' +
      '<ellipse cx="12" cy="5.7" rx="2.9" ry="4.1"/>' +
      '<ellipse cx="12" cy="18.3" rx="2.9" ry="4.1"/>' +
      '<ellipse cx="5.7" cy="12" rx="4.1" ry="2.9"/>' +
      '<ellipse cx="18.3" cy="12" rx="4.1" ry="2.9"/></g></svg>' +
      "<span></span>";
    toggleLabel = toggle.querySelector("span");
    document.body.appendChild(toggle);

    function syncToggle(on) {
      toggle.setAttribute("aria-pressed", on ? "true" : "false");
      if (toggleLabel) toggleLabel.textContent = SEASONS[mode].scene;
      if (on) start();
      else stop();
    }

    toggle.addEventListener("click", function () {
      var next = toggle.getAttribute("aria-pressed") !== "true";
      writePref(next);
      syncToggle(next);
      if (toggleLabel) toggleLabel.textContent = SEASONS[mode].scene;
    });

    document.addEventListener("xn:season", function (e) {
      var id = e && e.detail && e.detail.id ? e.detail.id : currentSeason();
      applySeason(id, true);
    });

    /* 就算旧版 season.js 不发事件，只要 html[data-season] 变了也能跟上 */
    if (window.MutationObserver) {
      new MutationObserver(function () {
        var next = currentSeason();
        if (next !== mode) applySeason(next, true);
      }).observe(root, { attributes: true, attributeFilter: ["data-season"] });
    }

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 200);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = null;
      } else if (running && !raf) {
        raf = window.requestAnimationFrame(tick);
      }
    });

    syncUI();
    syncToggle(readPref());
    swapHero(true);
  }

  window.XNScene = {
    refresh: function () {
      applySeason(currentSeason(), true);
    },
    season: function () {
      return mode;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
