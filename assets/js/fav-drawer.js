/* =========================================================
   工具条 · 「我的收藏」抽屉
   assets/js/fav-drawer.js
   ---------------------------------------------------------
   读写都走 XNStore（xn_fav_spots / xn_fav_foods），
   没有 XNStore 时退回直接读 localStorage，保证单页也能用。
   左下一个「藏」按钮，带收藏数量的红点。
   ========================================================= */
(function () {
  "use strict";

  var KEY_SPOT = "xn_fav_spots";
  var KEY_FOOD = "xn_fav_foods";

  var mask = null;
  var panel = null;
  var body = null;
  var badge = null;
  var isOpen = false;

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function readKey(key) {
    try {
      var raw = localStorage.getItem(key);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function writeKey(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {}
  }

  function favSpots() {
    if (window.XNStore && window.XNStore.favSpots) return window.XNStore.favSpots();
    return readKey(KEY_SPOT);
  }

  function favFoods() {
    if (window.XNStore && window.XNStore.favFoods) return window.XNStore.favFoods();
    return readKey(KEY_FOOD);
  }

  function findSpot(id) {
    var list = window.XN_SPOTS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function findFood(id) {
    var list = window.XN_FOODS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function count() {
    return favSpots().length + favFoods().length;
  }

  function paintBadge() {
    if (!badge) return;
    var n = count();
    badge.textContent = n > 99 ? "99+" : String(n);
    badge.style.display = n ? "" : "none";
  }

  function row(kind, id) {
    var isSpot = kind === "spot";
    var data = isSpot ? findSpot(id) : findFood(id);
    var name = data && data.name ? data.name : id;
    var sub = isSpot
      ? ((data && data.category) || "景点")
      : ((data && data.county) || "美食");
    var href = isSpot
      ? "spot.html?id=" + encodeURIComponent(id)
      : "food.html?id=" + encodeURIComponent(id);

    return '<div class="xn-fav-item">' +
      '<a href="' + href + '">' + esc(name) + "<small>" + esc(sub) + "</small></a>" +
      '<button type="button" class="xn-fav-del" data-kind="' + kind + '" data-id="' + esc(id) + '" aria-label="取消收藏 ' + esc(name) + '">✕</button>' +
      "</div>";
  }

  function render() {
    if (!body) return;
    var spots = favSpots();
    var foods = favFoods();

    if (!spots.length && !foods.length) {
      body.innerHTML =
        '<div class="xn-fav-empty"><b>还没有收藏</b>' +
        '在「<a href="spots.html">山水胜境</a>」点景点卡上的心，或在首页美食区点收藏，就会收进这里。' +
        "</div>";
      paintBadge();
      return;
    }

    var html = "";
    if (spots.length) {
      html += '<p class="xn-fav-group">景点 · ' + spots.length + "</p>";
      html += spots.map(function (id) { return row("spot", id); }).join("");
    }
    if (foods.length) {
      html += '<p class="xn-fav-group">美食 · ' + foods.length + "</p>";
      html += foods.map(function (id) { return row("food", id); }).join("");
    }
    body.innerHTML = html;
    paintBadge();
  }

  function open() {
    if (!panel) return;
    render();
    isOpen = true;
    mask.classList.add("is-open");
    mask.removeAttribute("hidden");
    panel.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function close() {
    if (!panel) return;
    isOpen = false;
    mask.classList.remove("is-open");
    panel.classList.remove("is-open");
    window.setTimeout(function () {
      if (!isOpen) mask.setAttribute("hidden", "hidden");
    }, 280);
    document.body.style.overflow = "";
  }

  function mount() {
    if (document.getElementById("xnFav")) return;

    mask = document.createElement("div");
    mask.className = "xn-fav-mask";
    mask.id = "xnFavMask";
    mask.setAttribute("hidden", "hidden");
    document.body.appendChild(mask);

    panel = document.createElement("aside");
    panel.className = "xn-fav";
    panel.id = "xnFav";
    panel.setAttribute("aria-label", "我的收藏");
    panel.setAttribute("aria-hidden", "true");
    panel.innerHTML =
      '<div class="xn-fav-head"><h3>我的收藏</h3><span class="n" id="xnFavNum"></span>' +
      '<button type="button" class="xn-fav-close" aria-label="收起收藏">✕</button></div>' +
      '<div class="xn-fav-body" id="xnFavBody"></div>' +
      '<div class="xn-fav-foot">' +
      '<button type="button" id="xnFavClear">清空收藏</button>' +
      '<button type="button" id="xnFavGoSpots">去逛逛景点</button>' +
      "</div>";
    document.body.appendChild(panel);

    body = document.getElementById("xnFavBody");

    mask.addEventListener("click", close);
    panel.querySelector(".xn-fav-close").addEventListener("click", close);

    body.addEventListener("click", function (e) {
      var del = e.target.closest ? e.target.closest(".xn-fav-del") : null;
      if (!del) return;
      var kind = del.getAttribute("data-kind");
      var id = del.getAttribute("data-id");
      if (kind === "spot") {
        if (window.XNStore && window.XNStore.toggleFavSpot) window.XNStore.toggleFavSpot(id);
        else writeKey(KEY_SPOT, readKey(KEY_SPOT).filter(function (x) { return x !== id; }));
      } else {
        if (window.XNStore && window.XNStore.toggleFavFood) window.XNStore.toggleFavFood(id);
        else writeKey(KEY_FOOD, readKey(KEY_FOOD).filter(function (x) { return x !== id; }));
      }
      render();
      var n = count();
      document.getElementById("xnFavNum").textContent = n ? n + " 件" : "";
    });

    document.getElementById("xnFavClear").addEventListener("click", function () {
      writeKey(KEY_SPOT, []);
      writeKey(KEY_FOOD, []);
      render();
      document.getElementById("xnFavNum").textContent = "";
    });

    document.getElementById("xnFavGoSpots").addEventListener("click", function () {
      window.location.href = "spots.html";
    });

    /* 左下工具条按钮 */
    var fab = document.querySelector(".xn-fab");
    if (!fab) {
      fab = document.createElement("div");
      fab.className = "xn-fab";
      fab.setAttribute("role", "toolbar");
      fab.setAttribute("aria-label", "快捷工具");
      document.body.appendChild(fab);
    }
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "xn-fab-btn";
    btn.setAttribute("data-xn-fav-btn", "1");
    btn.setAttribute("aria-label", "打开我的收藏");
    btn.innerHTML = "藏" + '<span class="xn-fab-tip">我的收藏</span>' + '<span class="xn-fab-badge" style="display:none"></span>';
    badge = btn.querySelector(".xn-fab-badge");
    btn.addEventListener("click", function () {
      if (isOpen) close();
      else open();
    });
    fab.appendChild(btn);

    paintBadge();

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) close();
    });

    /* 别的页面点了心，回到这里数字要更新 */
    window.addEventListener("storage", function (e) {
      if (e.key === KEY_SPOT || e.key === KEY_FOOD) render();
    });
  }

  function syncCountOnOpen() {
    if (!panel) return;
    var num = document.getElementById("xnFavNum");
    var n = count();
    if (num) num.textContent = n ? n + " 件" : "";
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mount();
      syncCountOnOpen();
    });
  } else {
    mount();
    syncCountOnOpen();
  }
})();
