/* =========================================================
   登录 · 实时校验 + 密码强度条
   assets/js/login-strength.js
   ---------------------------------------------------------
   叠加在 login.js 之上，不替换它的提交逻辑：
   · 边输入边给提示（复用页面已有的 #nameError / #passwordError / #confirmError）
   · 密码框下方多一条四格强度条
   · 给输入框补 aria-invalid（无障碍）
   ========================================================= */
(function () {
  "use strict";

  var form = document.getElementById("authForm");
  var pwd = document.getElementById("password");
  if (!form || !pwd) return;

  var nameEl = document.getElementById("name");
  var confirmEl = document.getElementById("confirm");

  var MAP = {
    name: { input: nameEl, error: document.getElementById("nameError") },
    password: { input: pwd, error: document.getElementById("passwordError") },
    confirm: { input: confirmEl, error: document.getElementById("confirmError") }
  };

  /* ---------- 强度条 ---------- */
  var meter = document.createElement("div");
  meter.className = "xn-strength";
  meter.id = "xnStrength";
  meter.setAttribute("data-level", "0");
  meter.setAttribute("aria-live", "polite");
  meter.innerHTML =
    '<div class="xn-strength-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
    '<div class="xn-strength-meta"><span>密码强度</span><b id="xnStrengthText">还没开始填</b></div>';

  var anchor = pwd.closest(".field") || pwd.parentNode;
  if (anchor && anchor.parentNode) {
    anchor.parentNode.insertBefore(meter, anchor.nextSibling);
  }

  var meterText = document.getElementById("xnStrengthText");

  function score(v) {
    if (!v) return 0;
    var s = 0;
    if (v.length >= 6) s++;
    if (v.length >= 10) s++;
    if (/[a-zA-Z]/.test(v) && /\d/.test(v)) s++;
    if (/[^a-zA-Z0-9]/.test(v)) s++;
    if (v.length < 6) s = 1;
    return Math.max(1, Math.min(4, s));
  }

  var LABEL = ["还没开始填", "偏弱，容易猜", "一般，够用", "不错，可以了", "很稳"];

  function paintStrength() {
    var v = pwd.value || "";
    var lv = score(v);
    meter.setAttribute("data-level", String(lv));
    // 四格：level 4 对应 4 格全亮；level 1 对应 1 格
    meterText.textContent = v ? LABEL[Math.min(lv, 4)] : LABEL[0];
  }

  /* ---------- 逐字段提示 ---------- */
  function setMsg(key, msg, ok) {
    var f = MAP[key];
    if (!f) return;
    if (f.error) f.error.textContent = msg || "";
    if (f.input) {
      f.input.setAttribute("aria-invalid", msg ? "true" : "false");
      f.input.classList.toggle("xn-live-bad", !!msg);
      f.input.classList.toggle("xn-live-ok", !!ok && !msg);
    }
  }

  function checkName(loud) {
    var v = (nameEl && nameEl.value || "").trim();
    if (!v) {
      if (loud) setMsg("name", "请输入昵称");
      else setMsg("name", "");
      return false;
    }
    if (v.length < 2) {
      setMsg("name", "昵称至少 2 个字符");
      return false;
    }
    if (v.length > 16) {
      setMsg("name", "昵称最多 16 个字符");
      return false;
    }
    setMsg("name", "", true);
    return true;
  }

  function checkPassword(loud) {
    var v = pwd.value || "";
    if (!v) {
      if (loud) setMsg("password", "请输入密码");
      else setMsg("password", "");
      return false;
    }
    if (v.length < 6) {
      setMsg("password", "密码至少 6 位");
      return false;
    }
    if (v.length > 20) {
      setMsg("password", "密码最多 20 位");
      return false;
    }
    setMsg("password", "", true);
    return true;
  }

  function checkConfirm(loud) {
    if (!confirmEl) return true;
    var v = confirmEl.value || "";
    var hidden = confirmEl.closest(".field") && confirmEl.closest(".field").hidden;
    if (hidden) return true;
    if (!v) {
      if (loud) setMsg("confirm", "请再输入一次密码");
      else setMsg("confirm", "");
      return false;
    }
    if (v !== pwd.value) {
      setMsg("confirm", "两次输入的密码不一致");
      return false;
    }
    setMsg("confirm", "", true);
    return true;
  }

  function bind(input, fn) {
    if (!input) return;
    input.addEventListener("input", function () {
      fn(false);
      if (input === pwd) {
        paintStrength();
        if (confirmEl && confirmEl.value) checkConfirm(false);
      }
    });
    input.addEventListener("blur", function () {
      fn(true);
    });
  }

  bind(nameEl, checkName);
  bind(pwd, checkPassword);
  bind(confirmEl, checkConfirm);

  form.addEventListener("submit", function () {
    checkName(true);
    checkPassword(true);
    checkConfirm(true);
    paintStrength();
  });

  paintStrength();
})();
