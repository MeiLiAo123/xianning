/* =========================================================
   关于咸宁 · 万里茶道动画路线
   assets/js/tearoad-route.js
   ---------------------------------------------------------
   · 一条 SVG 虚线，用 stroke-dasharray / dashoffset 让它「走」起来
   · 四个节点靠 getPointAtLength 精确落在曲线上，不硬编码坐标
   · 点节点 → 动画停在那一段；「重走一遍」从头再来
   删掉本文件，茶道那一节回到原来的节点时间线。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("teaRoad");
  if (!host || !host.parentNode) return;
  if (document.getElementById("teaRoute")) return;

  var DURATION = 4200;
  var PATH_D = "M46,158 C140,150 168,74 268,86 S408,164 512,124 S666,52 792,70";

  var NODES = [
    {
      t: 0,
      name: "羊楼洞",
      en: "YANGLODONG",
      dy: -16,
      title: "起笔：赤壁羊楼洞",
      text: "茶在丘陵里种、在茶庄里压成砖。石板街上的独轮车把石头压出深槽，那些槽就是这条路的起点。"
    },
    {
      t: 0.34,
      name: "汉口",
      en: "HANKOU",
      dy: 30,
      title: "第一站：汉口集散",
      text: "砖茶顺陆水入长江，到汉口落栈。开埠之后，晋商、俄商都在这里设庄收货，汉口成了整条茶道的总闸口。"
    },
    {
      t: 0.68,
      name: "张家口",
      en: "KALGAN",
      dy: -16,
      title: "出关：张家口换骆驼",
      text: "水路到此为止。茶在张家口换成驼队，往北进草原。一块砖茶要走完这段，得靠牲口一步一步驮。"
    },
    {
      t: 1,
      name: "恰克图",
      en: "KYAKHTA",
      dy: 30,
      title: "终点：恰克图互市",
      text: "中俄边境的买卖城。砖茶在这里换成皮毛、呢绒，再往西一路卖到莫斯科——「万里」两个字，是大致算出来的。"
    }
  ];

  /* ---------- 骨架 ---------- */
  var box = document.createElement("div");
  box.className = "tr";
  box.id = "teaRoute";
  box.innerHTML =
    '<div class="tr-head">' +
      "<h4>一条虚线，从山里走到草原</h4>" +
      "<p>TEA ROAD · 点节点停下看那一段</p>" +
    "</div>" +
    '<div class="tr-stage">' +
      '<svg class="tr-svg" viewBox="0 0 840 210" role="img" aria-label="万里茶道示意路线：羊楼洞、汉口、张家口、恰克图">' +
        "<defs>" +
          '<linearGradient id="trGrad" x1="0" y1="1" x2="1" y2="0">' +
            '<stop offset="0" stop-color="#4f8a72" />' +
            '<stop offset="0.55" stop-color="#e6b25f" />' +
            '<stop offset="1" stop-color="#c8492f" />' +
          "</linearGradient>" +
        "</defs>" +
        '<path class="tr-base" d="' + PATH_D + '" />' +
        '<path class="tr-run" id="trRun" d="' + PATH_D + '" />' +
        '<g id="trNodes"></g>' +
      "</svg>" +
    "</div>" +
    '<div class="tr-bar">' +
      '<button type="button" class="tr-play" id="trPlay">▶ 重走一遍</button>' +
      '<span class="tr-meter"><i id="trMeter"></i></span>' +
    "</div>" +
    '<p class="tr-caption" id="trCap" aria-live="polite"></p>';

  host.parentNode.insertBefore(box, host);

  var run = box.querySelector("#trRun");
  var base = box.querySelector(".tr-base");
  var nodesG = box.querySelector("#trNodes");
  var meter = box.querySelector("#trMeter");
  var cap = box.querySelector("#trCap");
  var playBtn = box.querySelector("#trPlay");

  var path = null;
  var total = 0;

  /* 用一条看不见的 path 量长度：base 与 run 的 d 相同，取 base 即可 */
  var measure = base;
  if (typeof measure.getTotalLength === "function") {
    total = measure.getTotalLength();
  }

  if (!total) {
    /* 极老的浏览器：直接把线画全，节点按比例摆放 */
    box.querySelector(".tr-svg").querySelectorAll(".tr-run").forEach(function (p) {
      p.style.strokeDasharray = "none";
    });
  }

  path = measure;

  var dash = total || 0;
  run.style.strokeDasharray = dash ? dash + " " + dash : "none";
  run.style.strokeDashoffset = dash ? dash : 0;

  /* ---------- 节点 ---------- */
  var nodeEls = NODES.map(function (n, i) {
    var pt = total ? path.getPointAtLength(total * n.t) : { x: 60 + i * 240, y: 120 };
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "tr-node");
    g.setAttribute("data-i", String(i));
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", n.name + "，" + n.title);

    var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", pt.x);
    c.setAttribute("cy", pt.y);
    c.setAttribute("r", "5");
    g.appendChild(c);

    var name = document.createElementNS("http://www.w3.org/2000/svg", "text");
    name.setAttribute("x", pt.x);
    name.setAttribute("y", pt.y + n.dy);
    name.setAttribute("text-anchor", "middle");
    name.textContent = n.name + " · " + n.en;
    g.appendChild(name);

    nodesG.appendChild(g);
    return { el: g, len: total * n.t, data: n };
  });

  /* ---------- 状态 ---------- */
  var raf = 0;
  var startedAt = 0;
  var progress = 0; /* 0–1 */
  var paused = true;

  function paint(ratio) {
    progress = Math.max(0, Math.min(1, ratio));
    run.style.strokeDashoffset = dash ? dash * (1 - progress) : 0;
    meter.style.width = (progress * 100).toFixed(1) + "%";
    nodeEls.forEach(function (n) {
      n.el.classList.toggle("is-on", progress >= n.data.t - 0.001);
    });
  }

  function say(i) {
    var n = NODES[i];
    if (!n) return;
    cap.innerHTML = "<b>" + n.title + "</b>" + n.text;
    nodeEls.forEach(function (el, j) {
      el.el.classList.toggle("is-pick", j === i);
    });
  }

  function stop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    paused = true;
    playBtn.textContent = "▶ 重走一遍";
  }

  function step(now) {
    if (!startedAt) startedAt = now;
    var t = (now - startedAt) / DURATION;
    paint(t);
    if (t < 1) {
      raf = window.requestAnimationFrame(step);
    } else {
      raf = 0;
      paused = true;
      playBtn.textContent = "▶ 再走一遍";
      say(NODES.length - 1);
    }
  }

  function play() {
    stop();
    startedAt = 0;
    paint(0);
    paused = false;
    playBtn.textContent = "❙❙ 走着…";
    raf = window.requestAnimationFrame(step);
  }

  playBtn.addEventListener("click", play);

  function seek(i) {
    stop();
    var n = NODES[i];
    if (!n) return;
    paint(n.t);
    say(i);
    playBtn.textContent = "▶ 从头走一遍";
  }

  nodesG.addEventListener("click", function (e) {
    var g = e.target.closest ? e.target.closest(".tr-node") : null;
    if (g) seek(Number(g.getAttribute("data-i")));
  });

  nodesG.addEventListener("keydown", function (e) {
    var g = e.target.closest ? e.target.closest(".tr-node") : null;
    if (!g) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      seek(Number(g.getAttribute("data-i")));
    }
  });

  /* 滚到这块再跑，别在页面顶上白跑一遍 */
  paint(0);
  say(0);

  if ("IntersectionObserver" in window) {
    var once = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        once.disconnect();
        if (!paused) return;
        window.setTimeout(play, 220);
      });
    }, { threshold: 0.35 });
    once.observe(box);
  } else {
    play();
  }
})();
