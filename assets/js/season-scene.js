/* =========================================================
   咸宁 · 四季实景氛围
   assets/js/season-scene.js —— 第 23 波功能 2
   ---------------------------------------------------------
   换季不再只是换一点点背景色：整页真的换了一个季节。
   · 春：嫩绿新叶 + 柳絮，风是软的
   · 夏：夏夜流萤，光点会呼吸
   · 秋：桂花成雨（默认）
   · 冬：落雪无声，雪片有远近虚实
   另外还有季节光线、季节印章（点一下换季）、首页文案随季改写。
   删掉本文件与 season-scene.css 即回到「只换色调」的旧版本。
   ========================================================= */
(function () {
  "use strict";

  var SEASONS = {
    spring: { id: "spring", glyph: "春", name: "春 · 新绿", poem: "山樱落进竹影里", kind: "leaf", scene: "春叶飘落" },
    summer: { id: "summer", glyph: "夏", name: "夏 · 竹青", poem: "溪声盖过整座山", kind: "firefly", scene: "夏夜流萤" },
    autumn: { id: "autumn", glyph: "秋", name: "秋 · 桂金", poem: "一城桂香，十里温泉", kind: "osmanthus", scene: "桂花飘落" },
    winter: { id: "winter", glyph: "冬", name: "冬 · 雪蓝", poem: "雪落温泉，白气成云", kind: "snow", scene: "落雪无声" }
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
  var t = 0;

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

  function makeLeaf(startAnywhere) {
    return {
      x: rand(-40, w + 40),
      y: startAnywhere ? rand(-h * 0.2, h) : rand(-60, -10),
      r: rand(5.5, 11),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-0.012, 0.012),
      vy: rand(0.42, 0.95),
      swing: rand(18, 46),
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(0.006, 0.014),
      alpha: rand(0.34, 0.72),
      squash: rand(0.4, 0.62),
      color: pick(["147,195,154", "127,178,135", "182,216,171", "168,204,138"])
    };
  }

  function makeFirefly(startAnywhere) {
    return {
      x: rand(0, w),
      y: startAnywhere ? rand(0, h) : rand(h * 0.6, h + 30),
      r: rand(1.1, 2.4),
      vx: rand(-0.24, 0.24),
      vy: rand(-0.34, -0.06),
      phase: rand(0, Math.PI * 2),
      pulse: rand(0.012, 0.03),
      alpha: rand(0.45, 0.95),
      hue: pick(["214,238,158", "188,226,142", "242,236,168"])
    };
  }

  function makeOsmanthus(startAnywhere) {
    return {
      x: rand(0, w),
      y: startAnywhere ? rand(0, h) : rand(-40, -8),
      r: rand(2.1, 4.4),
      vy: rand(0.24, 0.6),
      swing: rand(14, 34),
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(0.006, 0.013),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-0.014, 0.014),
      alpha: rand(0.3, 0.66),
      color: pick(["242,213,154", "230,178,95", "255,246,226", "226,168,96"])
    };
  }

  function makeSnow(startAnywhere) {
    return {
      x: rand(-20, w + 20),
      y: startAnywhere ? rand(-h * 0.2, h) : rand(-70, -6),
      r: rand(1.1, 3.4),
      vy: rand(0.34, 1.15),
      swing: rand(10, 40),
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(0.004, 0.011),
      alpha: rand(0.34, 0.9),
      blur: rand(0, 3.2)
    };
  }

  function make(kind, anywhere) {
    if (kind === "leaf") return makeLeaf(anywhere);
    if (kind === "firefly") return makeFirefly(anywhere);
    if (kind === "snow") return makeSnow(anywhere);
    return makeOsmanthus(anywhere);
  }

  function seed() {
    if (!w) return;
    var kind = SEASONS[mode].kind;
    var base = w < 640 ? 14 : Math.min(40, Math.round(w / 40));
    var count = kind === "firefly" ? Math.round(base * 0.7) : base;
    if (kind === "snow") count = Math.round(base * 1.5);
    parts = [];
    for (var i = 0; i < count; i++) parts.push(make(kind, true));
  }

  /* ---------------- 绘制 ---------------- */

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
    /* 一条叶脉，别让它看起来像色块 */
    ctx.strokeStyle = "rgba(247,255,232," + (p.alpha * 0.5).toFixed(3) + ")";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -p.r * 0.72);
    ctx.lineTo(0, p.r * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  function drawFirefly(p) {
    var glow = p.alpha * (0.55 + 0.45 * Math.sin(p.phase));
    ctx.save();
    var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 7);
    g.addColorStop(0, "rgba(" + p.hue + "," + glow.toFixed(3) + ")");
    g.addColorStop(0.42, "rgba(" + p.hue + "," + (glow * 0.32).toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + p.hue + ",0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,238," + Math.min(1, glow * 1.1).toFixed(3) + ")";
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
    ctx.fillStyle = "rgba(255,250,238," + (p.alpha * 0.55).toFixed(3) + ")";
    ctx.beginPath();
    ctx.ellipse(-p.r * 0.22, -p.r * 0.14, p.r * 0.34, p.r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnow(p) {
    ctx.save();
    if (p.blur > 0.4) {
      ctx.shadowBlur = p.blur * 3;
      ctx.shadowColor = "rgba(226,238,248," + (p.alpha * 0.75).toFixed(3) + ")";
    }
    ctx.fillStyle = "rgba(240,248,255," + p.alpha + ")";
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(p.phase) * p.swing, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function step(p) {
    var kind = SEASONS[mode].kind;
    if (kind === "firefly") {
      p.x += p.vx + Math.sin(p.phase * 0.7) * 0.2;
      p.y += p.vy;
      p.phase += p.pulse;
      if (p.y < -20 || p.x < -30 || p.x > w + 30) return false;
      return true;
    }
    p.y += p.vy;
    p.phase += p.swingSpeed;
    if (kind === "osmanthus" || kind === "leaf") p.rot += p.rotSpeed;
    if (p.y > h + 40) return false;
    return true;
  }

  function tick() {
    t += 1;
    ctx.clearRect(0, 0, w, h);
    var kind = SEASONS[mode].kind;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!step(p)) {
        parts[i] = make(kind, false);
        continue;
      }
      if (kind === "leaf") drawLeaf(p);
      else if (kind === "firefly") drawFirefly(p);
      else if (kind === "snow") drawSnow(p);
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
    if (toggleLabel) {
      toggleLabel.textContent = meta.scene;
      toggle.setAttribute("aria-label", "关闭" + meta.scene + "氛围（当前已开启）");
    }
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

    if (immediate || reduced) {
      apply();
      return;
    }

    if (lines[0].textContent === copy.l1 && lines[1].textContent === copy.l2) return;

    title.classList.add("is-swapping");
    sub.classList.add("is-swapping");

    window.setTimeout(function () {
      apply();
      title.classList.remove("is-swapping");
      sub.classList.remove("is-swapping");
    }, 260);
  }

  function flashSeason() {
    if (!flash) return;
    flash.classList.remove("is-firing");
    /* 强制重排，让动画能重播 */
    void flash.offsetWidth;
    flash.classList.add("is-firing");
  }

  function applySeason(id, animate) {
    mode = SEASONS[id] ? id : "autumn";
    if (animate) {
      if (canvas) canvas.classList.add("is-fading");
      window.setTimeout(function () {
        if (ctx) ctx.clearRect(0, 0, w, h);
        seed();
        if (canvas) canvas.classList.remove("is-fading");
      }, 220);
    } else {
      seed();
    }
    syncUI();
    swapHero();
    if (animate) flashSeason();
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
    /* 先认准当前季节，再播种，否则会先飘一屏桂花再改 */
    mode = currentSeason();

    /* 画布 */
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

    /* 季节光线层 */
    var amb = document.createElement("div");
    amb.className = "xn-scene-amb";
    amb.setAttribute("aria-hidden", "true");
    document.body.appendChild(amb);

    /* 换季时的一下光晕 */
    flash = document.createElement("div");
    flash.className = "xn-scene-flash";
    flash.setAttribute("aria-hidden", "true");
    document.body.appendChild(flash);

    /* 季节印章 */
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

    /* 氛围开关 */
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

    /* 季节切换（来自右上角控件或印章） */
    document.addEventListener("xn:season", function (e) {
      var id = e && e.detail && e.detail.id ? e.detail.id : currentSeason();
      applySeason(id, true);
    });

    resizeTimer = null;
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

    mode = currentSeason();
    syncUI();
    syncToggle(readPref());
    swapHero(true);
    document.body.setAttribute("data-xn-scene", mode);
  }

  var resizeTimer = null;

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
