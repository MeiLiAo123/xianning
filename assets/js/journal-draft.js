/* =========================================================
   我的游记 · 草稿自动保存
   assets/js/journal-draft.js
   ---------------------------------------------------------
   · 输入时防抖 700ms 存一次，另外每 5 秒兜底存一次（怕手快关掉）
   · 存在 localStorage.xn_journal_draft，发布成功后清掉
   · 回到页面时，有草稿就问一句「要不要接着写」
   删掉本文件 + journal-draft.css 一行引用，表单回到原样。
   ========================================================= */
(function () {
  "use strict";

  var form = document.getElementById("journalForm");
  if (!form) return;

  var KEY = "xn_journal_draft";
  var title = form.querySelector("#journalTitle");
  var date = form.querySelector("#journalDate");
  var spot = form.querySelector("#journalSpot");
  var text = form.querySelector("#journalText");
  if (!title || !text) return;

  function mood() {
    var checked = form.querySelector('input[name="mood"]:checked');
    return checked ? checked.value : "";
  }

  function setMood(value) {
    if (!value) return;
    var radios = form.querySelectorAll('input[name="mood"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.checked = r.value === value;
    });
  }

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      var obj = raw ? JSON.parse(raw) : null;
      if (!obj || typeof obj !== "object") return null;
      if (!String(obj.text || "").trim() && !String(obj.title || "").trim()) return null;
      return obj;
    } catch (e) {
      return null;
    }
  }

  function write(obj) {
    try {
      localStorage.setItem(KEY, JSON.stringify(obj));
    } catch (e) { /* 隐私模式忽略 */ }
  }

  function clear() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
  }

  function snapshot() {
    return {
      title: title.value || "",
      date: date ? date.value || "" : "",
      spot: spot ? spot.value || "" : "",
      mood: mood(),
      text: text.value || "",
      ts: Date.now()
    };
  }

  function clock(ts) {
    var d = new Date(ts || Date.now());
    return (d.getHours() < 10 ? "0" : "") + d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
  }

  function meaningful() {
    return !!(String(title.value || "").trim() || String(text.value || "").trim());
  }

  var dirty = false;
  var bar = null;
  var state = null;
  var debounce = 0;

  function save(silent) {
    if (!meaningful()) return;
    write(snapshot());
    dirty = false;
    if (state) {
      state.textContent = "草稿已保存在本机 · " + clock();
      state.classList.add("is-live");
    }
    if (!silent && window.XNToast && !bar) window.XNToast("草稿已自动保存");
  }

  function mountBar(draft) {
    if (bar) return;
    bar = document.createElement("div");
    bar.className = "jd-bar";
    bar.innerHTML =
      '<span id="jdMsg">上一次写到一半的草稿还在这里（保存于 ' + clock(draft.ts) + "）</span>" +
      '<span class="jd-acts">' +
        '<button type="button" class="jd-btn is-main" id="jdResume">接着写</button>' +
        '<button type="button" class="jd-btn" id="jdDrop">丢弃草稿</button>' +
      "</span>";
    form.parentNode.insertBefore(bar, form);

    state = document.createElement("span");
    state.className = "jd-state";
    state.textContent = "自动保存已开启：输入时停 0.7 秒就存一次";
    bar.querySelector("#jdMsg").appendChild(document.createElement("br"));
    bar.querySelector("#jdMsg").appendChild(state);

    bar.querySelector("#jdResume").addEventListener("click", function () {
      apply(draft);
      bar.className = "jd-bar is-idle";
      bar.innerHTML = '<span>已恢复上次的草稿，接着写就行。</span><span class="jd-acts">' +
        '<button type="button" class="jd-btn" id="jdDrop2">丢弃这份草稿</button></span>';
      bar.querySelector("#jdDrop2").addEventListener("click", function () {
        clear();
        title.value = "";
        text.value = "";
        bar.remove();
        bar = null;
        if (window.XNToast) window.XNToast("草稿已丢弃");
      });
      state = null;
    });

    bar.querySelector("#jdDrop").addEventListener("click", function () {
      clear();
      bar.remove();
      bar = null;
      state = null;
      if (window.XNToast) window.XNToast("草稿已丢弃");
    });
  }

  function apply(draft) {
    if (!draft) return;
    if (draft.title) title.value = draft.title;
    if (draft.text) text.value = draft.text;
    if (draft.date && date) date.value = draft.date;
    if (draft.spot && spot) {
      var found = false;
      Array.prototype.forEach.call(spot.options, function (o) {
        if (o.value === draft.spot) found = true;
      });
      if (found) spot.value = draft.spot;
    }
    setMood(draft.mood);
  }

  /* ---------- 监听 ---------- */
  function onInput() {
    dirty = true;
    window.clearTimeout(debounce);
    debounce = window.setTimeout(function () { save(true); }, 700);
  }

  form.addEventListener("input", onInput, true);
  form.addEventListener("change", onInput, true);

  /* 每 5 秒兜底：只在真有改动时写盘 */
  window.setInterval(function () {
    if (dirty) save(true);
  }, 5000);

  /* 发布成功（journal.js 会把表单清空或列表刷新）→ 清掉草稿 */
  form.addEventListener("submit", function () {
    window.setTimeout(function () {
      var t = String(text.value || "").trim();
      var ti = String(title.value || "").trim();
      if (!t && !ti) {
        clear();
        if (bar) {
          bar.remove();
          bar = null;
          state = null;
        }
      }
    }, 400);
  });

  /* 关页面前再存一次 */
  window.addEventListener("beforeunload", function () {
    if (dirty) save(true);
  });

  /* ---------- 开机：有没有旧草稿 ---------- */
  var draft = read();
  if (draft) mountBar(draft);
})();
