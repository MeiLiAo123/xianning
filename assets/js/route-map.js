/* =========================================================
   咸宁 · 行程动线示意
   assets/js/route-map.js —— 功能 3（仅 plan.html 使用）
   ---------------------------------------------------------
   · 只观察 #planResult：行程一生成 / 切换 / 打开存档，图自动重画
   · 不改 plan.js，删掉本文件页面照旧
   · 站点位置用经纬度粗略换算到一张 1000×460 的示意底图上；
     当天只有 1 个景点时不画，免得出现一张空图
   ========================================================= */
(function () {
  "use strict";

  var box = document.getElementById("planResult");
  if (!box) return;

  var trip = window.XN_TRIP || {};
  var SPOTS = window.XN_SPOTS || [];

  var VB = { w: 1000, h: 460 };

  /* 六个景点的近似经纬度 */
  var COORDS = {
    chibi: { lat: 29.718, lng: 113.905 },
    lushuihu: { lat: 29.63, lng: 113.9 },
    yinshuidong: { lat: 29.575, lng: 114.33 },
    jiugongshan: { lat: 29.4, lng: 114.56 },
    zhuhai: { lat: 29.795, lng: 114.265 },
    wenquan: { lat: 29.86, lng: 114.325 }
  };

  /* 县市区参考点：手工摆在底图上，避让景点标签 */
  var COUNTIES = [
    { name: "嘉鱼县", x: 332, y: 92 },
    { name: "赤壁市", x: 166, y: 288 },
    { name: "咸安区", x: 668, y: 168 },
    { name: "崇阳县", x: 300, y: 332 },
    { name: "通城县", x: 168, y: 396 },
    { name: "通山县", x: 700, y: 302 }
  ];

  var LNG = { min: 113.75, max: 114.7 };
  var LAT = { min: 29.28, max: 29.99 };

  function project(lat, lng) {
    var x = 90 + ((lng - LNG.min) / (LNG.max - LNG.min)) * 820;
    var y = 400 - ((lat - LAT.min) / (LAT.max - LAT.min)) * 340;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  }

  function nameOf(id) {
    for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === id) return SPOTS[i].name;
    return id;
  }

  function countyOf(id) {
    var meta = (trip.meta && trip.meta[id]) || null;
    return meta && meta.county ? meta.county : "";
  }

  function minutes(a, b) {
    if (a === b) return 0;
    var m = trip.matrix || {};
    var v = m[a + "|" + b];
    if (v === undefined) v = m[b + "|" + a];
    return v === undefined ? 0 : v;
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /* 相邻两点画一段微微外扩的弧，比直线更像"走法" */
  function routePath(points) {
    if (points.length < 2) return "";
    var d = "M " + points[0].x + " " + points[0].y;
    for (var i = 1; i < points.length; i++) {
      var p = points[i - 1];
      var c = points[i];
      var dx = c.x - p.x;
      var dy = c.y - p.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var bow = Math.min(38, len * 0.16);
      var cx = (p.x + c.x) / 2 + (dy / len) * bow;
      var cy = (p.y + c.y) / 2 - (dx / len) * bow;
      d += " Q " + cx.toFixed(1) + " " + cy.toFixed(1) + " " + c.x + " " + c.y;
    }
    return d;
  }

  var REGION_PATH =
    "M 175 130 C 240 96 320 118 395 100 C 470 82 545 100 618 88 " +
    "C 700 74 775 104 838 132 C 890 156 916 205 900 252 " +
    "C 886 296 910 336 884 372 C 860 404 800 424 742 428 " +
    "C 686 432 646 404 596 398 C 548 392 516 418 462 420 " +
    "C 398 422 344 400 292 382 C 236 362 182 340 158 296 " +
    "C 134 252 148 206 172 168 C 172 152 168 140 175 130 Z";

  function buildFigure(ids, dayEl) {
    var fig = document.createElement("figure");
    fig.className = "xr-map";
    fig.setAttribute("data-sig", ids.join(">"));

    var points = [];
    var transfer = 0;
    ids.forEach(function (id) {
      var c = COORDS[id];
      if (!c) return;
      points.push({ id: id, name: nameOf(id), pos: project(c.lat, c.lng) });
    });
    for (var i = 1; i < ids.length; i++) transfer += minutes(ids[i - 1], ids[i]);

    var dayNoEl = dayEl.querySelector(".plan-day-no");
    var dayNo = dayNoEl ? dayNoEl.textContent.trim() : "行程";

    var head = document.createElement("div");
    head.className = "xr-map-head";
    head.innerHTML =
      "<strong>" + esc(dayNo) + " · 动线</strong>" +
      "<span>共 " + points.length + " 站" + (transfer ? " · 站间车程约 " + transfer + " 分钟" : "") + "</span>" +
      "<em>示意位置 · 非精确比例</em>";

    var body = document.createElement("div");
    body.className = "xr-map-body";

    var svg = [];
    svg.push(
      '<svg viewBox="0 0 ' + VB.w + " " + VB.h + '" role="img" aria-label="' +
        esc(dayNo + " 行程动线示意：" + points.map(function (p) { return p.name; }).join("、")) +
        '">'
    );

    svg.push('<path class="xr-region" d="' + REGION_PATH + '" />');

    COUNTIES.forEach(function (c) {
      svg.push(
        '<circle class="xr-county-dot" cx="' + c.x + '" cy="' + (c.y - 4) + '" r="2.4" />' +
        '<text class="xr-county" x="' + c.x + '" y="' + (c.y + 10) + '" text-anchor="middle">' + esc(c.name) + "</text>"
      );
    });

    var pts = points.map(function (p) { return p.pos; });
    if (pts.length > 1) svg.push('<path class="xr-route" d="' + routePath(pts) + '" />');

    points.forEach(function (p, index) {
      var tip = "第 " + (index + 1) + " 站 · " + p.name;
      var sub = index === 0 ? "当天从这里开始" : "从上一站车程约 " + minutes(ids[index - 1], ids[index]) + " 分钟";
      var county = countyOf(p.id);
      if (county) sub = county + " · " + sub;
      svg.push(
        '<g class="xr-pin" tabindex="0" role="button" aria-label="' + esc(tip + "，" + sub) +
          '" data-tip="' + esc(tip) + '" data-sub="' + esc(sub) +
          '" data-x="' + p.pos.x + '" data-y="' + p.pos.y + '">' +
          '<circle class="xr-pin-halo" cx="' + p.pos.x + '" cy="' + p.pos.y + '" r="22" />' +
          '<circle class="xr-pin-ring" cx="' + p.pos.x + '" cy="' + p.pos.y + '" r="13.5" />' +
          '<text class="xr-pin-num" x="' + p.pos.x + '" y="' + p.pos.y + '">' + (index + 1) + "</text>" +
          '<text class="xr-pin-name" x="' + p.pos.x + '" y="' + (p.pos.y + 32) + '">' + esc(p.name) + "</text>" +
          "</g>"
      );
    });

    svg.push("</svg>");
    body.innerHTML = svg.join("") + '<div class="xr-tip" role="status"></div>';

    fig.appendChild(head);
    fig.appendChild(body);

    var tipEl = body.querySelector(".xr-tip");
    var pins = body.querySelectorAll(".xr-pin");

    function show(pin) {
      var x = parseFloat(pin.getAttribute("data-x"));
      var y = parseFloat(pin.getAttribute("data-y"));
      tipEl.innerHTML =
        "<b>" + esc(pin.getAttribute("data-tip")) + "</b><br /><span>" + esc(pin.getAttribute("data-sub")) + "</span>";
      tipEl.style.left = (x / VB.w) * 100 + "%";
      tipEl.style.top = (y / VB.h) * 100 + "%";
      tipEl.classList.add("is-on");
    }

    function hide() {
      tipEl.classList.remove("is-on");
    }

    Array.prototype.forEach.call(pins, function (pin) {
      pin.addEventListener("pointerenter", function () { show(pin); });
      pin.addEventListener("pointerleave", hide);
      pin.addEventListener("focus", function () { show(pin); });
      pin.addEventListener("blur", hide);
    });

    return fig;
  }

  function collectIds(dayEl) {
    var links = dayEl.querySelectorAll('.plan-item.is-spot a[href*="spot.html?id="]');
    var ids = [];
    Array.prototype.forEach.call(links, function (a) {
      var m = (a.getAttribute("href") || "").match(/[?&]id=([^&]+)/);
      if (m) ids.push(decodeURIComponent(m[1]));
    });
    return ids;
  }

  var rendering = false;

  function render() {
    if (rendering) return;
    rendering = true;
    try {
      Array.prototype.forEach.call(box.querySelectorAll(".plan-day"), function (day) {
        var ids = collectIds(day);
        var existing = day.querySelector(".xr-map");
        var usable = ids.filter(function (id) { return !!COORDS[id]; });

        /* 1 站或 0 站不画图 */
        if (usable.length < 2) {
          if (existing) existing.remove();
          return;
        }
        if (existing && existing.getAttribute("data-sig") === ids.join(">")) return;

        var fig = buildFigure(ids, day);
        var headEl = day.querySelector(".plan-day-head");
        if (existing) existing.remove();
        if (headEl) headEl.insertAdjacentElement("afterend", fig);
        else day.insertBefore(fig, day.firstChild);
      });
    } catch (e) {
      /* 单天画不出来就跳过，不影响其他天与整页 */
    } finally {
      rendering = false;
    }
  }

  var timer = null;
  function schedule() {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(function () {
      timer = null;
      render();
    }, 60);
  }

  if (window.MutationObserver) {
    new MutationObserver(schedule).observe(box, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
