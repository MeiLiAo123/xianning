/* ===========================================================
   poster.js · 行程海报导出（纯 Canvas，无第三方库、不联网）
   -----------------------------------------------------------
   读 #planResult 里已经渲染好的 DAY 分组，画一张 1080×1440
   的竖版海报，点一下存成 PNG。
   =========================================================== */
(function () {
  "use strict";

  var W = 1080;
  var H = 1440;
  var bar = null;

  function esc(s) { return String(s == null ? "" : s); }

  function norm(s) {
    return esc(s).replace(/\s+/g, " ").trim();
  }

  function readPlan() {
    var days = [];
    var nodes = document.querySelectorAll("#planResult .plan-day");
    Array.prototype.forEach.call(nodes, function (dayEl) {
      var h = dayEl.querySelector("h3");
      var label = "";
      var no = dayEl.querySelector(".plan-day-no");
      if (no) label = norm(no.textContent);
      var theme = h ? norm(h.textContent) : "";
      var items = [];
      Array.prototype.forEach.call(dayEl.querySelectorAll(".plan-item"), function (li) {
        var t = li.querySelector("h4") || li.querySelector("strong") || li.querySelector(".plan-item-body");
        var txt = t ? norm(t.textContent) : norm(li.textContent);
        if (txt) items.push(txt.slice(0, 26));
      });
      days.push({ label: label, theme: theme, items: items.slice(0, 5) });
    });
    return days;
  }

  function meta() {
    var daysSel = document.getElementById("days") || document.querySelector("[name=days]");
    var days = daysSel ? norm(daysSel.value) : "";
    var arrive = document.querySelector("input[name=arrive]:checked, select[name=arrive]");
    var arriveTxt = arrive ? norm(arrive.value) : "";
    var pref = document.querySelector(".pref-btn.is-active strong, .plan-pref .is-active strong");
    var prefTxt = pref ? norm(pref.textContent) : "";
    return { days: days, arrive: arriveTxt, pref: prefTxt };
  }

  /* ——— 画布工具 ——— */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrap(ctx, text, x, y, maxW, lineH, maxLines) {
    var chars = String(text).split("");
    var line = "";
    var lines = [];
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = chars[i];
        if (lines.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    lines.forEach(function (l, i) { ctx.fillText(l, x, y + i * lineH); });
    return lines.length;
  }

  function draw(days) {
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no ctx");

    /* 底色 */
    var bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, "#0c1512");
    bg.addColorStop(0.55, "#101c17");
    bg.addColorStop(1, "#16251e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    /* 右上角微光 */
    var glow = ctx.createRadialGradient(W * 0.86, 90, 20, W * 0.86, 90, 620);
    glow.addColorStop(0, "rgba(230,178,95,0.20)");
    glow.addColorStop(1, "rgba(230,178,95,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* 双线边框 */
    ctx.strokeStyle = "rgba(230,178,95,0.42)";
    ctx.lineWidth = 2;
    roundRect(ctx, 46, 46, W - 92, H - 92, 6);
    ctx.stroke();
    ctx.strokeStyle = "rgba(230,178,95,0.16)";
    ctx.lineWidth = 1;
    roundRect(ctx, 60, 60, W - 120, H - 120, 4);
    ctx.stroke();

    var serif = '"Songti SC","Source Han Serif SC","Noto Serif SC","SimSun",serif';
    var sans = '"PingFang SC","Microsoft YaHei",sans-serif';

    /* 顶部小字 */
    ctx.fillStyle = "rgba(242,213,154,0.72)";
    ctx.font = "20px " + sans;
    ctx.textAlign = "left";
    ctx.fillText("X I A N N I N G   ·   H U B E I   ·   T R A V E L", 96, 150);

    /* 主标题 */
    ctx.fillStyle = "#f7f1e6";
    ctx.font = "600 68px " + serif;
    ctx.fillText("咸宁 · 我的行程", 96, 246);

    /* 副标题 */
    var m = meta();
    var sub = [];
    if (m.days) sub.push(m.days + " 天");
    if (m.pref) sub.push(m.pref);
    if (m.arrive) sub.push("从 " + m.arrive + " 进");
    ctx.fillStyle = "#e6b25f";
    ctx.font = "26px " + sans;
    ctx.fillText(sub.join("　·　") || "湖北咸宁 · 桂花香里温泉城", 96, 300);

    /* 分隔线 + 小菱形 */
    ctx.strokeStyle = "rgba(230,178,95,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(96, 340);
    ctx.lineTo(W - 96, 340);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, 340);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#e6b25f";
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();

    /* 行程主体 */
    var y = 410;
    var bottom = H - 190;
    var dayH = Math.min(300, Math.max(150, Math.floor((bottom - y) / Math.max(1, days.length))));
    var shown = days.slice(0, 4);

    shown.forEach(function (d, i) {
      if (y + 120 > bottom) return;

      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(230,178,95,0.9)";
      ctx.font = "22px " + sans;
      ctx.fillText(d.label || ("DAY " + (i + 1)), 96, y);

      ctx.fillStyle = "#f7f1e6";
      ctx.font = "500 28px " + serif;
      wrap(ctx, d.theme || "今日行程", 96, y + 42, W - 220, 38, 1);

      ctx.fillStyle = "rgba(247,241,230,0.66)";
      ctx.font = "22px " + sans;
      var itemY = y + 90;
      d.items.slice(0, 4).forEach(function (it) {
        ctx.fillText("· " + it, 108, itemY);
        itemY += 34;
      });

      /* 日期下方的短线 */
      ctx.strokeStyle = "rgba(247,241,230,0.1)";
      ctx.beginPath();
      ctx.moveTo(96, itemY + 8);
      ctx.lineTo(W - 96, itemY + 8);
      ctx.stroke();

      y += Math.max(dayH, itemY - y + 40);
    });

    if (!days.length) {
      ctx.fillStyle = "rgba(247,241,230,0.7)";
      ctx.font = "26px " + sans;
      ctx.fillText("先在页面上生成一份行程，再回来导出。", 96, 440);
    }

    /* 页脚 */
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(242,213,154,0.85)";
    ctx.font = "24px " + serif;
    ctx.fillText("桂花香里温泉城 · 湖北咸宁", W / 2, H - 128);

    ctx.fillStyle = "rgba(247,241,230,0.4)";
    ctx.font = "18px " + sans;
    var d2 = new Date();
    ctx.fillText(d2.getFullYear() + "." + (d2.getMonth() + 1) + "." + d2.getDate() + "　行程规划页导出", W / 2, H - 92);

    return canvas;
  }

  function download(canvas, days) {
    var url = canvas.toDataURL("image/png");
    var a = document.createElement("a");
    var n = days.length ? days.length + "天" : "";
    a.href = url;
    a.download = "咸宁行程" + (n ? "-" + n : "") + ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function toast(msg) {
    var box = document.querySelector(".paper-toast");
    if (!box) {
      box = document.createElement("div");
      box.className = "paper-toast";
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.classList.add("is-on");
    setTimeout(function () { box.classList.remove("is-on"); }, 2400);
  }

  function mount() {
    var res = document.getElementById("planResult");
    if (!res || bar) return;

    bar = document.createElement("div");
    bar.className = "ps-bar";
    bar.innerHTML =
      '<p>想要一张能发出去的图？把上面这份行程导出成 1080×1440 的竖版海报。</p>' +
      '<button type="button" class="ps-btn">导出行程海报（PNG）</button>' +
      '<p class="ps-hint">海报包含天数、偏好、路线标题与每天的主要安排；生成在本机完成，不上传任何内容。</p>';

    res.insertAdjacentElement("afterend", bar);

    bar.querySelector(".ps-btn").addEventListener("click", function () {
      var btn = this;
      var days = readPlan();
      if (!days.length) {
        toast("先在页面上点「生成行程」，再来导出海报");
        return;
      }
      btn.disabled = true;
      try {
        var canvas = draw(days);
        download(canvas, days);
        toast("海报已生成，看一下浏览器的下载");
      } catch (e) {
        toast("这台浏览器没能生成图片，可以改用「打印 / 存成 PDF」");
      }
      setTimeout(function () { btn.disabled = false; }, 900);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
