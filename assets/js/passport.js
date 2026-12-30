/* =========================================================
   咸宁 · 打卡护照
   assets/js/passport.js
   ---------------------------------------------------------
   · 数据来自 xn-store.js 的「打卡足迹」（景点详情页会自动记一笔）
   · 集满六枚给出「桂乡行者」证书
   · 本文件服务 journal.html（游记页底部的护照板块），加载失败不影响其它内容
   ========================================================= */
(function () {
  "use strict";

  var card = document.getElementById("passportCard");
  if (!card) return;

  var spots = window.XN_SPOTS || [];
  var store = window.XNStore;
  var grid = document.getElementById("stampGrid");
  var countEl = document.getElementById("passportCount");
  var hintEl = document.getElementById("passportHint");
  var certEl = document.getElementById("passportCert");
  var certDate = document.getElementById("certDate");
  var resetBtn = document.getElementById("passportReset");

  var SEEN_KEY = "xn_passport_seen";

  function visited() {
    if (!store || !store.visited) return [];
    try {
      return store.visited() || [];
    } catch (e) {
      return [];
    }
  }

  function readSeen() {
    try {
      var raw = window.localStorage.getItem(SEEN_KEY);
      if (!raw) return [];
      var list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeSeen(list) {
    try {
      window.localStorage.setItem(SEEN_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function todayText() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + " 年 " + m + " 月 " + day + " 日";
  }

  function render() {
    if (!grid) return;

    var list = visited();
    var seen = readSeen();
    var total = spots.length || 6;
    var got = 0;

    grid.innerHTML = spots
      .map(function (spot) {
        var on = list.indexOf(spot.id) >= 0;
        if (on) got += 1;
        var fresh = on && seen.indexOf(spot.id) < 0;
        return (
          '<a class="stamp' + (on ? " is-on" : "") + (fresh ? " is-new" : "") + '" href="spot.html?id=' +
          encodeURIComponent(spot.id) + '" title="' +
          (on ? "已打卡：" + spot.name + "，点此再看一次" : "还没去过 " + spot.name + "，点此打开详情页盖章") +
          '">' +
          '<span class="stamp-glyph">' + (on ? "章" : spot.name.charAt(0)) + "</span>" +
          '<span class="stamp-name">' + spot.name + "</span>" +
          "</a>"
        );
      })
      .join("");

    if (countEl) countEl.textContent = got;

    if (hintEl) {
      if (got >= total) {
        hintEl.textContent = "六枚齐了，证书已经在下面等着。";
      } else if (got === 0) {
        hintEl.textContent = "还没有盖章。点「去收章」，挨个打开六个景点就会自动记上。";
      } else {
        hintEl.textContent = "已经盖了 " + got + " 枚，还差 " + (total - got) + " 枚。";
      }
    }

    if (certEl) {
      certEl.hidden = got < total;
      if (got >= total && certDate) certDate.textContent = "签发于 " + todayText();
    }

    if (got > 0) writeSeen(list);
  }

  render();

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      var ok = window.confirm("清空打卡足迹？六枚章都会消失，这个操作不能撤销。");
      if (!ok) return;
      if (store && store.resetVisited) store.resetVisited();
      writeSeen([]);
      render();
      if (window.XNToast) window.XNToast("足迹已清空");
    });
  }

  /* 从别的页面返回时（部分浏览器会走 bfcache），重新读一次 */
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) render();
  });
})();
