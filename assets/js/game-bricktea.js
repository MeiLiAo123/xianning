/* =========================================================
   闲趣 · 羊楼洞压砖
   assets/js/game-bricktea.js
   ---------------------------------------------------------
   赤壁赵李桥，万里茶道的起点。茶末进斗、木槌落下，
   在刻度中间那一小段按下，压出来的青砖才够紧。
   五块砖，一块三锤，最后看有几块是「川」字好砖。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("brickteaGame");
  if (!host) return;

  var BRICKS = 5;
  var HITS_PER_BRICK = 3;

  host.innerHTML =
    '<div class="g-hud">' +
    '  <span>第 <b data-ref="brick">1</b>/5 块</span>' +
    '  <span>好砖 <b data-ref="perfect">0</b></span>' +
    '  <span>破损 <b data-ref="cracked">0</b></span>' +
    '  <span class="g-hud-right"><button type="button" class="g-btn g-btn-ghost" data-ref="restart">重开</button></span>' +
    "</div>" +
    '<div style="position:relative">' +
    '  <div class="fx-stage bt-stage" data-ref="stage">' +
    '    <div class="bt-slab">' +
    '      <div class="bt-slab-shape" data-ref="slab">川</div>' +
    '      <div class="bt-slab-meta" data-ref="slabMeta"></div>' +
    "    </div>" +
    '    <div class="bt-track" data-ref="track">' +
    '      <div class="bt-zone" style="left:32%;width:36%"></div>' +
    '      <div class="bt-zone perfect" style="left:45%;width:10%"></div>' +
    '      <div class="bt-marker" data-ref="marker" style="left:50%"></div>' +
    "    </div>" +
    '    <div class="bt-actions">' +
    '      <button type="button" class="g-btn g-btn-solid" data-ref="press">压</button>' +
    '      <p class="bt-tip" data-ref="tip">木槌落下的一瞬，看指针在不在中间。</p>' +
    "    </div>" +
    "  </div>" +
    '  <div class="g-overlay" data-ref="overlay"><div class="g-overlay-inner" data-ref="ovInner"></div></div>' +
    "</div>";

  var ref = {};
  Array.prototype.forEach.call(host.querySelectorAll("[data-ref]"), function (el) {
    ref[el.getAttribute("data-ref")] = el;
  });

  var state = {
    running: false,
    brick: 0,
    hits: 0,
    perfect: 0,
    cracked: 0,
    x: 50,
    t: 0,
    speed: 1.15,
    locked: false,
    last: 0
  };

  function setTip(text, cls) {
    ref.tip.textContent = text;
    ref.tip.className = "bt-tip" + (cls ? " " + cls : "");
  }

  function renderBrick() {
    ref.brick.textContent = state.brick + 1;
    ref.slabMeta.innerHTML =
      "第 <b>" + (state.brick + 1) + "</b> 块 · 这一块还要压 <b>" + (HITS_PER_BRICK - state.hits) + "</b> 锤";
    ref.slab.className = "bt-slab-shape";
    state.speed = 1.05 + state.brick * 0.28;
  }

  function paint() {
    ref.marker.style.left = state.x.toFixed(2) + "%";
  }

  function loop(ts) {
    if (!state.running) return;
    if (!state.last) state.last = ts;
    var dt = Math.min(0.05, (ts - state.last) / 1000);
    state.last = ts;

    if (!state.locked) {
      state.t += dt;
      state.x = 50 + Math.sin(state.t * state.speed) * 46;
      paint();
    }
    window.requestAnimationFrame(loop);
  }

  function press() {
    if (!state.running || state.locked) return;
    state.locked = true;

    var d = Math.abs(state.x - 50);
    if (d <= 5) {
      state.perfect += 1;
      ref.perfect.textContent = state.perfect;
      ref.slab.classList.add("done");
      setTip("正中间 —— 这一锤压得紧实。", "is-perfect");
    } else if (d <= 18) {
      setTip("偏了一点，砖松了些。", "is-good");
    } else {
      state.cracked += 1;
      ref.cracked.textContent = state.cracked;
      ref.slab.classList.add("cracked");
      setTip("压过头，砖面裂了。", "is-bad");
    }

    state.hits += 1;
    ref.slabMeta.innerHTML =
      "第 <b>" + (state.brick + 1) + "</b> 块 · 这一块还要压 <b>" + Math.max(0, HITS_PER_BRICK - state.hits) + "</b> 锤";

    window.setTimeout(function () {
      if (state.hits < HITS_PER_BRICK && !ref.slab.classList.contains("cracked")) {
        state.locked = false;
        return;
      }
      nextBrick();
    }, 520);
  }

  function nextBrick() {
    state.brick += 1;
    state.hits = 0;
    state.locked = false;
    if (state.brick >= BRICKS) {
      finish();
      return;
    }
    renderBrick();
    setTip("指针又摆起来了，看准再压。");
  }

  function finish() {
    state.running = false;
    ref.overlay.hidden = false;
    ref.stage.classList.add("is-idle");
    var judge =
      state.perfect >= 4 ? "老师傅的手" : state.perfect >= 2 ? "能出好砖" : state.perfect >= 1 ? "刚上手" : "茶厂不太敢收";

    ref.ovInner.innerHTML =
      "<h4>五块砖，好砖 " + state.perfect + " 块</h4>" +
      "<p>判定 <strong>" + judge + "</strong><br />破损 " + state.cracked + " 块</p>" +
      '<div class="g-overlay-actions">' +
      '<button type="button" class="g-btn g-btn-solid" data-act="again">再来一摞</button>' +
      '<a class="g-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="about.html">看茶道</a>' +
      "</div>";
    ref.ovInner.querySelector('[data-act="again"]').addEventListener("click", begin);
  }

  function begin() {
    state.running = true;
    state.brick = 0;
    state.hits = 0;
    state.perfect = 0;
    state.cracked = 0;
    state.t = 0;
    state.x = 50;
    state.locked = false;
    state.last = 0;
    ref.perfect.textContent = "0";
    ref.cracked.textContent = "0";
    ref.overlay.hidden = true;
    ref.stage.classList.remove("is-idle");
    ref.press.disabled = false;
    renderBrick();
    setTip("木槌落下的一瞬，看指针在不在中间。");
    window.requestAnimationFrame(loop);
  }

  function reset() {
    state.running = false;
    state.locked = true;
    state.brick = 0;
    state.hits = 0;
    state.perfect = 0;
    state.cracked = 0;
    state.x = 50;
    paint();
    ref.brick.textContent = "1";
    ref.perfect.textContent = "0";
    ref.cracked.textContent = "0";
    ref.slab.className = "bt-slab-shape";
    ref.slabMeta.innerHTML = "五块青砖 · 一块三锤";
    ref.overlay.hidden = false;
    ref.stage.classList.add("is-idle");
    ref.ovInner.innerHTML =
      "<h4>一锤定松紧</h4>" +
      "<p>指针走到中间那一小段时按下。<br />中间最紧，偏了松，太偏就裂。</p>" +
      '<div class="g-overlay-actions"><button type="button" class="g-btn g-btn-solid" data-act="go">开压</button></div>';
    ref.ovInner.querySelector('[data-act="go"]').addEventListener("click", begin);
  }

  ref.press.addEventListener("click", press);
  ref.restart.addEventListener("click", reset);
  window.addEventListener("keydown", function (e) {
    if (e.code === "Space" && state.running) {
      e.preventDefault();
      press();
    }
  });

  reset();
})();
