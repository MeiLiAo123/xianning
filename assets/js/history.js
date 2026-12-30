/* =========================================================
   咸宁大事记 · 滚动点亮
   assets/js/history.js
   ---------------------------------------------------------
   IntersectionObserver 逐条点亮，左侧竖线跟着滚出一条进度。
   不支持 observer 的浏览器直接全部点亮，内容照样能读。
   ========================================================= */
(function () {
  "use strict";

  var list = document.getElementById("hsList");
  if (!list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll(".hs-item"));
  var rail = document.querySelector(".hs-rail");
  var fill = rail ? rail.querySelector("i") : null;
  var wrap = document.getElementById("hsWrap");

  if (!("IntersectionObserver" in window)) {
    items.forEach(function (li) { li.classList.add("is-on"); });
    if (fill) fill.style.height = "100%";
    return;
  }

  var seen = 0;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-on");
      observer.unobserve(entry.target);
      seen++;
      if (seen === items.length && fill) fill.classList.add("is-full");
    });
  }, { rootMargin: "0px 0px -18% 0px", threshold: 0.25 });

  items.forEach(function (li) { observer.observe(li); });

  /* 竖线进度：滚到哪，金色就长到哪 */
  function paint() {
    if (!fill || !wrap) return;
    var rect = wrap.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var passed = vh * 0.66 - rect.top;
    var ratio = Math.max(0, Math.min(1, passed / Math.max(1, rect.height * 0.92)));
    fill.style.height = (ratio * 100).toFixed(2) + "%";
  }

  var tick = false;
  function onScroll() {
    if (tick) return;
    tick = true;
    window.requestAnimationFrame(function () {
      paint();
      tick = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", paint);
  paint();
})();
