/* ===========================================================
   trip-share.js · 行程「可分享链接」
   把 天数 / 偏好 / 到达站 / 第几条走法 编码进 URL 的 #plan=...
   打开带 #plan= 的链接会自动重建同一份行程。纯前端，无后端。
   =========================================================== */
(function () {
  "use strict";

  var resultBox = document.getElementById("planResult");
  var daysBox = document.getElementById("planDays");
  var prefsBox = document.getElementById("planPrefs");
  var hubSelect = document.getElementById("planHub");
  var buildBtn = document.getElementById("planBuild");
  var shuffleBtn = document.getElementById("planShuffle");
  if (!resultBox || !daysBox || !prefsBox || !hubSelect) return;

  /* 进页面第一件事就把地址里带来的 plan 记下来：
     plan.js 可能会先渲染一份默认行程，那时我们的 syncHash 会改写地址栏，
     如果等到那时候再读 location.hash，原始分享参数已经被覆盖了 */
  var incomingRaw = (function () {
    var mi = (location.hash || "").match(/plan=([\w-]+)/);
    if (mi) return mi[1];
    try {
      var q = new URLSearchParams(location.search).get("plan");
      return q || "";
    } catch (e) {
      return "";
    }
  })();
  var restoring = false;
  var restored = false;

  /* ---------- 读当前选择 ---------- */
  function readState() {
    var dayBtn = daysBox.querySelector("button.is-active");
    var prefBtn = prefsBox.querySelector(".is-active");
    return {
      days: dayBtn ? dayBtn.getAttribute("data-days") : "1",
      pref: prefBtn ? prefBtn.getAttribute("data-pref") : "classic",
      hub: hubSelect.value || "self",
      seed: seed
    };
  }

  function encode(s) {
    return [s.days, s.pref, s.hub, s.seed].join("-");
  }

  function decode(str) {
    var p = String(str || "").split("-");
    if (p.length < 3) return null;
    return {
      days: /^[1-3]$/.test(p[0]) ? p[0] : "1",
      pref: p[1] || "classic",
      hub: p[2] || "self",
      seed: /^[0-4]$/.test(p[3] || "") ? parseInt(p[3], 10) : 0
    };
  }

  function shareUrl() {
    var s = readState();
    return location.origin + location.pathname + location.search + "#plan=" + encode(s);
  }

  /* ---------- 同步地址栏（refresh 不跳转，也不需要后端） ---------- */
  function syncHash() {
    if (restoring) return; /* 正在还原时不要用默认状态去覆盖分享参数 */
    try {
      if (history.replaceState) history.replaceState(null, "", "#plan=" + encode(readState()));
    } catch (e) {
      /* file:// 下个别浏览器不给改，忽略即可，复制按钮仍可用 */
    }
    if (urlText) urlText.textContent = shareUrl();
  }

  /* ---------- 还原：带 #plan= 打开时自动重建 ---------- */
  function restoreFromHash() {
    var raw = incomingRaw;
    if (!raw) return false;

    var s = decode(raw);
    if (!s) return false;

    /* plan.js 的按钮监听里有 scrollIntoView 之类的浏览器 API，
       万一某一步抛错也不能把整条还原链掐断，所以逐个包 try/catch */
    function safeClick(node) {
      if (!node) return;
      try {
        node.click();
      } catch (e) {
        /* 忽略：状态已在 DOM 上，后面照样能 build */
      }
    }

    var dayBtn = daysBox.querySelector('button[data-days="' + s.days + '"]');
    safeClick(dayBtn);

    var prefBtn = prefsBox.querySelector('[data-pref="' + s.pref + '"]');
    safeClick(prefBtn);

    if (hubSelect.value !== s.hub) {
      try {
        hubSelect.value = s.hub;
        hubSelect.dispatchEvent(new Event("change", { bubbles: true }));
      } catch (e2) {
        hubSelect.value = s.hub;
      }
    }

    /* shuffle 按钮自己的 click 监听会维护 seed，这里不要重复累加 */
    for (var i = 0; i < s.seed; i++) {
      safeClick(shuffleBtn);
    }

    if (buildBtn) safeClick(buildBtn);
    else safeClick(shuffleBtn);

    show("已按分享链接还原：<b>" + s.days + " 天 · " + prefName(s.pref) + "</b>");
    return true;
  }

  function prefName(id) {
    var btn = prefsBox.querySelector('[data-pref="' + id + '"]');
    if (!btn) return id;
    var strong = btn.querySelector("strong");
    return strong ? strong.textContent : id;
  }

  /* ---------- 复制 ---------- */
  function copyText(text) {
    return new Promise(function (resolve, reject) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(resolve, function () {
          legacyCopy(text) ? resolve() : reject();
        });
      } else {
        legacyCopy(text) ? resolve() : reject();
      }
    });
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  /* ---------- 工具条 ---------- */
  var bar, urlText, seed = 0;

  function build() {
    if (bar) return;
    bar = document.createElement("div");
    bar.className = "ts-bar";
    bar.innerHTML =
      '<div class="ts-info">' +
        '<strong>这条行程可以分享</strong>' +
        '<span class="ts-url" data-ts-url>链接生成中…</span>' +
      "</div>" +
      '<button type="button" class="ts-btn" data-ts-copy>复制链接</button>' +
      '<button type="button" class="ts-btn ts-btn-ghost" data-ts-open>新窗口验一下</button>' +
      '<p class="ts-hint">链接把「几天、想玩什么、从哪到、第几条走法」都写进了地址的 <code>#plan=</code> 里，' +
      "发给同学打开就是同一份行程，不需要服务器、也没有数据库。</p>";

    resultBox.parentNode.insertBefore(bar, resultBox.nextSibling);
    urlText = bar.querySelector("[data-ts-url]");

    bar.querySelector("[data-ts-copy]").addEventListener("click", function () {
      var btn = this;
      var url = shareUrl();
      copyText(url).then(function () {
        btn.textContent = "已复制 ✓";
        btn.classList.add("is-ok");
        setTimeout(function () {
          btn.textContent = "复制链接";
          btn.classList.remove("is-ok");
        }, 2200);
      }, function () {
        btn.textContent = "手动复制上面那行";
      });
    });

    bar.querySelector("[data-ts-open]").addEventListener("click", function () {
      window.open(shareUrl(), "_blank");
    });
  }

  function show(msg) {
    if (window.XNToast && typeof window.XNToast.show === "function") {
      window.XNToast.show(msg);
    } else if (window.XNToast && typeof window.XNToast === "function") {
      window.XNToast(msg);
    }
  }

  function reveal() {
    if (!resultBox.children.length) return;
    build();
    if (bar && !bar.classList.contains("is-on")) {
      requestAnimationFrame(function () {
        bar.classList.add("is-on");
      });
    }
    syncHash();
  }

  /* 换一条走法时自己数 seed（plan.js 的 state 在闭包里，读不到就自己记） */
  if (shuffleBtn) {
    shuffleBtn.addEventListener("click", function () {
      seed = (seed + 1) % 5;
    });
  }

  /* 生成后行程是异步写入的，用观察器等它出现 */
  if (window.MutationObserver) {
    new MutationObserver(reveal).observe(resultBox, { childList: true, subtree: false });
  }

  /* 顺序很关键：先把地址里的行程还原出来，再让工具条和地址栏同步，
     否则一开始渲染的默认行程会把分享参数写掉 */
  restoring = !!incomingRaw;
  try {
    restored = restoreFromHash();
  } catch (e) {
    restored = false;
  }
  restoring = false;

  reveal();
  if (restored) setTimeout(reveal, 150);

  window.XNTripShare = { url: shareUrl, state: readState };
})();
