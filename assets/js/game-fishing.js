/* =========================================================
   小游戏 10 · 陆水湖垂钓
   assets/js/game-fishing.js
   ---------------------------------------------------------
   浮标先安静地浮着，随机一会儿后沉下去（咬钩）；
   咬钩之后有一小段时间可以点「收杆」，越到后面窗口越窄。
   一共六次下竿，钓上三条就算没白来。
   ========================================================= */
(function () {
  "use strict";

  var root = document.getElementById("fishingGame");
  if (!root) return;

  var CASTS = 6;
  var PASS = 3;

  root.innerHTML =
    '<div class="fm-top">' +
    '<div class="fm-stats">' +
    '<span class="fm-stat">下竿<b id="fmCast">0 / 6</b></span>' +
    '<span class="fm-stat">鱼篓<b id="fmFish">0</b></span>' +
    "</div>" +
    '<div class="fm-actions" style="margin:0">' +
    '<button type="button" class="g-btn g-btn-solid" id="fmCastBtn">抛竿</button>' +
    '<button type="button" class="g-btn g-btn-ghost" id="fmReset">重来</button>' +
    "</div>" +
    "</div>" +
    '<div class="fm-lake" id="fmLake">' +
    '<div class="fm-sky"></div>' +
    '<div class="fm-waterline"></div>' +
    '<div class="fm-ripple" id="fmRipple"></div>' +
    '<div class="fm-float" id="fmFloat"></div>' +
    '<p class="fm-tip" id="fmTip">点「抛竿」，然后把眼睛放在浮标上。</p>' +
    '<div class="fm-window"><i id="fmBar"></i></div>' +
    "</div>" +
    '<div class="fm-actions" style="margin-top:14px">' +
    '<button type="button" class="g-btn g-btn-solid" id="fmReel">收杆</button>' +
    "</div>" +
    '<p class="fm-result" id="fmResult" hidden></p>';

  var castBtn = document.getElementById("fmCastBtn");
  var resetBtn = document.getElementById("fmReset");
  var reelBtn = document.getElementById("fmReel");
  var tipEl = document.getElementById("fmTip");
  var floatEl = document.getElementById("fmFloat");
  var barEl = document.getElementById("fmBar");
  var rippleEl = document.getElementById("fmRipple");
  var castEl = document.getElementById("fmCast");
  var fishEl = document.getElementById("fmFish");
  var resultEl = document.getElementById("fmResult");

  var cast = 0;
  var fish = 0;
  var phase = "idle"; // idle | waiting | bite | done
  var waitTimer = null;
  var windowTimer = null;
  var rafId = null;
  var biteDeadline = 0;
  var biteSpan = 0;

  function setTip(text, bite) {
    tipEl.textContent = text;
    tipEl.classList.toggle("is-bite", !!bite);
  }

  function paintStats() {
    castEl.textContent = cast + " / " + CASTS;
    fishEl.textContent = String(fish);
  }

  function stopTimers() {
    if (waitTimer) window.clearTimeout(waitTimer);
    if (windowTimer) window.clearTimeout(windowTimer);
    if (rafId) window.cancelAnimationFrame(rafId);
    waitTimer = windowTimer = rafId = null;
  }

  function resetFloat() {
    floatEl.classList.remove("is-bite");
    barEl.style.width = "0%";
  }

  function finish() {
    phase = "done";
    stopTimers();
    resetFloat();
    reelBtn.disabled = true;
    castBtn.disabled = true;
    var good = fish >= PASS;
    resultEl.hidden = false;
    resultEl.innerHTML =
      (good ? "<b>够一顿了。</b>" : "<b>今天风大。</b>") +
      "六次下竿钓上 " + fish + " 条，陆水湖的鱼今天" +
      (good ? "还算给面子。" : "不太想见人——再来一次就好。");
    setTip(good ? "收工，回家炖汤。" : "再来一局试试手感。");
  }

  function nextCast() {
    if (cast >= CASTS) return finish();

    cast++;
    paintStats();
    phase = "waiting";
    resetFloat();
    reelBtn.disabled = false;
    castBtn.disabled = true;
    setTip("浮标静着，别动……");

    var wait = 700 + Math.random() * 1600;
    waitTimer = window.setTimeout(function () {
      phase = "bite";
      floatEl.classList.add("is-bite");
      rippleEl.classList.add("is-on");
      window.setTimeout(function () {
        rippleEl.classList.remove("is-on");
      }, 900);
      setTip("咬钩了，收杆！", true);

      biteSpan = Math.max(340, 980 - (cast - 1) * 105);
      biteDeadline = Date.now() + biteSpan;

      var tick = function () {
        var left = biteDeadline - Date.now();
        var pct = Math.max(0, left / biteSpan) * 100;
        barEl.style.width = pct.toFixed(1) + "%";
        if (left > 0) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          miss(true);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, wait);
  }

  function miss(byTimeout) {
    stopTimers();
    resetFloat();
    castBtn.disabled = false;
    reelBtn.disabled = true;
    if (byTimeout) setTip("慢了一点，鱼把饵含走了。");
    else setTip("太早，水花一响它就跑。");
    if (cast >= CASTS) window.setTimeout(finish, 620);
  }

  function hit() {
    stopTimers();
    resetFloat();
    fish++;
    paintStats();
    castBtn.disabled = false;
    reelBtn.disabled = true;
    setTip("上鱼了 —— 一尾 " + (fish % 2 ? "翘嘴" : "鲫鱼") + "。");
    if (cast >= CASTS) window.setTimeout(finish, 700);
  }

  castBtn.addEventListener("click", function () {
    if (phase === "done") return;
    if (phase === "waiting" || phase === "bite") return;
    nextCast();
  });

  reelBtn.addEventListener("click", function () {
    if (phase === "bite") {
      if (Date.now() <= biteDeadline) hit();
      else miss(true);
    } else if (phase === "waiting") {
      miss(false);
    }
  });

  resetBtn.addEventListener("click", function () {
    stopTimers();
    cast = 0;
    fish = 0;
    phase = "idle";
    paintStats();
    resetFloat();
    resultEl.hidden = true;
    castBtn.disabled = false;
    reelBtn.disabled = true;
    setTip("点「抛竿」，然后把眼睛放在浮标上。");
  });

  // 空格也能收杆
  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space") return;
    if (!root.offsetParent) return; // 不在当前这一局时不响应
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    e.preventDefault();
    if (phase === "idle" || phase === "done") castBtn.click();
    else reelBtn.click();
  });

  reelBtn.disabled = true;
  paintStats();
})();
