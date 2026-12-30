/* =========================================================
   工具条 · 浅色 / 深色主题切换
   assets/js/theme.js
   ---------------------------------------------------------
   · 放在 <head> 里同步执行，先贴 data-theme，避免刷新时白闪
   · 记在 localStorage.xn_theme，只认 "light" / "dark"
   · 按钮塞进左下角 .xn-fab（没有就自己建一个）
   ========================================================= */
(function () {
  "use strict";

  var KEY = "xn_theme";
  var root = document.documentElement;

  function read() {
    try {
      var v = localStorage.getItem(KEY);
      return v === "light" || v === "dark" ? v : "";
    } catch (e) {
      return "";
    }
  }

  function save(v) {
    try {
      localStorage.setItem(KEY, v);
    } catch (e) {}
  }

  /* ---------- 1. 先把主题贴上（越早越好，防止闪白） ---------- */
  var saved = read();
  if (saved === "light") root.setAttribute("data-theme", "light");

  /* ---------- 2. 按钮 ---------- */
  function makeFab() {
    var el = document.querySelector(".xn-fab");
    if (!el) {
      el = document.createElement("div");
      el.className = "xn-fab";
      el.setAttribute("role", "toolbar");
      el.setAttribute("aria-label", "快捷工具");
      document.body.appendChild(el);
    }
    return el;
  }

  function paint(btn) {
    var light = root.getAttribute("data-theme") === "light";
    btn.innerHTML = (light ? "夜" : "日") + '<span class="xn-fab-tip">' + (light ? "换回墨绿夜色" : "换成暖白纸面") + "</span>";
    btn.setAttribute("aria-label", light ? "切换到深色主题" : "切换到浅色主题");
    btn.setAttribute("aria-pressed", light ? "true" : "false");
  }

  function mount() {
    if (document.querySelector("[data-xn-theme-btn]")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "xn-fab-btn";
    btn.setAttribute("data-xn-theme-btn", "1");
    paint(btn);

    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.classList.add("xn-theme-switching");
      if (next === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      save(next);
      paint(btn);
      window.setTimeout(function () {
        root.classList.remove("xn-theme-switching");
      }, 60);
    });

    makeFab().appendChild(btn);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
