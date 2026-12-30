/* ===========================================================
   compare-slider.js · 景点四季对比滑块
   数据全部写在 HTML 的 data-* 上，本文件不藏任何文案
   =========================================================== */
(function () {
  "use strict";

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function build(box) {
    if (box.dataset.csReady === "1") return;
    box.dataset.csReady = "1";

    var a = box.getAttribute("data-a") || "";
    var b = box.getAttribute("data-b") || "";
    var la = box.getAttribute("data-label-a") || "A";
    var lb = box.getAttribute("data-label-b") || "B";
    var altA = box.getAttribute("data-alt-a") || la;
    var altB = box.getAttribute("data-alt-b") || lb;
    var title = box.getAttribute("data-title") || "";
    var tip = box.getAttribute("data-tip") || "拖动中间那条线，左右滑动看变化";
    var footL = box.getAttribute("data-foot-a") || "";
    var footR = box.getAttribute("data-foot-b") || "";

    if (title || tip) {
      var head = el("div", "cs-head");
      if (title) head.appendChild(el("h3", "cs-title", esc(title)));
      if (tip) head.appendChild(el("p", "cs-tip", esc(tip)));
      box.appendChild(head);
    }

    var stage = el("div", "cs-stage");
    var imgA = el("img", "cs-a");
    imgA.src = a;
    imgA.alt = altA;
    imgA.loading = "lazy";

    var imgB = el("img", "cs-b");
    imgB.src = b;
    imgB.alt = altB;
    imgB.loading = "lazy";

    var handle = el("div", "cs-handle", '<span class="cs-knob" aria-hidden="true">⇔</span>');
    var labelA = el("span", "cs-label cs-label-a", esc(la));
    var labelB = el("span", "cs-label cs-label-b", esc(lb));

    var range = el("input", "cs-range");
    range.type = "range";
    range.min = "0";
    range.max = "100";
    range.step = "1";
    range.value = "50";
    range.setAttribute("aria-label", "对比滑块：" + la + " 与 " + lb + "，左右方向键微调");
    range.setAttribute("aria-valuetext", "显示 " + la + " 50%");

    function apply(v) {
      stage.style.setProperty("--cs", v);
      range.setAttribute("aria-valuetext", "显示 " + la + " " + (100 - v) + "%");
    }

    range.addEventListener("input", function () {
      apply(range.value);
    });

    stage.appendChild(imgA);
    stage.appendChild(imgB);
    stage.appendChild(handle);
    stage.appendChild(labelA);
    stage.appendChild(labelB);
    stage.appendChild(range);
    box.appendChild(stage);

    if (footL || footR) {
      var foot = el("div", "cs-foot");
      foot.appendChild(el("span", null, esc(footL)));
      foot.appendChild(el("span", null, esc(footR)));
      box.appendChild(foot);
    }

    apply(50);

    /* 双指 / 滚轮也能微调？不做，避免和页面滚动打架 */
  }

  function init() {
    var boxes = document.querySelectorAll("[data-cs]");
    Array.prototype.forEach.call(boxes, build);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.XNCompare = { init: init };
})();
