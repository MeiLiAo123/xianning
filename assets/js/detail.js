/* =========================================================
   咸宁 · 九宫山详情页交互
   assets/js/detail.js
   ---------------------------------------------------------
   1. 图集切换（点击缩略图 / 左右方向键）
   2. 五星评分（localStorage 记住）
   3. 收藏（复用 xn-store 的收藏接口）
   4. 打开即记一次足迹（打卡护照会同步）
   ========================================================= */
(function () {
  "use strict";

  var SPOT_ID = "jiugongshan";
  var RATE_KEY = "xn_detail_rate_" + SPOT_ID;

  /* ---------- 1 · 图集 ---------- */
  var main = document.getElementById("galleryMain");
  var caption = document.getElementById("galleryCaption");
  var thumbs = Array.prototype.slice.call(document.querySelectorAll(".dt-thumb"));

  var current = 0;

  function show(i) {
    if (!main || !thumbs.length) return;
    var index = (i + thumbs.length) % thumbs.length;
    var btn = thumbs[index];
    current = index;
    main.style.opacity = "0";
    window.setTimeout(function () {
      main.src = btn.dataset.src;
      main.alt = btn.querySelector("img") ? btn.querySelector("img").alt : "九宫山";
      if (caption) caption.textContent = btn.dataset.caption || "";
      main.style.opacity = "1";
    }, 160);
    thumbs.forEach(function (t, k) {
      t.classList.toggle("is-on", k === index);
      t.setAttribute("aria-selected", k === index ? "true" : "false");
    });
  }

  thumbs.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      show(i);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (!thumbs.length) return;
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  if (thumbs.length) {
    thumbs[0].setAttribute("aria-selected", "true");
  }

  /* ---------- 2 · 评分 ---------- */
  var stars = Array.prototype.slice.call(document.querySelectorAll(".dt-star"));
  var rateText = document.getElementById("rateText");

  function paintRate(score) {
    stars.forEach(function (s, i) {
      s.classList.toggle("is-on", i < score);
      s.setAttribute("aria-checked", i < score ? "true" : "false");
    });
    if (rateText) {
      rateText.textContent = score > 0 ? "你的评分 " + score + " 分" : "还没评分";
    }
  }

  function readRate() {
    try {
      return parseInt(window.localStorage.getItem(RATE_KEY) || "0", 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  paintRate(readRate());

  stars.forEach(function (star) {
    star.addEventListener("click", function () {
      var score = Number(star.dataset.score);
      try {
        window.localStorage.setItem(RATE_KEY, String(score));
      } catch (e) {}
      paintRate(score);
      if (window.XNToast) window.XNToast("已打 " + score + " 分，谢谢");
    });
    star.addEventListener("mouseenter", function () {
      paintRate(Number(star.dataset.score));
    });
  });

  var ratingWrap = document.getElementById("rating");
  if (ratingWrap) {
    ratingWrap.addEventListener("mouseleave", function () {
      paintRate(readRate());
    });
  }

  /* ---------- 3 · 收藏 ---------- */
  var favBtn = document.getElementById("favBtn");
  var store = window.XNStore;

  function paintFav(on) {
    if (!favBtn) return;
    favBtn.textContent = on ? "已收藏" : "收藏景点";
    favBtn.setAttribute("aria-pressed", on ? "true" : "false");
    favBtn.classList.toggle("btn-gold", on);
  }

  if (favBtn && store && store.isFavSpot) {
    paintFav(!!store.isFavSpot(SPOT_ID));
    favBtn.addEventListener("click", function () {
      try {
        store.toggleFavSpot(SPOT_ID);
      } catch (e) {}
      var on = store.isFavSpot ? !!store.isFavSpot(SPOT_ID) : false;
      paintFav(on);
      if (window.XNToast) window.XNToast(on ? "已加入收藏" : "已取消收藏");
    });
  }

  /* ---------- 4 · 足迹 ---------- */
  if (store && store.markVisited) {
    try {
      store.markVisited(SPOT_ID);
    } catch (e) {}
  }

  /* 图片加载失败时给个兜底，避免裂图 */
  if (main) {
    main.addEventListener("error", function () {
      main.style.opacity = "0.4";
    });
  }
})();
