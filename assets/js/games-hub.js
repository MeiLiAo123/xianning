/* =========================================================
   闲趣 · 游戏大厅
   assets/js/games-hub.js
   ---------------------------------------------------------
   点图标 → 只留这一局（body.gx-focus）、记一下玩过、滚动到位；
   点「返回大厅」→ 全部复原。
   地址栏会写 #play=xxx，直接分享/刷新也能落到同一局。
   删掉本文件，页面回到「所有游戏一路铺开」的样子。
   ========================================================= */
(function () {
  "use strict";

  var hub = document.getElementById("gxHub");
  if (!hub) return;

  var bar = document.getElementById("gxBar");
  var barName = document.getElementById("gxBarName");
  var backBtn = document.getElementById("gxBack");
  var nextBtn = document.getElementById("gxNext");
  var randomBtn = document.getElementById("gxRandom");

  var stages = Array.prototype.slice.call(document.querySelectorAll("[data-stage]"));
  // 统一挂上 gx-stage，样式层靠这个类做「只留当前一局」
  stages.forEach(function (s) {
    s.classList.add("gx-stage");
  });
  var tiles = Array.prototype.slice.call(hub.querySelectorAll(".gx-tile"));
  var order = tiles
    .map(function (t) {
      return t.getAttribute("data-go");
    })
    .filter(Boolean);

  var STORE_KEY = "xn_gx_played";
  var played = {};
  try {
    played = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {};
  } catch (e) {
    played = {};
  }

  function savePlayed() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(played));
    } catch (e) {}
  }

  function paintTiles() {
    tiles.forEach(function (t) {
      var id = t.getAttribute("data-go");
      t.classList.toggle("is-done", !!(id && played[id]));
    });
  }

  function stageOf(id) {
    for (var i = 0; i < stages.length; i++) {
      if (stages[i].getAttribute("data-stage") === id) return stages[i];
    }
    return null;
  }

  function nameOf(id) {
    for (var i = 0; i < tiles.length; i++) {
      if (tiles[i].getAttribute("data-go") === id) {
        var b = tiles[i].querySelector("b");
        return b ? b.textContent : id;
      }
    }
    return id;
  }

  function setHash(id) {
    if (!window.history || !history.replaceState) return;
    // 本地双击打开时 file:// 的 origin 是 null，replaceState 会抛 SecurityError
    // （在本地服务 http:// 下正常）。失败就跳过，不影响任何玩法。
    try {
      history.replaceState(null, "", id ? "#play=" + id : location.pathname + location.search);
    } catch (e) {
      /* file:// 下忽略 */
    }
  }

  function settleResize() {
    // 折叠/展开后，让 canvas 类游戏按新宽度重算一遍
    window.setTimeout(function () {
      window.dispatchEvent(new Event("resize"));
    }, 60);
  }

  function open(id, opts) {
    opts = opts || {};
    var target = stageOf(id);
    if (!target) return;

    document.body.dataset.gxPlaying = id;
    if (barName) barName.dataset.id = id;

    stages.forEach(function (s) {
      s.classList.toggle("is-open", s === target);
    });
    document.body.classList.add("gx-focus");

    if (bar && barName) {
      barName.textContent = nameOf(id);
      bar.classList.add("is-on");
    }

    played[id] = 1;
    savePlayed();
    paintTiles();

    if (opts.silent !== true) setHash(id);

    var navH = 86;
    var top = target.getBoundingClientRect().top + window.pageYOffset - navH;
    window.scrollTo({ top: top < 0 ? 0 : top, behavior: opts.instant ? "auto" : "smooth" });

    settleResize();
  }

  function close(opts) {
    opts = opts || {};
    document.body.classList.remove("gx-focus");
    stages.forEach(function (s) {
      s.classList.remove("is-open");
    });
    if (bar) bar.classList.remove("is-on");
    setHash("");

    if (opts.silent !== true) {
      var top = hub.getBoundingClientRect().top + window.pageYOffset - 92;
      window.scrollTo({ top: top < 0 ? 0 : top, behavior: opts.instant ? "auto" : "smooth" });
    }

    settleResize();
  }

  hub.addEventListener("click", function (e) {
    var tile = e.target.closest(".gx-tile");
    if (!tile) return;
    var id = tile.getAttribute("data-go");
    if (!id) return;
    e.preventDefault();
    open(id);
  });

  if (backBtn) {
    backBtn.addEventListener("click", function () {
      close();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var cur = (barName && barName.dataset.id) || document.body.dataset.gxPlaying || "";
      var i = order.indexOf(cur);
      var next = order[(i + 1 + order.length) % order.length];
      open(next);
    });
  }

  if (randomBtn) {
    randomBtn.addEventListener("click", function () {
      var pool = order.filter(function (id) {
        return !played[id];
      });
      if (!pool.length) pool = order;
      open(pool[Math.floor(Math.random() * pool.length)]);
    });
  }

  // 键盘 Esc 回大厅、← → 换一局
  document.addEventListener("keydown", function (e) {
    if (!document.body.classList.contains("gx-focus")) return;
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === "Escape") {
      close();
    } else if (e.key === "ArrowRight") {
      var cur = document.body.dataset.gxPlaying || "";
      var i = order.indexOf(cur);
      open(order[(i + 1 + order.length) % order.length]);
    } else if (e.key === "ArrowLeft") {
      var cur2 = document.body.dataset.gxPlaying || "";
      var j = order.indexOf(cur2);
      open(order[(j - 1 + order.length) % order.length]);
    }
  });

  // 带 #play=xxx 或老锚点 #quiz 进来
  (function boot() {
    paintTiles();
    var h = (location.hash || "").replace(/^#/, "");
    var id = "";
    if (h.indexOf("play=") === 0) id = h.slice(5);
    else if (h) id = h;
    if (id && stageOf(id)) {
      window.setTimeout(function () {
        open(id, { instant: true, silent: true });
      }, 120);
    }
  })();
})();
