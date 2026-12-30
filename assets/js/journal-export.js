/* =========================================================
   游记 · 导出 Markdown / 一键打印
   assets/js/journal-export.js
   ---------------------------------------------------------
   两个按钮塞进游记英雄区的 .journal-hero-actions 里，
   用的是站点现成的 .btn 样式，所以不需要额外 CSS。
   数据来源：localStorage.xn_journal_entries（与 journal.js 同一份）
   ========================================================= */
(function () {
  "use strict";

  var bar = document.querySelector(".journal-hero-actions");
  if (!bar) return;

  var KEY = "xn_journal_entries";

  function readEntries() {
    try {
      var raw = localStorage.getItem(KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function spotName(id) {
    var list = window.XN_SPOTS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return "";
  }

  function textOf(e) {
    return e.text || e.body || e.content || "";
  }

  function toMarkdown(entries) {
    var lines = ["# 我的咸宁游记", "", "> 导出于 " + new Date().toLocaleString("zh-CN") + "，共 " + entries.length + " 篇。", ""];
    entries.forEach(function (e) {
      var title = e.title || "未命名的一篇";
      var date = e.date || "";
      var spot = spotName(e.spotId) || "";
      var mood = e.mood ? " · " + e.mood : "";
      lines.push("## " + title);
      lines.push("");
      lines.push((date ? date : "") + (spot ? " · " + spot : "") + mood);
      lines.push("");
      String(textOf(e)).split(/\n+/).forEach(function (p) {
        if (p.trim()) lines.push(p.trim());
        lines.push("");
      });
      if (Array.isArray(e.photos) && e.photos.length) {
        lines.push("（本篇含 " + e.photos.length + " 张照片，Markdown 里未嵌入图片数据）");
        lines.push("");
      }
      lines.push("---");
      lines.push("");
    });
    return lines.join("\n");
  }

  function download(text, filename, type) {
    try {
      var blob = new Blob(["\ufeff" + text], { type: type || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
      return true;
    } catch (e) {
      return false;
    }
  }

  var mdBtn = document.createElement("button");
  mdBtn.type = "button";
  mdBtn.className = "btn btn-ghost";
  mdBtn.id = "journalExportMd";
  mdBtn.textContent = "导出 Markdown";
  mdBtn.addEventListener("click", function () {
    var entries = readEntries();
    if (!entries.length) {
      if (window.XNToast) window.XNToast("还没有游记，先写一篇");
      return;
    }
    var ok = download(toMarkdown(entries), "我的咸宁游记.md", "text/markdown;charset=utf-8");
    if (window.XNToast) window.XNToast(ok ? "已导出 " + entries.length + " 篇游记" : "导出失败，换个浏览器试试");
  });

  var printBtn = document.createElement("button");
  printBtn.type = "button";
  printBtn.className = "btn btn-ghost";
  printBtn.id = "journalPrint";
  printBtn.textContent = "打印游记";
  printBtn.addEventListener("click", function () {
    if (!readEntries().length && window.XNToast) {
      window.XNToast("还没有游记，打印出来是空的");
    }
    document.body.classList.add("print-show-url");
    window.setTimeout(function () {
      window.print();
    }, 60);
  });

  bar.appendChild(mdBtn);
  bar.appendChild(printBtn);
})();
