/* ===========================================================
   food-radar.js · 美食五维口味雷达
   五个维度：甜 / 咸 / 辣 / 鲜 / 油，0–10 分，Canvas 手绘
   分数是编辑给的「口味示意」，不是化学检测，页面上要写明
   =========================================================== */
(function () {
  "use strict";

  var AXES = ["甜", "咸", "辣", "鲜", "油"];

  /* 0–10，按各道菜的通行吃口给分，可随时改 */
  var SCORES = {
    guihua:  { 甜: 9, 咸: 1, 辣: 0, 鲜: 4, 油: 3 },
    chicken: { 甜: 1, 咸: 7, 辣: 2, 鲜: 10, 油: 9 },
    yugao:   { 甜: 2, 咸: 6, 辣: 1, 鲜: 9, 油: 6 },
    yuwan:   { 甜: 2, 咸: 6, 辣: 1, 鲜: 10, 油: 4 },
    wine:    { 甜: 8, 咸: 0, 辣: 0, 鲜: 2, 油: 0 },
    baotuo:  { 甜: 1, 咸: 8, 辣: 7, 鲜: 6, 油: 8 }
  };

  var GOLD = [230, 178, 95];
  var JADE = [79, 138, 114];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function currentId(foods) {
    var id = new URLSearchParams(location.search).get("id");
    for (var i = 0; i < foods.length; i++) if (foods[i].id === id) return id;
    return foods.length ? foods[0].id : null;
  }

  function scoreOf(id) {
    return SCORES[id] || { 甜: 5, 咸: 5, 辣: 3, 鲜: 6, 油: 4 };
  }

  function buildBlock(foods, food) {
    var root = document.getElementById("foodRoot");
    if (!root) return;

    var sec = document.createElement("section");
    sec.className = "section fr";
    sec.setAttribute("aria-labelledby", "frTitle");

    var cur = scoreOf(food.id);
    var legend = AXES.map(function (k) {
      var v = cur[k] || 0;
      return (
        '<li><span class="fr-k">' + k + "</span>" +
        '<span class="fr-track"><i class="fr-fill" data-fr-fill="' + k + '"></i></span>' +
        '<span class="fr-v">' + v + "</span></li>"
      );
    }).join("");

    var links = foods.map(function (f) {
      return (
        '<a href="food.html?id=' + encodeURIComponent(f.id) + '"' +
        (f.id === food.id ? ' class="is-now" aria-current="page"' : "") +
        ">" + esc(f.name) + "</a>"
      );
    }).join("");

    sec.innerHTML =
      '<div class="container">' +
        '<div class="section-head center">' +
          '<p class="eyebrow">口味坐标 / TASTE RADAR</p>' +
          "<h2 class=\"section-title\" id=\"frTitle\">" + esc(food.name) + " 的五种<em>味觉倾向</em></h2>" +
        "</div>" +
        '<div class="fr-wrap">' +
          '<div class="fr-stage"><canvas width="480" height="480" role="img" ' +
            'aria-label="' + esc(food.name) + " 的五维口味雷达：甜 " + cur.甜 + " 分、咸 " + cur.咸 +
            " 分、辣 " + cur.辣 + " 分、鲜 " + cur.鲜 + " 分、油 " + cur.油 + ' 分"></canvas></div>' +
          '<div>' +
            '<ul class="fr-legend">' + legend + "</ul>" +
            '<div class="fr-switch" aria-label="换一道菜看雷达">' + links + "</div>" +
          "</div>" +
        "</div>" +
        '<p class="fr-note">说明：这五个分数是本站按各道菜的通行吃口打的「示意分」（0–10），' +
        "用来把『偏甜还是偏咸、汤鲜还是重油』这类口头描述变成一张能对比的图，" +
        "不是检测数据，也不必当成标准答案。</p>" +
      "</div>";

    root.appendChild(sec);

    /* 条形图先长出来 */
    setTimeout(function () {
      Array.prototype.forEach.call(sec.querySelectorAll("[data-fr-fill]"), function (bar) {
        var k = bar.getAttribute("data-fr-fill");
        bar.style.width = Math.max(4, (cur[k] || 0) * 10) + "%";
      });
    }, 120);

    return sec;
  }

  function draw(sec, food) {
    var canvas = sec.querySelector("canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssSize = Math.min(canvas.parentNode.clientWidth - 28 || 440, 440);
    if (cssSize < 160) cssSize = 440;
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
    canvas.style.width = cssSize + "px";
    canvas.style.height = cssSize + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var cx = cssSize / 2;
    var cy = cssSize / 2;
    var R = cssSize * 0.32;
    var cur = scoreOf(food.id);
    var N = AXES.length;
    var start = -Math.PI / 2;

    function pt(i, r) {
      var a = start + (i * 2 * Math.PI) / N;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }

    function grid(alpha) {
      ctx.clearRect(0, 0, cssSize, cssSize);
      /* 同心五边形 */
      for (var ring = 1; ring <= 4; ring++) {
        var rr = (R * ring) / 4;
        ctx.beginPath();
        for (var i = 0; i < N; i++) {
          var p = pt(i, rr);
          if (i === 0) ctx.moveTo(p[0], p[1]);
          else ctx.lineTo(p[0], p[1]);
        }
        ctx.closePath();
        ctx.strokeStyle = "rgba(247,241,230," + (ring === 4 ? 0.28 : 0.13) * alpha + ")";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      /* 轴线 */
      for (var j = 0; j < N; j++) {
        var q = pt(j, R);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(q[0], q[1]);
        ctx.strokeStyle = "rgba(247,241,230,0.12)";
        ctx.stroke();

        /* 轴标签 */
        var lp = pt(j, R + 24);
        ctx.fillStyle = "rgba(247,241,230,0.72)";
        ctx.font = "500 13px 'PingFang SC','Microsoft YaHei',sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(AXES[j], lp[0], lp[1]);
      }
    }

    function poly(k) {
      ctx.beginPath();
      for (var i = 0; i < N; i++) {
        var v = ((cur[AXES[i]] || 0) / 10) * k;
        var p = pt(i, R * v);
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath();
    }

    function frame(k) {
      grid(1);
      poly(k);
      var g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      g.addColorStop(0, "rgba(" + GOLD.join(",") + ",0.42)");
      g.addColorStop(1, "rgba(" + JADE.join(",") + ",0.42)");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgba(242,213,154,0.9)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      /* 顶点小圆 + 分数 */
      for (var i = 0; i < N; i++) {
        var v = ((cur[AXES[i]] || 0) / 10) * k;
        var p = pt(i, R * v);
        ctx.beginPath();
        ctx.arc(p[0], p[1], 3, 0, Math.PI * 2);
        ctx.fillStyle = "#f2d59a";
        ctx.fill();
        if (k > 0.98) {
          ctx.fillStyle = "rgba(247,241,230,0.55)";
          ctx.font = "11px 'PingFang SC','Microsoft YaHei',sans-serif";
          ctx.fillText(String(cur[AXES[i]] || 0), p[0], p[1] - 12);
        }
      }
    }

    /* 入视再画，画一次 700ms 的展开动画 */
    var played = false;
    function play() {
      if (played) return;
      played = true;
      var t0 = 0;
      function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / 700);
        var ease = 1 - Math.pow(1 - k, 3);
        frame(ease < 0.02 ? 0.02 : ease);
        if (k < 1) {
          if (window.requestAnimationFrame) window.requestAnimationFrame(step);
          else frame(1);
        }
      }
      if (window.requestAnimationFrame) window.requestAnimationFrame(step);
      else frame(1);
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) {
            play();
            io.disconnect();
          }
        });
      }, { threshold: 0.2 });
      io.observe(canvas);
    } else {
      play();
    }

    /* 窗口变了重画最终帧 */
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        played = true;
        draw(sec, food);
      }, 220);
    });
  }

  function init() {
    var foods = window.XN_FOODS || [];
    if (!foods.length) return;
    var id = currentId(foods);
    if (!id) return;
    var food = null;
    for (var i = 0; i < foods.length; i++) if (foods[i].id === id) food = foods[i];
    if (!food) return;

    var sec = buildBlock(foods, food);
    if (sec) draw(sec, food);
  }

  /* 美食页内容由 food.js 先渲染，等一会再挂上去 */
  function boot() {
    if (document.getElementById("foodRoot")) {
      init();
    } else {
      setTimeout(boot, 120);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.XNFoodRadar = { scores: SCORES, axis: AXES };
})();
