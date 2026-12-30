/* =========================================================
   咸宁 · 美食详情页渲染
   用法：food.html?id=guihua
   ========================================================= */
(function () {
  "use strict";

  var foods = window.XN_FOODS || [];
  if (!foods.length) return;

  var params = new URLSearchParams(window.location.search);
  var id = params.get("id");
  var index = foods.findIndex(function (item) { return item.id === id; });
  if (index < 0) index = 0;

  var food = foods[index];
  var prev = foods[(index - 1 + foods.length) % foods.length];
  var next = foods[(index + 1) % foods.length];
  var mapUrl = "https://uri.amap.com/search?keyword=" + encodeURIComponent("咸宁 " + food.name) +
    "&city=" + encodeURIComponent("咸宁") + "&src=xianning-hometown";
  var no = String(index + 1).padStart(2, "0");

  document.title = food.name + " · 咸宁 | 桂花香里温泉城";
  document.documentElement.style.setProperty("--tint", food.tint);
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute("content", food.name + "：" + food.tagline + " 咸宁美食介绍、风味来历与寻味去处。");
  }

  var root = document.getElementById("foodRoot");
  if (!root) return;

  var tagsHtml = food.tags.map(function (tag) {
    return "<li>" + tag + "</li>";
  }).join("");

  var tasteHtml = food.taste.map(function (item) {
    return (
      '<article class="fd-taste reveal">' +
        '<span class="fd-taste-label">' + item.label + "</span>" +
        "<p>" + item.text + "</p>" +
      "</article>"
    );
  }).join("");

  var craftHtml = food.craft.map(function (item, i) {
    return (
      '<li class="fd-step reveal">' +
        '<span class="fd-step-no">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<div class="fd-step-body">' +
          "<h3>" + item.title + "</h3>" +
          "<p>" + item.text + "</p>" +
        "</div>" +
      "</li>"
    );
  }).join("");

  var whereHtml = food.where.map(function (text, i) {
    return (
      '<li class="fd-place reveal">' +
        '<span class="fd-place-no">' + String(i + 1).padStart(2, "0") + "</span>" +
        "<p>" + text + "</p>" +
      "</li>"
    );
  }).join("");

  var tipsHtml = food.tips.map(function (text, i) {
    return (
      '<li class="fd-tip reveal">' +
        '<span class="fd-tip-no">' + String(i + 1).padStart(2, "0") + "</span>" +
        "<p>" + text + "</p>" +
      "</li>"
    );
  }).join("");

  root.innerHTML =
    '<section class="fd-hero" style="--tint: ' + food.tint + '">' +
      '<div class="fd-hero-glow" aria-hidden="true"><span></span><span></span></div>' +
      '<div class="container fd-hero-inner">' +
        '<div class="fd-art reveal">' +
          '<img class="fd-art-img" src="' + food.image + '" alt="' + food.name + '" />' +
          '<span class="fd-art-num">' + no + "</span>" +
          '<span class="fd-char" aria-hidden="true">' + food.char + "</span>" +
          '<div class="fd-art-caption"><span>咸宁风味</span><em>' + food.en + "</em></div>" +
        "</div>" +
        '<div class="fd-copy">' +
          '<a class="fd-crumb reveal" href="index.html#food">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>' +
            "舌尖风味 · 返回美食列表" +
          "</a>" +
          '<p class="fd-cat reveal"><span>' + no + "</span>本地风味 · " + food.en + "</p>" +
          '<h1 class="fd-name reveal">' + food.name + "</h1>" +
          '<p class="fd-tagline reveal">' + food.tagline + "</p>" +
          '<ul class="fd-tags reveal">' + tagsHtml + "</ul>" +
          '<div class="fd-hero-actions reveal">' +
            '<a class="btn btn-gold" href="#recipe">看看怎么做</a>' +
            '<button type="button" class="speak-btn" id="speakFood">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l4 3.5v-11L7 10H4Z" /><path d="M15.5 9.5a4 4 0 0 1 0 5" /><path d="M18 7a7.5 7.5 0 0 1 0 10" /></svg>' +
              '<span data-speak-label>听讲解</span>' +
            "</button>" +
            '<button type="button" class="fav-btn" id="favFood" aria-pressed="false">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19 10.7C19 15.6 12 20 12 20Z" /></svg>' +
              "<span>收藏</span>" +
            "</button>" +
            '<a class="btn btn-ghost" href="' + mapUrl + '" target="_blank" rel="noopener noreferrer">到这里去</a>' +
            '<a class="btn btn-ghost" href="#where">去哪儿吃</a>' +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>" +

    '<section class="fd-section fd-intro">' +
      '<div class="container">' +
        '<p class="eyebrow reveal">风味初见 / INTRO</p>' +
        '<p class="fd-intro-text reveal">' + food.intro + "</p>" +
      "</div>" +
    "</section>" +

    '<section class="fd-section fd-taste-section" id="profile">' +
      '<div class="container">' +
        '<div class="fd-head">' +
          "<div>" +
            '<p class="eyebrow reveal">风味档案 / FLAVOR</p>' +
            '<h2 class="section-title reveal">' + food.name + "，<em>是什么味道</em></h2>" +
          "</div>" +
        "</div>" +
        '<p class="fd-story reveal">' + food.story + "</p>" +
        '<div class="fd-taste-grid">' + tasteHtml + "</div>" +
      "</div>" +
    "</section>" +

    '<section class="fd-section fd-craft-section" id="recipe">' +
      '<div class="container">' +
        '<div class="fd-head">' +
          "<div>" +
            '<p class="eyebrow reveal">做法与吃法 / HOW TO</p>' +
            '<h2 class="section-title reveal">从生到熟，<em>几步之间</em></h2>' +
          "</div>" +
          '<p class="fd-head-desc reveal">看懂这几步，再端起碗的时候，味道会更有层次。</p>' +
        "</div>" +
        '<ol class="fd-steps">' + craftHtml + "</ol>" +
      "</div>" +
    "</section>" +

    '<section class="fd-section fd-where-section" id="where">' +
      '<div class="container">' +
        '<div class="fd-head">' +
          "<div>" +
            '<p class="eyebrow reveal">去哪儿吃 / WHERE TO EAT</p>' +
            '<h2 class="section-title reveal">这三处，<em>值得专程</em></h2>' +
          "</div>" +
        "</div>" +
        '<ul class="fd-places">' + whereHtml + "</ul>" +
      "</div>" +
    "</section>" +

    '<section class="fd-section fd-pair-section" id="pair">' +
      '<div class="container fd-pair-inner">' +
        '<div class="fd-pair-card reveal">' +
          '<span class="fd-pair-label">搭配建议 / PAIR WITH</span>' +
          '<p class="fd-pair-text">' + food.pair + "</p>" +
        "</div>" +
        '<div class="fd-tips">' +
          '<p class="eyebrow reveal">小贴士 / TIPS</p>' +
          '<ul class="fd-tips-list">' + tipsHtml + "</ul>" +
        "</div>" +
      "</div>" +
    "</section>" +

    '<nav class="fd-pager container" aria-label="美食翻页">' +
      '<a class="fd-pager-link prev" href="food.html?id=' + prev.id + '">' +
        '<span class="fd-pager-label">← 上一道</span>' +
        "<strong>" + prev.name + "</strong>" +
      "</a>" +
      '<a class="fd-pager-all" href="index.html#food">全部美食</a>' +
      '<a class="fd-pager-link next" href="food.html?id=' + next.id + '">' +
        '<span class="fd-pager-label">下一道 →</span>' +
        "<strong>" + next.name + "</strong>" +
      "</a>" +
    "</nav>";

  /* ---------- 语音讲解 / 收藏 ---------- */
  var speakBtn = document.getElementById("speakFood");
  if (speakBtn && window.XNSpeak) {
    var speakText =
      food.name + "。" + food.tagline + "。" +
      food.intro + "。" + food.story + "。" +
      "吃法上，" + food.pair;
    speakBtn.addEventListener("click", function () {
      window.XNSpeak.speak(speakText, speakBtn);
    });
  }

  var favBtn = document.getElementById("favFood");
  if (favBtn && window.XNStore) {
    var favOn = window.XNStore.isFavFood(food.id);
    favBtn.classList.toggle("is-on", favOn);
    favBtn.setAttribute("aria-pressed", favOn ? "true" : "false");
    favBtn.querySelector("span").textContent = favOn ? "已收藏" : "收藏";
    favBtn.addEventListener("click", function () {
      var on = window.XNStore.toggleFavFood(food.id);
      favBtn.classList.toggle("is-on", on);
      favBtn.setAttribute("aria-pressed", on ? "true" : "false");
      favBtn.querySelector("span").textContent = on ? "已收藏" : "收藏";
      if (window.XNToast) window.XNToast(on ? "已收藏 · " + food.name : "已取消收藏");
    });
  }
})();
