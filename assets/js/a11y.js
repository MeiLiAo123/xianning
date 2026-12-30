/* ===========================================================
   a11y.js · 键盘与读屏可达性
   -----------------------------------------------------------
   1) 顶部插入「跳到正文」链接（Tab 第一下就能看到）
   2) 给 <main> 补 id，让跳转有落点
   3) 给当前页的导航项补 aria-current="page"
   不改变任何视觉排版。
   =========================================================== */
(function () {
  "use strict";

  function ensureMain() {
    var main = document.querySelector("main") ||
      document.querySelector('[role="main"]') ||
      document.querySelector(".page-hero") ||
      document.querySelector(".hero") ||
      document.querySelector("section") ||
      document.body;

    if (!main) return null;
    if (!main.id) main.id = "main";
    /* 只有真正的 main 语义块值得加 tabindex，其余不加，免得焦点乱跳 */
    if (main.tagName === "MAIN" && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    return main;
  }

  function addSkip(main) {
    if (!main || document.querySelector(".skip-link")) return;
    var a = document.createElement("a");
    a.className = "skip-link";
    a.href = "#" + main.id;
    a.textContent = "跳到正文";
    a.addEventListener("click", function (e) {
      e.preventDefault();
      try { main.focus({ preventScroll: false }); } catch (err) {}
      if (main.scrollIntoView) main.scrollIntoView({ block: "start" });
      try {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", "#" + main.id);
        }
      } catch (err) {}
    });
    document.body.insertBefore(a, document.body.firstChild);
  }

  function markCurrent() {
    var file = (window.location.pathname.split("/").pop() || "index.html").split("?")[0].split("#")[0];
    if (!file) file = "index.html";
    var links = document.querySelectorAll(".nav-links a[href], .nav a[href]");
    Array.prototype.forEach.call(links, function (a) {
      var href = (a.getAttribute("href") || "").split("?")[0].split("#")[0];
      if (!href) return;
      var on = href === file || (file === "index.html" && href === "/");
      if (on) {
        a.setAttribute("aria-current", "page");
      } else if (a.getAttribute("aria-current") === "page") {
        a.removeAttribute("aria-current");
      }
    });
  }

  function boot() {
    addSkip(ensureMain());
    markCurrent();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
