/* =========================================================
   咸宁 · 景点详情页渲染
   用法：spot.html?id=chibi
   ========================================================= */
(function () {
  "use strict";

  var spots = window.XN_SPOTS || [];
  if (!spots.length) return;

  var params = new URLSearchParams(window.location.search);
  var id = params.get("id");
  var index = spots.findIndex(function (item) { return item.id === id; });
  if (index < 0) index = 0;

  var spot = spots[index];
  var prev = spots[(index - 1 + spots.length) % spots.length];
  var next = spots[(index + 1) % spots.length];
  var mapUrl = "https://uri.amap.com/search?keyword=" + encodeURIComponent("咸宁 " + spot.name) +
    "&city=" + encodeURIComponent("咸宁") + "&src=xianning-hometown";

  document.title = spot.name + " · 咸宁 | 桂花香里温泉城";
  document.documentElement.style.setProperty("--tint", spot.tint);
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute("content", spot.name + "：" + spot.tagline + " 咸宁景点介绍、游玩亮点与推荐动线。");
  }

  var icons = {
    battle:
      '<path d="M4 38h40" /><path d="M10 38V20l12-8 12 8v18" /><path d="M22 38V27h6v11" /><path d="M34 16V8l7 3-7 3" />',
    mountain:
      '<path d="M4 38h40" /><path d="M8 38l10-22 6 12 5-9 11 19" /><path d="M24 38l6-11 10 11" /><path d="M12 12c2 1.5 4 1.5 6 0" /><path d="M28 8c2 1.5 4 1.5 6 0" />',
    cave:
      '<path d="M6 38V22c0-7 8-13 18-13s18 6 18 13v16" /><path d="M6 38h36" /><path d="M12 32c2-2 4-2 6 0s4 2 6 0 4-2 6 0 4 2 6 0" /><path d="M12 26c2-2 4-2 6 0s4 2 6 0 4-2 6 0 4 2 6 0" />',
    lake:
      '<path d="M4 33h40" /><path d="M8 39c3-2 6-2 9 0s6 2 9 0 6-2 9 0" /><path d="M14 33l3-14h14l3 14" /><path d="M24 19v-7l6 3-6 3" />',
    bamboo:
      '<path d="M4 42h40" /><path d="M14 42V12" /><path d="M14 18h9" /><path d="M23 18v24" /><path d="M16 12l-4-2M18 8l1-4" /><path d="M32 42V20l6-3" /><path d="M32 27h6" />',
    spring:
      '<path d="M8 30c0-6 7-10 16-10s16 4 16 10" /><path d="M6 30h36v5c0 3-2 5-5 5H11c-3 0-5-2-5-5v-5Z" /><path d="M16 15c0-2 2-3 2-5" /><path d="M24 12c0-2 2-3 2-5" /><path d="M32 15c0-2 2-3 2-5" />'
  };

  var root = document.getElementById("spotRoot");
  if (!root) return;

  var infoMeta = spot.info.slice(0, 3).map(function (item) {
    return '<li><span>' + item.k + "</span><strong>" + item.v + "</strong></li>";
  }).join("");

  var introHtml = spot.intro.map(function (p) {
    return '<p class="overview-text reveal">' + p + "</p>";
  }).join("");

  var infoHtml = spot.info.map(function (item) {
    return '<div class="info-row"><dt>' + item.k + "</dt><dd>" + item.v + "</dd></div>";
  }).join("");

  var highlightsHtml = spot.highlights.map(function (item, i) {
    return (
      '<article class="highlight-card reveal">' +
        '<span class="highlight-no">' + String(i + 1).padStart(2, "0") + "</span>" +
        "<h3>" + item.title + "</h3>" +
        "<p>" + item.desc + "</p>" +
      "</article>"
    );
  }).join("");

  var routeHtml = spot.route.map(function (item, i) {
    return (
      '<li class="reveal">' +
        '<span class="route-dot">' + (i + 1) + "</span>" +
        '<div class="route-body">' +
          '<span class="route-time">' + item.time + "</span>" +
          "<h3>" + item.title + "</h3>" +
          "<p>" + item.desc + "</p>" +
        "</div>" +
      "</li>"
    );
  }).join("");

  root.innerHTML =
    '<section class="spot-hero" style="--tint: ' + spot.tint + '">' +
      '<div class="spot-hero-glow" aria-hidden="true"><span></span><span></span></div>' +
      '<div class="container spot-hero-inner">' +
        '<div class="spot-hero-copy">' +
          '<a class="spot-crumb reveal" href="spots.html">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>' +
            "山水胜境 · 返回景点列表" +
          "</a>" +
          '<p class="spot-cat reveal"><span>' + spot.no + "</span>" + spot.category + " · " + spot.en + "</p>" +
          '<h1 class="spot-name reveal">' + spot.name + "</h1>" +
          '<p class="spot-tagline reveal">' + spot.tagline + "</p>" +
          '<ul class="spot-meta reveal">' + infoMeta + "</ul>" +
          '<p class="spot-footprint reveal">咸宁足迹 <strong id="spotFootprint">—</strong> · 本站已打卡</p>' +
          '<div class="spot-hero-actions reveal">' +
            '<a class="btn btn-gold" href="#film">观看宣传片</a>' +
            '<button type="button" class="speak-btn" id="speakSpot">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l4 3.5v-11L7 10H4Z" /><path d="M15.5 9.5a4 4 0 0 1 0 5" /><path d="M18 7a7.5 7.5 0 0 1 0 10" /></svg>' +
              '<span data-speak-label>听讲解</span>' +
            "</button>" +
            '<button type="button" class="fav-btn" id="favSpot" aria-pressed="false">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19 10.7C19 15.6 12 20 12 20Z" /></svg>' +
              "<span>收藏</span>" +
            "</button>" +
            '<a class="btn btn-ghost" href="' + mapUrl + '" target="_blank" rel="noopener noreferrer">到这里去</a>' +
            '<a class="btn btn-ghost" href="plan.html">排进行程</a>' +
          "</div>" +
        "</div>" +
        '<div class="spot-art reveal">' +
          '<img class="spot-art-img" src="' + spot.image + '" alt="' + spot.name + ' · 意境图" loading="lazy" />' +
          '<span class="spot-art-num">' + spot.no + "</span>" +
          '<div class="spot-art-icon">' +
            '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[spot.art] + "</svg>" +
          "</div>" +
          '<span class="spot-art-ai">意境图</span>' +
          '<div class="spot-art-caption"><span>' + spot.category + "</span><em>" + spot.en + "</em></div>" +
        "</div>" +
      "</div>" +
    "</section>" +

    '<section class="spot-section" id="overview">' +
      '<div class="container spot-overview">' +
        '<div class="overview-copy">' +
          '<p class="eyebrow reveal">景点介绍 / OVERVIEW</p>' +
          '<h2 class="section-title reveal">走近<em>' + spot.name + "</em></h2>" +
          introHtml +
          '<blockquote class="overview-quote reveal">“' + spot.quote + "”</blockquote>" +
        "</div>" +
        '<aside class="info-card reveal">' +
          '<div class="info-card-head"><span>TRAVEL INFO</span><h3>出行信息</h3></div>' +
          "<dl>" + infoHtml + "</dl>" +
          '<p class="info-note">信息为课程作业整理，开放时间与票务以景区当日公告为准。</p>' +
          '<a class="info-link" href="spots.html">返回景点列表 <span aria-hidden="true">→</span></a>' +
        "</aside>" +
      "</div>" +
    "</section>" +

    '<section class="spot-section spot-highlights">' +
      '<div class="container">' +
        '<div class="section-head">' +
          "<div>" +
            '<p class="eyebrow reveal">不可错过 / HIGHLIGHTS</p>' +
            '<h2 class="section-title reveal">四处风景，<em>四种心动</em></h2>' +
          "</div>" +
          '<p class="section-desc reveal">把脚步放慢，才看得见风景里的细节。这四处，值得你多停留一会儿。</p>' +
        "</div>" +
        '<div class="highlight-grid">' + highlightsHtml + "</div>" +
      "</div>" +
    "</section>" +

    '<section class="spot-section spot-film-section" id="film">' +
      '<div class="container">' +
        '<div class="section-head">' +
          "<div>" +
            '<p class="eyebrow reveal">景点影像 / SPOT FILM</p>' +
            '<h2 class="section-title reveal">先看一段<em>' + spot.name + "</em>的光影</h2>" +
          "</div>" +
          '<p class="section-desc reveal">十二秒的景点意象短片，把' + spot.name + "的山水、光影与气息，先放进眼里。</p>" +
        "</div>" +
        '<div class="film-wrap film-frame reveal">' +
          '<video preload="metadata" poster="' + spot.image + '" playsinline>' +
            '<source src="' + spot.video + '" type="video/mp4" />' +
            "你的浏览器暂不支持视频播放。" +
          "</video>" +
          '<div class="film-overlay">' +
            '<button type="button" class="film-play" aria-label="播放' + spot.name + '宣传片">' +
              '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>' +
            "</button>" +
            '<div class="film-caption">' +
              "<span>" + spot.name + " · 景点宣传片</span>" +
              "<strong>" + spot.tagline + "</strong>" +
            "</div>" +
            '<span class="film-badge">SPOT FILM · 00:12</span>' +
            '<span class="film-note">意境短片 · 12s</span>' +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>" +

    '<section class="spot-section">' +
      '<div class="container">' +
        '<div class="section-head">' +
          "<div>" +
            '<p class="eyebrow reveal">推荐动线 / ONE DAY</p>' +
            '<h2 class="section-title reveal">这样走，<em>刚刚好</em></h2>' +
          "</div>" +
        "</div>" +
        '<ol class="route-list">' + routeHtml + "</ol>" +
      "</div>" +
    "</section>" +

    '<nav class="spot-pager container" aria-label="景点翻页">' +
      '<a class="pager-link prev" href="spot.html?id=' + prev.id + '">' +
        '<span class="pager-label">← 上一个景点</span>' +
        "<strong>" + prev.name + "</strong>" +
      "</a>" +
      '<a class="pager-all" href="spots.html">全部景点</a>' +
      '<a class="pager-link next" href="spot.html?id=' + next.id + '">' +
        '<span class="pager-label">下一个景点 →</span>' +
        "<strong>" + next.name + "</strong>" +
      "</a>" +
    "</nav>";

  /* ---------- 语音讲解 / 收藏 / 打卡 ---------- */
  var speakBtn = document.getElementById("speakSpot");
  if (speakBtn && window.XNSpeak) {
    var speakText =
      spot.name + "，" + spot.category + "。" +
      spot.intro.join("") +
      "不容错过的是：" + spot.highlights.map(function (item) { return item.title; }).join("、") + "。" +
      "最后送你一句：" + spot.quote;
    speakBtn.addEventListener("click", function () {
      window.XNSpeak.speak(speakText, speakBtn);
    });
  }

  var favBtn = document.getElementById("favSpot");
  if (favBtn && window.XNStore) {
    var favOn = window.XNStore.isFavSpot(spot.id);
    favBtn.classList.toggle("is-on", favOn);
    favBtn.setAttribute("aria-pressed", favOn ? "true" : "false");
    favBtn.querySelector("span").textContent = favOn ? "已收藏" : "收藏";
    favBtn.addEventListener("click", function () {
      var on = window.XNStore.toggleFavSpot(spot.id);
      favBtn.classList.toggle("is-on", on);
      favBtn.setAttribute("aria-pressed", on ? "true" : "false");
      favBtn.querySelector("span").textContent = on ? "已收藏" : "收藏";
      if (window.XNToast) window.XNToast(on ? "已收藏 · " + spot.name : "已取消收藏");
    });
  }

  var footprint = document.getElementById("spotFootprint");
  if (footprint && window.XNStore) {
    var visited = window.XNStore.markVisited(spot.id).filter(function (item) {
      return spots.some(function (s) { return s.id === item; });
    }).length;
    footprint.textContent = visited + "/" + spots.length;
  }
})();
