/* =========================================================
   咸宁 · 详情总览页
   assets/js/details.js
   ---------------------------------------------------------
   1. 把 XN_SPOTS / XN_FOODS 的数据铺成一页
   2. 顶部下拉列表：选名字 → 跳到对应段落
   3. 滚动时同步下拉与「正在看」，并给进度条
   数据缺失时页面只是空白，不报错。
   ========================================================= */
(function () {
  "use strict";

  var spots = window.XN_SPOTS || [];
  var foods = window.XN_FOODS || [];
  var list = document.getElementById("dtList");
  if (!list) return;

  var select = document.getElementById("dtSelect");
  var currentEl = document.getElementById("dtCurrent");
  var countEl = document.getElementById("dtCount");
  var progressEl = document.getElementById("dtProgress");
  var prevBtn = document.getElementById("dtPrev");
  var nextBtn = document.getElementById("dtNext");

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------- 1 · 拼装 ---------------- */
  var entries = []; // { id, name, kind, el }

  function spotArticle(s) {
    var id = "spot-" + s.id;
    var html = "";
    html += '<article class="dt-item" id="' + id + '" data-name="' + esc(s.name) + '" data-kind="山水胜境" style="--dt-tint:' + (s.tint || "230,178,95") + '">';
    html += '<header class="dt-head">';
    html += '<span class="dt-no">' + esc(s.no || "") + "</span>";
    html += '<div class="dt-head-txt"><h2>' + esc(s.name) + "<small>" + esc(s.en || "") + "</small></h2>";
    html += '<p class="dt-tagline">' + esc(s.tagline || "") + "</p></div>";
    html += '<span class="dt-pill">' + esc(s.category || "景点") + "</span>";
    html += "</header>";

    html += '<figure class="dt-figure"><img src="' + esc(s.image) + '" alt="' + esc(s.name) + '" loading="lazy" />';
    html += "<figcaption>" + esc(s.name) + " · 咸宁</figcaption></figure>";

    html += '<div class="dt-body"><div class="dt-main">';
    html += "<h3>这一处</h3>";
    (s.intro || []).forEach(function (p) { html += "<p>" + esc(p) + "</p>"; });

    if (s.highlights && s.highlights.length) {
      html += "<h3>值得看</h3><div class=\"dt-cards\">";
      s.highlights.forEach(function (h) {
        html += '<div class="dt-card"><b>' + esc(h.title) + "</b><span>" + esc(h.desc) + "</span></div>";
      });
      html += "</div>";
    }

    if (s.route && s.route.length) {
      html += "<h3>怎么走</h3><ol class=\"dt-steps\">";
      s.route.forEach(function (r) {
        html += '<li><em>' + esc(r.time) + "</em><b>" + esc(r.title) + "</b><span>" + esc(r.desc) + "</span></li>";
      });
      html += "</ol>";
    }

    if (s.quote) html += '<blockquote class="dt-quote">' + esc(s.quote) + "</blockquote>";
    html += "</div>";

    html += '<aside class="dt-side"><dl class="dt-info">';
    (s.info || []).forEach(function (i) {
      html += "<div><dt>" + esc(i.k) + "</dt><dd>" + esc(i.v) + "</dd></div>";
    });
    html += "</dl>";
    html += '<a class="btn btn-gold dt-open" href="spot.html?id=' + esc(s.id) + '">打开完整详情页</a>';
    html += "</aside></div></article>";
    return html;
  }

  function foodArticle(f) {
    var id = "food-" + f.id;
    var html = "";
    html += '<article class="dt-item dt-item-food" id="' + id + '" data-name="' + esc(f.name) + '" data-kind="舌尖风味" style="--dt-tint:' + (f.tint || "230,178,95") + '">';
    html += '<header class="dt-head">';
    html += '<span class="dt-no dt-no-char">' + esc(f.char || "味") + "</span>";
    html += '<div class="dt-head-txt"><h2>' + esc(f.name) + "<small>" + esc(f.en || "") + "</small></h2>";
    html += '<p class="dt-tagline">' + esc(f.tagline || "") + "</p></div>";
    html += '<span class="dt-pill">' + esc(f.meal || "吃食") + "</span>";
    html += "</header>";

    html += '<figure class="dt-figure dt-figure-food"><img src="' + esc(f.image) + '" alt="' + esc(f.name) + '" loading="lazy" />';
    html += "<figcaption>" + esc(f.county || "咸宁") + " · " + esc(f.name) + "</figcaption></figure>";

    html += '<div class="dt-body"><div class="dt-main">';
    if (f.intro) html += "<p>" + esc(f.intro) + "</p>";
    if (f.story) html += "<h3>这道吃食的来历</h3><p>" + esc(f.story) + "</p>";

    if (f.craft && f.craft.length) {
      html += "<h3>三步做法</h3><ol class=\"dt-steps\">";
      f.craft.forEach(function (c, i) {
        html += '<li><em>0' + (i + 1) + "</em><b>" + esc(c.title) + "</b><span>" + esc(c.text) + "</span></li>";
      });
      html += "</ol>";
    }

    if (f.taste && f.taste.length) {
      html += "<h3>看 · 闻 · 尝</h3><ul class=\"dt-taste\">";
      f.taste.forEach(function (t) {
        html += "<li><b>" + esc(t.label) + "</b><span>" + esc(t.text) + "</span></li>";
      });
      html += "</ul>";
    }

    if (f.where && f.where.length) {
      html += "<h3>去哪儿吃</h3><ul class=\"dt-where\">";
      f.where.forEach(function (w) { html += "<li>" + esc(w) + "</li>"; });
      html += "</ul>";
    }

    if (f.pair) html += '<p class="dt-pair">配着吃：' + esc(f.pair) + "</p>";

    if (f.tips && f.tips.length) {
      html += "<h3>小提示</h3><ul class=\"dt-tips\">";
      f.tips.forEach(function (t) { html += "<li>" + esc(t) + "</li>"; });
      html += "</ul>";
    }
    html += "</div>";

    html += '<aside class="dt-side"><dl class="dt-info">';
    html += "<div><dt>出自</dt><dd>" + esc(f.county || "咸宁") + "</dd></div>";
    html += "<div><dt>风味</dt><dd>" + esc((f.flavor || []).join(" · ") || "—") + "</dd></div>";
    html += "<div><dt>场合</dt><dd>" + esc(f.meal || "—") + "</dd></div>";
    html += "<div><dt>伴手礼</dt><dd>" + (f.gift ? "适合带走" : "现做现吃") + "</dd></div>";
    if (f.tags && f.tags.length) html += "<div><dt>口感</dt><dd>" + esc(f.tags.join(" · ")) + "</dd></div>";
    html += "</dl>";
    html += '<a class="btn btn-gold dt-open" href="food.html?id=' + esc(f.id) + '">打开完整详情页</a>';
    html += "</aside></div></article>";
    return html;
  }

  var buffer = "";
  if (spots.length) {
    buffer += '<section class="dt-group" aria-labelledby="dtGroupSpot"><div class="dt-group-head"><h2 id="dtGroupSpot">山水胜境 · 六处</h2><p>按「先看什么、怎么走」的顺序排。</p></div>';
    spots.forEach(function (s) { buffer += spotArticle(s); });
    buffer += "</section>";
  }
  if (foods.length) {
    buffer += '<section class="dt-group" aria-labelledby="dtGroupFood"><div class="dt-group-head"><h2 id="dtGroupFood">舌尖风味 · 六样</h2><p>从来历、做法到去哪儿吃，一样一样写。</p></div>';
    foods.forEach(function (f) { buffer += foodArticle(f); });
    buffer += "</section>";
  }
  list.innerHTML = buffer;

  /* ---------------- 2 · 下拉列表 ---------------- */
  spots.forEach(function (s) {
    entries.push({ id: "spot-" + s.id, name: s.name, kind: "山水胜境" });
  });
  foods.forEach(function (f) {
    entries.push({ id: "food-" + f.id, name: f.name, kind: "舌尖风味" });
  });

  if (select && entries.length) {
    var groups = [
      { label: "山水胜境（六处）", filter: "山水胜境" },
      { label: "舌尖风味（六样）", filter: "舌尖风味" }
    ];
    groups.forEach(function (g) {
      var opt = document.createElement("optgroup");
      opt.label = g.label;
      entries.forEach(function (e) {
        if (e.kind !== g.filter) return;
        var o = document.createElement("option");
        o.value = e.id;
        o.textContent = e.name;
        opt.appendChild(o);
      });
      select.appendChild(opt);
    });
    select.value = entries[0].id;
    select.addEventListener("change", function () {
      goTo(select.value);
    });
  }

  function indexOfId(id) {
    for (var i = 0; i < entries.length; i++) if (entries[i].id === id) return i;
    return -1;
  }

  function goTo(id, smooth) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: smooth === false ? "auto" : "smooth", block: "start" });
    // file:// 双击打开时 origin 为 null，replaceState 会抛 SecurityError，包一层即可
    try {
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    } catch (e) {
      /* 本地文件打开时忽略 */
    }
  }

  /* ---------------- 3 · 同步标题 / 进度 / 上下翻 ---------------- */
  var activeId = entries.length ? entries[0].id : "";

  function setActive(id) {
    if (!id || id === activeId) return;
    activeId = id;
    var i = indexOfId(id);
    if (i < 0) return;
    if (select) select.value = id;
    if (currentEl) currentEl.textContent = "正在看：" + entries[i].name;
    if (countEl) countEl.textContent = i + 1 + " / " + entries.length;
    Array.prototype.forEach.call(list.querySelectorAll(".dt-item"), function (el) {
      el.classList.toggle("is-now", el.id === id);
    });
  }

  if (currentEl && entries.length) currentEl.textContent = "正在看：" + entries[0].name;
  if (countEl && entries.length) countEl.textContent = "1 / " + entries.length;

  var items = Array.prototype.slice.call(list.querySelectorAll(".dt-item"));

  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(function (records) {
      records.forEach(function (r) {
        if (r.isIntersecting) setActive(r.target.id);
      });
    }, { rootMargin: "-140px 0px -58% 0px", threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
  }

  if (progressEl) {
    var ticking = false;
    function paintProgress() {
      var h = list.offsetHeight - window.innerHeight * 0.4;
      var top = list.getBoundingClientRect().top;
      var done = Math.min(1, Math.max(0, -top / Math.max(1, h)));
      progressEl.style.width = (done * 100).toFixed(1) + "%";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(paintProgress);
    }, { passive: true });
    paintProgress();
  }

  function step(delta) {
    var i = indexOfId(activeId);
    if (i < 0) i = 0;
    var next = (i + delta + entries.length) % entries.length;
    goTo(entries[next].id);
  }

  if (prevBtn) prevBtn.addEventListener("click", function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { step(1); });

  document.addEventListener("keydown", function (e) {
    if (e.target && /input|select|textarea/i.test(e.target.tagName)) return;
    if (e.key === "j" || e.key === "J" || e.key === "ArrowDown" && e.altKey) step(1);
    if (e.key === "k" || e.key === "K" || e.key === "ArrowUp" && e.altKey) step(-1);
  });

  /* 带 #锚点 进来时直接定位 */
  if (location.hash && location.hash.length > 1) {
    var target = location.hash.slice(1);
    if (document.getElementById(target)) {
      window.setTimeout(function () { goTo(target, false); }, 120);
    }
  }
})();
