/* ===========================================================
   footprint.js · 我的足迹（本地统计）
   -----------------------------------------------------------
   只读这些已有键：xn_fav_spots / xn_fav_foods / xn_journal_entries
   / xn_gx_played / xn_county_visited / xn_riddle_log / xn_facts_drawn
   / xn_arrow_best / xn_df(方言小测) 等；不写、不上传。
   =========================================================== */
(function () {
  "use strict";

  var TOTAL_SPOTS = 6;
  var TOTAL_FOODS = 6;
  var TOTAL_GAMES = 13;
  var TOTAL_COUNTIES = 6;
  var TOTAL_FACTS = 20;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var val = JSON.parse(raw);
      return val == null ? fallback : val;
    } catch (e) {
      return fallback;
    }
  }

  function asArray(v) {
    return Array.isArray(v) ? v : [];
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function collect() {
    var favSpots = asArray(read("xn_fav_spots", []));
    var favFoods = asArray(read("xn_fav_foods", []));
    var journals = asArray(read("xn_journal_entries", []));
    var played = asArray(read("xn_gx_played", []));
    var counties = asArray(read("xn_county_visited", []));
    var facts = asArray(read("xn_facts_drawn", []));
    var riddle = read("xn_riddle_log", {}) || {};
    var arrowBest = Number(read("xn_arrow_best", 0)) || 0;

    var riddleRight = 0;
    Object.keys(riddle).forEach(function (day) {
      var d = riddle[day];
      if (d && typeof d === "object") riddleRight += Number(d.right) || 0;
    });

    return {
      favSpots: favSpots.length,
      favFoods: favFoods.length,
      journals: journals.length,
      played: played.length,
      counties: counties.length,
      facts: facts.length,
      riddleRight: riddleRight,
      arrowBest: arrowBest
    };
  }

  /* 探索度：四个维度等权，每个维度封顶 100% */
  function exploreRate(s) {
    var a = Math.min(1, (s.favSpots + s.favFoods) / (TOTAL_SPOTS + TOTAL_FOODS));
    var b = Math.min(1, s.journals / 3);
    var c = Math.min(1, s.played / TOTAL_GAMES);
    var d = Math.min(1, s.counties / TOTAL_COUNTIES);
    return (a + b + c + d) / 4;
  }

  var BADGES = [
    { id: "fav", label: "先收藏一处", test: function (s) { return s.favSpots + s.favFoods >= 1; } },
    { id: "journal", label: "写过游记", test: function (s) { return s.journals >= 1; } },
    { id: "taste", label: "收藏三道菜", test: function (s) { return s.favFoods >= 3; } },
    { id: "game", label: "玩过六款小游戏", test: function (s) { return s.played >= 6; } },
    { id: "county", label: "走遍咸宁六县", test: function (s) { return s.counties >= TOTAL_COUNTIES; } },
    { id: "archer", label: "箭雨活过 20 秒", test: function (s) { return s.arrowBest >= 20000; } }
  ];

  function build() {
    var host = document.getElementById("footprint");
    if (!host) return;

    var s = collect();
    var rate = exploreRate(s);

    var rows = [
      { k: "收藏的景点与美食", v: s.favSpots + " + " + s.favFoods, p: Math.min(1, (s.favSpots + s.favFoods) / (TOTAL_SPOTS + TOTAL_FOODS)) },
      { k: "写下的游记", v: s.journals + " 篇", p: Math.min(1, s.journals / 3) },
      { k: "玩过的小游戏", v: s.played + " / " + TOTAL_GAMES, p: Math.min(1, s.played / TOTAL_GAMES) },
      { k: "点亮的县市区", v: s.counties + " / " + TOTAL_COUNTIES, p: Math.min(1, s.counties / TOTAL_COUNTIES) },
      { k: "答对的每日一谜", v: s.riddleRight + " 题", p: Math.min(1, s.riddleRight / 10) },
      { k: "抽到的冷知识", v: s.facts + " / " + TOTAL_FACTS, p: Math.min(1, s.facts / TOTAL_FACTS) }
    ];

    host.innerHTML =
      '<div class="container">' +
        '<div class="section-head center">' +
          '<p class="eyebrow">我的足迹 / MY FOOTPRINT</p>' +
          '<h2 class="section-title">这台电脑上，你走过<em>多少咸宁</em></h2>' +
        "</div>" +
        '<div class="fp-grid">' +
          '<div class="fp-donut">' +
            '<canvas width="260" height="260" role="img" aria-label="探索度 ' + Math.round(rate * 100) + '%"></canvas>' +
            '<div class="fp-donut-mid">' +
              '<span class="fp-donut-num">' + Math.round(rate * 100) + "%</span>" +
              '<span class="fp-donut-label">探索度</span>' +
            "</div>" +
          "</div>" +
          "<div>" +
            '<ul class="fp-stats">' +
              rows.map(function (r) {
                return (
                  "<li>" +
                    '<span class="fp-k">' + esc(r.k) + "</span>" +
                    '<span class="fp-v">' + esc(r.v) + "</span>" +
                    '<span class="fp-bar"><i data-fp-w="' + Math.round(r.p * 100) + '"></i></span>' +
                  "</li>"
                );
              }).join("") +
            "</ul>" +
            '<div class="fp-badges">' +
              BADGES.map(function (b) {
                var on = b.test(s);
                return '<span class="fp-badge' + (on ? " is-on" : "") + '"><i></i>' + esc(b.label) + "</span>";
              }).join("") +
            "</div>" +
          "</div>" +
        "</div>" +
        (rate === 0
          ? '<p class="fp-empty">还没有任何记录。去<a href="spots.html">山水胜境</a>点个收藏、去<a href="games.html">闲趣</a>玩一局，这里就会开始长东西。</p>'
          : "") +
        '<p class="fp-note">以上全部来自这台电脑浏览器里的本地记录（前缀 <code>xn_</code> 的 localStorage 键），换电脑或清空缓存就会归零；没有账号体系，也不会上传任何数据。</p>' +
      "</div>";

    /* 条形图 */
    setTimeout(function () {
      Array.prototype.forEach.call(host.querySelectorAll("[data-fp-w]"), function (el) {
        el.style.width = el.getAttribute("data-fp-w") + "%";
      });
    }, 140);

    drawDonut(host.querySelector("canvas"), rate);
  }

  function drawDonut(canvas, rate) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = 260;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var cx = size / 2;
    var cy = size / 2;
    var R = size * 0.4;
    var w = 14;

    function frame(p) {
      ctx.clearRect(0, 0, size, size);

      /* 底环 */
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(247,241,230,0.1)";
      ctx.lineWidth = w;
      ctx.stroke();

      /* 进度环 */
      if (p > 0) {
        var g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        g.addColorStop(0, "#b9822f");
        g.addColorStop(1, "#f2d59a");
        ctx.beginPath();
        ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p, false);
        ctx.strokeStyle = g;
        ctx.lineWidth = w;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      /* 刻度点：13 个小点表示 13 款游戏的总量感 */
      for (var i = 0; i < TOTAL_GAMES; i++) {
        var a = -Math.PI / 2 + (i * 2 * Math.PI) / TOTAL_GAMES;
        var x = cx + Math.cos(a) * (R - w - 10);
        var y = cy + Math.sin(a) * (R - w - 10);
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(247,241,230,0.22)";
        ctx.fill();
      }
    }

    var played = false;
    function play() {
      if (played) return;
      played = true;
      var t0 = 0;
      function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / 800);
        var ease = 1 - Math.pow(1 - k, 3);
        frame(rate * ease);
        if (k < 1 && window.requestAnimationFrame) window.requestAnimationFrame(step);
      }
      if (window.requestAnimationFrame) window.requestAnimationFrame(step);
      else frame(rate);
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) {
            play();
            io.disconnect();
          }
        });
      }, { threshold: 0.25 });
      io.observe(canvas);
    } else {
      play();
    }
  }

  function init() {
    if (!document.getElementById("footprint")) return;
    build();
    /* 在游记页新增/删除游记后，回来这里数字要跟着变 */
    window.addEventListener("focus", function () {
      var host = document.getElementById("footprint");
      if (host) build();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
