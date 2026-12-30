/* =========================================================
   闲趣 · 借东风
   assets/js/game-wind.js
   ---------------------------------------------------------
   赤壁之战：东南风起、帆满的那一刻点火。
   风盘指针来回摆，绿色扇区就是风口；扇区一回合比一回合窄。
   三轮，命中几轮得几分。单独文件，删掉只少这个游戏。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("windGame");
  if (!host) return;

  var ROUNDS = [
    { zone: 16, speed: 1.0, text: "第一把火：风口还算宽。" },
    { zone: 10, speed: 1.42, text: "第二把火：风紧了，看准了再点。" },
    { zone: 6, speed: 1.86, text: "第三把火：就这一瞬。" }
  ];

  host.innerHTML =
    '<div class="g-hud">' +
    '  <span>第 <b data-ref="round">1</b>/3 把火</span>' +
    '  <span>命中 <b data-ref="hits">0</b></span>' +
    '  <span class="g-hud-right"><button type="button" class="g-btn g-btn-ghost" data-ref="restart">重开</button></span>' +
    "</div>" +
    '<div class="fx-stage wind-stage" data-ref="stage">' +
    '  <div class="wind-water"></div>' +
    '  <p class="wind-label">东南风 · FIRE WINDOW</p>' +
    '  <div class="wind-dial" data-ref="dial"><span class="wind-needle" data-ref="needle"></span></div>' +
    '  <div class="wind-fleet" data-ref="fleet">' +
    '    <div class="wind-ship"><i></i><s></s><u></u></div>' +
    '    <div class="wind-ship"><i></i><s></s><u></u></div>' +
    '    <div class="wind-ship"><i></i><s></s><u></u></div>' +
    "  </div>" +
    '  <button type="button" class="g-btn g-btn-solid wind-fire" data-ref="fire">点火</button>' +
    '  <p class="wind-tip" data-ref="tip">风盘上的绿色扇区就是风口，指针进去就点火。</p>' +
    '  <div class="g-overlay" data-ref="overlay"><div class="g-overlay-inner" data-ref="ovInner"></div></div>' +
    "</div>";

  var ref = {};
  Array.prototype.forEach.call(host.querySelectorAll("[data-ref]"), function (el) {
    ref[el.getAttribute("data-ref")] = el;
  });

  var state = {
    running: false,
    round: 0,
    hits: 0,
    angle: 0,
    t: 0,
    locked: false,
    last: 0
  };

  function zones(deg) {
    var p = deg / 3.6;
    ref.dial.style.setProperty("--zs", (50 - p).toFixed(2) + "%");
    ref.dial.style.setProperty("--ze", (50 + p).toFixed(2) + "%");
  }

  function shipsOn(on) {
    Array.prototype.forEach.call(ref.fleet.children, function (s) {
      s.classList.toggle("is-burning", on);
    });
  }

  function setTip(text) {
    ref.tip.textContent = text;
  }

  function startRound(i) {
    state.round = i;
    state.locked = false;
    state.t = 0;
    state.angle = -72;
    ref.round.textContent = i + 1;
    zones(ROUNDS[i].zone);
    shipsOn(false);
    setTip(ROUNDS[i].text);
    ref.fire.disabled = false;
    paint();
  }

  function paint() {
    ref.needle.style.transform = "translateX(-50%) rotate(" + state.angle.toFixed(2) + "deg)";
  }

  function tick(ts) {
    if (!state.running) return;
    if (!state.last) state.last = ts;
    var dt = Math.min(0.05, (ts - state.last) / 1000);
    state.last = ts;

    if (!state.locked) {
      state.t += dt;
      var speed = ROUNDS[state.round].speed;
      state.angle = Math.sin(state.t * speed) * 74;
      paint();
    }
    window.requestAnimationFrame(tick);
  }

  function fire() {
    if (!state.running || state.locked) return;
    state.locked = true;
    ref.fire.disabled = true;
    var ok = Math.abs(state.angle) <= ROUNDS[state.round].zone;

    if (ok) {
      state.hits += 1;
      ref.hits.textContent = state.hits;
      shipsOn(true);
      setTip("东风正好，船连成一片，烧起来了。");
    } else {
      setTip("风还没到；差了 " + Math.round(Math.abs(state.angle) - ROUNDS[state.round].zone) + " 度。");
    }

    window.setTimeout(function () {
      if (state.round + 1 < ROUNDS.length) startRound(state.round + 1);
      else finish();
    }, ok ? 1150 : 900);
  }

  function finish() {
    state.running = false;
    ref.overlay.hidden = false;
    ref.stage.classList.add("is-idle");
    var h = state.hits;
    var judge = h === 3 ? "东风全借来了" : h === 2 ? "两把火，够了" : h === 1 ? "只烧着一条船" : "风一直没等到";
    ref.ovInner.innerHTML =
      "<h4>三把火，命中 " + h + " 次</h4>" +
      "<p>" + judge + "。<br />赤壁那把火，靠的就是东南风起的那一小段时间。</p>" +
      '<div class="g-overlay-actions">' +
      '<button type="button" class="g-btn g-btn-solid" data-act="again">再来一回</button>' +
      '<a class="g-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="spot.html?id=chibi">去赤壁</a>' +
      "</div>";
    ref.ovInner.querySelector('[data-act="again"]').addEventListener("click", reset);
  }

  function reset() {
    state.running = false;
    state.hits = 0;
    state.locked = true;
    state.last = 0;
    ref.hits.textContent = "0";
    ref.overlay.hidden = false;
    ref.stage.classList.add("is-idle");
    ref.ovInner.innerHTML =
      "<h4>等一场东南风</h4>" +
      "<p>指针摆进绿色扇区时点火。<br />三轮，每轮风口更窄、摆动更快。</p>" +
      '<div class="g-overlay-actions"><button type="button" class="g-btn g-btn-solid" data-act="go">开始</button></div>';
    ref.ovInner.querySelector('[data-act="go"]').addEventListener("click", begin);
    startRound(0);
    state.locked = true;
    state.running = false;
    ref.fire.disabled = true;
  }

  function begin() {
    ref.overlay.hidden = true;
    ref.stage.classList.remove("is-idle");
    state.running = true;
    state.last = 0;
    startRound(0);
    window.requestAnimationFrame(tick);
  }

  ref.fire.addEventListener("click", fire);
  ref.restart.addEventListener("click", reset);
  window.addEventListener("keydown", function (e) {
    if (e.code === "Space" && state.running) {
      e.preventDefault();
      fire();
    }
  });

  reset();
})();
