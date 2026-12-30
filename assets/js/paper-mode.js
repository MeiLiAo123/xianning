/* ===========================================================
   paper-mode.js · 纸质阅读模式
   -----------------------------------------------------------
   存 localStorage.xn_paper（"1" / "0"），刷新后保持。
   入口：Ctrl/⌘+K 命令面板里的「切换到纸质阅读模式」。
   =========================================================== */
(function () {
  "use strict";

  var KEY = "xn_paper";
  var root = document.documentElement;

  function read() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }

  function save(on) {
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
  }

  function apply(on, silent) {
    if (on) root.classList.add("paper-mode");
    else root.classList.remove("paper-mode");
    if (!silent) toast(on ? "纸质阅读：已开启（再按 Ctrl+K 可关）" : "纸质阅读：已关闭");
  }

  var toastTimer = null;
  function toast(msg) {
    var box = document.querySelector(".paper-toast");
    if (!box) {
      box = document.createElement("div");
      box.className = "paper-toast";
      box.setAttribute("role", "status");
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove("is-on"); }, 2200);
  }

  window.XNPaper = {
    isOn: read,
    toggle: function () {
      var next = !root.classList.contains("paper-mode");
      apply(next);
      save(next);
    },
    set: function (on) {
      apply(!!on);
      save(!!on);
    }
  };

  /* 尽早应用，避免刷新时先闪一下深色 */
  if (read()) apply(true, true);
})();
