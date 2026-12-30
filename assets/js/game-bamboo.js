/* =========================================================
   小游戏 11 · 竹海叠笋
   assets/js/game-bamboo.js
   ---------------------------------------------------------
   一段竹节左右来回走，点一下（或空格）就落下。
   和上一段重叠多少，就留下多少；一点不重叠就倒了。
   ========================================================= */
(function () {
  "use strict";

  var root = document.getElementById("bambooGame");
  if (!root) return;

  var BEST_KEY = "xn_bb_best";
  var PIECE_H = 24;

  root.innerHTML =
    '<div class="bb-top">' +
    '<div class="bb-stats">' +
    '<span class="bb-stat">层数<b id="bbScore">0</b></span>' +
    '<span class="bb-stat">最高<b id="bbBest">0</b></span>' +
    "</div>" +
    '<div class="bb-actions" style="margin:0">' +
    '<button type="button" class="g-btn g-btn-solid" id="bbDrop">落下一节</button>' +
    '<button type="button" class="g-btn g-btn-ghost" id="bbReset">重来</button>' +
    "</div>" +
    "</div>" +
    '<div class="bb-field" id="bbField">' +
    '<div class="bb-stack" id="bbStack"></div>' +
    '<div class="bb-ground"></div>' +
    '<p class="bb-msg" id="bbMsg">点一下，落下第一节</p>' +
    "</div>" +
    '<p class="bb-hint">对准上一节竹身，重叠多少就留多少；完全错开就倒了。空格键也能落。</p>';

  var field = document.getElementById("bbField");
  var stack = document.getElementById("bbStack");
  var scoreEl = document.getElementById("bbScore");
  var bestEl = document.getElementById("bbBest");
  var msgEl = document.getElementById("bbMsg");
  var dropBtn = document.getElementById("bbDrop");
  var resetBtn = document.getElementById("bbReset");

  var W = 0;
  var prev = { x: 0, w: 0 };
  var cur = { x: 0, w: 0, dir: 1, speed: 0.16, el: null };
  var layer = 0;
  var running = false;
  var rafId = null;
  var lastT = 0;

  function best() {
    try {
      return Number(localStorage.getItem(BEST_KEY) || 0) || 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(n) {
    try {
      localStorage.setItem(BEST_KEY, String(n));
    } catch (e) {}
  }

  function paintBest() {
    bestEl.textContent = String(best());
  }

  function w() {
    return field.clientWidth || 360;
  }

  function makePiece(x, width, cls) {
    var el = document.createElement("div");
    el.className = "bb-piece" + (cls ? " " + cls : "");
    el.style.left = x + "px";
    el.style.width = width + "px";
    el.style.bottom = 3 + layer * PIECE_H + "px";
    stack.appendChild(el);
    return el;
  }

  function start() {
    W = w();
    stack.innerHTML = "";
    layer = 0;
    prev = { x: W * 0.18, w: W * 0.64 };
    makePiece(prev.x, prev.w, "is-perfect");
    scoreEl.textContent = "0";
    running = true;
    nextPiece(0.14);
    lastT = 0;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(loop);
    setMsg("");
  }

  function nextPiece(speed) {
    var width = Math.min(prev.w, W * 0.64);
    var fromLeft = Math.random() < 0.5;
    cur = {
      x: fromLeft ? 0 : W - width,
      w: width,
      dir: fromLeft ? 1 : -1,
      speed: speed || 0.16,
      el: null
    };
    cur.el = makePiece(cur.x, cur.w, "is-moving");
  }

  function setMsg(text) {
    msgEl.textContent = text;
    msgEl.classList.toggle("is-on", !!text);
  }

  function loop(t) {
    if (!running) return;
    if (!lastT) lastT = t;
    var dt = Math.min(48, t - lastT);
    lastT = t;

    cur.x += cur.dir * cur.speed * dt;
    if (cur.x < 0) {
      cur.x = 0;
      cur.dir = 1;
    }
    if (cur.x + cur.w > W) {
      cur.x = W - cur.w;
      cur.dir = -1;
    }
    cur.el.style.left = cur.x.toFixed(1) + "px";
    rafId = window.requestAnimationFrame(loop);
  }

  function drop() {
    if (!running) return;

    var left = Math.max(prev.x, cur.x);
    var right = Math.min(prev.x + prev.w, cur.x + cur.w);
    var ov = right - left;

    if (ov <= 3) {
      cur.el.classList.remove("is-moving");
      cur.el.style.background = "rgba(200, 73, 47, 0.35)";
      cur.el.style.borderColor = "rgba(200, 73, 47, 0.7)";
      cur.el.style.transform = "translateY(26px) rotate(6deg)";
      over();
      return;
    }

    // 这一节留下重叠部分
    cur.el.classList.remove("is-moving");
    cur.el.style.left = left.toFixed(1) + "px";
    cur.el.style.width = ov.toFixed(1) + "px";

    var perfect = Math.abs(cur.x - prev.x) < 3;
    if (perfect) {
      cur.el.classList.add("is-perfect");
      cur.el.style.left = prev.x + "px";
      cur.el.style.width = prev.w + "px";
      setMsg("稳，一节不差");
      window.setTimeout(function () {
        setMsg("");
      }, 700);
      ov = prev.w;
      left = prev.x;
    }

    prev = { x: left, w: ov };
    layer++;
    scoreEl.textContent = String(layer);

    // 叠高了就把整摞往上顶，别顶出盘子
    var maxBottom = Math.floor((field.clientHeight - 60) / PIECE_H);
    if (layer > maxBottom) {
      stack.style.transform = "translateY(-" + (layer - maxBottom) * PIECE_H + "px)";
    }

    window.setTimeout(function () {
      if (running) nextPiece(Math.min(0.42, 0.16 + layer * 0.014));
    }, perfect ? 60 : 0);
  }

  function over() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = null;
    dropBtn.disabled = true;
    var b = best();
    if (layer > b) {
      saveBest(layer);
      paintBest();
      setMsg("倒了 —— " + layer + " 节，这是你最高的一次");
    } else {
      setMsg("倒了 —— 这一把 " + layer + " 节");
    }
  }

  dropBtn.addEventListener("click", drop);
  field.addEventListener("click", drop);
  resetBtn.addEventListener("click", function () {
    dropBtn.disabled = false;
    stack.style.transform = "none";
    start();
  });

  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space") return;
    if (!root.offsetParent) return;
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    e.preventDefault();
    if (!running) {
      dropBtn.disabled = false;
      stack.style.transform = "none";
      start();
    } else {
      drop();
    }
  });

  paintBest();
  start();
})();
