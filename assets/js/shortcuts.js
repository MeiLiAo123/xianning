/* =========================================================
   全站快捷键表
   assets/js/shortcuts.js
   ---------------------------------------------------------
   按 ? 弹出；Esc 关掉。表里只写真实存在的键位，不编。
   顺手把 T 做成「切换日夜主题」的快捷键。
   删掉本文件（连同 shortcuts.css 一行引用），功能消失，别处不受影响。
   ========================================================= */
(function () {
  "use strict";

  var ROWS = [
    { keys: ["Ctrl", "K"], mac: ["⌘", "K"], desc: "打开全站搜索，输景点、美食、县区都能找" },
    { keys: ["?"], desc: "打开这张快捷键表（再按一次也没关系）" },
    { keys: ["Esc"], desc: "关闭任何浮层：搜索、灯箱、收藏抽屉、本表；闲趣里回大厅" },
    { keys: ["T"], desc: "切换深色 / 浅色主题" },
    { keys: ["←", "→"], desc: "图集里翻上一张 / 下一张；闲趣里换上一局 / 下一局" },
    { keys: ["Tab"], desc: "在页面里逐项跳转焦点，回车打开——不用鼠标也能逛完" }
  ];

  var isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || "");
  var built = false;
  var overlay = null;
  var lastFocus = null;

  function rowsHtml() {
    return ROWS.map(function (row) {
      var keys = isMac && row.mac ? row.mac : row.keys;
      return "<tr><th><span class=\"sc-keys\">" +
        keys.map(function (k) { return "<kbd>" + k + "</kbd>"; }).join("") +
        "</span></th><td>" + row.desc + "</td></tr>";
    }).join("");
  }

  function build() {
    if (built) return;
    built = true;

    overlay = document.createElement("div");
    overlay.className = "sc-overlay";
    overlay.id = "scOverlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "快捷键表");
    overlay.innerHTML =
      '<div class="sc-panel" role="document">' +
        '<div class="sc-head">' +
          "<div><h2>快捷键表</h2><p>KEYBOARD SHORTCUTS · 按 Esc 关闭</p></div>" +
          '<button type="button" class="sc-close" id="scClose" aria-label="关闭快捷键表">×</button>' +
        "</div>" +
        '<table class="sc-table"><tbody>' + rowsHtml() + "</tbody></table>" +
        '<p class="sc-foot">这些键位散在各个功能文件里：搜索在 search.js，灯箱在 lightbox.js，' +
          "闲趣的换局在 games-hub.js，主题在 theme.js。这里只是把它们汇总成一张说明书。</p>" +
      "</div>";

    document.body.appendChild(overlay);

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    overlay.querySelector("#scClose").addEventListener("click", close);
  }

  function open() {
    build();
    lastFocus = document.activeElement;
    overlay.classList.add("is-open");
    var btn = overlay.querySelector("#scClose");
    if (btn) window.setTimeout(function () { btn.focus(); }, 40);
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus(); } catch (e) { /* ignore */ }
    }
  }

  function isOpen() {
    return !!(overlay && overlay.classList.contains("is-open"));
  }

  function typing(e) {
    var t = e.target;
    if (!t) return false;
    var tag = (t.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable;
  }

  document.addEventListener("keydown", function (e) {
    if (isOpen()) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      return;
    }

    if (typing(e)) return;

    /* ? —— Shift + / */
    if (e.key === "?" || (e.key === "/" && e.shiftKey)) {
      e.preventDefault();
      open();
      return;
    }

    /* T —— 切主题，直接点左下角那颗按钮，保持只有一处实现 */
    if ((e.key === "t" || e.key === "T") && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var themeBtn = document.querySelector("[data-xn-theme-btn]");
      if (themeBtn) {
        e.preventDefault();
        themeBtn.click();
      }
    }
  });

  window.XNShortcuts = { open: open, close: close };
})();
