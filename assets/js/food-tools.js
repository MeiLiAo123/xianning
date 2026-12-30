/* =========================================================
   咸宁 · 首页美食工具
   县区 / 口味 / 用途筛选与收藏
   ========================================================= */
(function () {
  "use strict";

  var grid = document.querySelector("#food .food-grid");
  var foods = window.XN_FOODS || [];
  var store = window.XNStore;
  if (!grid || !foods.length) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll("a.food-card"));
  if (!cards.length) return;

  var filters = { county: "all", flavor: "all", use: "all" };
  var useLabels = { all: "全部", dine: "适合堂食", gift: "适合伴手礼" };
  var items = [];

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function foodById(id) {
    for (var i = 0; i < foods.length; i++) {
      if (foods[i].id === id) return foods[i];
    }
    return null;
  }

  function idFromCard(card) {
    var id = card.getAttribute("data-id");
    if (id) return id;
    var match = (card.getAttribute("href") || "").match(/[?&]id=([^&]+)/);
    if (!match) return "";
    try {
      return decodeURIComponent(match[1]);
    } catch (err) {
      return match[1];
    }
  }

  function updateHeart(item, on) {
    if (!item.heart) return;
    item.heart.classList.toggle("is-on", on);
    item.heart.setAttribute("aria-pressed", on ? "true" : "false");
    item.heart.setAttribute("aria-label", (on ? "取消收藏" : "收藏") + item.food.name);
    item.heart.title = (on ? "取消收藏" : "收藏") + item.food.name;
  }

  function emitFavoritesChanged(id, on) {
    var event;
    try {
      event = new window.CustomEvent("xn:favorites-changed", {
        bubbles: true,
        detail: { id: id, isFavorite: on }
      });
    } catch (err) {
      event = document.createEvent("CustomEvent");
      event.initCustomEvent("xn:favorites-changed", true, false, { id: id, isFavorite: on });
    }
    document.dispatchEvent(event);
  }

  /* 收藏按钮与卡片链接互为兄弟，避免在链接中嵌套交互控件。 */
  cards.forEach(function (card) {
    var id = idFromCard(card);
    var food = foodById(id);
    if (!food) return;

    card.setAttribute("data-id", id);
    var wrap = document.createElement("div");
    wrap.className = "food-card-wrap";
    card.parentNode.insertBefore(wrap, card);
    wrap.appendChild(card);

    var item = { card: card, wrap: wrap, food: food, heart: null };
    if (store) {
      var heart = document.createElement("button");
      heart.type = "button";
      heart.className = "food-fav";
      heart.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19 10.7C19 15.6 12 20 12 20Z" /></svg>';
      wrap.appendChild(heart);
      item.heart = heart;
      updateHeart(item, store.isFavFood(id));

      heart.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var on = store.toggleFavFood(id);
        emitFavoritesChanged(id, on);
        if (window.XNToast) window.XNToast(on ? "已收藏 · " + food.name : "已取消收藏");
      });
    }
    items.push(item);
  });

  if (!items.length) return;

  /* ---------- 筛选工具条 ---------- */
  var counties = ["all"];
  foods.forEach(function (food) {
    if (food.county && counties.indexOf(food.county) < 0) counties.push(food.county);
  });

  function optionLabel(group, value) {
    if (value === "all") return "全部";
    return group === "use" ? (useLabels[value] || value) : value;
  }

  function filterHtml(group, label, values) {
    var buttons = values.map(function (value, index) {
      return '<button type="button" data-food-filter="' + esc(group) + '" data-value="' + esc(value) + '"' +
        ' class="' + (index === 0 ? "is-active" : "") + '" aria-pressed="' + (index === 0 ? "true" : "false") + '">' +
        esc(optionLabel(group, value)) + "</button>";
    }).join("");
    return '<div class="food-filter" role="group" aria-label="按' + esc(label) + '筛选">' +
      '<span class="food-filter-label">' + esc(label) + "</span>" + buttons + "</div>";
  }

  var toolbar = document.createElement("div");
  toolbar.className = "food-tools";
  toolbar.setAttribute("role", "region");
  toolbar.setAttribute("aria-label", "美食筛选");
  toolbar.innerHTML =
    filterHtml("county", "县区", counties) +
    filterHtml("flavor", "口味", ["all", "甜", "鲜", "咸", "辣"]) +
    filterHtml("use", "用途", ["all", "dine", "gift"]);
  grid.parentNode.insertBefore(toolbar, grid);

  var empty = document.createElement("p");
  empty.id = "foodEmpty";
  empty.className = "food-filter-empty";
  empty.setAttribute("role", "status");
  empty.setAttribute("aria-live", "polite");
  empty.textContent = "没有符合条件的美食，换个筛选试试。";
  empty.hidden = true;
  grid.parentNode.insertBefore(empty, grid.nextSibling);

  function matches(food) {
    if (filters.county !== "all" && food.county !== filters.county) return false;
    if (filters.flavor !== "all" && (food.flavor || []).indexOf(filters.flavor) < 0) return false;
    if (filters.use === "gift" && !food.gift) return false;
    if (filters.use === "dine" && food.gift) return false;
    return true;
  }

  function renderFavorites() {
    var strip = document.getElementById("favFoodStrip");
    if (!strip || !store) return;

    var links = [];
    store.favFoods().forEach(function (id) {
      var food = foodById(id);
      if (food) {
        links.push('<a href="food.html?id=' + esc(encodeURIComponent(food.id)) + '">' + esc(food.name) + "</a>");
      }
    });

    if (!links.length) {
      strip.hidden = true;
      strip.innerHTML = "";
      return;
    }
    strip.innerHTML = '<span class="fav-food-label">我收藏的味道</span>' +
      '<div class="fav-food-links">' + links.join("") + "</div>";
    strip.hidden = false;
  }

  function apply() {
    var shown = 0;
    items.forEach(function (item) {
      var visible = matches(item.food);
      item.wrap.hidden = !visible;
      item.card.classList.toggle("is-hidden", !visible);
      if (visible) shown++;
    });
    empty.hidden = shown > 0;
    renderFavorites();
  }

  function syncFilterButtons() {
    var buttons = toolbar.querySelectorAll("button[data-food-filter]");
    Array.prototype.forEach.call(buttons, function (button) {
      var active = filters[button.getAttribute("data-food-filter")] === button.getAttribute("data-value");
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  toolbar.addEventListener("click", function (e) {
    var button = e.target;
    while (button && button !== toolbar && button.tagName !== "BUTTON") button = button.parentNode;
    if (!button || button === toolbar) return;

    var group = button.getAttribute("data-food-filter");
    if (!Object.prototype.hasOwnProperty.call(filters, group)) return;
    filters[group] = button.getAttribute("data-value");
    syncFilterButtons();
    apply();
  });

  function syncFavoriteButtons() {
    if (!store) return;
    items.forEach(function (item) {
      updateHeart(item, store.isFavFood(item.food.id));
    });
  }

  document.addEventListener("xn:favorites-changed", function () {
    syncFavoriteButtons();
    apply();
  });

  window.addEventListener("storage", function (e) {
    if (e.key === "xn_fav_foods" || e.key === null) {
      syncFavoriteButtons();
      apply();
    }
  });

  /* ---------- 县区地图带来的筛选参数 ---------- */
  function queryValue(name) {
    var query = window.location.search.replace(/^\?/, "");
    if (!query) return "";
    var pairs = query.split("&");
    for (var i = 0; i < pairs.length; i++) {
      var parts = pairs[i].split("=");
      var key;
      var value;
      try {
        key = decodeURIComponent(parts.shift().replace(/\+/g, " "));
        value = decodeURIComponent(parts.join("=").replace(/\+/g, " "));
      } catch (err) {
        continue;
      }
      if (key === name) return value;
    }
    return "";
  }

  var requestedCounty = queryValue("county");
  var shouldScroll = requestedCounty && counties.indexOf(requestedCounty) >= 0;
  if (shouldScroll) filters.county = requestedCounty;

  syncFilterButtons();
  apply();

  if (shouldScroll) {
    window.setTimeout(function () {
      var section = document.getElementById("food");
      if (section) section.scrollIntoView(true);
    }, 80);
  }
})();
