/* =========================================================
   工具条 · 图片渐显 / 懒加载
   assets/js/lazy.js
   ---------------------------------------------------------
   · 给图片加 loading="lazy" + decoding="async"
   · 图未到 → .xn-lazy 骨架；到了 → .is-loaded 淡入
   · 带有 data-no-lazy 的图（首屏大图）跳过
   · 有 1.4 秒兜底，任何情况下不会一直空着
   ========================================================= */
(function () {
  "use strict";

  var SKIP = ".xn-fab, .ai-panel, .ai-launcher, .xnk, .xn-lb, .nav, #toast, .brand";

  function mark(img) {
    if (!img.classList.contains("xn-lazy")) return;
    img.classList.add("is-loaded");
    img.removeAttribute("data-xn-pending");
  }

  function watch(img) {
    if (img.complete && img.naturalWidth) {
      mark(img);
      return;
    }
    img.addEventListener("load", function () { mark(img); }, { once: true });
    img.addEventListener("error", function () { mark(img); }, { once: true });
  }

  function run() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll("img"));
    imgs.forEach(function (img) {
      if (img.getAttribute("data-no-lazy") !== null) return;
      if (img.closest && img.closest(SKIP)) return;
      var src = img.getAttribute("src") || "";
      if (!src || /^data:image\/svg/i.test(src)) return;
      if (!img.getAttribute("loading")) img.setAttribute("loading", "lazy");
      if (!img.getAttribute("decoding")) img.setAttribute("decoding", "async");
      if (!img.classList.contains("xn-lazy") && !img.classList.contains("is-loaded")) {
        img.setAttribute("data-xn-pending", "1");
        img.classList.add("xn-lazy");
      }
      watch(img);
    });

    /* 兜底：1.4 秒后凡是还挂着的都显示出来，宁可突兀也别空白 */
    window.setTimeout(function () {
      var pend = document.querySelectorAll('img[data-xn-pending="1"]');
      for (var i = 0; i < pend.length; i++) {
        if (pend[i].complete) mark(pend[i]);
      }
    }, 1400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }

  /* 动态插进来的图（游记照片、抽屉里没有；但换局/换图会有）也照顾一下 */
  if (window.MutationObserver) {
    var mo = new MutationObserver(function (records) {
      var touched = false;
      records.forEach(function (r) {
        Array.prototype.forEach.call(r.addedNodes || [], function (n) {
          if (n.nodeType === 1 && (n.tagName === "IMG" || (n.querySelector && n.querySelector("img")))) touched = true;
        });
      });
      if (touched) run();
    });
    document.addEventListener("DOMContentLoaded", function () {
      mo.observe(document.body, { childList: true, subtree: true });
    });
  }
})();
