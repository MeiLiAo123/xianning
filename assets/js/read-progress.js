/* ===========================================================
   read-progress.js · 全站阅读进度条
   只改 transform: scaleX()，不触发重排；scroll 用 rAF 节流
   =========================================================== */
(function () {
  "use strict";

  var wrap = document.createElement("div");
  wrap.className = "rp";
  wrap.setAttribute("aria-hidden", "true");
  var bar = document.createElement("div");
  bar.className = "rp-bar";
  var dot = document.createElement("span");
  dot.className = "rp-dot";
  wrap.appendChild(bar);
  wrap.appendChild(dot);

  function mount() {
    if (document.body) document.body.appendChild(wrap);
  }

  var ticking = false;
  var lastPct = -1;

  function measure() {
    ticking = false;
    var doc = document.documentElement;
    var max = (doc.scrollHeight || 0) - (window.innerHeight || 0);
    var top = window.pageYOffset || doc.scrollTop || 0;
    var pct = max > 8 ? Math.min(1, Math.max(0, top / max)) : 0;
    if (Math.abs(pct - lastPct) < 0.002 && pct !== 0 && pct !== 1) return;
    lastPct = pct;
    bar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
    if (pct > 0.985) wrap.classList.add("is-done");
    else wrap.classList.remove("is-done");
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    if (window.requestAnimationFrame) window.requestAnimationFrame(measure);
    else setTimeout(measure, 60);
  }

  function init() {
    mount();
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    /* 页面内容异步渲染（行程、美食、游戏）后高度会变，重新量一次 */
    setTimeout(measure, 600);
    setTimeout(measure, 1800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.XNProgress = { measure: measure };
})();
