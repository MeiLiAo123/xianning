/* =========================================================
   咸宁 · 入场「开卷」脚本
   assets/js/intro.js —— 第 23 波功能 1
   ---------------------------------------------------------
   · 首页播完整版（约 1.7s），其他页面播轻量版（约 0.9s）
   · 同一会话里只播一次完整版，避免来回翻页一直被打断
   · 点击 / 按键 / 滚轮 / 触摸 立刻结束
   · 本文件加载失败时页面照常显示（幕布不存在）
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isHome = /(^|\/)(index\.html)?$/.test(location.pathname) || /\/index\.html$/.test(location.pathname);
  var KEY = "xn_intro_seen";

  /* 加 ?nointro=1 可跳过入场（截图 / 考试演示用） */
  if (/[?&]nointro=1/.test(location.search)) return;

  var seen = false;
  try {
    seen = sessionStorage.getItem(KEY) === "1";
    sessionStorage.setItem(KEY, "1");
  } catch (e) {}

  var full = isHome && !seen && !reduced;
  var short = !full && !reduced;

  /* 进来先按住首屏，幕布揭开后再放出来 */
  if (full) root.classList.add("xn-intro-play");

  function build() {
    var wrap = document.createElement("div");
    wrap.className = "xn-intro";
    wrap.setAttribute("role", "presentation");
    wrap.setAttribute("aria-hidden", "true");
    if (!full) wrap.setAttribute("data-short", "1");

    wrap.innerHTML =
      '<div class="xn-intro-inner">' +
      '<span class="xn-intro-seal">咸</span>' +
      '<p class="xn-intro-line">桂花香里 · 温泉城</p>' +
      '<span class="xn-intro-rule"><i></i></span>' +
      '<p class="xn-intro-hint">轻触任意处进入</p>' +
      "</div>";

    document.body.appendChild(wrap);

    var done = false;

    function finish() {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      wrap.classList.add("is-open");
      /* 幕布拉开后立刻放行滚动与首屏动画 */
      root.classList.remove("xn-intro-play");
      window.setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 1000);
      document.removeEventListener("keydown", finish, true);
      document.removeEventListener("wheel", finish, { capture: true });
      window.removeEventListener("touchstart", finish, true);
      wrap.removeEventListener("click", finish);
    }

    /* 时长与 CSS 动画时间线对齐 */
    var timer = window.setTimeout(finish, full ? 1650 : 620);

    document.addEventListener("keydown", finish, true);
    document.addEventListener("wheel", finish, { capture: true, passive: true });
    window.addEventListener("touchstart", finish, { capture: true, passive: true });
    wrap.addEventListener("click", finish);

    /* 兜底：万一可视区太矮，别让幕布卡住（10s 后强制关掉） */
    window.setTimeout(function () {
      if (!done) finish();
    }, 10000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
