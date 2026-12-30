/* =========================================================
   咸宁 · 明信片工坊
   assets/js/postcard.js
   ---------------------------------------------------------
   纯 Canvas 2D 手写，无第三方库：
   · 底图按 cover 比例裁切铺满
   · 题字逐字测宽自动换行（中英混排）
   · 邮戳用旋转变换画圆弧与文字
   · toBlob 导出 PNG
   · 草稿存 localStorage
   ========================================================= */
(function () {
  "use strict";

  var canvas = document.getElementById("pcCanvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  var W = 1080;
  var H = 1440;
  var DRAFT_KEY = "xn_postcard_draft_v1";

  /* ---------------- 素材 ---------------- */
  var PICS = [
    { src: "assets/img/hero-osmanthus.jpg", name: "桂花" },
    { src: "assets/img/hero-jiugong.jpg", name: "云海" },
    { src: "assets/img/hero-chibi.jpg", name: "赤壁" },
    { src: "assets/img/hero-river.jpg", name: "陆水湖" }
  ];

  var COLORS = [
    { value: "#f6f1e5", name: "米白" },
    { value: "#f2d59a", name: "暖金" },
    { value: "#cfe3d4", name: "雾青" }
  ];

  var SIZES = { s: 44, m: 56, l: 70 };

  var LINES = [
    "山在雾里，人在路上。",
    "桂花落在肩上，秋天就落了。",
    "温泉的热气把冬天忘了。",
    "赤壁的风，还在替三国翻页。",
    "云从脚下来，回头是家乡。",
    "一碗桂花糊，暖到手指尖。"
  ];

  /* ---------------- 状态 ---------------- */
  var state = {
    pic: 0,
    text: "山在雾里，人在路上。",
    sign: "咸宁 · 2026",
    color: "#f6f1e5",
    size: "m",
    stamp: true
  };

  try {
    var saved = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || "null");
    if (saved && typeof saved === "object") {
      state.pic = Number(saved.pic) || 0;
      state.text = typeof saved.text === "string" ? saved.text : state.text;
      state.sign = typeof saved.sign === "string" ? saved.sign : state.sign;
      state.color = saved.color || state.color;
      state.size = SIZES[saved.size] ? saved.size : "m";
      state.stamp = saved.stamp !== false;
    }
  } catch (e) {}

  function saveDraft() {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  /* ---------------- 图片 ---------------- */
  var imgCache = {};

  function getImage(src, done) {
    if (imgCache[src]) return done(imgCache[src]);
    var img = new Image();
    img.onload = function () {
      imgCache[src] = img;
      done(img);
    };
    img.onerror = function () {
      done(null);
    };
    img.src = src;
  }

  /* ---------------- 绘制工具 ---------------- */
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** 逐字换行：中文按字断，英文按空格断 */
  function wrapText(text, maxWidth, font) {
    ctx.font = font;
    var lines = [];
    var paragraphs = String(text).split("\n");

    paragraphs.forEach(function (para) {
      if (!para) {
        lines.push("");
        return;
      }
      var line = "";
      var i = 0;
      while (i < para.length) {
        var ch = para[i];
        var test = line + ch;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = ch;
        } else {
          line = test;
        }
        i++;
      }
      if (line) lines.push(line);
    });

    return lines;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + "." + pad2(d.getMonth() + 1) + "." + pad2(d.getDate());
  }

  /* ---------------- 主绘制 ---------------- */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    var pic = PICS[state.pic] || PICS[0];

    getImage(pic.src, function (img) {
      /* 底图：cover 铺满 */
      ctx.fillStyle = "#0a1512";
      ctx.fillRect(0, 0, W, H);

      if (img) {
        var scale = Math.max(W / img.width, H / img.height);
        var dw = img.width * scale;
        var dh = img.height * scale;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      }

      /* 上半压暗（让页眉与邮戳读得清） */
      var top = ctx.createLinearGradient(0, 0, 0, H * 0.32);
      top.addColorStop(0, "rgba(6,16,13,0.62)");
      top.addColorStop(1, "rgba(6,16,13,0)");
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, W, H * 0.32);

      /* 下半压暗（让题字读得清） */
      var bottom = ctx.createLinearGradient(0, H * 0.3, 0, H);
      bottom.addColorStop(0, "rgba(6,16,13,0)");
      bottom.addColorStop(0.55, "rgba(6,16,13,0.55)");
      bottom.addColorStop(1, "rgba(6,16,13,0.94)");
      ctx.fillStyle = bottom;
      ctx.fillRect(0, H * 0.3, W, H * 0.7);

      /* 细边框 */
      ctx.strokeStyle = "rgba(246,241,229,0.26)";
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 38, W - 76, H - 76);

      /* 页眉 */
      ctx.fillStyle = "rgba(246,241,229,0.92)";
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = '600 26px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText("咸宁", 78, 116);
      ctx.font = '400 15px -apple-system, "Helvetica Neue", Arial, sans-serif';
      ctx.fillStyle = "rgba(246,241,229,0.55)";
      ctx.fillText("X I A N N I N G   ·   H U B E I", 78, 144);

      /* 题字 */
      var size = SIZES[state.size] || SIZES.m;
      var font = '500 ' + size + 'px "Noto Serif SC", "Songti SC", serif';
      var maxWidth = W - 236;
      var lines = wrapText(state.text || " ", maxWidth, font);
      var lineHeight = Math.round(size * 1.62);
      var blockHeight = lines.length * lineHeight;
      var startY = Math.round(H * 0.62 - blockHeight / 2 + size);

      ctx.font = font;
      ctx.fillStyle = state.color;
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 18;
      lines.forEach(function (line, i) {
        ctx.fillText(line, W / 2, startY + i * lineHeight);
      });
      ctx.shadowBlur = 0;
      ctx.shadowColor = "transparent";

      /* 落款 */
      var signY = startY + (lines.length - 1) * lineHeight + Math.round(size * 1.5);
      if (state.sign) {
        ctx.font = '400 ' + Math.round(size * 0.52) + 'px "Noto Serif SC", "Songti SC", serif';
        ctx.fillStyle = "rgba(246,241,229,0.78)";
        ctx.textAlign = "right";
        ctx.fillText("—— " + state.sign, W - 96, Math.min(signY, H - 190));
        ctx.textAlign = "center";
      }

      /* 左下：日期与地点 */
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(246,241,229,0.5)";
      ctx.font = '400 18px -apple-system, "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(today() + "   ·   湖北 咸宁", 78, H - 84);

      /* 邮戳 */
      if (state.stamp) {
        var cx = W - 176;
        var cy = 208;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-9 * Math.PI / 180);

        ctx.strokeStyle = "rgba(246,241,229,0.62)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 100, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "rgba(246,241,229,0.42)";
        ctx.beginPath();
        ctx.arc(0, 0, 82, 0, Math.PI * 2);
        ctx.stroke();

        /* 邮戳上的短弧线（模拟日期戳的格线） */
        ctx.strokeStyle = "rgba(246,241,229,0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-56, 30);
        ctx.lineTo(56, 30);
        ctx.stroke();

        ctx.fillStyle = "rgba(246,241,229,0.86)";
        ctx.textAlign = "center";
        ctx.font = '600 38px "Noto Serif SC", "Songti SC", serif';
        ctx.fillText("咸宁", 0, 2);
        ctx.font = '400 11px -apple-system, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = "rgba(246,241,229,0.6)";
        ctx.fillText("XIANNING", 0, -32);
        ctx.fillText(today(), 0, 58);

        ctx.restore();
        ctx.textAlign = "left";
      }

      /* 角标 */
      ctx.fillStyle = "rgba(246,241,229,0.35)";
      ctx.font = '400 13px -apple-system, "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = "right";
      ctx.fillText("桂花香里温泉城 · 明信片工坊", W - 78, H - 84);
      ctx.textAlign = "left";
    });
  }

  /* ---------------- 控件生成 ---------------- */
  var picsBox = document.getElementById("pcPics");
  if (picsBox) {
    PICS.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pc-pic" + (i === state.pic ? " is-on" : "");
      b.setAttribute("aria-label", "底图：" + p.name);
      b.dataset.index = String(i);
      b.innerHTML = '<img src="' + p.src + '" alt="' + p.name + '底图" loading="lazy" />';
      b.addEventListener("click", function () {
        state.pic = i;
        Array.prototype.forEach.call(picsBox.children, function (c, k) {
          c.classList.toggle("is-on", k === i);
        });
        saveDraft();
        render();
      });
      picsBox.appendChild(b);
    });
  }

  var colorsBox = document.getElementById("pcColors");
  if (colorsBox) {
    COLORS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pc-color" + (c.value === state.color ? " is-on" : "");
      b.style.background = c.value;
      b.setAttribute("aria-label", "字色：" + c.name);
      b.title = c.name;
      b.addEventListener("click", function () {
        state.color = c.value;
        Array.prototype.forEach.call(colorsBox.children, function (el, k) {
          el.classList.toggle("is-on", COLORS[k].value === c.value);
        });
        saveDraft();
        render();
      });
      colorsBox.appendChild(b);
    });
  }

  var sizesBox = document.getElementById("pcSizes");
  if (sizesBox) {
    Array.prototype.forEach.call(sizesBox.querySelectorAll(".pc-size"), function (b) {
      b.classList.toggle("is-on", b.dataset.size === state.size);
      b.addEventListener("click", function () {
        state.size = b.dataset.size;
        Array.prototype.forEach.call(sizesBox.querySelectorAll(".pc-size"), function (el) {
          el.classList.toggle("is-on", el === b);
        });
        saveDraft();
        render();
      });
    });
  }

  /* ---------------- 文本控件 ---------------- */
  var textEl = document.getElementById("pcText");
  var countEl = document.getElementById("pcCount");
  var signEl = document.getElementById("pcSign");
  var stampEl = document.getElementById("pcStamp");

  function syncCount() {
    if (countEl && textEl) countEl.textContent = textEl.value.length + " / 40";
  }

  if (textEl) {
    textEl.value = state.text;
    syncCount();
    textEl.addEventListener("input", function () {
      state.text = textEl.value;
      syncCount();
      saveDraft();
      render();
    });
  }

  if (signEl) {
    signEl.value = state.sign;
    signEl.addEventListener("input", function () {
      state.sign = signEl.value;
      saveDraft();
      render();
    });
  }

  if (stampEl) {
    stampEl.checked = !!state.stamp;
    stampEl.addEventListener("change", function () {
      state.stamp = stampEl.checked;
      saveDraft();
      render();
    });
  }

  /* ---------------- 防抖绘制 ---------------- */
  var rafId = 0;
  function render() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(function () {
      rafId = 0;
      draw();
    });
  }

  /* ---------------- 下载 ---------------- */
  var dlBtn = document.getElementById("pcDownload");
  var hint = document.getElementById("pcHint");

  if (dlBtn) {
    dlBtn.addEventListener("click", function () {
      try {
        canvas.toBlob(function (blob) {
          if (!blob) {
            if (window.XNToast) window.XNToast("导出失败，请换浏览器试试");
            return;
          }
          var url = window.URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url;
          a.download = "咸宁明信片-" + today().replace(/\./g, "") + ".png";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.setTimeout(function () {
            window.URL.revokeObjectURL(url);
          }, 4000);
          if (window.XNToast) window.XNToast("已生成，检查下载文件夹");
          if (hint) hint.textContent = "已导出一次，下载文件里找「咸宁明信片」。";
        }, "image/png");
      } catch (e) {
        if (window.XNToast) window.XNToast("这个浏览器不支持导出，换 Chrome / Edge 试试");
      }
      saveDraft();
    });
  }

  /* ---------------- 换一句 ---------------- */
  var randomBtn = document.getElementById("pcRandom");
  if (randomBtn) {
    randomBtn.addEventListener("click", function () {
      var pick = LINES[Math.floor(Math.random() * LINES.length)];
      if (pick === state.text) pick = LINES[(LINES.indexOf(pick) + 1) % LINES.length];
      state.text = pick;
      if (textEl) textEl.value = pick;
      syncCount();
      saveDraft();
      render();
    });
  }

  /* ---------------- 启动 ---------------- */
  render();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(render);
  }
})();
