/* =========================================================
   咸宁 · 滚动叙事（第 24 波重做）
   assets/js/scroll-story.js
   ---------------------------------------------------------
   1. 首屏/模块的出现动画：带"自救"——任何 .reveal 只要进了视口
      就一定显形，脚本后加的元素（美食卡、版权栏等）也一样，
      不会再出现「内容永远透明、只剩一大片背景」。
   2. 右侧章节光点：滚动点亮，点击跳转。
   3. 章节序号 + 顶部金线；标题字距收紧；网格逐张错峰。
   4. 首屏随滚动轻微退场。
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     1. 出现动画的兜底（这一版最重要的修复）
     ========================================================= */

  var scanQueued = false;

  function revealInView() {
    scanQueued = false;
    if (reduced) return;
    var vh = window.innerHeight || root.clientHeight || 800;
    var list = document.querySelectorAll(".reveal:not(.in-view)");
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue; /* 还没排版，等一下一轮 */
      /* 视口上方（已经滚过去）或视口内的，都直接显形 */
      if (r.top < vh * 0.94) el.classList.add("in-view");
    }
  }

  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    window.requestAnimationFrame(revealInView);
  }

  window.addEventListener("scroll", queueScan, { passive: true });
  window.addEventListener("resize", queueScan);
  window.addEventListener("load", function () {
    queueScan();
    window.setTimeout(revealInView, 400);
  });

  /* 有些卡片是脚本后插进来的（比如美食卡外层、页脚），
     多扫几轮，新来的也照样认 */
  var ticks = 0;
  var timer = window.setInterval(function () {
    revealInView();
    ticks++;
    if (ticks > 40) window.clearInterval(timer); /* 约 20 秒后收工，滚动时仍会继续兜底 */
  }, 500);

  if ("MutationObserver" in window) {
    var mo = new MutationObserver(function () {
      queueScan();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* 先把首屏、已经进视口的处理掉 */
  revealInView();

  /* =========================================================
     2. 章节导航
     ========================================================= */

  var sections = [];
  var railItems = [];
  var current = -1;

  function textOf(el) {
    if (!el) return "";
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  /* 不是章节的锚点（浮层、工具面板）不进章节导航 */
  var SKIP = { aiPanel: 1 };
  /* 没有标题的章节，用一句人话兜底，别露出 id */
  var FALLBACK = { compare: "春秋对照", county: "一城六县", today: "今天去哪儿", film: "城市影像" };

  function collectSections() {
    var nodes = document.querySelectorAll("main section[id], section[id]");
    var seen = {};
    Array.prototype.forEach.call(nodes, function (node) {
      var id = node.getAttribute("id");
      if (!id || seen[id] || SKIP[id]) return;
      seen[id] = 1;
      if (node.offsetHeight && node.offsetHeight < 140) return;
      var title = textOf(node.querySelector(".section-title, h2"));
      if (!title || title.length > 18) {
        var h = node.querySelector("h1, h2");
        title = h ? textOf(h).slice(0, 18) : "";
      }
      if (!title || title.length > 18) title = FALLBACK[id] || "";
      if (!title) return;
      sections.push({ el: node, id: id, title: title });
    });
  }

  function buildRail() {
    if (sections.length < 2) return;
    var rail = document.createElement("nav");
    rail.className = "xn-rail";
    rail.setAttribute("aria-label", "页面章节导航");
    var list = document.createElement("ul");

    sections.forEach(function (item, i) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "xn-rail-dot";
      btn.setAttribute("aria-label", "跳到第 " + (i + 1) + " 章：" + (item.title || item.id));
      btn.innerHTML = '<i aria-hidden="true"></i><span>' + (item.title || item.id) + "</span>";
      btn.addEventListener("click", function () {
        var top = item.el.getBoundingClientRect().top + window.pageYOffset - 78;
        window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
      });
      li.appendChild(btn);
      list.appendChild(li);
      railItems.push(btn);
    });

    rail.appendChild(list);
    document.body.appendChild(rail);

    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var idx = -1;
          for (var k = 0; k < sections.length; k++) {
            if (sections[k].el === entry.target) { idx = k; break; }
          }
          if (idx >= 0) setActive(idx);
        });
      },
      { rootMargin: "-46% 0px -46% 0px", threshold: 0 }
    );
    sections.forEach(function (item) { obs.observe(item.el); });
    setActive(0);
  }

  function setActive(idx) {
    if (idx === current) return;
    current = idx;
    railItems.forEach(function (btn, i) {
      btn.classList.toggle("is-active", i === idx);
      btn.setAttribute("aria-current", i === idx ? "true" : "false");
    });
  }

  /* =========================================================
     3. 章节序号 + 金线
     ========================================================= */

  function decorateChapters() {
    sections.forEach(function (item, i) {
      if (item.el.classList.contains("hero") || item.el.classList.contains("film")) return;
      item.el.classList.add("xn-chap");
      var n = i + 1;
      item.el.setAttribute("data-xn-chap", n < 10 ? "0" + n : String(n));
    });

    if ("IntersectionObserver" in window) {
      var seenObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) entry.target.classList.add("is-seen");
          });
        },
        { threshold: 0.08 }
      );
      sections.forEach(function (item) { seenObs.observe(item.el); });
    } else {
      sections.forEach(function (item) { item.el.classList.add("is-seen"); });
    }
  }

  /* =========================================================
     4. 出现动画的变体（只是加个位移方向，可见性仍由 .in-view 决定）
     ========================================================= */

  var GRIDS = [".spots-grid", ".food-grid", ".seasons-grid", ".stats-grid", ".about-grid", ".footer-grid"];

  function decorateReveals() {
    if (reduced) return;
    var hero = document.querySelector(".hero");
    var decorated = [];

    /* 标题：字距从松到紧 */
    Array.prototype.forEach.call(document.querySelectorAll(".section-title.reveal"), function (el) {
      if (hero && hero.contains(el)) return;
      el.classList.add("rv-title");
      decorated.push(el);
    });

    /* 网格子项：逐张升起，每张多等 70ms */
    GRIDS.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (grid) {
        Array.prototype.forEach.call(grid.children, function (child, i) {
          if (!child.classList || !child.classList.contains("reveal")) return;
          if (child.classList.contains("rv-up")) return;
          child.classList.add("rv-up");
          child.style.setProperty("--rv-delay", Math.min(i, 6) * 70 + "ms");
          decorated.push(child);
        });
      });
    });
  }

  /* =========================================================
     5. 首屏随滚动退场
     ========================================================= */

  var heroContent = null;
  var heroSlides = null;
  var pRaf = null;

  function parallax() {
    pRaf = null;
    if (!heroContent) return;
    var y = window.scrollY || window.pageYOffset || 0;
    var vh = window.innerHeight || 800;
    var p = Math.min(1, Math.max(0, y / (vh * 0.9)));
    heroContent.style.transform = "translate3d(0," + (p * 34).toFixed(1) + "px,0)";
    heroContent.style.opacity = String(1 - p * 0.85);
    if (heroSlides) heroSlides.style.transform = "translate3d(0," + (p * 22).toFixed(1) + "px,0)";
  }

  function onScrollParallax() {
    if (pRaf) return;
    pRaf = window.requestAnimationFrame(parallax);
  }

  /* =========================================================
     启动
     ========================================================= */

  function init() {
    collectSections();
    buildRail();
    decorateChapters();
    decorateReveals();

    heroContent = document.querySelector(".hero .hero-content");
    heroSlides = document.querySelector(".xn-season-bg");
    if (heroContent && !reduced) {
      window.addEventListener("scroll", onScrollParallax, { passive: true });
      parallax();
    }

    revealInView();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
