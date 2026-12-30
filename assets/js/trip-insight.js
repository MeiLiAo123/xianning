/* =========================================================
   行程规划 · 行程体检（耗时环形图 + 够不够玩）
   assets/js/trip-insight.js
   ---------------------------------------------------------
   只读 plan.js 已经渲染出来的 DOM，不改它的任何一行：
     · 天数         ← #planResult .plan-day 的个数
     · 车程         ← .plan-item.is-drive 里的「车程约 N 分钟」
     · 游玩         ← .plan-item.is-spot 元信息里的「建议 N 小时 / 大半天」
     · 吃饭         ← .plan-item.is-food 的条数
   然后用 Canvas 画一个环，再给一句结论。
   删掉本文件，摘要恢复原样。
   ========================================================= */
(function () {
  "use strict";

  var box = document.getElementById("planResult");
  if (!box) return;

  var DAY_WINDOW = 540; /* 每天按 9 小时有效时间估算：09:00–18:00 */
  var COLORS = {
    drive: "#c8492f",
    play: "#e6b25f",
    eat: "#4f8a72",
    idle: "rgba(247, 241, 230, 0.16)"
  };
  var LABELS = { drive: "路上", play: "游玩", eat: "吃饭", idle: "机动 / 休息" };

  var spotsAll = window.XN_SPOTS || [];
  var matrix = (window.XN_TRIP && window.XN_TRIP.matrix) || {};

  var current = null;
  var tour = null;

  function num(text, re) {
    var m = String(text || "").match(re);
    return m ? Number(m[1]) : 0;
  }

  function readTrip() {
    var days = box.querySelectorAll(".plan-day").length;
    if (!days) return null;

    var drive = 0;
    Array.prototype.forEach.call(box.querySelectorAll(".plan-item.is-drive .plan-item-body h4"), function (h) {
      drive += num(h.textContent, /车程约\s*(\d+)\s*分钟/);
    });

    var play = 0;
    var picked = [];
    Array.prototype.forEach.call(box.querySelectorAll(".plan-item.is-spot"), function (li) {
      var meta = li.querySelector(".plan-item-meta");
      var txt = meta ? meta.textContent : "";
      if (/大半天/.test(txt)) play += 300;
      else play += Math.round(num(txt, /建议\s*([\d.]+)\s*小时/) * 60);
      var a = li.querySelector("h4 a");
      var name = a ? a.textContent.trim() : (li.querySelector("h4") ? li.querySelector("h4").textContent.trim() : "");
      var href = a ? a.getAttribute("href") || "" : "";
      var id = (href.match(/id=([^&]+)/) || [])[1] || "";
      if (name) picked.push({ id: id, name: name });
    });

    var eat = 0;
    Array.prototype.forEach.call(box.querySelectorAll(".plan-item.is-food"), function (li) {
      eat += /景区内/.test(li.textContent) ? 40 : 60;
    });

    var window_ = days * DAY_WINDOW;
    var busy = drive + play + eat;
    var idle = Math.max(0, window_ - busy);
    var ratio = window_ ? busy / window_ : 0;

    return {
      days: days,
      window: window_,
      drive: drive,
      play: play,
      eat: eat,
      idle: idle,
      ratio: ratio,
      picked: picked
    };
  }

  function hours(min) {
    var h = min / 60;
    return (h >= 10 ? h.toFixed(0) : h.toFixed(1)) + " 小时";
  }

  /* ---------- 环形图 ---------- */
  function draw(highlight) {
    if (!tour || !current) return;
    var canvas = tour.querySelector("canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = window.devicePixelRatio || 1;
    var size = canvas.clientWidth || 190;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    var cx = size / 2;
    var cy = size / 2;
    var thick = Math.max(14, size * 0.088);
    var r = size / 2 - thick - 4;
    var start = -Math.PI / 2;
    var total = current.window || 1;
    var order = ["drive", "play", "eat", "idle"];

    order.forEach(function (key) {
      var value = current[key];
      if (value <= 0) return;
      var sweep = (value / total) * Math.PI * 2;
      var on = !highlight || highlight === key;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + sweep);
      ctx.lineWidth = on ? thick : thick * 0.62;
      ctx.strokeStyle = COLORS[key];
      ctx.globalAlpha = on ? 1 : 0.34;
      ctx.lineCap = "butt";
      ctx.stroke();
      ctx.globalAlpha = 1;
      start += sweep;
    });

    /* 内圈细线，让环看起来更轻 */
    ctx.beginPath();
    ctx.arc(cx, cy, r - thick * 0.85, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(247, 241, 230, 0.10)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function legendHtml() {
    return ["drive", "play", "eat", "idle"].map(function (key) {
      return "<li data-key=\"" + key + "\"><i style=\"background:" + COLORS[key] + "\"></i>" +
        LABELS[key] + ' <b>' + (current[key] ? hours(current[key]) : "—") + "</b></li>";
    }).join("");
  }

  function verdict() {
    var r = current.ratio;
    if (r > 0.88) {
      return {
        cls: "is-tight",
        word: "有点赶",
        text: "一天里几乎没有空档。景点之间一堵车，后面就全往后挪；到最后一处往往是「打卡」而不是「看景」。"
      };
    }
    if (r > 0.66) {
      return {
        cls: "is-ok",
        word: "刚好",
        text: "每天排得满但不挤，傍晚能留出一小时吃饭和散步。这个强度，带长辈或小孩也跟得上。"
      };
    }
    return {
      cls: "is-easy",
      word: "宽松",
      text: "时间挺富余，走起来不累，但也意味着有些空档可以再塞一处。适合慢慢逛、多拍照。"
    };
  }

  function suggest() {
    var v = verdict();
    var pickedIds = current.picked.map(function (p) { return p.id; });

    if (v.word === "有点赶" && current.picked.length > 1) {
      var drop = current.picked[0];
      var dropHours = 0;
      Array.prototype.forEach.call(box.querySelectorAll(".plan-item.is-spot"), function (li) {
        var a = li.querySelector("h4 a");
        if (a && a.textContent.trim() === drop.name) {
          var meta = li.querySelector(".plan-item-meta");
          var txt = meta ? meta.textContent : "";
          dropHours = /大半天/.test(txt) ? 300 : Math.round(num(txt, /建议\s*([\d.]+)\s*小时/) * 60);
        }
      });
      return "建议砍掉 <em>" + drop.name + "</em>：" +
        (dropHours ? "这一处本身就占 " + hours(dropHours) + "，" : "") +
        "留下来的时间够把别的景点看得从容些，也不会天黑还在路上。想留它的话，就多排一天。";
    }

    if (v.word === "宽松") {
      var best = null;
      current.picked.forEach(function (p) {
        if (!p.id) return;
        spotsAll.forEach(function (s) {
          if (pickedIds.indexOf(s.id) >= 0) return;
          var d = matrix[p.id + "|" + s.id];
          if (d == null) d = matrix[s.id + "|" + p.id];
          if (d == null) return;
          if (!best || d < best.d) best = { spot: s, from: p.name, d: Number(d) };
        });
      });
      if (best) {
        return "还有余量，可以加 <em>" + best.spot.name + "</em>：从「" + best.from +
          "」过去约 " + best.d + " 分钟，正好填进现在的空档。";
      }
      return "还有余量，可以再加一处顺路的景点，或者把某一天改成「半天玩、半天泡汤」。";
    }

    var tightest = null;
    Array.prototype.forEach.call(box.querySelectorAll(".plan-item.is-drive"), function (li) {
      var d = num(li.querySelector("h4") ? li.querySelector("h4").textContent : "", /(\d+)/);
      if (!tightest || d > tightest.d) {
        var desc = li.querySelector("p") ? li.querySelector("p").textContent : "";
        tightest = { d: d, desc: desc };
      }
    });
    if (tightest && tightest.d >= 90) {
      return "最长的一段车是 <em>" + tightest.d + " 分钟</em>（" +
        String(tightest.desc).replace(/^前往/, "").replace(/。$/, "") +
        "）。出发前把这段放在上午，路上不堵，到了还有力气玩。";
    }
    return "排得刚好。唯一要提醒的是：景区之间的车程是估算值，节假日按 1.3 倍留时间更稳。";
  }

  var lastSig = "";

  function render() {
    current = readTrip();
    if (!current) return;

    /* 同一份行程不重复重画，避免自己插入节点又触发观察器 */
    var sig = [current.days, current.drive, current.play, current.eat, current.picked.length].join("|");
    if (sig === lastSig && box.querySelector(".ti")) return;
    lastSig = sig;

    var exist = box.querySelector(".ti");
    if (exist) exist.parentNode.removeChild(exist);

    tour = document.createElement("section");
    tour.className = "ti";
    tour.setAttribute("aria-label", "行程体检");

    var v = verdict();
    tour.innerHTML =
      '<div class="ti-ring">' +
        "<canvas width=\"190\" height=\"190\" aria-hidden=\"true\"></canvas>" +
        '<div class="ti-ring-center">' +
          "<strong>" + current.days + "<em>天</em></strong>" +
          "<span>有效 " + Math.round(current.window / 60) + " 小时</span>" +
        "</div>" +
      "</div>" +
      '<div class="ti-body">' +
        "<h3>这趟够不够玩<i class=\"ti-verdict " + v.cls + "\">" + v.word + "</i></h3>" +
        "<p>" + v.text + "</p>" +
        '<ul class="ti-legend">' + legendHtml() + "</ul>" +
        '<p class="ti-sug">' + suggest() + "</p>" +
      "</div>";

    var summary = box.querySelector(".plan-summary");
    if (summary && summary.parentNode) summary.parentNode.insertBefore(tour, summary.nextSibling);
    else box.insertBefore(tour, box.firstChild);

    draw(null);

    Array.prototype.forEach.call(tour.querySelectorAll(".ti-legend li"), function (li) {
      li.addEventListener("mouseenter", function () {
        Array.prototype.forEach.call(tour.querySelectorAll(".ti-legend li"), function (x) {
          x.classList.toggle("is-hot", x === li);
        });
        draw(li.getAttribute("data-key"));
      });
      li.addEventListener("mouseleave", function () {
        li.classList.remove("is-hot");
        draw(null);
      });
    });
  }

  /* plan.js 每次生成都整体换掉 innerHTML，这里跟着重画 */
  var timer = 0;
  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(render, 60);
  }

  if (window.MutationObserver) {
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].target === box) {
          schedule();
          return;
        }
      }
    }).observe(box, { childList: true });
  }

  window.addEventListener("resize", function () {
    if (tour) draw(null);
  });

  render();
})();
