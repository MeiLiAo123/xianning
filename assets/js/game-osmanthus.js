/* =========================================================
   闲趣 · 桂花三兄弟
   assets/js/game-osmanthus.js
   ---------------------------------------------------------
   咸安桂花镇的四大品种群：金桂、银桂、丹桂（四季桂常年零星）。
   看花色，把落下来的桂花点进对应的筐。30 秒，连对升倍率。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("osmanthusGame");
  if (!host) return;

  var KINDS = [
    { id: "jin", name: "金桂", petal: "#f0b64a", core: "#fbe6a8" },
    { id: "yin", name: "银桂", petal: "#ece0bf", core: "#fffaea" },
    { id: "dan", name: "丹桂", petal: "#d9763c", core: "#f6c08a" }
  ];

  var DURATION = 30;

  function svgFor(kind) {
    var petals = [0, 90, 180, 270]
      .map(function (a) {
        return '<ellipse cx="32" cy="17" rx="9.5" ry="14" transform="rotate(' + a + ' 32 32)"/>';
      })
      .join("");
    return (
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<g fill="' + kind.petal + '" opacity=".96">' + petals + "</g>" +
      '<circle cx="32" cy="32" r="6" fill="' + kind.core + '"/>' +
      "</svg>"
    );
  }

  host.innerHTML =
    '<div class="g-hud">' +
    '  <span>时间 <b class="g-hud-time" data-ref="time">30</b>s</span>' +
    '  <span>得分 <b data-ref="score">0</b></span>' +
    '  <span>连对 <b data-ref="combo">×1</b></span>' +
    '  <span class="g-hud-right"><button type="button" class="g-btn g-btn-ghost" data-ref="restart">重开</button></span>' +
    "</div>" +
    '<div style="position:relative">' +
    '  <div class="os-stage" data-ref="stage">' +
    '    <div class="os-float" data-ref="float"></div>' +
    '    <p class="os-hint">看花瓣的颜色，点下面的筐</p>' +
    "  </div>" +
    '  <div class="os-baskets">' +
    KINDS.map(function (k) {
      return (
        '<button type="button" class="os-basket" data-kind="' + k.id + '">' +
        '<span class="dot" style="background:' + k.petal + ';color:' + k.petal + '"></span>' + k.name +
        "</button>"
      );
    }).join("") +
    "  </div>" +
    '  <div class="g-overlay" data-ref="overlay"><div class="g-overlay-inner" data-ref="ovInner"></div></div>' +
    "</div>";

  var ref = {};
  Array.prototype.forEach.call(host.querySelectorAll("[data-ref]"), function (el) {
    ref[el.getAttribute("data-ref")] = el;
  });

  var state = {
    running: false,
    time: DURATION,
    score: 0,
    combo: 0,
    mult: 1,
    current: null,
    resolving: false,
    timer: 0,
    spawnTimer: 0,
    fallTimer: 0
  };

  function multOf(combo) {
    return combo >= 12 ? 3 : combo >= 6 ? 2 : 1;
  }

  function floatText(text) {
    ref.float.textContent = text;
    ref.float.classList.remove("show");
    void ref.float.offsetWidth;
    ref.float.classList.add("show");
  }

  function clearFlower() {
    var old = ref.stage.querySelector(".os-flower");
    if (old) old.parentNode.removeChild(old);
    state.current = null;
    state.resolving = false;
  }

  function spawn() {
    if (!state.running) return;
    clearFlower();
    var kind = KINDS[Math.floor(Math.random() * KINDS.length)];
    var el = document.createElement("div");
    el.className = "os-flower";
    el.dataset.kind = kind.id;
    el.innerHTML = svgFor(kind);
    ref.stage.appendChild(el);
    state.current = kind;
    state.resolving = false;

    window.clearTimeout(state.fallTimer);
    state.fallTimer = window.setTimeout(function () {
      if (state.resolving) return;
      miss(kind);
    }, 2600);
  }

  function resolve(ok, kind) {
    state.resolving = true;
    window.clearTimeout(state.fallTimer);
    var el = ref.stage.querySelector(".os-flower");
    if (el) el.style.animationPlayState = "paused";

    if (ok) {
      state.combo += 1;
      state.mult = multOf(state.combo);
      state.score += 10 * state.mult;
      floatText("+" + 10 * state.mult);
      var btn = host.querySelector('.os-basket[data-kind="' + kind.id + '"]');
      if (btn) {
        btn.classList.add("is-right");
        window.setTimeout(function () {
          btn.classList.remove("is-right");
        }, 420);
      }
    } else {
      miss(kind);
      return;
    }

    ref.score.textContent = state.score;
    ref.combo.textContent = "×" + state.mult;
    window.setTimeout(spawn, 340);
  }

  function miss(kind) {
    state.combo = 0;
    state.mult = 1;
    ref.combo.textContent = "×1";
    floatText("落空了");
    var el = ref.stage.querySelector(".os-flower");
    if (el) {
      el.style.transition = "opacity .3s";
      el.style.opacity = "0.15";
    }
    window.setTimeout(spawn, 380);
  }

  function tickSecond() {
    if (!state.running) return;
    state.time -= 1;
    ref.time.textContent = state.time > 0 ? state.time : 0;
    if (state.time <= 0) finish();
  }

  function finish() {
    state.running = false;
    window.clearInterval(state.timer);
    window.clearTimeout(state.spawnTimer);
    window.clearTimeout(state.fallTimer);
    clearFlower();

    var best = 0;
    try {
      var key = "xn_game_osmanthus_best";
      best = parseInt(window.localStorage.getItem(key) || "0", 10) || 0;
      if (state.score > best) {
        window.localStorage.setItem(key, String(state.score));
        best = state.score;
      }
    } catch (e) {}

    ref.overlay.hidden = false;
    var judge = state.score >= 260 ? "一眼分红橙" : state.score >= 160 ? "认得出金桂和银桂" : "还得多看两眼";
    ref.ovInner.innerHTML =
      "<h4>" + state.score + " 分</h4>" +
      "<p>判定 <strong>" + judge + "</strong><br />历史最佳 " + best + " 分</p>" +
      '<div class="g-overlay-actions">' +
      '<button type="button" class="g-btn g-btn-solid" data-act="again">再来一篮</button>' +
      '<a class="g-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="index.html#about">看看桂花城</a>' +
      "</div>";
    ref.ovInner.querySelector('[data-act="again"]').addEventListener("click", begin);
  }

  function begin() {
    state.running = true;
    state.time = DURATION;
    state.score = 0;
    state.combo = 0;
    state.mult = 1;
    state.resolving = false;
    ref.time.textContent = DURATION;
    ref.score.textContent = "0";
    ref.combo.textContent = "×1";
    ref.overlay.hidden = true;
    window.clearInterval(state.timer);
    state.timer = window.setInterval(tickSecond, 1000);
    spawn();
  }

  function reset() {
    state.running = false;
    window.clearInterval(state.timer);
    window.clearTimeout(state.spawnTimer);
    window.clearTimeout(state.fallTimer);
    clearFlower();
    ref.score.textContent = "0";
    ref.combo.textContent = "×1";
    ref.time.textContent = DURATION;
    ref.overlay.hidden = false;
    ref.ovInner.innerHTML =
      "<h4>金桂、银桂、丹桂</h4>" +
      "<p>桂花按花色分数个品种群。<br />三十秒，看颜色把落下来的花点进对的筐。</p>" +
      '<div class="g-overlay-actions"><button type="button" class="g-btn g-btn-solid" data-act="go">开始</button></div>';
    ref.ovInner.querySelector('[data-act="go"]').addEventListener("click", begin);
  }

  Array.prototype.forEach.call(host.querySelectorAll(".os-basket"), function (btn) {
    btn.addEventListener("click", function () {
      if (!state.running || !state.current || state.resolving) return;
      var picked = btn.dataset.kind;
      if (picked === state.current.id) {
        resolve(true, state.current);
      } else {
        btn.classList.add("is-wrong");
        window.setTimeout(function () {
          btn.classList.remove("is-wrong");
        }, 400);
        resolve(false, state.current);
      }
    });
  });

  ref.restart.addEventListener("click", reset);

  reset();
})();
