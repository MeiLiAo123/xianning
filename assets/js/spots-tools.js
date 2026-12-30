/* =========================================================
   咸宁 · 景点列表工具
   筛选 / 对比 / 收藏 / 打卡足迹
   ========================================================= */
(function () {
  "use strict";

  var grid = document.querySelector(".spots-grid");
  if (!grid) return;

  var spots = window.XN_SPOTS || [];
  var trip = window.XN_TRIP || { meta: {} };
  var store = window.XNStore;
  if (!store) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".spot-card"));
  if (!cards.length) return;

  var SUIT_LABEL = {
    history: "人文",
    nature: "自然",
    family: "亲子",
    elder: "长辈",
    photo: "摄影",
    relax: "温泉"
  };

  var filters = { type: "all", suit: "all", onlyFav: false };

  function metaOf(id) { return (trip.meta && trip.meta[id]) || { county: "", hours: 2, suit: [] }; }

  function spotById(id) {
    for (var i = 0; i < spots.length; i++) if (spots[i].id === id) return spots[i];
    return null;
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /* ---------- 工具条 ---------- */
  var types = ["all"];
  cards.forEach(function (card) {
    var spot = spotById(card.getAttribute("data-id"));
    var type = spot ? spot.category : "";
    if (type && types.indexOf(type) < 0) types.push(type);
  });

  var typeChips = types.map(function (type, i) {
    return '<button type="button" data-type="' + esc(type) + '"' + (i === 0 ? ' class="is-active"' : "") + ">" +
      (type === "all" ? "全部类型" : esc(type)) + "</button>";
  }).join("");

  var suitKeys = ["all", "nature", "history", "family", "elder", "photo", "relax"];
  var suitChips = suitKeys.map(function (key, i) {
    return '<button type="button" data-suit="' + key + '"' + (i === 0 ? ' class="is-active"' : "") + ">" +
      (key === "all" ? "全部人群" : SUIT_LABEL[key]) + "</button>";
  }).join("");

  var toolbar = document.createElement("div");
  toolbar.className = "spot-tools";
  toolbar.innerHTML =
    '<div class="spot-filter" role="group" aria-label="按类型筛选"><span class="spot-filter-label">类型</span>' + typeChips + "</div>" +
    '<div class="spot-filter" role="group" aria-label="按人群筛选"><span class="spot-filter-label">适合</span>' + suitChips + "</div>" +
    '<div class="spot-tools-bar">' +
      '<p class="footprint"><span>咸宁足迹</span><strong id="footprintCount">0/6</strong>' +
        '<span class="footprint-track"><i id="footprintBar"></i></span></p>' +
      '<label class="only-fav"><input type="checkbox" id="onlyFav" /> 只看收藏</label>' +
    "</div>";

  grid.parentNode.insertBefore(toolbar, grid);

  /* ---------- 一张卡上的装饰 ---------- */
  cards.forEach(function (card) {
    var id = card.getAttribute("data-id");
    var spot = spotById(id);
    if (!id || !spot) return;
    card.setAttribute("data-type", spot.category);

    var visual = card.querySelector(".spot-visual");
    if (visual) {
      var heart = document.createElement("button");
      heart.type = "button";
      heart.className = "fav-heart" + (store.isFavSpot(id) ? " is-on" : "");
      heart.setAttribute("aria-label", "收藏" + spot.name);
      heart.setAttribute("aria-pressed", store.isFavSpot(id) ? "true" : "false");
      heart.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19 10.7C19 15.6 12 20 12 20Z" /></svg>';
      heart.addEventListener("click", function (e) {
        e.preventDefault();
        var on = store.toggleFavSpot(id);
        heart.classList.toggle("is-on", on);
        heart.setAttribute("aria-pressed", on ? "true" : "false");
        if (window.XNToast) window.XNToast(on ? "已收藏 · " + spot.name : "已取消收藏");
        apply();
      });
      visual.appendChild(heart);

      if (store.isVisited(id)) {
        var chip = document.createElement("span");
        chip.className = "visited-chip";
        chip.textContent = "已打卡";
        visual.appendChild(chip);
      }
    }

    var top = card.querySelector(".spot-top");
    if (top) {
      var cmp = document.createElement("button");
      cmp.type = "button";
      cmp.className = "spot-cmp";
      cmp.setAttribute("aria-pressed", "false");
      cmp.setAttribute("data-cmp", id);
      cmp.textContent = "对比";
      cmp.addEventListener("click", function (e) {
        e.preventDefault();
        toggleCompare(id, cmp);
      });
      top.appendChild(cmp);
    }
  });

  /* ---------- 筛选 ---------- */
  function match(card) {
    var id = card.getAttribute("data-id");
    var meta = metaOf(id);
    if (filters.type !== "all" && card.getAttribute("data-type") !== filters.type) return false;
    if (filters.suit !== "all" && (meta.suit || []).indexOf(filters.suit) < 0) return false;
    if (filters.onlyFav && !store.isFavSpot(id)) return false;
    return true;
  }

  function apply() {
    var shown = 0;
    cards.forEach(function (card) {
      var ok = match(card);
      card.classList.toggle("is-hidden", !ok);
      if (ok) shown++;
    });

    var empty = document.getElementById("spotEmpty");
    if (!shown) {
      if (!empty) {
        empty = document.createElement("p");
        empty.id = "spotEmpty";
        empty.className = "plan-empty";
        grid.parentNode.insertBefore(empty, grid.nextSibling);
      }
      empty.textContent = filters.onlyFav
        ? "还没有收藏的景点，点卡片左上角的心形就能收藏。"
        : "没有符合条件的景点，换个筛选试试。";
      empty.hidden = false;
    } else if (empty) {
      empty.hidden = true;
    }

    renderFootprint();
  }

  function renderFootprint() {
    var count = store.visited().filter(function (id) { return !!spotById(id); }).length;
    var total = cards.length;
    var num = document.getElementById("footprintCount");
    var bar = document.getElementById("footprintBar");
    if (num) num.textContent = count + "/" + total;
    if (bar) bar.style.width = Math.round((count / total) * 100) + "%";
  }

  toolbar.addEventListener("click", function (e) {
    var typeBtn = e.target.closest("button[data-type]");
    if (typeBtn) {
      filters.type = typeBtn.getAttribute("data-type");
      Array.prototype.forEach.call(toolbar.querySelectorAll("[data-type]"), function (item) {
        item.classList.toggle("is-active", item === typeBtn);
      });
      apply();
      return;
    }

    var suitBtn = e.target.closest("button[data-suit]");
    if (suitBtn) {
      filters.suit = suitBtn.getAttribute("data-suit");
      Array.prototype.forEach.call(toolbar.querySelectorAll("[data-suit]"), function (item) {
        item.classList.toggle("is-active", item === suitBtn);
      });
      apply();
    }
  });

  var onlyFav = document.getElementById("onlyFav");
  if (onlyFav) {
    onlyFav.addEventListener("change", function () {
      filters.onlyFav = onlyFav.checked;
      apply();
    });
  }

  /* ---------- 对比 ---------- */
  var selected = [];

  function toggleCompare(id, btn) {
    var at = selected.indexOf(id);
    if (at >= 0) {
      selected.splice(at, 1);
      btn.classList.remove("is-on");
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = "对比";
    } else {
      if (selected.length >= 3) {
        if (window.XNToast) window.XNToast("最多同时对比 3 处景点");
        return;
      }
      selected.push(id);
      btn.classList.add("is-on");
      btn.setAttribute("aria-pressed", "true");
      btn.textContent = "已选";
    }
    cards.forEach(function (card) {
      card.classList.toggle("is-compared", selected.indexOf(card.getAttribute("data-id")) >= 0);
    });
    renderCompareBar();
  }

  function renderCompareBar() {
    var bar = document.getElementById("compareBar");
    if (!bar) return;
    var count = bar.querySelector("[data-count]");
    if (count) count.textContent = selected.length;
    bar.classList.toggle("is-show", selected.length > 0);
  }

  var bar = document.createElement("div");
  bar.className = "compare-bar";
  bar.id = "compareBar";
  bar.innerHTML =
    '<p>已选 <strong data-count>0</strong> / 3 处景点</p>' +
    '<button type="button" class="compare-clear" id="compareClear">清空</button>' +
    '<button type="button" class="compare-go" id="compareGo">开始对比</button>';
  document.body.appendChild(bar);

  var modal = document.createElement("div");
  modal.className = "compare-modal";
  modal.id = "compareModal";
  modal.innerHTML =
    '<div class="compare-panel" role="dialog" aria-modal="true" aria-label="景点对比">' +
      '<button type="button" class="compare-close" id="compareClose" aria-label="关闭">×</button>' +
      '<h3>景点对比</h3>' +
      '<p>把想去的几处并排放在一起看，路线更好排。</p>' +
      '<div id="compareBody"></div>' +
    "</div>";
  document.body.appendChild(modal);

  function openCompare() {
    var body = document.getElementById("compareBody");
    if (!body || selected.length < 2) {
      if (window.XNToast) window.XNToast("至少选 2 处景点才能对比");
      return;
    }

    var rows = [
      { label: "县区", value: function (s) { return metaOf(s.id).county; } },
      { label: "类型", value: function (s) { return s.category; } },
      {
        label: "建议游玩",
        value: function (s) {
          var h = metaOf(s.id).hours;
          return h >= 5 ? "大半天" : h + " 小时";
        }
      },
      {
        label: "适合人群",
        value: function (s) {
          return (metaOf(s.id).suit || []).map(function (key) { return SUIT_LABEL[key] || key; }).join(" · ");
        }
      },
      {
        label: "最佳季节",
        value: function (s) {
          var item = s.info.filter(function (x) { return x.k === "最佳季节"; })[0];
          return item ? item.v : "四季皆宜";
        }
      },
      {
        label: "不可错过",
        value: function (s) { return s.highlights.map(function (h) { return h.title; }).join("、"); }
      },
      {
        label: "门票",
        value: function (s) {
          var item = s.info.filter(function (x) { return x.k === "门票参考"; })[0];
          return item ? item.v : "以景区公示为准";
        }
      },
      {
        label: "",
        value: function (s) { return '<a href="spot.html?id=' + s.id + '">查看详情 →</a>'; }
      }
    ];

    var head = "<thead><tr><th></th>" + selected.map(function (id) {
      var s = spotById(id);
      return "<th>" + esc(s.name) + "<span>" + esc(s.en) + "</span></th>";
    }).join("") + "</tr></thead>";

    var bodyHtml = rows.map(function (row) {
      return "<tr><th>" + esc(row.label) + "</th>" + selected.map(function (id) {
        var s = spotById(id);
        return "<td>" + row.value(s) + "</td>";
      }).join("") + "</tr>";
    }).join("");

    body.innerHTML = '<table class="compare-table">' + head + "<tbody>" + bodyHtml + "</tbody></table>";
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeCompare() {
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  document.getElementById("compareGo").addEventListener("click", openCompare);
  document.getElementById("compareClear").addEventListener("click", function () {
    selected = [];
    cards.forEach(function (card) { card.classList.remove("is-compared"); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-cmp]"), function (btn) {
      btn.classList.remove("is-on");
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = "对比";
    });
    renderCompareBar();
  });
  document.getElementById("compareClose").addEventListener("click", closeCompare);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeCompare();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeCompare();
  });

  apply();
})();
