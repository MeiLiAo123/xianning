/* =========================================================
   小游戏 08 · 九宫拼图
   assets/js/game-puzzle.js
   ---------------------------------------------------------
   把九宫山的一张图切成 3×3，点两块就换位，拼回原样。
   纯 DOM + CSS background-position，不用 canvas，也不加载新图。
   ========================================================= */
(function () {
  "use strict";

  var root = document.getElementById("puzzleGame");
  if (!root) return;

  var IMG = "assets/img/spot-jiugongshan.jpg";
  var SIZE = 3;
  var TOTAL = SIZE * SIZE;

  var board = []; // board[格子] = 图块编号
  var pick = -1;
  var moves = 0;
  var timer = null;
  var started = 0;
  var locked = false;

  root.innerHTML =
    '<div class="gz-wrap">' +
    '<div class="gz-top">' +
    '<div class="gz-stats">' +
    '<span class="gz-stat">步数<b id="pzMoves">0</b></span>' +
    '<span class="gz-stat">用时<b id="pzTime">0″</b></span>' +
    "</div>" +
    '<div class="gz-actions">' +
    '<button type="button" class="g-btn g-btn-ghost" id="pzShuffle">重新打乱</button>' +
    '<button type="button" class="g-btn g-btn-ghost" id="pzPeek">看一眼底图</button>' +
    "</div>" +
    "</div>" +
    '<div class="gz-board" id="pzBoard" aria-label="九宫拼图盘面"></div>' +
    '<p class="gz-hint">点两块就互换位置。拼回九宫山的原图即算完成，步数和用时都会记在这里。</p>' +
    '<div class="gz-win" id="pzWin" hidden></div>' +
    "</div>";

  var boardEl = document.getElementById("pzBoard");
  var movesEl = document.getElementById("pzMoves");
  var timeEl = document.getElementById("pzTime");
  var winEl = document.getElementById("pzWin");

  function bgPos(piece) {
    var col = piece % SIZE;
    var row = Math.floor(piece / SIZE);
    var step = 100 / (SIZE - 1);
    return col * step + "% " + row * step + "%";
  }

  function paintCell(cell, piece) {
    cell.style.backgroundImage = 'url("' + IMG + '")';
    cell.style.backgroundSize = SIZE * 100 + "% " + SIZE * 100 + "%";
    cell.style.backgroundPosition = bgPos(piece);
  }

  function build() {
    boardEl.innerHTML = "";
    boardEl.style.setProperty("--gz-cols", SIZE);
    for (var i = 0; i < TOTAL; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "gz-cell";
      b.dataset.cell = String(i);
      b.setAttribute("aria-label", "第 " + (i + 1) + " 格");
      paintCell(b, board[i]);
      boardEl.appendChild(b);
    }
  }

  function repaint() {
    Array.prototype.forEach.call(boardEl.children, function (cell, i) {
      paintCell(cell, board[i]);
    });
  }

  function shuffle() {
    board = [];
    for (var i = 0; i < TOTAL; i++) board.push(i);
    for (var k = board.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var t = board[k];
      board[k] = board[j];
      board[j] = t;
    }
    // 手感：别让开局太接近原图
    var fixed = 0;
    for (var m = 0; m < TOTAL; m++) if (board[m] === m) fixed++;
    if (fixed > 3) return shuffle();
    return board;
  }

  function fmt(ms) {
    var s = Math.floor(ms / 1000);
    return s + "″";
  }

  function startTimer() {
    if (timer) return;
    started = Date.now();
    timer = window.setInterval(function () {
      timeEl.textContent = fmt(Date.now() - started);
    }, 500);
  }

  function stopTimer() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }

  function isWin() {
    for (var i = 0; i < TOTAL; i++) if (board[i] !== i) return false;
    return true;
  }

  function reset() {
    stopTimer();
    moves = 0;
    pick = -1;
    locked = false;
    movesEl.textContent = "0";
    timeEl.textContent = "0″";
    winEl.hidden = true;
    shuffle();
    build();
    Array.prototype.forEach.call(boardEl.children, function (c) {
      c.classList.remove("is-pick", "is-locked");
    });
  }

  boardEl.addEventListener("click", function (e) {
    var cell = e.target.closest(".gz-cell");
    if (!cell || locked) return;
    var idx = Number(cell.dataset.cell);

    if (pick === -1) {
      pick = idx;
      cell.classList.add("is-pick");
      return;
    }
    if (pick === idx) {
      cell.classList.remove("is-pick");
      pick = -1;
      return;
    }

    startTimer();
    var a = pick;
    var b = idx;
    var t = board[a];
    board[a] = board[b];
    board[b] = t;
    pick = -1;
    moves++;
    movesEl.textContent = String(moves);
    repaint();
    Array.prototype.forEach.call(boardEl.children, function (c) {
      c.classList.remove("is-pick");
    });

    if (isWin()) {
      locked = true;
      stopTimer();
      winEl.hidden = false;
      winEl.innerHTML =
        "<b>拼好了。</b>用了 " + moves + " 步、" + fmt(Date.now() - started) +
        "。<br />九宫山的云海，本来就该是完整的。";
    }
  });

  document.getElementById("pzShuffle").addEventListener("click", reset);

  document.getElementById("pzPeek").addEventListener("click", function () {
    var cells = boardEl.children;
    var on = true;
    Array.prototype.forEach.call(cells, function (c) {
      c.style.backgroundImage = 'url("' + IMG + '")';
      c.style.backgroundSize = "100% 100%";
      c.style.backgroundPosition = "center";
    });
    window.setTimeout(function () {
      if (!on) return;
      repaint();
    }, 1200);
  });

  reset();
})();
