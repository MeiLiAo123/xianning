/* ===========================================================
   voice-guide.js · 用系统语音把这一页的开头读出来
   -----------------------------------------------------------
   用浏览器自带 speechSynthesis，不联网、不上传、无第三方 TTS。
   不支持语音合成的浏览器直接不显示按钮（静态站点不报错）。
   =========================================================== */
(function () {
  "use strict";

  if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") return;

  var synth = window.speechSynthesis;
  var speaking = false;
  var queue = [];
  var btn = null;

  function textOf(el) {
    return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function collect() {
    var scope = document.querySelector(".page-hero .dt-hero-copy") ||
      document.querySelector(".page-hero") ||
      document.querySelector(".hero") ||
      document.querySelector("main") ||
      document.body;

    var title = textOf(scope.querySelector("h1")) || textOf(document.querySelector("h1")) || document.title;
    var lead = "";
    var leadEl = scope.querySelector(".dt-lead") || scope.querySelector(".lead") ||
      scope.querySelector("p:not(.eyebrow):not(.dt-en)");
    lead = textOf(leadEl);

    var text = (title + "。" + lead).slice(0, 420);
    return text || "";
  }

  function pickVoice() {
    var vs = synth.getVoices() || [];
    for (var i = 0; i < vs.length; i++) {
      if (/^zh(-|_)?(CN|Hans)?/i.test(vs[i].lang)) return vs[i];
    }
    for (var j = 0; j < vs.length; j++) {
      if (/zh/i.test(vs[j].lang)) return vs[j];
    }
    return null;
  }

  function setState(on) {
    speaking = on;
    if (!btn) return;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.querySelector(".vg-label").textContent = on ? "正在朗读 · 点此停止" : "听一段";
  }

  function stop() {
    queue = [];
    try { synth.cancel(); } catch (e) {}
    setState(false);
  }

  function speak(text) {
    stop();
    var voice = pickVoice();
    /* 按句切开逐个入队，长文也不会被浏览器截断 */
    var parts = (text.match(/[^。！？；\n]+[。！？；]?/g) || [text]).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!parts.length) return;

    queue = parts;
    setState(true);

    var chain = 0;
    function next() {
      if (chain >= queue.length) { setState(false); return; }
      var u = new SpeechSynthesisUtterance(queue[chain++]);
      u.lang = "zh-CN";
      u.rate = 0.95;
      u.pitch = 1;
      if (voice) u.voice = voice;
      u.onend = next;
      u.onerror = function () { setState(false); };
      try { synth.speak(u); } catch (e) { setState(false); }
    }
    next();
  }

  function mount() {
    if (btn) return;
    var host = document.querySelector(".page-hero .dt-hero-copy") ||
      document.querySelector(".page-hero .container") ||
      document.querySelector(".page-hero") ||
      document.querySelector(".hero .container");
    if (!host) return;

    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vg-btn";
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = '<span class="vg-dot" aria-hidden="true"></span><span class="vg-label">听一段</span>';
    btn.addEventListener("click", function () {
      if (speaking) { stop(); return; }
      var text = collect();
      if (!text) return;
      speak(text);
    });

    host.appendChild(btn);
  }

  function boot() {
    mount();
    /* spot.html 的内容是脚本后插的，晚一点再试一次 */
    setTimeout(mount, 700);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.addEventListener("pagehide", stop);
})();
