/* =========================================================
   游记 · 生成分享卡片（Canvas 画成 PNG）
   assets/js/share-card.js
   ---------------------------------------------------------
   把最近一篇游记画成一张 640×900 的竖版卡片，直接下载。
   纯 Canvas 2D，不引第三方库；没有游记时给一句提示。
   ========================================================= */
(function () {
  "use strict";

  var bar = document.querySelector(".journal-hero-actions");
  if (!bar) return;

  var KEY = "xn_journal_entries";
  var W = 640;
  var H = 900;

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

  function wrap(ctx, text, maxWidth, maxLines) {
    var out = [];
    var line = "";
    var chars = String(text || "").replace(/\s+/g, " ").split("");
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line);
        line = chars[i];
        if (maxLines && out.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if ((!maxLines || out.length < maxLines) && line) out.push(line);
    if (maxLines && out.length >= maxLines) {
      out = out.slice(0, maxLines);
      var last = out[maxLines - 1];
      out[maxLines - 1] = last.length > 2 ? last.slice(0, last.length - 1) + "…" : last + "…";
    }
    return out;
  }

  function draw(entry) {
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    /* 底：墨绿渐层 */
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0d1b16");
    g.addColorStop(0.55, "#122a22");
    g.addColorStop(1, "#0a1411");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* 右上角一团暖光 */
    var glow = ctx.createRadialGradient(W * 0.82, H * 0.16, 10, W * 0.82, H * 0.16, 300);
    glow.addColorStop(0, "rgba(230, 178, 95, 0.22)");
    glow.addColorStop(1, "rgba(230, 178, 95, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* 金色细边框 */
    ctx.strokeStyle = "rgba(230, 178, 95, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = "rgba(230, 178, 95, 0.16)";
    ctx.strokeRect(36, 36, W - 72, H - 72);

    var serif = '"Noto Serif SC","Songti SC",serif';
    var sans = '"PingFang SC","Microsoft YaHei",sans-serif';

    /* 顶部：眉标 */
    ctx.fillStyle = "rgba(230, 178, 95, 0.85)";
    ctx.font = "13px " + sans;
    ctx.textAlign = "left";
    ctx.letterSpacing = "3px";
    ctx.fillText("XIANNING · 我的游记", 62, 92);

    /* 日期 */
    var dateText = entry.date || new Date().toISOString().slice(0, 10);
    ctx.fillStyle = "rgba(247, 241, 230, 0.42)";
    ctx.font = "13px " + sans;
    ctx.fillText(dateText + (entry.mood ? "  ·  " + entry.mood : ""), 62, 118);

    /* 标题 */
    ctx.fillStyle = "#f7f1e6";
    ctx.font = "600 40px " + serif;
    var titleLines = wrap(ctx, entry.title || "未命名的一篇", W - 124, 2);
    titleLines.forEach(function (line, i) {
      ctx.fillText(line, 62, 186 + i * 52);
    });

    /* 分隔线 */
    var lineY = 186 + titleLines.length * 52 + 10;
    ctx.strokeStyle = "rgba(230, 178, 95, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(62, lineY);
    ctx.lineTo(62 + 60, lineY);
    ctx.stroke();

    /* 正文摘要 */
    ctx.fillStyle = "rgba(247, 241, 230, 0.8)";
    ctx.font = "17px " + serif;
    var body = wrap(ctx, entry.text || entry.body || entry.content || "", W - 124, 9);
    body.forEach(function (line, i) {
      ctx.fillText(line, 62, lineY + 52 + i * 36);
    });

    /* 地点 */
    var spot = spotName(entry.spotId);
    if (spot) {
      ctx.fillStyle = "rgba(230, 178, 95, 0.8)";
      ctx.font = "14px " + serif;
      ctx.fillText("—— 记于 " + spot, 62, H - 132);
    }

    /* 右下角印章 */
    ctx.save();
    ctx.translate(W - 104, H - 108);
    ctx.strokeStyle = "rgba(200, 73, 47, 0.85)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(200, 73, 47, 0.92)";
    ctx.font = "600 30px " + serif;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("咸", 0, 1);
    ctx.restore();

    return canvas;
  }

  function save(canvas, name) {
    try {
      var url = canvas.toDataURL("image/png");
      var a = document.createElement("a");
      a.href = url;
      a.download = name || "咸宁游记分享卡.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return true;
    } catch (e) {
      return false;
    }
  }

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn-ghost";
  btn.id = "journalShareCard";
  btn.textContent = "生成分享卡";
  btn.addEventListener("click", function () {
    var entries = readEntries();
    if (!entries.length) {
      if (window.XNToast) window.XNToast("还没有游记，先写一篇再生成");
      return;
    }
    var entry = entries[0];
    var canvas = draw(entry);
    if (!canvas) {
      if (window.XNToast) window.XNToast("这个浏览器不支持 Canvas 导出");
      return;
    }
    var ok = save(canvas, "咸宁游记-" + (entry.title || "分享卡").slice(0, 12) + ".png");
    if (window.XNToast) window.XNToast(ok ? "分享卡已保存到下载文件夹" : "保存失败，换个浏览器试试");
  });

  bar.appendChild(btn);
})();
