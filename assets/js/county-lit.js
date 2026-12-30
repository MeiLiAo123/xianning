/* =========================================================
   首页 · 六县打卡点亮
   assets/js/county-lit.js
   ---------------------------------------------------------
   和 county-map.js 并排工作：它管「点开看介绍」，这里管「去过了」。
   状态存 localStorage.xn_county_visited，六个都点亮给一枚印章。
   ========================================================= */
(function () {
  "use strict";

  var map = document.querySelector(".county-map");
  if (!map) return;
  var shapes = Array.prototype.slice.call(map.querySelectorAll(".county-shape"));
  if (!shapes.length) return;
  if (document.getElementById("clBox")) return;

  var KEY = "xn_county_visited";
  var visited = [];
  try {
    visited = JSON.parse(localStorage.getItem(KEY) || "[]") || [];
    if (!Array.isArray(visited)) visited = [];
  } catch (e) {
    visited = [];
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(visited));
    } catch (e) { /* 隐私模式忽略 */ }
  }

  function nameOf(shape) {
    return shape.getAttribute("aria-label") || shape.getAttribute("data-county") || "";
  }

  var box = document.createElement("div");
  box.className = "cl";
  box.id = "clBox";
  box.innerHTML =
    '<div class="cl-head"><b>点亮你的足迹</b><span class="cl-count" id="clCount">0 / 0</span></div>' +
    '<div class="cl-chips" role="group" aria-label="标记去过的县市区"></div>' +
    '<div class="cl-foot">' +
      '<p class="cl-tip">去过就点一下，那块地图会亮起来；六个都亮，盖一枚「走遍咸宁」。</p>' +
      '<button type="button" class="cl-reset" id="clReset">清空</button>' +
    "</div>";

  var chips = box.querySelector(".cl-chips");
  var countEl = box.querySelector("#clCount");

  var mapWrap = map;
  var note = map.querySelector(".county-map-note");
  if (note && note.parentNode) note.parentNode.insertBefore(box, note.nextSibling);
  else map.appendChild(box);

  /* 印章贴在示意图右下角 */
  var stamp = document.createElement("div");
  stamp.className = "cl-stamp";
  stamp.id = "clStamp";
  stamp.innerHTML = "走遍咸宁<br /><small>TRAVELED ALL</small>";
  if (getComputedStyle(map).position === "static") map.style.position = "relative";
  map.appendChild(stamp);

  shapes.forEach(function (shape) {
    var key = shape.getAttribute("data-county");
    var chip = document.createElement("button");
    chip.type = "button";
    chip.className = "cl-chip";
    chip.dataset.county = key;
    chip.innerHTML = "<i aria-hidden=\"true\"></i><span>" + nameOf(shape) + "</span>";
    chip.setAttribute("aria-pressed", "false");
    chips.appendChild(chip);

    chip.addEventListener("click", function () {
      var at = visited.indexOf(key);
      if (at >= 0) visited.splice(at, 1);
      else {
        visited.push(key);
        if (window.XNToast) {
          window.XNToast(at < 0 ? "已点亮：" + nameOf(shape) : nameOf(shape) + " 取消了");
        }
      }
      save();
      paint();
    });
  });

  function paint() {
    var lit = 0;
    shapes.forEach(function (shape) {
      var key = shape.getAttribute("data-county");
      var on = visited.indexOf(key) >= 0;
      if (on) lit++;
      shape.classList.toggle("is-lit", on);
      var chip = chips.querySelector('[data-county="' + key + '"]');
      if (chip) {
        chip.classList.toggle("is-lit", on);
        chip.setAttribute("aria-pressed", on ? "true" : "false");
      }
    });
    countEl.textContent = lit + " / " + shapes.length;
    stamp.classList.toggle("is-on", lit === shapes.length && shapes.length > 0);
  }

  box.querySelector("#clReset").addEventListener("click", function () {
    visited = [];
    save();
    paint();
    if (window.XNToast) window.XNToast("足迹已清空，重新走一遍吧");
  });

  paint();
})();
