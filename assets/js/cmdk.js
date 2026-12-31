/* ===========================================================
   cmdk.js · 命令面板（Ctrl / ⌘ + K）
   -----------------------------------------------------------
   纯键盘可达：↑↓ 选择、Enter 执行、Esc 关闭。
   只做"跳转 + 开关"两件事，不依赖任何外部库。
   =========================================================== */
(function () {
  "use strict";

  var COMMANDS = [
    { label: "首页", hint: "index", url: "index.html", keys: "shouye home 首页 桂乡" },
    { label: "湖北 · 十七城", hint: "hubei", url: "hubei.html", keys: "hubei 湖北 武汉 襄阳 宜昌 神农架" },
    { label: "山水胜境（六处）", hint: "spots", url: "spots.html", keys: "spots 景点 九宫山 赤壁 陆水湖 温泉 隐水洞 竹海" },
    { label: "九宫山单点页", hint: "spot", url: "spot.html?id=jiugongshan", keys: "spot 九宫山 云" },
    { label: "九宫山深度页", hint: "detail", url: "detail.html", keys: "detail 深度 长文 气候 交通" },
    { label: "详情总览", hint: "details", url: "details.html", keys: "details 总览 下拉" },
    { label: "行程规划", hint: "plan", url: "plan.html", keys: "plan 行程 几天 路线 预算 车程" },
    { label: "舌尖风味（六道）", hint: "food", url: "index.html#food", keys: "food 美食 好吃 桂花糕 鸡汤 鱼糕 包坨" },
    { label: "我的游记", hint: "journal", url: "journal.html", keys: "journal 游记 写 记录" },
    { label: "我的足迹", hint: "journal", url: "journal.html#footprint", keys: "footprint 足迹 统计 徽章 进度" },
    { label: "明信片工坊", hint: "journal", url: "journal.html#postcard", keys: "postcard 明信片 贺卡" },
    { label: "打卡护照", hint: "journal", url: "journal.html#passport", keys: "passport 护照 印章 打卡" },
    { label: "闲趣（十三局小游戏）", hint: "games", url: "games.html", keys: "games 游戏 玩 箭头 谜 连连看" },
    { label: "咸宁大事记", hint: "history", url: "history.html", keys: "history 历史 大事记 赤壁 羊楼洞" },
    { label: "关于咸宁", hint: "about", url: "about.html", keys: "about 关于 四季 茶 方言 什么时候来" },
    { label: "站点地图", hint: "sitemap", url: "sitemap.html", keys: "sitemap 地图 全部页面" },
    { label: "登录 / 注册", hint: "login", url: "login.html", keys: "login 登录 注册 账号" }
  ];

  var opened = false;
  var mask, panel, input, list;
  var items = [];
  var active = 0;

  function buildActions() {
    var acts = COMMANDS.map(function (c) {
      return {
        label: c.label,
        hint: c.hint,
        keys: (c.label + " " + c.keys).toLowerCase(),
        run: function () { window.location.href = c.url; }
      };
    });

    acts.push({
      label: "切换到纸质阅读模式",
      hint: "paper",
      keys: "paper 纸质 阅读 护眼 米色",
      run: function () {
        if (window.XNPaper) window.XNPaper.toggle();
      }
    });

    acts.push({
      label: "回到顶部",
      hint: "top",
      keys: "top 顶部 回到顶部",
      run: function () { window.scrollTo({ top: 0, behavior: "smooth" }); }
    });

    acts.push({
      label: "打印 / 存成 PDF",
      hint: "print",
      keys: "print 打印 pdf",
      run: function () { window.print(); }
    });

    return acts;
  }

  var ACTIONS = null;

  function ensure() {
    if (panel) return;
    ACTIONS = buildActions();

    mask = document.createElement("div");
    mask.className = "cmdk-mask";

    panel = document.createElement("div");
    panel.className = "cmdk";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "命令面板");

    panel.innerHTML =
      '<input class="cmdk-input" type="text" placeholder="搜页面、搜地名、搜功能…（↑↓ 选择，Enter 打开）" aria-label="搜索命令" />' +
      '<ul class="cmdk-list" role="listbox"></ul>' +
      '<div class="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd>选择</span><span><kbd>Enter</kbd>执行</span><span><kbd>Esc</kbd>关闭</span></div>';

    document.body.appendChild(mask);
    document.body.appendChild(panel);

    input = panel.querySelector(".cmdk-input");
    list = panel.querySelector(".cmdk-list");

    mask.addEventListener("click", close);
    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", onKey);
    list.addEventListener("click", function (e) {
      var li = e.target.closest ? e.target.closest(".cmdk-item") : null;
      if (li) runAt(Number(li.getAttribute("data-i")));
    });
  }

  function render(q) {
    q = (q || "").trim().toLowerCase();
    items = ACTIONS.filter(function (a) {
      if (!q) return true;
      return a.keys.indexOf(q) !== -1;
    }).slice(0, 12);

    if (!items.length) {
      list.innerHTML = '<li class="cmdk-empty">没找到「' + q.replace(/[<>&]/g, "") + '」，换个词试试：九宫山、美食、游记…</li>';
      active = -1;
      return;
    }

    list.innerHTML = items.map(function (a, i) {
      return '<li class="cmdk-item' + (i === 0 ? " is-active" : "") + '" data-i="' + i + '" role="option">' +
        '<span class="cmdk-k">' + a.label + "</span>" +
        '<span class="cmdk-h">' + a.hint + "</span></li>";
    }).join("");

    active = 0;
  }

  function highlight() {
    Array.prototype.forEach.call(list.querySelectorAll(".cmdk-item"), function (li, i) {
      li.classList.toggle("is-active", i === active);
    });
    var cur = list.querySelector(".cmdk-item.is-active");
    if (cur && cur.scrollIntoView) {
      try { cur.scrollIntoView({ block: "nearest" }); } catch (e) {}
    }
  }

  function onKey(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (active < items.length - 1) { active++; highlight(); }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (active > 0) { active--; highlight(); }
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAt(active);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  }

  function runAt(i) {
    if (i < 0 || !items[i]) return;
    var act = items[i];
    close();
    try { act.run(); } catch (err) {}
  }

  function open() {
    ensure();
    opened = true;
    mask.classList.add("is-open");
    panel.classList.add("is-open");
    input.value = "";
    render("");
    setTimeout(function () {
      try { input.focus(); } catch (e) {}
    }, 30);
  }

  function close() {
    opened = false;
    if (!panel) return;
    mask.classList.remove("is-open");
    panel.classList.remove("is-open");
  }

  function toggle() {
    if (opened) close();
    else open();
  }

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);

    /* 面板开着时 Esc 一定关得掉，焦点跑到列表或按钮上也一样 */
    if (opened && e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      toggle();
      return;
    }
    /* 不在输入框里时，按 / 也能唤起 */
    if (!opened && !typing && e.key === "/") {
      e.preventDefault();
      open();
    }
  });

  window.XNCommand = { open: open, close: close, toggle: toggle };

  /* 在页脚留一行入口提示，否则没人知道有 Ctrl+K */
  (function hint() {
    var foot = document.querySelector(".footer");
    if (!foot || document.querySelector(".cmdk-hint")) return;
    var p = document.createElement("p");
    p.className = "cmdk-hint";
    p.innerHTML = '按 <kbd>Ctrl</kbd> + <kbd>K</kbd>（Mac 用 <kbd>⌘</kbd> + <kbd>K</kbd>）可以搜索全站页面，也能一键切换纸质阅读模式。';
    foot.appendChild(p);
  })();
})();
