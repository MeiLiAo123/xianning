/* =========================================================
   小游戏 09 · 桂乡记忆
   assets/js/game-memory.js
   ---------------------------------------------------------
   六对咸宁意象（赤壁 / 竹海 / 温泉 / 隐水洞 / 陆水湖 / 桂花），
   翻开两张配对，记步数与用时，最好成绩存在本机。
   ========================================================= */
(function () {
  "use strict";

  var root = document.getElementById("memoryGame");
  if (!root) return;

  var PAIRS = [
    { char: "赤", name: "赤壁古战场" },
    { char: "竹", name: "星星竹海" },
    { char: "泉", name: "温泉汤池" },
    { char: "洞", name: "隐水洞" },
    { char: "湖", name: "陆水湖" },
    { char: "桂", name: "桂花之乡" }
  ];

  var BEST_KEY = "xn_mem_best";

  root.innerHTML =
    '<div class="gz-wrap">' +
    '<div class="gz-top">' +
    '<div class="gz-stats">' +
    '<span class="gz-stat">步数<b id="mmMoves">0</b></span>' +
    '<span class="gz-stat">用时<b id="mmTime">0″</b></span>' +
    '<span class="gz-stat">最好<b id="mmBest">—</b></span>' +
    "</div>" +
    '<div class="gz-actions">' +
    '<button type="button" class="g-btn g-btn-ghost" id="mmReset">再来一局</button>' +
    "</div>" +
    "</div>" +
    '<div class="gz-mem" id="mmBoard" aria-label="记忆翻牌盘面"></div>' +
    '<p class="gz-hint">十二张牌，六对地名。翻开两张，一样就留下；全部配上就算通关。</p>' +
    '<div class="gz-win" id="mmWin" hidden></div>' +
    "</div>";

  var boardEl = document.getElementById("mmBoard");
  var movesEl = document.getElementById("mmMoves");
  var timeEl = document.getElementById("mmTime");
  var bestEl = document.getElementById("mmBest");
  var winEl = document.getElementById("mmWin");

  var deck = [];
  var openIdx = [];
  var moves = 0;
  var pairsLeft = 0;
  var timer = null;
  var started = 0;
  var busy = false;

  function readBest() {
    try {
      return JSON.parse(localStorage.getItem(BEST_KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  function paintBest() {
    var b = readBest();
    bestEl.textContent = b && b.moves ? b.moves + " 步" : "—";
  }

  function fmt(ms) {
    return Math.floor(ms / 1000) + "″";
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

  function shuffleArr(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function deal() {
    stopTimer();
    deck = [];
    PAIRS.forEach(function (p, i) {
      deck.push({ key: i, char: p.char, name: p.name });
      deck.push({ key: i, char: p.char, name: p.name });
    });
    shuffleArr(deck);

    moves = 0;
    pairsLeft = PAIRS.length;
    openIdx = [];
    busy = false;
    movesEl.textContent = "0";
    timeEl.textContent = "0″";
    winEl.hidden = true;

    boardEl.innerHTML = deck
      .map(function (c, i) {
        return (
          '<button type="button" class="gz-card" data-i="' + i + '" aria-label="第 ' + (i + 1) + ' 张牌">' +
          '<span class="gz-card-face gz-card-back">咸</span>' +
          '<span class="gz-card-face gz-card-front">' + c.char +
          "<small>" + c.name + "</small></span>" +
          "</button>"
        );
      })
      .join("");
  }

  function finish() {
    stopTimer();
    var used = Date.now() - started;
    var best = readBest();
    var isBest = !best || moves < best.moves;
    if (isBest) {
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify({ moves: moves, time: used }));
      } catch (e) {}
      paintBest();
    }
    winEl.hidden = false;
    winEl.innerHTML =
      "<b>六对全配上了。</b>用了 " + moves + " 步、" + fmt(used) + "。" +
      (isBest ? "<br />这是你目前最好的一次。" : "");
  }

  boardEl.addEventListener("click", function (e) {
    var card = e.target.closest(".gz-card");
    if (!card || busy) return;
    var i = Number(card.dataset.i);
    if (card.classList.contains("is-open") || card.classList.contains("is-paired")) return;

    startTimer();
    card.classList.add("is-open");
    openIdx.push(i);

    if (openIdx.length < 2) return;

    moves++;
    movesEl.textContent = String(moves);

    var a = openIdx[0];
    var b = openIdx[1];
    var cards = boardEl.children;

    if (deck[a].key === deck[b].key) {
      cards[a].classList.add("is-paired");
      cards[b].classList.add("is-paired");
      openIdx = [];
      pairsLeft--;
      if (pairsLeft === 0) finish();
      return;
    }

    busy = true;
    window.setTimeout(function () {
      cards[a].classList.remove("is-open");
      cards[b].classList.remove("is-open");
      openIdx = [];
      busy = false;
    }, 720);
  });

  document.getElementById("mmReset").addEventListener("click", function () {
    deal();
    paintBest();
  });

  deal();
  paintBest();
})();
