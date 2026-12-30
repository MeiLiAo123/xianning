/* =========================================================
   咸宁 · 入场「启幕」（第 24 波重做）
   assets/js/intro.js
   ---------------------------------------------------------
   进页面时光是透过一扇毛玻璃看当季的咸宁：
   毛玻璃上是模糊的季节实景 + 印章「咸」+ 城市名 + 一条金色进度线，
   约 0.9 秒后整块幕布向上滑起，露出清晰的首屏，首屏文字依次升起。
   · 首页约 1.5 秒，其他页面约 0.55 秒
   · 点一下 / 按一下 / 滚一下 / 摸一下 立刻跳过
   · ?nointro=1 直接不进
   · 本文件或 intro.css 缺了，页面照常显示
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isHome = /(^|\/)(index\.html)?$/.test(location.pathname) || /\/index\.html$/.test(location.pathname);
  var KEY = "xn_intro_seen";

  if (/[?&]nointro=1/.test(location.search)) return;
  if (reduced) return;

  var seen = false;
  try {
    seen = sessionStorage.getItem(KEY) === "1";
    sessionStorage.setItem(KEY, "1");
  } catch (e) {}

  var full = isHome && !seen;

  /* 首页完整版：先把首屏文字按住，幕布滑走后再放出来 */
  if (full) root.classList.add("xn-intro-play");

  var SEASON_BG = {
    spring: "assets/img/season-spring.jpg",
    summer: "assets/img/season-summer.jpg",
    autumn: "assets/img/season-autumn.jpg",
    winter: "assets/img/season-winter.jpg"
  };

  function build() {
    var season = root.getAttribute("data-season") || "autumn";
    var bg = SEASON_BG[season] || SEASON_BG.autumn;

    var wrap = document.createElement("div");
    wrap.className = "xn-intro";
    wrap.setAttribute("aria-hidden", "true");
    if (!full) wrap.setAttribute("data-mode", "short");

    wrap.innerHTML =
      '<div class="xn-intro-veil" style="background-image:url(\'' + bg + '\')"></div>' +
      '<div class="xn-intro-core">' +
      '<span class="xn-intro-seal">咸</span>' +
      '<p class="xn-intro-word">咸宁</p>' +
      '<p class="xn-intro-sub">XIANNING · 湖北 · 桂花香里温泉城</p>' +
      '<span class="xn-intro-bar"><i></i></span>' +
      "</div>";

    document.body.appendChild(wrap);

    var done = false;
    var openTimer = window.setTimeout(finish, full ? 900 : 320);
    var killTimer = null;

    function finish() {
      if (done) return;
      done = true;
      window.clearTimeout(openTimer);
      wrap.classList.add("is-open");
      root.classList.remove("xn-intro-play");
      document.removeEventListener("keydown", finish, true);
      document.removeEventListener("wheel", finish, { capture: true });
      window.removeEventListener("touchstart", finish, true);
      wrap.removeEventListener("click", finish);
      killTimer = window.setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, full ? 900 : 560);
    }

    document.addEventListener("keydown", finish, true);
    document.addEventListener("wheel", finish, { capture: true, passive: true });
    window.addEventListener("touchstart", finish, { capture: true, passive: true });
    wrap.addEventListener("click", finish);

    /* 兜底：万一某处卡住，4 秒后一定放行 */
    window.setTimeout(function () {
      if (!done) finish();
    }, 4000);
    /* 页面卸载时清掉计时器，避免后台残留 */
    window.addEventListener("pagehide", function () {
      window.clearTimeout(openTimer);
      window.clearTimeout(killTimer);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
