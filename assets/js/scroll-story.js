/* =========================================================
   咸宁 · 滚动叙事
   assets/js/scroll-story.js —— 第 23 波功能 3
   ---------------------------------------------------------
   让"往下滑"变成"往下读"：
   · 右侧章节光点：当前读到第几章，一眼看得见
   · 章节序号 01 / 02 / 03，顶部一条金色细线随进入展开
   · 内容分层进入：标题收紧字距、网格逐张升起、图文左右错位
   · 首屏随滚动缓缓退出，给下一屏让出舞台
   删掉本文件与 scroll-story.css 即回到原来的整体淡入。
   ========================================================= */
(function () {
  "use strict";

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sections = [];
  var railItems = [];
  var current = 0;
  var raf = null;

  function textOf(el) {
    if (!el) return "";
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  /* 不是章节的锚点（浮层、工具面板等）不进章节导航 */
  var SKIP = { aiPanel: 1, compare: 0 };
  /* 没有标题的章节，用一句人话兜底，别露出 id */
  var FALLBACK = { compare: "春秋对照", county: "一城六县", today: "今天去哪儿", film: "城市影像" };

  /* ---------------- 1. 章节 ---------------- */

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
        var top = item.el.getBoundingClientRect().top + window.pageYOffset - 84;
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
          for (var i = 0; i < sections.length; i++) if (sections[i].el === entry.target) idx = i;
          if (idx >= 0) setActive(idx);
        });
      },
      { rootMargin: "-46% 0px -46% 0px", threshold: 0 }
    );
    sections.forEach(function (item) {
      obs.observe(item.el);
    });
  }

  function setActive(idx) {
    if (idx === current) return;
    current = idx;
    railItems.forEach(function (btn, i) {
      btn.classList.toggle("is-active", i === idx);
      btn.setAttribute("aria-current", i === idx ? "true" : "false");
    });
  }

  /* ---------------- 2. 章节序号与金线 ---------------- */

  function markChapters() {
    sections.forEach(function (item, i) {
      var el = item.el;
      if (el.classList.contains("hero")) return;
      el.classList.add("xn-chap");
      el.setAttribute("data-xn-chap", ("0" + (i + 1)).slice(-2));
    });

    if (!("IntersectionObserver" in window) || reduced) {
      sections.forEach(function (item) {
        item.el.classList.add("is-seen");
      });
      return;
    }

    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-seen");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.06 }
    );
    sections.forEach(function (item) {
      obs.observe(item.el);
    });
  }

  /* ---------------- 3. 分层进入 ---------------- */

  var GRIDS = [".spots-grid", ".food-grid", ".seasons-grid", ".stats-grid", ".about-grid", ".footer-grid", ".features", ".county-grid"];

  function decorateReveals() {
    if (reduced) return;

    var hero = document.querySelector(".hero");

    /* 标题：字距从松到紧 */
    Array.prototype.forEach.call(document.querySelectorAll(".section-title.reveal"), function (el) {
      if (hero && hero.contains(el)) return;
      el.classList.add("rv-title");
    });

    /* 网格子项：逐张升起 */
    GRIDS.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (grid) {
        var kids = grid.children;
        for (var i = 0; i < kids.length; i++) {
          var kid = kids[i];
          if (!kid.classList.contains("reveal")) kid.classList.add("reveal");
          kid.classList.add("rv-up");
          kid.style.setProperty("--rv-delay", Math.min(i, 6) * 70 + "ms");
        }
      });
    });

    /* 其余块：左右轻微错位，避免全是同一个方向 */
    var count = 0;
    Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) {
      if (hero && hero.contains(el)) return;
      if (el.classList.contains("section-title") || el.classList.contains("rv-up")) return;
      el.classList.add(count % 2 ? "rv-left" : "rv-right");
      count++;
    });
  }

  /* ---------------- 4. 首屏随滚动退出 ---------------- */

  var hero = null;
  var heroContent = null;
  var heroSlides = null;
  var lastY = -1;

  function heroExit() {
    if (!heroContent) return;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (y === lastY) return;
    lastY = y;
    if (y > (hero ? hero.offsetHeight : 700)) return;
    var k = Math.min(1, y / (hero ? hero.offsetHeight * 0.75 : 600));
    heroContent.style.transform = "translate3d(0," + (k * 44).toFixed(1) + "px,0)";
    heroContent.style.opacity = String(Math.max(0.15, 1 - k * 0.82));
    if (heroSlides) heroSlides.style.transform = "translate3d(0," + (k * 26).toFixed(1) + "px,0)";
  }

  function onScroll() {
    if (raf) return;
    raf = window.requestAnimationFrame(function () {
      raf = null;
      heroExit();
    });
  }

  /* ---------------- 启动 ---------------- */

  function boot() {
    hero = document.querySelector(".hero");
    heroContent = document.querySelector(".hero .hero-content");
    heroSlides = document.querySelector(".hero-strikes, .hero-slides");

    collectSections();
    markChapters();
    buildRail();
    decorateReveals();

    if (heroContent && !reduced) {
      heroContent.style.willChange = "transform, opacity";
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    setActive(0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
