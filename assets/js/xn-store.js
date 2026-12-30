/* =========================================================
   咸宁 · 本地工具库
   收藏 / 打卡足迹 / 行程保存 / 语音讲解
   全部基于 localStorage，无后端
   ========================================================= */
(function () {
  "use strict";

  var KEY_FAV_SPOT = "xn_fav_spots";
  var KEY_FAV_FOOD = "xn_fav_foods";
  var KEY_VISITED = "xn_visited_spots";
  var KEY_TRIPS = "xn_trips";

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var data = JSON.parse(raw);
      return data === null || data === undefined ? fallback : data;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) { /* 忽略隐私模式下的写入失败 */ }
  }

  function toggleIn(key, id) {
    var list = read(key, []);
    var at = list.indexOf(id);
    if (at >= 0) list.splice(at, 1);
    else list.push(id);
    write(key, list);
    return at < 0;
  }

  var store = {
    /* ---------- 收藏 ---------- */
    favSpots: function () { return read(KEY_FAV_SPOT, []); },
    favFoods: function () { return read(KEY_FAV_FOOD, []); },
    isFavSpot: function (id) { return read(KEY_FAV_SPOT, []).indexOf(id) >= 0; },
    isFavFood: function (id) { return read(KEY_FAV_FOOD, []).indexOf(id) >= 0; },
    toggleFavSpot: function (id) { return toggleIn(KEY_FAV_SPOT, id); },
    toggleFavFood: function (id) { return toggleIn(KEY_FAV_FOOD, id); },

    /* ---------- 打卡足迹 ---------- */
    visited: function () { return read(KEY_VISITED, []); },
    isVisited: function (id) { return read(KEY_VISITED, []).indexOf(id) >= 0; },
    markVisited: function (id) {
      var list = read(KEY_VISITED, []);
      if (list.indexOf(id) < 0) {
        list.push(id);
        write(KEY_VISITED, list);
      }
      return list;
    },
    resetVisited: function () { write(KEY_VISITED, []); },

    /* ---------- 行程 ---------- */
    trips: function () { return read(KEY_TRIPS, []); },
    saveTrip: function (trip) {
      var list = read(KEY_TRIPS, []);
      list.unshift(trip);
      if (list.length > 8) list = list.slice(0, 8);
      write(KEY_TRIPS, list);
      return list;
    },
    removeTrip: function (stamp) {
      var list = read(KEY_TRIPS, []).filter(function (item) {
        return String(item.stamp) !== String(stamp);
      });
      write(KEY_TRIPS, list);
      return list;
    }
  };

  /* ---------- 语音讲解 ---------- */
  var synth = window.speechSynthesis || null;
  var currentBtn = null;

  function resetBtn(btn) {
    if (!btn) return;
    btn.classList.remove("is-speaking");
    var label = btn.querySelector("[data-speak-label]");
    if (label) label.textContent = "听讲解";
  }

  var speaker = {
    support: !!synth,
    speaking: function () {
      return !!(synth && (synth.speaking || synth.pending));
    },
    stop: function () {
      if (!synth) return;
      try { synth.cancel(); } catch (err) { /* ignore */ }
      resetBtn(currentBtn);
      currentBtn = null;
    },
    speak: function (text, btn) {
      if (!synth) {
        if (window.XNToast) window.XNToast("当前浏览器不支持语音朗读，建议用 Chrome 或 Edge 打开");
        return false;
      }
      if (btn && btn === currentBtn && (synth.speaking || synth.pending)) {
        speaker.stop();
        return false;
      }
      speaker.stop();

      var utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = "zh-CN";
      utter.rate = 0.94;
      utter.pitch = 1;

      var voices = synth.getVoices() || [];
      for (var i = 0; i < voices.length; i++) {
        if (/zh[-_]CN|Chinese|中文/i.test(voices[i].lang + voices[i].name)) {
          utter.voice = voices[i];
          break;
        }
      }

      utter.onend = function () {
        resetBtn(btn);
        if (btn === currentBtn) currentBtn = null;
      };
      utter.onerror = function () {
        resetBtn(btn);
        if (btn === currentBtn) currentBtn = null;
      };

      if (btn) {
        currentBtn = btn;
        btn.classList.add("is-speaking");
        var label = btn.querySelector("[data-speak-label]");
        if (label) label.textContent = "停止朗读";
      }
      synth.speak(utter);
      return true;
    }
  };

  window.XNStore = store;
  window.XNSpeak = speaker;

  /* 离开页面时停止朗读 */
  window.addEventListener("pagehide", function () { speaker.stop(); });

  /* 简易全局提示：优先复用页面里的 #toast */
  window.XNToast = function (message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(window.__xnToastTimer);
    window.__xnToastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2400);
  };
})();
