/* =========================================================
   行程规划 · 车程热力矩阵（6×6）
   assets/js/heatmap.js
   ---------------------------------------------------------
   数据全部来自 window.XN_TRIP.matrix，不新造任何数字。
   越红越远；点格子读一句「A → B 约 N 分钟」。
   键盘：Tab 进入，方向键在格子间走，Enter 读数。
   ========================================================= */
(function () {
  "use strict";

  var table = document.getElementById("distanceTable");
  if (!table) return;
  var wrap = table.closest(".distance-wrap") || table.parentNode;
  if (!wrap) return;

  var trip = window.XN_TRIP || {};
  var matrix = trip.matrix || {};
  var all = window.XN_SPOTS || [];
  var ORDER = ["chibi", "jiugongshan", "yinshuidong", "lushuihu", "zhuhai", "wenquan"];

  var spots = ORDER.map(function (id) {
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }).filter(Boolean);
  if (spots.length < 2) return;

  var MAX = 0;
  Object.keys(matrix).forEach(function (k) {
    var v = Number(matrix[k]);
    if (v > MAX) MAX = v;
  });
  if (!MAX) MAX = 160;

  function drive(a, b) {
    if (a === b) return 0;
    var v = matrix[a + "|" + b];
    if (v == null) v = matrix[b + "|" + a];
    return v == null ? null : Number(v);
  }

  function shortName(spot) {
    return String(spot.name || "").replace(/古战场|国家森林公园|温泉汤池|汤池/g, "").slice(0, 4);
  }

  function fmt(min) {
    if (min < 60) return min + " 分钟";
    var h = Math.floor(min / 60);
    var m = min % 60;
    return m ? h + " 小时 " + m + " 分" : h + " 小时";
  }

  /* 0 → 青绿（近），MAX → 朱红（远） */
  function tint(min) {
    var t = Math.max(0, Math.min(1, min / MAX));
    var hue = 160 - 154 * t;
    var sat = 26 + 36 * t;
    var light = 34 + 13 * t;
    var alpha = 0.16 + 0.62 * t;
    return {
      bg: "hsl(" + hue.toFixed(0) + " " + sat.toFixed(0) + "% " + light.toFixed(0) + "% / " + alpha.toFixed(2) + ")",
      t: t
    };
  }

  /* ---------- 骨架 ---------- */
  var box = document.createElement("div");
  box.className = "hm";
  box.innerHTML =
    '<div class="hm-head">' +
      '<h3>车程热力矩阵 · 六个景点两两对看</h3>' +
      '<p>单位分钟 · 自驾估算 · 点格子读数</p>' +
    "</div>" +
    '<div class="hm-legend"><span>近</span><i class="hm-scale"></i><span>远</span>' +
      '<span style="margin-left:6px">最长 ' + fmt(MAX) + "</span></div>" +
    '<div class="hm-grid" role="grid" aria-label="六个景点之间的自驾车程"></div>' +
    '<div class="hm-read" id="hmRead" aria-live="polite">' +
      "<strong>点一个格子</strong>" +
      "<span>横竖交叉的那两处景点，就是这一格的车程。对角线是自己和自己，不用看。</span>" +
    "</div>";

  var grid = box.querySelector(".hm-grid");
  var read = box.querySelector("#hmRead");

  grid.appendChild(el("div", "hm-corner", "起点 ＼ 终点"));

  spots.forEach(function (s) {
    grid.appendChild(el("div", "hm-col", shortName(s)));
  });

  var cells = [];
  spots.forEach(function (from, i) {
    grid.appendChild(el("div", "hm-row", shortName(from)));
    spots.forEach(function (to, j) {
      var d = drive(from.id, to.id);
      var cell = document.createElement("button");
      cell.type = "button";
      cell.className = "hm-cell";
      cell.dataset.from = from.id;
      cell.dataset.to = to.id;

      if (i === j || d == null) {
        cell.classList.add("is-self");
        cell.textContent = "·";
        cell.disabled = true;
        cell.setAttribute("aria-label", shortName(from) + " 自身");
      } else {
        var c = tint(d);
        cell.style.background = c.bg;
        cell.textContent = d;
        cell.setAttribute("aria-label", shortName(from) + " 到 " + shortName(to) + " 约 " + d + " 分钟");
        cell.addEventListener("click", function () {
          cells.forEach(function (x) { x.classList.remove("is-pick"); });
          cell.classList.add("is-pick");
          readCell(from, to, d);
        });
      }
      cells.push(cell);
      grid.appendChild(cell);
    });
  });

  function readCell(from, to, d) {
    var far = d >= 120;
    var mid = d >= 80 && d < 120;
    var tip = far
      ? "两头隔着山，别排进同一个半天；要么住一晚，要么二选一。"
      : mid
        ? "同一片区的两处，可以前后脚走，中间留出吃饭的时间。"
        : "离得近，半天里排两处很轻松。";
    read.innerHTML =
      "<strong>" + from.name + " → " + to.name + "</strong>" +
      "<span>约 " + fmt(d) +
        '<i class="hm-tag' + (far ? " is-warn" : "") + '">' + (far ? "跨片区" : mid ? "中等" : "同片区") + "</i>" +
        "<br />" + tip + "</span>";
  }

  /* ---------- 键盘：方向键在格子里走 ---------- */
  var n = spots.length;
  cells.forEach(function (c) { c.tabIndex = -1; });
  var first = cells.filter(function (c) { return !c.disabled; })[0];
  if (first) first.tabIndex = 0;

  grid.addEventListener("keydown", function (e) {
    var cur = e.target.closest ? e.target.closest(".hm-cell") : null;
    if (!cur) return;
    var idx = cells.indexOf(cur);
    var row = Math.floor(idx / n);
    var col = idx % n;
    var next = null;
    if (e.key === "ArrowRight") next = row * n + Math.min(n - 1, col + 1);
    else if (e.key === "ArrowLeft") next = row * n + Math.max(0, col - 1);
    else if (e.key === "ArrowDown") next = Math.min(cells.length - 1, idx + n);
    else if (e.key === "ArrowUp") next = Math.max(0, idx - n);
    if (next == null) return;
    e.preventDefault();
    var target = cells[next];
    if (!target || target.disabled) return;
    cells.forEach(function (c) { c.tabIndex = -1; });
    target.tabIndex = 0;
    target.focus();
  });

  box.addEventListener("focusin", function (e) {
    var c = e.target.closest ? e.target.closest(".hm-cell") : null;
    if (!c || c.disabled) return;
    cells.forEach(function (x) { x.tabIndex = -1; });
    c.tabIndex = 0;
  });

  if (wrap.parentNode) wrap.parentNode.insertBefore(box, wrap.nextSibling);

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
})();
