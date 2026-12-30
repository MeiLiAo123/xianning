/* =========================================================
   闲趣 · 温泉温度计
   assets/js/game-onsen.js
   ---------------------------------------------------------
   温泉之城：每个池子有自己的温度区间，拖到区间里停够三秒才算泡进去。
   四个池子，70 秒。越往后的区间越窄。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("onsenGame");
  if (!host) return;

  var POOLS = [
    { name: "儿童池", note: "带小孩先来这里", min: 36.5, max: 37.6, hold: 2.4 },
    { name: "药池", note: "一池药草味，泡到出汗为止", min: 40.4, max: 41.8, hold: 2.8 },
    { name: "大汤池", note: "露天的那个，水面一直冒汽", min: 42.6, max: 43.6, hold: 3 },
    { name: "冷水池", note: "泡完烫的，跳进来收个尾", min: 21.4, max: 22.6, hold: 2.2 }
  ];

  var TOTAL = 70;

  host.innerHTML =
    '<div class="g-hud">' +
    '  <span>池子 <b data-ref="idx">1</b>/4</span>' +
    '  <span>泡成 <b data-ref="done">0</b></span>' +
    '  <span class="g-hud-right">' +
    '    <span>剩余 <b class="g-hud-time" data-ref="time">70</b>s</span>' +
    '    <button type="button" class="g-btn g-btn-ghost" data-ref="restart">重开</button>' +
    "  </span>" +
    "</div>" +
    '<div style="position:relative">' +
    '  <div class="fx-stage on-stage" data-ref="stage">' +
    '    <div class="on-pool">' +
    '      <div><h4 data-ref="poolName">儿童池</h4><small data-ref="poolNote">带小孩先来这里</small></div>' +
    '      <div class="on-temp"><span data-ref="temp">30.0</span><i>℃</i></div>' +
    "    </div>" +
    '    <input class="on-slider" type="range" min="20" max="48" step="0.1" value="30" data-ref="slider" aria-label="水温" />' +
    '    <div class="on-scale"><span>20 ℃</span><span>28</span><span>36</span><span>44</span><span>48 ℃</span></div>' +
    '    <div class="on-hold"><i data-ref="hold"></i></div>' +
    '    <p class="on-status" data-ref="status">把水温拖进目标区间，停住两秒多。</p>' +
    "  </div>" +
    '  <div class="g-overlay" data-ref="overlay"><div class="g-overlay-inner" data-ref="ovInner"></div></div>' +
    "</div>";

  var ref = {};
  Array.prototype.forEach.call(host.querySelectorAll("[data-ref]"), function (el) {
    ref[el.getAttribute("data-ref")] = el;
  });

  var state = {
    running: false,
    index: 0,
    done: 0,
    time: TOTAL,
    hold: 0,
    holdNeed: 2.4,
    timer: 0
  };

  function pool() {
    return POOLS[state.index] || POOLS[POOLS.length - 1];
  }

  function renderPool() {
    var p = pool();
    ref.idx.textContent = state.index + 1;
    ref.poolName.textContent = p.name;
    ref.poolNote.textContent = p.note + " · 目标 " + p.min.toFixed(1) + "–" + p.max.toFixed(1) + " ℃";
    state.holdNeed = p.hold;
    ref.hold.style.width = "0%";
    ref.status.className = "on-status";
    ref.status.textContent = "目标 " + p.min.toFixed(1) + "–" + p.max.toFixed(1) + " ℃，停住 " + p.hold.toFixed(1) + " 秒。";
  }

  function inRange(v) {
    var p = pool();
    return v >= p.min && v <= p.max;
  }

  function tick() {
    if (!state.running) return;

    state.time = Math.max(0, state.time - 0.1);
    ref.time.textContent = Math.ceil(state.time);

    var v = parseFloat(ref.slider.value);
    ref.temp.textContent = v.toFixed(1);

    if (state.time <= 0) {
      finish(false);
      return;
    }

    if (inRange(v)) {
      state.hold += 0.1;
      ref.status.className = "on-status is-ok";
      ref.status.textContent = "就在这个温度，别动 —— " + (state.holdNeed - state.hold).toFixed(1) + " 秒";
    } else {
      state.hold = Math.max(0, state.hold - 0.18);
      ref.status.className = "on-status is-bad";
      ref.status.textContent = v > pool().max ? "太烫了，往下调一点。" : "还不够热，往上推。";
    }

    ref.hold.style.width = Math.min(100, (state.hold / state.holdNeed) * 100).toFixed(1) + "%";

    if (state.hold >= state.holdNeed) {
      state.done += 1;
      ref.done.textContent = state.done;
      state.hold = 0;
      ref.hold.style.width = "100%";
      if (state.index + 1 < POOLS.length) {
        state.index += 1;
        window.setTimeout(function () {
          if (state.running) renderPool();
        }, 420);
      } else {
        finish(true);
      }
    }
  }

  function finish(win) {
    state.running = false;
    window.clearInterval(state.timer);
    ref.overlay.hidden = false;
    ref.ovInner.innerHTML =
      "<h4>" + (win ? "四个池子都泡到了" : "时间到了，池子还没泡完") + "</h4>" +
      "<p>这一趟泡成 <strong>" + state.done + "</strong> 池" +
      (win ? "。从 37 度到 43 度，再跳进 22 度——这就是咸宁人过冬的顺序。" : "，还差 " + (POOLS.length - state.done) + " 池。") + "</p>" +
      '<div class="g-overlay-actions">' +
      '<button type="button" class="g-btn g-btn-solid" data-act="again">再泡一趟</button>' +
      '<a class="g-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="spot.html?id=wenquan">去看温泉</a>' +
      "</div>";
    ref.ovInner.querySelector('[data-act="again"]').addEventListener("click", begin);
  }

  function begin() {
    state.running = true;
    state.index = 0;
    state.done = 0;
    state.time = TOTAL;
    state.hold = 0;
    ref.done.textContent = "0";
    ref.time.textContent = TOTAL;
    ref.slider.value = "30";
    ref.temp.textContent = "30.0";
    ref.overlay.hidden = true;
    renderPool();
    window.clearInterval(state.timer);
    state.timer = window.setInterval(tick, 100);
  }

  function reset() {
    state.running = false;
    window.clearInterval(state.timer);
    state.index = 0;
    state.done = 0;
    state.hold = 0;
    ref.idx.textContent = "1";
    ref.done.textContent = "0";
    ref.time.textContent = TOTAL;
    ref.hold.style.width = "0%";
    ref.overlay.hidden = false;
    ref.ovInner.innerHTML =
      "<h4>一池一温度</h4>" +
      "<p>咸宁温泉的池子分好几档，<br />每个池子都要停在它自己的温度上。</p>" +
      '<div class="g-overlay-actions"><button type="button" class="g-btn g-btn-solid" data-act="go">下水</button></div>';
    ref.ovInner.querySelector('[data-act="go"]').addEventListener("click", begin);
  }

  ref.slider.addEventListener("input", function () {
    ref.temp.textContent = parseFloat(ref.slider.value).toFixed(1);
  });
  ref.restart.addEventListener("click", reset);

  reset();
})();
