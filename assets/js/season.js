/* =========================================================
   咸宁 · 四季色调切换
   assets/js/season.js —— 功能 2
   ---------------------------------------------------------
   · 把 <html data-season> 写进去，配色交给 season.css
   · 记住用户选择（localStorage），下次打开还是那一季
   · 控件自己生成，页面里不需要写任何按钮
   · 本文件加载失败时页面按默认「秋 · 桂金」正常显示
   ---------------------------------------------------------
   建议放在 <head> 里，属性先落上，避免首屏闪一下别的颜色。
   ========================================================= */
(function () {
  "use strict";

  var KEY = "xn_season_v1";
  var DEFAULT_SEASON = "autumn";
  var SEASONS = [
    { id: "spring", glyph: "春", label: "春 · 新绿", note: "杜鹃与山樱" },
    { id: "summer", glyph: "夏", label: "夏 · 竹青", note: "竹海与溪涧" },
    { id: "autumn", glyph: "秋", label: "秋 · 桂金", note: "满城桂香" },
    { id: "winter", glyph: "冬", label: "冬 · 雪蓝", note: "雪落温泉" }
  ];

  var root = document.documentElement;
  var current = DEFAULT_SEASON;

  function isValid(id) {
    for (var i = 0; i < SEASONS.length; i++) if (SEASONS[i].id === id) return true;
    return false;
  }

  function read() {
    try {
      var saved = window.localStorage.getItem(KEY);
      if (isValid(saved)) return saved;
    } catch (e) {}
    return DEFAULT_SEASON;
  }

  function write(id) {
    try {
      window.localStorage.setItem(KEY, id);
    } catch (e) {}
  }

  function paint(id) {
    current = isValid(id) ? id : DEFAULT_SEASON;
    root.setAttribute("data-season", current);
    /* 广播一次，让四季实景层（season-scene.js）跟着换天气 */
    try {
      document.dispatchEvent(
        new CustomEvent("xn:season", { detail: { id: current } })
      );
    } catch (e) {}
  }

  /* 支持用链接指定季节，例如 index.html?season=winter，方便分享某一季 */
  function fromUrl() {
    try {
      var p = new URLSearchParams(window.location.search).get("season");
      if (isValid(p)) return p;
    } catch (e) {}
    return null;
  }

  /* 先把属性落上，样式立刻生效 */
  var urlSeason = fromUrl();
  paint(urlSeason || read());
  if (urlSeason) write(urlSeason);

  function metaOf(id) {
    for (var i = 0; i < SEASONS.length; i++) if (SEASONS[i].id === id) return SEASONS[i];
    return SEASONS[2];
  }

  function build() {
    if (document.querySelector(".xn-season")) return;

    var wrap = document.createElement("div");
    wrap.className = "xn-season";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "xn-season-btn";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "切换四季色调");
    btn.innerHTML =
      '<span class="xn-season-glyph"></span><span class="xn-season-dot"></span>';

    var panel = document.createElement("div");
    panel.className = "xn-season-panel";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "选择季节色调");
    panel.innerHTML = "<p>四季色调</p>";

    SEASONS.forEach(function (item) {
      var opt = document.createElement("button");
      opt.type = "button";
      opt.className = "xn-season-opt";
      opt.setAttribute("data-season", item.id);
      opt.setAttribute("role", "menuitemradio");
      opt.setAttribute("aria-checked", "false");
      opt.innerHTML = "<i></i><span>" + item.label + "</span>";
      opt.addEventListener("click", function () {
        paint(item.id);
        write(item.id);
        sync();
        close();
      });
      panel.appendChild(opt);
    });

    wrap.appendChild(btn);
    wrap.appendChild(panel);

    var wash = document.createElement("div");
    wash.className = "xn-wash";
    wash.setAttribute("aria-hidden", "true");
    document.body.appendChild(wash);
    document.body.appendChild(wrap);

    function sync() {
      var meta = metaOf(current);
      btn.querySelector(".xn-season-glyph").textContent = meta.glyph;
      btn.setAttribute("aria-label", "当前 " + meta.label + "，点此切换四季色调");
      Array.prototype.forEach.call(panel.querySelectorAll(".xn-season-opt"), function (opt) {
        opt.setAttribute("aria-checked", opt.getAttribute("data-season") === current ? "true" : "false");
      });
    }

    function open() {
      wrap.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    }

    function close() {
      wrap.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (wrap.classList.contains("is-open")) close();
      else open();
    });

    document.addEventListener("click", function (e) {
      if (!wrap.contains(e.target)) close();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    sync();
  }

  /* 对外接口：印章、其它脚本都能用它换季 */
  window.XNSeason = {
    get: function () {
      return current;
    },
    set: function (id) {
      if (!isValid(id)) return;
      paint(id);
      write(id);
      var wrap = document.querySelector(".xn-season");
      if (wrap) {
        var glyph = wrap.querySelector(".xn-season-glyph");
        if (glyph) glyph.textContent = metaOf(id).glyph;
        Array.prototype.forEach.call(
          wrap.querySelectorAll(".xn-season-opt"),
          function (opt) {
            opt.setAttribute(
              "aria-checked",
              opt.getAttribute("data-season") === id ? "true" : "false"
            );
          }
        );
      }
    },
    meta: function (id) {
      return metaOf(id || current);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
