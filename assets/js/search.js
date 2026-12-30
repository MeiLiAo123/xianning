/* =========================================================
   工具条 · 全站搜索（Ctrl + K / ⌘ + K）
   assets/js/search.js
   ---------------------------------------------------------
   索引来自三处：XN_SPOTS（景点）、XN_FOODS（美食）、
   写死的一张页面 + 湖北十七城表。
   不依赖后端，纯前端过滤；↑↓ 选、回车跳、Esc 关。
   ========================================================= */
(function () {
  "use strict";

  var PAGES = [
    { name: "首页", desc: "城市印象 · 数据 · 今天去哪儿", href: "index.html", k: "页" },
    { name: "湖北", desc: "十七个市州 · 景点与代表菜", href: "hubei.html", k: "鄂" },
    { name: "山水胜境", desc: "六个景点 · 筛选 · 对比 · 足迹", href: "spots.html", k: "景" },
    { name: "行程规划", desc: "按偏好生成两三天 · 导出", href: "plan.html", k: "程" },
    { name: "我的游记", desc: "写日记 · 明信片 · 集章护照", href: "journal.html", k: "记" },
    { name: "闲趣", desc: "十一个小游戏", href: "games.html", k: "戏" },
    { name: "舌尖风味", desc: "六道咸宁味道", href: "index.html#food", k: "食" },
    { name: "详情总览", desc: "十二篇景点与美食长文", href: "details.html", k: "文" },
    { name: "关于咸宁", desc: "地理 · 四季 · 方言 · 交通", href: "about.html", k: "关" }
  ];

  var CITIES = [
    "武汉", "黄石", "十堰", "宜昌", "襄阳", "鄂州", "荆门", "孝感", "荆州",
    "黄冈", "咸宁", "随州", "恩施", "仙桃", "潜江", "天门", "神农架"
  ];

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function buildIndex() {
    var list = [];
    var spots = window.XN_SPOTS || [];
    var foods = window.XN_FOODS || [];

    spots.forEach(function (s) {
      list.push({
        title: s.name,
        sub: [s.category, s.tagline].filter(Boolean).join(" · "),
        href: "spot.html?id=" + encodeURIComponent(s.id),
        kind: "景",
        text: [s.name, s.en, s.category, s.tagline, s.county].concat(s.tags || []).join(" ")
      });
    });

    foods.forEach(function (f) {
      list.push({
        title: f.name,
        sub: [f.county, f.tagline].filter(Boolean).join(" · "),
        href: "food.html?id=" + encodeURIComponent(f.id),
        kind: "食",
        text: [f.name, f.en, f.county, f.meal, f.tagline].concat(f.tags || [], f.flavor || []).join(" ")
      });
    });

    CITIES.forEach(function (city) {
      list.push({
        title: city,
        sub: "湖北十七市州 · 景点与代表菜",
        href: "hubei.html",
        kind: "鄂",
        text: city + " 湖北 hubei"
      });
    });

    PAGES.forEach(function (p) {
      list.push({
        title: p.name,
        sub: p.desc,
        href: p.href,
        kind: p.k,
        text: p.name + " " + p.desc
      });
    });

    return list;
  }

  var INDEX = null;
  var overlay = null;
  var input = null;
  var listEl = null;
  var countEl = null;
  var active = -1;
  var results = [];

  function ensureIndex() {
    if (!INDEX) INDEX = buildIndex();
    return INDEX;
  }

  function filter(q) {
    var all = ensureIndex();
    var key = String(q || "").trim().toLowerCase();
    if (!key) {
      // 空查询：先给页面 + 景点，别一屏塞满
      return all.filter(function (it) {
        return it.kind === "页" || it.kind === "景";
      }).slice(0, 9);
    }
    var hits = all.filter(function (it) {
      return it.text.toLowerCase().indexOf(key) >= 0;
    });
    // 标题命中的排前面
    hits.sort(function (a, b) {
      var ai = a.title.toLowerCase().indexOf(key) >= 0 ? 0 : 1;
      var bi = b.title.toLowerCase().indexOf(key) >= 0 ? 0 : 1;
      return ai - bi;
    });
    return hits.slice(0, 12);
  }

  function paint(q) {
    results = filter(q);
    active = results.length ? 0 : -1;

    if (!results.length) {
      listEl.innerHTML =
        '<li class="xnk-empty"><b>没找到「' + esc(q) + '」</b>' +
        "换个说法试试：赤壁、桂花、温泉、通山、竹海</li>";
    } else {
      listEl.innerHTML = results.map(function (it, i) {
        return '<li class="xnk-item' + (i === 0 ? " is-active" : "") + '" role="option" data-i="' + i + '">' +
          '<span class="k">' + esc(it.kind) + "</span>" +
          '<span class="t"><b>' + esc(it.title) + "</b><em>" + esc(it.sub) + "</em></span>" +
          "</li>";
      }).join("");
    }

    if (countEl) {
      countEl.textContent = results.length ? results.length + " 条结果" : "0 条";
    }
  }

  function move(step) {
    if (!results.length) return;
    active = (active + step + results.length) % results.length;
    var items = listEl.querySelectorAll(".xnk-item");
    for (var i = 0; i < items.length; i++) {
      items[i].classList.toggle("is-active", i === active);
    }
    var cur = items[active];
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
  }

  function go(i) {
    var item = results[i];
    if (!item) return;
    close();
    window.location.href = item.href;
  }

  function open() {
    if (!overlay) return;
    overlay.classList.add("is-open");
    overlay.removeAttribute("hidden");
    document.body.classList.add("xnk-lock");
    input.value = "";
    paint("");
    window.setTimeout(function () {
      try { input.focus(); } catch (e) {}
    }, 40);
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("hidden", "hidden");
    document.body.classList.remove("xnk-lock");
  }

  function toggle() {
    if (overlay && overlay.classList.contains("is-open")) close();
    else open();
  }

  function mount() {
    if (document.getElementById("xnk")) return;

    overlay = document.createElement("div");
    overlay.className = "xnk";
    overlay.id = "xnk";
    overlay.setAttribute("hidden", "hidden");
    overlay.innerHTML =
      '<div class="xnk-box" role="dialog" aria-modal="true" aria-label="站内搜索">' +
      '<div class="xnk-head">' +
      '<span class="xnk-mark">搜</span>' +
      '<input class="xnk-input" id="xnkInput" type="search" autocomplete="off" ' +
      'placeholder="试试「赤壁」「桂花」「通山」" aria-label="搜索站内内容" />' +
      "<kbd>Esc</kbd>" +
      "</div>" +
      '<ul class="xnk-list" id="xnkList" role="listbox" aria-label="搜索结果"></ul>' +
      '<div class="xnk-foot"><span>↑↓ 选择</span><span>Enter 打开</span><span id="xnkCount"></span></div>' +
      "</div>";

    document.body.appendChild(overlay);

    input = document.getElementById("xnkInput");
    listEl = document.getElementById("xnkList");
    countEl = document.getElementById("xnkCount");

    input.addEventListener("input", function () {
      paint(input.value);
    });

    listEl.addEventListener("click", function (e) {
      var li = e.target.closest ? e.target.closest(".xnk-item") : null;
      if (li) go(Number(li.getAttribute("data-i")));
    });

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });

    /* 按钮：塞进左下角工具条 */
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
    btn.setAttribute("data-xn-search-btn", "1");
    btn.setAttribute("aria-label", "搜索站内内容（Ctrl 加 K）");
    btn.innerHTML = "查" + '<span class="xn-fab-tip">搜索 Ctrl K</span>';
    btn.addEventListener("click", toggle);
    fab.appendChild(btn);
  }

  document.addEventListener("keydown", function (e) {
    var key = e.key || "";
    if ((e.ctrlKey || e.metaKey) && (key === "k" || key === "K")) {
      e.preventDefault();
      toggle();
      return;
    }
    if (!overlay || !overlay.classList.contains("is-open")) return;
    if (key === "Escape") {
      e.preventDefault();
      close();
    } else if (key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (key === "Enter") {
      e.preventDefault();
      go(active);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
