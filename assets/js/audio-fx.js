/* =========================================================
   全站音效 · Web Audio 现场合成
   assets/js/audio-fx.js
   ---------------------------------------------------------
   · 不下载任何 mp3：OscillatorNode + 包络（gain 渐变，避免「啪」的爆音）
   · AudioContext 必须等用户第一次点击后才敢建，否则会被浏览器静音
   · 左下角一颗喇叭可以关掉，状态记在 localStorage.xn_sfx
   对外：window.XNFX.tone("tick" | "ok" | "bad" | "pluck")
   ========================================================= */
(function () {
  "use strict";

  var KEY = "xn_sfx";
  var AC = window.AudioContext || window.webkitAudioContext || null;

  var enabled = true;
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "off") enabled = false;
  } catch (e) { /* 隐私模式：默认开 */ }

  var ctx = null;
  var lastTick = 0;

  function save() {
    try {
      localStorage.setItem(KEY, enabled ? "on" : "off");
    } catch (e) {}
  }

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (ctx.state === "suspended" && ctx.resume) {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  /* 一个音：频率、时长、音量、波形、滑到哪个频率 */
  function blip(freq, dur, vol, type, to) {
    var ac = ensure();
    if (!ac) return;
    var now = ac.currentTime;

    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, now + dur);

    /* 三段包络：起音 → 保持 → 收尾，收尾一定要落到 0.0001，不然会爆音 */
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(vol * 0.7, now + dur * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  var TONES = {
    tick: function () {
      blip(760, 0.07, 0.05, "triangle");
    },
    pluck: function () {
      blip(420, 0.16, 0.07, "triangle", 320);
    },
    ok: function () {
      blip(660, 0.12, 0.07, "sine");
      window.setTimeout(function () { blip(990, 0.18, 0.06, "sine"); }, 110);
    },
    bad: function () {
      blip(240, 0.2, 0.06, "sawtooth", 150);
    },
    win: function () {
      blip(523, 0.12, 0.07, "sine");
      window.setTimeout(function () { blip(659, 0.12, 0.07, "sine"); }, 110);
      window.setTimeout(function () { blip(784, 0.22, 0.07, "sine"); }, 220);
    }
  };

  function tone(kind) {
    if (!enabled) return false;
    var fn = TONES[kind] || TONES.tick;
    fn();
    return true;
  }

  /* ---------- 左下角喇叭 ---------- */
  function paint(btn) {
    btn.innerHTML = (enabled ? "🔊" : "🔈") +
      '<span class="xn-fab-tip">' + (enabled ? "音效已开，点一下关掉" : "音效已关，点一下打开") + "</span>";
    btn.classList.toggle("is-off", !enabled);
    btn.setAttribute("aria-label", enabled ? "关闭音效" : "打开音效");
    btn.setAttribute("aria-pressed", enabled ? "true" : "false");
  }

  function mount() {
    if (document.querySelector("[data-xn-sfx-btn]")) return;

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
    btn.className = "xn-fab-btn sx-btn";
    btn.setAttribute("data-xn-sfx-btn", "1");
    paint(btn);

    btn.addEventListener("click", function () {
      enabled = !enabled;
      save();
      paint(btn);
      if (enabled) tone("ok");
    });

    fab.appendChild(btn);
  }

  /* ---------- 点到哪儿响哪儿 ---------- */
  var ZONES = "[data-stage], .gx-hub, #dqBox, #rdBox, .games-section";

  document.addEventListener(
    "click",
    function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (!t.closest(ZONES)) return;
      var btn = t.closest("button, [role=\"button\"], .gx-tile");
      if (!btn || btn.disabled) return;
      var now = Date.now();
      if (now - lastTick < 90) return;
      lastTick = now;
      tone("tick");
    },
    true
  );

  window.XNFX = {
    tone: tone,
    get on() { return enabled; },
    set: function (v) {
      enabled = !!v;
      save();
      var btn = document.querySelector("[data-xn-sfx-btn]");
      if (btn) paint(btn);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
